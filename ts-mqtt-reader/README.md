# ts-mqtt-reader

A small TypeScript Node.js app that connects to an MQTT broker, parses incoming payloads as JSON objects, and prints only messages that match configurable filters.

## Configuration

Edit `config/default.json`:

- `brokerUrl`: MQTT broker URL
- `topics`: topic list to subscribe to
- `qos`: MQTT QoS (0, 1, or 2)
- `clean`: clean session flag
- `reconnectPeriodMs`: reconnect delay in ms
- `connectTimeoutMs`: connect timeout in ms
- `filters.requiredFields`: dot-path fields that must exist
- `filters.equals`: exact dot-path key/value matches
- `filters.contains`: string contains checks

MQTT username/password are intentionally not stored in `config/default.json`; provide them with `--username` and `--password` when starting the app.

The reader parses JSON payloads only for topics containing the `json` segment (for example: `.../json/...`).
If the topic does not contain `json`, it logs and displays raw encodings: `payloadBase64`, `payloadHex`, and a best-effort `payloadUtf8` preview.

Example filter:

```json
"filters": {
  "requiredFields": ["type", "deviceId"],
  "equals": {
    "type": "temperature"
  },
  "contains": {
    "meta.source": "sensor"
  }
}
```

## Install and run

```bash
npm install
npm run dev
```

To connect with authentication, pass credentials at startup:

```bash
npm run dev -- --username YOUR_USER --password YOUR_PASSWORD
```

## Publish sample messages

Use the included harness in a second terminal:

```bash
npm run harness
```

## Build and test

```bash
npm run build
npm test
```

