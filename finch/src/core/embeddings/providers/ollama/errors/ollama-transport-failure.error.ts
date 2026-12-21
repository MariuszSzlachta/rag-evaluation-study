import { DomainInvariantError } from "#shared/domain/errors/domain-invariant.error";

export class OllamaTransportFailureError extends DomainInvariantError<"OLLAMA_TRANSPORT_FAILURE"> {
  public constructor(
    public readonly failureKind: "request-timeout" | "transport",
    path: string,
  ) {
    super(
      "OLLAMA_TRANSPORT_FAILURE",
      `Ollama request ${path} failed before a complete response was received.`,
    );
    this.name = "OllamaTransportFailureError";
    Object.freeze(this);
  }
}
