export type JsonPrimitive = string | number | boolean | null;

export type JsonValue = JsonPrimitive | JsonObject | JsonValue[];

export type JsonObject = {
  [key: string]: JsonValue;
};

export type MessageFilterCriteria = {
  requiredFields?: string[];
  equals?: Record<string, JsonPrimitive>;
  contains?: Record<string, string>;
};

export type AppConfig = {
  brokerUrl: string;
  topics: string[];
  qos: 0 | 1 | 2;
  clean: boolean;
  reconnectPeriodMs: number;
  connectTimeoutMs: number;
  filters?: MessageFilterCriteria;
};

export type MqttCredentials = {
  username: string;
  password: string;
};

