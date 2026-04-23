import { readFileSync } from "node:fs";
import path from "node:path";
import { AppConfig, MessageFilterCriteria } from "./types";

const DEFAULT_CONFIG_PATH = path.resolve(process.cwd(), "config/default.json");

export function loadConfig(configPath = process.env.MQTT_READER_CONFIG ?? DEFAULT_CONFIG_PATH): AppConfig {
  const raw = readFileSync(configPath, "utf-8");
  const parsed = JSON.parse(raw) as unknown;
  return validateConfig(parsed, configPath);
}

function validateConfig(value: unknown, source: string): AppConfig {
  if (!isRecord(value)) {
    throw new Error(`Config in ${source} must be a JSON object.`);
  }

  const { brokerUrl, topics, qos, clean, reconnectPeriodMs, connectTimeoutMs, filters } = value;

  if (typeof brokerUrl !== "string" || brokerUrl.length === 0) {
    throw new Error("config.brokerUrl must be a non-empty string.");
  }

  if (!Array.isArray(topics) || topics.length === 0 || topics.some((t) => typeof t !== "string" || t.length === 0)) {
    throw new Error("config.topics must be a non-empty array of strings.");
  }

  if (qos !== 0 && qos !== 1 && qos !== 2) {
    throw new Error("config.qos must be 0, 1, or 2.");
  }

  if (typeof clean !== "boolean") {
    throw new Error("config.clean must be a boolean.");
  }

  if (!isNonNegativeNumber(reconnectPeriodMs)) {
    throw new Error("config.reconnectPeriodMs must be a non-negative number.");
  }

  if (!isNonNegativeNumber(connectTimeoutMs)) {
    throw new Error("config.connectTimeoutMs must be a non-negative number.");
  }

  return {
    brokerUrl,
    topics,
    qos,
    clean,
    reconnectPeriodMs,
    connectTimeoutMs,
    filters: validateFilters(filters)
  };
}

function validateFilters(filters: unknown): MessageFilterCriteria | undefined {
  if (filters === undefined) {
    return undefined;
  }

  if (!isRecord(filters)) {
    throw new Error("config.filters must be an object when provided.");
  }

  const criteria: MessageFilterCriteria = {};

  if (filters.requiredFields !== undefined) {
    if (
      !Array.isArray(filters.requiredFields) ||
      filters.requiredFields.some((field) => typeof field !== "string" || field.length === 0)
    ) {
      throw new Error("config.filters.requiredFields must be an array of non-empty strings.");
    }
    criteria.requiredFields = filters.requiredFields;
  }

  if (filters.equals !== undefined) {
    if (!isRecord(filters.equals)) {
      throw new Error("config.filters.equals must be an object.");
    }

    for (const [key, value] of Object.entries(filters.equals)) {
      if (!isJsonPrimitive(value)) {
        throw new Error(`config.filters.equals.${key} must be a string, number, boolean, or null.`);
      }
    }

    criteria.equals = filters.equals as Record<string, string | number | boolean | null>;
  }

  if (filters.contains !== undefined) {
    if (!isRecord(filters.contains)) {
      throw new Error("config.filters.contains must be an object.");
    }

    for (const [key, value] of Object.entries(filters.contains)) {
      if (typeof value !== "string") {
        throw new Error(`config.filters.contains.${key} must be a string.`);
      }
    }

    criteria.contains = filters.contains as Record<string, string>;
  }

  return criteria;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isNonNegativeNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && value >= 0;
}

function isJsonPrimitive(value: unknown): value is string | number | boolean | null {
  return value === null || ["string", "number", "boolean"].includes(typeof value);
}

