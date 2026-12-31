import express from "express";
import { GatewayRouter } from "@friends/gateway";

const app = express();
const port = 3001;

app.use(express.json());

const gateway = new GatewayRouter();

gateway.register({
  method: "GET",
  path: "/api/health",
  access: "public",
  handler: () => ({
    statusCode: 200,
    body: {
      status: "ok",
      service: "FRIENDS API"
    }
  })
});

app.get("/api/health", async (_request, response) => {
  const result = await gateway.dispatch({
    method: "GET",
    path: "/api/health",
    identity: null
  });

  response.status(result.statusCode).json(result.body);
});

app.listen(port, "127.0.0.1", () => {
  console.log(`FRIENDS API listening on http://127.0.0.1:${port}`);
});