import test from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";

test("local server serves the page and its assets", { timeout: 15000 }, async () => {
  const server = spawn(process.execPath, ["server.mjs"], {
    cwd: new URL("../", import.meta.url),
    env: { ...process.env, PORT: "0" },
    stdio: ["ignore", "pipe", "pipe"]
  });
  try {
    const [output] = await once(server.stdout, "data");
    const url = output.toString().match(/http:\/\/127\.0\.0\.1:\d+/)?.[0];
    assert.ok(url, "server reports its local address");
    for (const [path, type] of [["/", "text/html"], ["/styles.css", "text/css"],
      ["/src/app.js", "text/javascript"], ["/src/checker.js", "text/javascript"]]) {
      const response = await fetch(url + path);
      assert.equal(response.status, 200, path);
      assert.ok(response.headers.get("content-type").startsWith(type), path);
      assert.ok((await response.text()).length > 0, path);
    }
  } finally {
    server.kill();
  }
});
