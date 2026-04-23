import assert from "node:assert/strict";
import test from "node:test";
import { matchesCriteria, parseJsonPayload } from "../messageProcessor";

test("parseJsonPayload parses JSON object payload", () => {
  const payload = Buffer.from('{"type":"temperature","deviceId":"sensor-1"}', "utf-8");
  const parsed = parseJsonPayload(payload);

  assert.deepEqual(parsed, { type: "temperature", deviceId: "sensor-1" });
});

test("parseJsonPayload returns null on invalid JSON", () => {
  const payload = Buffer.from("{ invalid", "utf-8");
  assert.equal(parseJsonPayload(payload), null);
});

test("matchesCriteria evaluates required fields and equals filters", () => {
  const message = {
    type: "temperature",
    deviceId: "sensor-1",
    meta: {
      site: "office"
    }
  };

  assert.equal(
    matchesCriteria(message, {
      requiredFields: ["type", "meta.site"],
      equals: {
        type: "temperature",
        "meta.site": "office"
      }
    }),
    true
  );

  assert.equal(
    matchesCriteria(message, {
      requiredFields: ["missing.path"]
    }),
    false
  );
});

test("matchesCriteria evaluates contains filters", () => {
  const message = {
    content: {
      description: "Sensor reading from greenhouse"
    }
  };

  assert.equal(
    matchesCriteria(message, {
      contains: {
        "content.description": "greenhouse"
      }
    }),
    true
  );

  assert.equal(
    matchesCriteria(message, {
      contains: {
        "content.description": "warehouse"
      }
    }),
    false
  );
});

