import { parseCliCredentials } from "./cli";
import { loadConfig } from "./config";
import { createMessageLogHandler } from "./handlers";
import { createMqttClient, subscribeToTopics, wireMessageHandler } from "./mqttClient";
import { MqttCredentials } from "./types";
import { startWebServer } from "./webServer";
import open from "open";

async function main(): Promise<void> {
  const config = loadConfig();

  let credentials: MqttCredentials | undefined;
  try {
    credentials = parseCliCredentials(process.argv.slice(2));
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(message);
    process.exitCode = 1;
    return;
  }

  const { broadcast, port } = startWebServer(3000);

  const client = createMqttClient(config, credentials);

  client.on("connect", () => {
    console.log(`Connected to MQTT broker: ${config.brokerUrl}`);
    subscribeToTopics(client, config);
  });

  client.on("reconnect", () => {
    console.log("Reconnecting to MQTT broker...");
  });

  client.on("error", (error) => {
    console.error("MQTT client error:", error.message);
  });

  wireMessageHandler(client, createMessageLogHandler(config, broadcast));

  await open(`http://localhost:${port}`);
}

main();

