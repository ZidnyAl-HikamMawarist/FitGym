import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", message: "FitQuest API is running" });
  });

  // Mock API for future mobile integration (Flutter)
  app.get("/api/workout", (req, res) => {
    res.json([
      { id: "pushup", name: "Push Up", xp: 50, duration: 30, category: "Chest" },
      { id: "situp", name: "Sit Up", xp: 50, duration: 30, category: "Abs" },
      { id: "squat", name: "Squat", xp: 50, duration: 30, category: "Legs" },
      { id: "plank", name: "Plank", xp: 100, duration: 60, category: "Core" },
    ]);
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`FitQuest Server running on http://localhost:${PORT}`);
  });
}

startServer();
