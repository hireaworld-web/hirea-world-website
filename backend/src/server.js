import express from "express";
import cors from "cors";
import apiRouter from "./routes/api.js";

const app = express();
const PORT = Number(process.env.PORT || 5050);

app.use(
  cors({
    origin: process.env.CORS_ORIGIN || ["http://localhost:3000", "http://127.0.0.1:3000"],
    methods: ["GET", "POST", "OPTIONS"],
  })
);
app.use(express.json({ limit: "15mb" }));

app.get("/", (_req, res) => {
  res.json({
    name: "hiréa WORLD — Node.js API",
    status: "running",
    endpoints: [
      "GET /api/health",
      "GET /api/brand",
      "GET /api/collections",
      "GET /api/collections/:slug",
      "GET /api/contact",
      "POST /api/contact",
      "POST /api/newsletter",
    ],
  });
});

app.use("/api", apiRouter);

app.use((err, _req, res, _next) => {
  console.error("[hiréa API error]", err);
  res.status(500).json({
    ok: false,
    error: "Internal server error",
  });
});

app.listen(PORT, () => {
  console.log(`hiréa Node.js API running on http://localhost:${PORT}`);
});
