import express from "express";
import { createServer } from "node:http";
import path from "node:path";
import { WebSocket, WebSocketServer } from "ws";

export type BroadcastFn = (event: MqttBrowserEvent) => void;

export type MqttBrowserEvent =
  | { kind: "json"; topic: string; receivedAt: string; message: unknown }
  | {
      kind: "raw";
      topic: string;
      receivedAt: string;
      payloadUtf8: string;
      payloadBase64: string;
      payloadHex: string;
    };

export type WebServerHandle = {
  broadcast: BroadcastFn;
  port: number;
  close: () => void;
};

export function startWebServer(port = 3000): WebServerHandle {
  const app = express();

  // In dev (tsx) __dirname points to src/, in prod it points to dist/ — both contain public/
  const publicDir = path.join(__dirname, "public");
  app.use(express.static(publicDir));

  const httpServer = createServer(app);
  const wss = new WebSocketServer({ server: httpServer });

  const clients = new Set<WebSocket>();

  wss.on("connection", (ws) => {
    clients.add(ws);
    ws.on("close", () => clients.delete(ws));
  });

  httpServer.listen(port, () => {
    console.log(`Web UI available at http://localhost:${port}`);
  });

  const broadcast: BroadcastFn = (event) => {
    const data = JSON.stringify(event);
    for (const client of clients) {
      if (client.readyState === WebSocket.OPEN) {
        client.send(data);
      }
    }
  };

  return {
    broadcast,
    port,
    close: () => httpServer.close()
  };
}

