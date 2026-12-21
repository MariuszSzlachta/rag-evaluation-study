import { embeddingPath } from "#embeddings/providers/ollama/embedding-path";
import { OllamaTransportFailureError } from "#embeddings/providers/ollama/errors/ollama-transport-failure.error";
import type { OllamaEmbedCommand } from "#embeddings/providers/ollama/ports/ollama-embed.command";
import type { OllamaEmbeddingApiResult } from "#embeddings/providers/ollama/ports/ollama-embedding-api-result";
import { DomainInvariantError } from "#shared/domain/errors/domain-invariant.error";
import { isRecord } from "#shared/is-record";

const assertPositiveTimeout = (timeoutMilliseconds: number): void => {
  if (!Number.isSafeInteger(timeoutMilliseconds) || timeoutMilliseconds <= 0) {
    throw new DomainInvariantError(
      "INVALID_OLLAMA_TIMEOUT",
      "An Ollama request timeout must be a positive safe integer in milliseconds.",
    );
  }
};

const readObject = async (response: Response): Promise<Readonly<Record<string, unknown>>> => {
  const value: unknown = await response.json().catch(() => {
    throw new DomainInvariantError(
      "MALFORMED_OLLAMA_RESPONSE",
      "Ollama returned a response that is not valid JSON.",
    );
  });

  if (!isRecord(value)) {
    throw new DomainInvariantError(
      "MALFORMED_OLLAMA_RESPONSE",
      "Ollama response JSON must be an object.",
    );
  }

  return value;
};

const requireNonNegativeNumber = (value: unknown, field: string): number => {
  if (typeof value !== "number" || !Number.isFinite(value) || value < 0) {
    throw new DomainInvariantError(
      "MALFORMED_OLLAMA_RESPONSE",
      `Ollama response field ${field} must be a finite non-negative number.`,
    );
  }

  return value;
};

const requirePositiveSafeInteger = (value: unknown, field: string): number => {
  if (typeof value !== "number" || !Number.isSafeInteger(value) || value <= 0) {
    throw new DomainInvariantError(
      "MALFORMED_OLLAMA_RESPONSE",
      `Ollama response field ${field} must be a positive safe integer.`,
    );
  }

  return value;
};

export class OllamaApiClient {
  public constructor(
    private readonly baseUrl: string,
    private readonly fetchImplementation: typeof fetch,
  ) {
    const url = URL.parse(baseUrl);
    if (
      url?.protocol !== "http:" ||
      url.hostname !== "127.0.0.1" ||
      url.port.length === 0 ||
      url.username.length > 0 ||
      url.password.length > 0 ||
      url.pathname !== "/" ||
      url.search.length > 0 ||
      url.hash.length > 0
    ) {
      throw new DomainInvariantError(
        "NON_LOOPBACK_OLLAMA_BASE_URL",
        "Ollama API client requires an explicit IPv4 loopback HTTP origin.",
      );
    }
  }

  public async embed(command: OllamaEmbedCommand): Promise<OllamaEmbeddingApiResult> {
    const response = await this.request(
      embeddingPath,
      {
        body: JSON.stringify({
          input: typeof command.inputs === "string" ? command.inputs : [...command.inputs],
          keep_alive: command.keepAlive,
          model: command.model,
          truncate: command.truncate,
        }),
        method: "POST",
      },
      command.timeoutMilliseconds,
    );
    const body = await readObject(response);

    if (!Array.isArray(body.embeddings)) {
      throw new DomainInvariantError(
        "MALFORMED_OLLAMA_RESPONSE",
        "Ollama embedding response must contain an embeddings array.",
      );
    }

    const embeddings = body.embeddings.map((embedding, index) => {
      if (
        !Array.isArray(embedding) ||
        !embedding.every(
          (value: unknown): value is number => typeof value === "number" && Number.isFinite(value),
        )
      ) {
        throw new DomainInvariantError(
          "MALFORMED_OLLAMA_RESPONSE",
          `Ollama embedding response item ${index} must be a numeric array.`,
        );
      }

      return Object.freeze([...embedding]);
    });

    return Object.freeze({
      embeddings: Object.freeze(embeddings),
      loadDurationNanoseconds: requireNonNegativeNumber(body.load_duration, "load_duration"),
      promptTokenCount: requirePositiveSafeInteger(body.prompt_eval_count, "prompt_eval_count"),
      totalDurationNanoseconds: requireNonNegativeNumber(body.total_duration, "total_duration"),
    });
  }

  private async request(
    path: string,
    init: RequestInit,
    timeoutMilliseconds: number,
  ): Promise<Response> {
    assertPositiveTimeout(timeoutMilliseconds);

    const response = await this.dispatch(path, init, timeoutMilliseconds);
    if (!response.ok) {
      throw new DomainInvariantError(
        "OLLAMA_HTTP_FAILURE",
        `Ollama request ${path} returned HTTP ${response.status}.`,
      );
    }

    return response;
  }

  private async dispatch(
    path: string,
    init: RequestInit,
    timeoutMilliseconds: number,
  ): Promise<Response> {
    try {
      const requestInit: RequestInit = {
        ...init,
        redirect: "error",
        signal: AbortSignal.timeout(timeoutMilliseconds),
      };

      if (init.body !== undefined) {
        requestInit.headers = { "Content-Type": "application/json" };
      }

      return await this.fetchImplementation(new URL(path, this.baseUrl), requestInit);
    } catch (error) {
      const failureKind =
        error instanceof DOMException && error.name === "TimeoutError"
          ? "request-timeout"
          : "transport";
      throw new OllamaTransportFailureError(failureKind, path);
    }
  }
}
