import assert from "node:assert/strict";
import test from "node:test";
import { parseCliCredentials } from "../cli";

test("parseCliCredentials returns undefined when no auth flags are set", () => {
  assert.equal(parseCliCredentials([]), undefined);
});

test("parseCliCredentials parses username and password", () => {
  assert.deepEqual(parseCliCredentials(["--username", "alice", "--password", "secret"]), {
    username: "alice",
    password: "secret"
  });
});

test("parseCliCredentials throws when one of the auth flags is missing", () => {
  assert.throws(() => parseCliCredentials(["--username", "alice"]), /Both --username and --password/);
  assert.throws(() => parseCliCredentials(["--password", "secret"]), /Both --username and --password/);
});

test("parseCliCredentials throws when a flag has no value", () => {
  assert.throws(() => parseCliCredentials(["--username", "--password", "secret"]), /Missing value for --username/);
});

