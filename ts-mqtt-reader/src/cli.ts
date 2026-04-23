import { MqttCredentials } from "./types";

export function parseCliCredentials(argv: string[]): MqttCredentials | undefined {
  const username = readFlag(argv, "--username");
  const password = readFlag(argv, "--password");

  if (username === undefined && password === undefined) {
    return undefined;
  }

  if (!username || !password) {
    throw new Error("Both --username and --password must be provided together.");
  }

  return {
    username,
    password
  };
}

function readFlag(argv: string[], flag: string): string | undefined {
  const index = argv.indexOf(flag);
  if (index === -1) {
    return undefined;
  }

  const next = argv[index + 1];
  if (!next || next.startsWith("--")) {
    throw new Error(`Missing value for ${flag}.`);
  }

  return next;
}

