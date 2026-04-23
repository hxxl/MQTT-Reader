import { matchesCriteria, parseJsonPayload } from "./messageProcessor";
import { AppConfig, JsonObject } from "./types";
import { BroadcastFn } from "./webServer";

export function createMessageLogHandler(config: AppConfig, broadcast?: BroadcastFn) {
  return (topic: string, payload: Buffer): void => {
    const receivedAt = new Date().toISOString();
    const shouldParseJson = hasTopicSegment(topic, "json");
    const parsed = shouldParseJson ? parseJsonPayload(payload) : null;

    if (!parsed) {
      const rawPayload = createRawPayloadEvent(topic, payload, receivedAt);
      logRawPayload(rawPayload);
      broadcast?.(rawPayload);
      return;
    }

    if (!matchesCriteria(parsed, config.filters)) {
      return;
    }

    logMessage(topic, parsed, receivedAt);
    broadcast?.({ kind: "json", topic, receivedAt, message: parsed });
  };
}

function hasTopicSegment(topic: string, segment: string): boolean {
  return topic.split("/").includes(segment);
}

function createRawPayloadEvent(topic: string, payload: Buffer, receivedAt: string) {
  return {
    kind: "raw" as const,
    topic,
    receivedAt,
    payloadUtf8: payload.toString("utf-8"),
    payloadBase64: payload.toString("base64"),
    payloadHex: payload.toString("hex")
  };
}

function logRawPayload(rawPayload: ReturnType<typeof createRawPayloadEvent>): void {
  console.log(
    JSON.stringify(
      rawPayload,
      null,
      2
    )
  );
}

function logMessage(topic: string, message: JsonObject, receivedAt: string): void {
  console.log(
    JSON.stringify(
      {
        topic,
        receivedAt,
        message
      },
      null,
      2
    )
  );
}

