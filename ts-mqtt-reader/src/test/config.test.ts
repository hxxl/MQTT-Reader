import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { loadConfig } from "../config";

test("loadConfig loads and validates a config file", () => {
  const tempDir = mkdtempSync(path.join(os.tmpdir(), "mqtt-reader-"));
  const configPath = path.join(tempDir, "config.json");

  writeFileSync(
    configPath,
    JSON.stringify({
      brokerUrl: "mqtt://localhost:1883",
      topics: ["demo/topic"],
      qos: 1,
      clean: true,
      reconnectPeriodMs: 200,
      connectTimeoutMs: 1000,
      filters: {
        requiredFields: ["type"],
        equals: {
          type: "temperature"
        }
      }
    })
  );

  const config = loadConfig(configPath);

  assert.equal(config.brokerUrl, "mqtt://localhost:1883");
  assert.equal(config.qos, 1);
  assert.deepEqual(config.topics, ["demo/topic"]);
  assert.deepEqual(config.filters?.requiredFields, ["type"]);
});

test("loadConfig throws for invalid qos", () => {
  const tempDir = mkdtempSync(path.join(os.tmpdir(), "mqtt-reader-"));
  const configPath = path.join(tempDir, "config.json");

  writeFileSync(
    configPath,
    JSON.stringify({
      brokerUrl: "mqtt://localhost:1883",
      topics: ["demo/topic"],
      qos: 9,
      clean: true,
      reconnectPeriodMs: 200,
      connectTimeoutMs: 1000
    })
  );

  assert.throws(() => loadConfig(configPath), /config.qos must be 0, 1, or 2/);
});

