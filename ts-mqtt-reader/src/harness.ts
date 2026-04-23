import mqtt from "mqtt";
import { loadConfig } from "./config";

const config = loadConfig();
const topic = config.topics[0];

const client = mqtt.connect(config.brokerUrl);

client.on("connect", () => {
  const messages = [
    { type: "temperature", deviceId: "sensor-01", value: 21.4, unit: "C" },
    { type: "humidity", deviceId: "sensor-01", value: 58, unit: "%" },
    { type: "temperature", deviceId: "sensor-02", value: 22.1, unit: "C" }
  ];

  for (const message of messages) {
    client.publish(topic, JSON.stringify(message), { qos: config.qos });
    console.log(`Published to ${topic}:`, message);
  }

  setTimeout(() => client.end(true), 300);
});

