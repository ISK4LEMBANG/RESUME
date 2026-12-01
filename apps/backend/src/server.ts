import express, { type Request, type Response, type NextFunction } from "express";
import portfolioRouter from "./route/portfolio";

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json());

app.get("/health", (_req: Request, res: Response) => {
  res.json({ status: "ok" });
});


app.use("/api/portfolio", portfolioRouter);


// Express 5 forwards errors from async handlers automatically
app.get("/boom", async (_req: Request, _res: Response) => {
  throw new Error("Something broke");
});

// 404 handler
app.use((_req: Request, res: Response) => {
  res.status(404).json({ error: "Not found" });
});

// Error handler (must have 4 args)
app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error(err);
  res.status(500).json({ error: "Internal server error" });
});

const server = app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

process.on("SIGTERM", () => server.close());