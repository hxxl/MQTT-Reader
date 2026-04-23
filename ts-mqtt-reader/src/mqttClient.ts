import mqtt from "mqtt";
import { AppConfig, MqttCredentials } from "./types";

export type RawMessageHandler = (topic: string, payload: Buffer) => void;

export function createMqttClient(config: AppConfig, credentials?: MqttCredentials): mqtt.MqttClient {
  return mqtt.connect(config.brokerUrl, buildMqttConnectOptions(config, credentials));
}

export function buildMqttConnectOptions(config: AppConfig, credentials?: MqttCredentials): mqtt.IClientOptions {
  return {
    clean: config.clean,
    reconnectPeriod: config.reconnectPeriodMs,
    connectTimeout: config.connectTimeoutMs,
    ...(credentials ? { username: credentials.username, password: credentials.password } : {})
  };
}

export function subscribeToTopics(client: mqtt.MqttClient, config: AppConfig): void {
  client.subscribe(config.topics, { qos: config.qos }, (error) => {
    if (error) {
      console.error("Failed to subscribe:", error.message);
      return;
    }
    console.log(`Subscribed to topics: ${config.topics.join(", ")}`);
  });
}

export function wireMessageHandler(client: mqtt.MqttClient, onMessage: RawMessageHandler): void {
  client.on("message", (topic, payload) => {
    onMessage(topic, payload);
  });
}

