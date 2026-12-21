import { profile } from "../../profile.js";
import type { LocalPath } from "../request-plan/local-path.js";
import { requestPlan } from "../request-plan/request-plan.js";
import { sendLocalRequest } from "../send-local-request/send-local-request.js";

const { version, tags, embed, generate, maxBodyBytes } = requestPlan;
const metadata = (path: LocalPath) => Object.freeze({ path, method: "GET" } as const);
const inference = (path: LocalPath) => Object.freeze({ path, method: "POST" } as const);
// Consume each slot before dispatch. Failed calls cannot reuse a slot.
const sequence = Object.freeze([
  metadata(version),
  metadata(tags),
  inference(embed),
  inference(embed),
  inference(generate),
  inference(generate),
  inference(generate),
]);

export class LocalTransport {
  private cursor = 0;

  public constructor(private readonly onDispatch: (path: LocalPath) => void) {}

  public readonly send: typeof fetch = async (input, init) => {
    const url = new URL(String(input));
    const expected = sequence[this.cursor];
    if (
      !expected ||
      url.href !== profile.origin + expected.path ||
      init?.method !== expected.method ||
      !init.signal
    ) {
      throw new Error("Unplanned local request");
    }
    const body = typeof init.body === "string" ? init.body : undefined;
    if (
      expected.method === "POST" &&
      (body === undefined || Buffer.byteLength(body) > maxBodyBytes)
    ) {
      throw new Error("Invalid request body");
    }
    this.cursor++;
    this.onDispatch(expected.path);
    return sendLocalRequest(url, expected.method, init.signal, body);
  };
}
