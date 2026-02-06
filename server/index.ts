import "dotenv/config";
import express from "express";
import cors from "cors";
import { handleDemo } from "./routes/demo";

export function createServer() {
  const app = express();

  // Middleware
  app.use(cors());
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Example API routes
  app.get("/api/ping", (_req, res) => {
    const ping = process.env.PING_MESSAGE ?? "ping";
    res.json({ message: ping });
  });

  app.get("/api/demo", handleDemo);

  // Proxy route for external API to bypass CORS
  app.use("/api/external", async (req, res) => {
    // Extract the path after /api/external
    let path = req.url.startsWith("/") ? req.url.substring(1) : req.url;

    // Remove query strings from path if any (they will be added back or handled by fetch)
    path = path.split("?")[0];

    // Remove redundant 'api/' if it exists (e.g. /api/external/api/courses)
    if (path.startsWith("api/")) {
      path = path.substring(4);
    }

    const targetUrl = `https://anansiai.com/dotnet-api/api/${path}`;
    console.log(`Proxying ${req.method} request to: ${targetUrl}`);

    try {
      const fetchOptions: RequestInit = {
        method: req.method,
        headers: {
          "Content-Type": "application/json",
          ...(req.headers.authorization ? { "Authorization": req.headers.authorization } : {}),
        },
      };

      if (["POST", "PUT", "PATCH"].includes(req.method) && req.body && Object.keys(req.body).length > 0) {
      fetchOptions.body = JSON.stringify(req.body);
      console.log(`Proxying ${req.method} body:`, fetchOptions.body);
    }

      const response = await fetch(targetUrl, fetchOptions);
      console.log(`Proxy response from ${targetUrl}: ${response.status} ${response.statusText}`);

      const contentType = response.headers.get("content-type");
      const data = contentType?.includes("application/json")
        ? await response.json()
        : await response.text();

      console.log(`Proxy response data from ${targetUrl}:`, JSON.stringify(data).substring(0, 200));

      if (!response.ok) {
        console.error(`Proxy error response from ${targetUrl}:`, data);
      }

      res.status(response.status).send(data);
    } catch (error) {
      console.error("Proxy error:", error);
      res.status(500).json({
        error: "Failed to proxy request",
        details: error instanceof Error ? error.message : String(error),
        targetUrl
      });
    }
  });

  return app;
}
