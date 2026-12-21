import assert from "node:assert/strict";
import { EventEmitter } from "node:events";

import http from "node:http";
import { syncBuiltinESMExports } from "node:module";
import test from "node:test";
import { profile } from "../../profile.js";
import { sendLocalRequest } from "./send-local-request.js";

test("collects response chunks in order and rejects HTTP and size failures without sockets", async (t) => {
  const receive = (statusCode: number, parts: Buffer[]) => {
    const incoming = Object.assign(new EventEmitter(), {
      statusCode,
      destroy(error?: Error) {
        if (error) incoming.emit("error", error);
      },
    });
    t.mock.method(
      http,
      "request",
      (_url: URL, options: http.RequestOptions, accept: (reply: typeof incoming) => void) => {
        assert.equal(options.agent, false);
        return Object.assign(new EventEmitter(), {
          end() {
            accept(incoming);
            if (statusCode !== 200) return;
            for (const part of parts) incoming.emit("data", part);
            incoming.emit("end");
          },
        });
      },
    );
    syncBuiltinESMExports();
    return sendLocalRequest(
      new URL("http://fixture.invalid"),
      "GET",
      new AbortController().signal,
      undefined,
    );
  };
  try {
    const response = await receive(200, [Buffer.from("one"), Buffer.from("two")]);
    assert.equal(await response.text(), "onetwo");
    await assert.rejects(receive(503, []), /HTTP 503/);
    await assert.rejects(
      receive(200, [Buffer.alloc(profile.responseBytes + 1)]),
      /Response too large/,
    );
  } finally {
    t.mock.restoreAll();
    syncBuiltinESMExports();
  }
});
