import assert from "node:assert/strict";
import test from "node:test";
import { buildMqttConnectOptions } from "../mqttClient";
import { AppConfig } from "../types";

const baseConfig: AppConfig = {
  brokerUrl: "mqtt://localhost:1883",
  topics: ["demo/topic"],
  qos: 0,
  clean: true,
  reconnectPeriodMs: 1000,
  connectTimeoutMs: 30000
};

test("buildMqttConnectOptions does not include auth when credentials are omitted", () => {
  const options = buildMqttConnectOptions(baseConfig);

  assert.equal(options.clean, true);
  assert.equal(options.reconnectPeriod, 1000);
  assert.equal(options.connectTimeout, 30000);
  assert.equal(options.username, undefined);
  assert.equal(options.password, undefined);
});

test("buildMqttConnectOptions includes username and password when provided", () => {
  const options = buildMqttConnectOptions(baseConfig, {
    username: "alice",
    password: "secret"
  });

  assert.equal(options.username, "alice");
  assert.equal(options.password, "secret");
});

