import { type IncomingMessage, request } from "node:http";
import { profile } from "../../profile.js";

const headers = Object.freeze({ "Content-Type": "application/json" });
const httpOk = 200;

const collect = (
  res: IncomingMessage,
  resolve: (value: Response) => void,
  reject: (error: Error) => void,
): void => {
  const buffers: Buffer[] = [];
  const transfer = { bytes: 0 };
  res.on("error", reject);
  if (res.statusCode !== httpOk) {
    reject(new Error(`Local service HTTP ${res.statusCode}`));
    res.destroy();
    return;
  }
  res.on("data", (chunk: Buffer) => {
    transfer.bytes += chunk.length;
    if (transfer.bytes > profile.responseBytes) {
      res.destroy(new Error("Response too large"));
      return;
    }
    buffers.push(chunk);
  });
  res.on("end", () =>
    resolve(
      new Response(Buffer.concat(buffers), {
        headers,
      }),
    ),
  );
};

export const sendLocalRequest = (
  url: URL,
  method: "GET" | "POST",
  signal: AbortSignal,
  body: string | undefined,
): Promise<Response> =>
  new Promise((resolve, reject) => {
    const outbound = request(url, { method, signal, agent: false, headers }, (response) =>
      collect(response, resolve, reject),
    );
    outbound.on("error", reject);
    outbound.end(body);
  });
