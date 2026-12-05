import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";

import { env } from "./config/env.js";
import authRoutes from "./routes/auth.js";

const app = express();

app.use(express.json({ limit: "10kb" }));
app.use(cookieParser());
app.use(
  cors({
    origin: env.CLIENT_URL,
    credentials: true,
  }),
);

app.use("/api/auth", authRoutes);

// 404 + error handler (penting untuk asyncHandler)
app.use((_req, res) => res.status(404).json({ message: "Not found" }));
app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error(err);
  res.status(err.status || 500).json({ message: "Internal server error" });
});

app.listen(env.PORT, () => {
  console.info(`server running at port: ${env.PORT}`);
});
