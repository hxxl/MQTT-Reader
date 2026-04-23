import { JsonObject, MessageFilterCriteria } from "./types";

export function parseJsonPayload(payload: Buffer): JsonObject | null {
  try {
    const parsed = JSON.parse(payload.toString("utf-8")) as unknown;
    return isJsonObject(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export function matchesCriteria(message: JsonObject, criteria?: MessageFilterCriteria): boolean {
  if (!criteria) {
    return true;
  }

  if (criteria.requiredFields && !criteria.requiredFields.every((path) => getPathValue(message, path) !== undefined)) {
    return false;
  }

  if (criteria.equals) {
    for (const [path, expected] of Object.entries(criteria.equals)) {
      if (getPathValue(message, path) !== expected) {
        return false;
      }
    }
  }

  if (criteria.contains) {
    for (const [path, expectedPart] of Object.entries(criteria.contains)) {
      const actual = getPathValue(message, path);
      if (typeof actual !== "string" || !actual.includes(expectedPart)) {
        return false;
      }
    }
  }

  return true;
}

function getPathValue(message: JsonObject, pathExpression: string): unknown {
  const pathSegments = pathExpression.split(".").filter(Boolean);

  let current: unknown = message;
  for (const segment of pathSegments) {
    if (!isJsonObject(current)) {
      return undefined;
    }
    current = current[segment];
  }

  return current;
}

function isJsonObject(value: unknown): value is JsonObject {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

