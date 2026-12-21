import assert from "node:assert/strict";
import test from "node:test";
import { OllamaTransportFailureError } from "./ollama-transport-failure.error.js";

test("transport failures retain classification and endpoint", () => {
  const error = new OllamaTransportFailureError("transport", "/api/embed");
  assert.equal(error.code, "OLLAMA_TRANSPORT_FAILURE");
  assert.equal(error.failureKind, "transport");
  assert.ok(error.message.includes("/api/embed") && Object.isFrozen(error));
});
