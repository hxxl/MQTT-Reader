import assert from "node:assert/strict";
import test from "node:test";
import { createMessageLogHandler } from "../handlers";
import { AppConfig } from "../types";

const baseConfig: AppConfig = {
  brokerUrl: "mqtt://localhost:1883",
  topics: ["msh/#"],
  qos: 0,
  clean: true,
  reconnectPeriodMs: 1000,
  connectTimeoutMs: 30000,
  filters: {
    equals: {
      type: "telemetry"
    }
  }
};

test("handler parses and logs JSON when topic contains json segment", () => {
  const logs: string[] = [];
  const originalConsoleLog = console.log;
  console.log = (value?: unknown) => logs.push(String(value));

  try {
    const handler = createMessageLogHandler(baseConfig);
    const payload = Buffer.from('{"type":"telemetry","deviceId":"sensor-1"}', "utf-8");

    handler("msh/EU_868/2/json/LongFast/!6c6983f8", payload);

    assert.equal(logs.length, 1);
    const logged = JSON.parse(logs[0]) as { message?: { type?: string } };
    assert.equal(logged.message?.type, "telemetry");
  } finally {
    console.log = originalConsoleLog;
  }
});

test("handler logs raw encoded payload when topic is not json", () => {
  const logs: string[] = [];
  const originalConsoleLog = console.log;
  console.log = (value?: unknown) => logs.push(String(value));

  try {
    const handler = createMessageLogHandler(baseConfig);
    const payload = Buffer.from('{"type":"telemetry","deviceId":"sensor-1"}', "utf-8");

    handler("msh/EU_868/2/e/LongFast/!6c6983f8", payload);

    assert.equal(logs.length, 1);
    const logged = JSON.parse(logs[0]) as { kind?: string; payloadBase64?: string; payloadHex?: string };
    assert.equal(logged.kind, "raw");
    assert.equal(typeof logged.payloadBase64, "string");
    assert.equal(typeof logged.payloadHex, "string");
  } finally {
    console.log = originalConsoleLog;
  }
});

