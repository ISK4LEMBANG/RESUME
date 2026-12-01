import { Router } from "express";
import { readFile } from "node:fs/promises";
import path from "node:path";
import type { PortfolioData } from "../../../../packages/shared/types/portfolio";

const router = Router();

// "npm run dev" runs from backend/, so this resolves to frontend/public/data/portfolio.json
const DATA_FILE = path.resolve(process.cwd(), "../frontend/public/data/portfolio.json");

router.get("/", async (_req, res) => {
  const raw = await readFile(DATA_FILE, "utf-8");
  const data = JSON.parse(raw) as PortfolioData;
  res.json(data);
});

export default router;