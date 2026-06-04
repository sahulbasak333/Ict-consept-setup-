import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { registerUser, loginUser, getSavedSignals, createSignalDB } from "./server/db.ts";
import { analyzeTradingChart } from "./server/ai.ts";

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Express 4 JSON parsing with 10mb limit for base64 image charts
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));

  // Auth: Register
  app.post("/api/auth/register", (req, res) => {
    const { email, username, password } = req.body;
    if (!email || !username || !password) {
      return res.status(400).json({ error: "All fields are required" });
    }
    const result = registerUser(email, username, password);
    if (!result.success) {
      return res.status(400).json({ error: result.error });
    }
    return res.json({ user: result.user });
  });

  // Auth: Login
  app.post("/api/auth/login", (req, res) => {
    const { emailOrUsername, password } = req.body;
    if (!emailOrUsername || !password) {
      return res.status(400).json({ error: "Email/Username and password are required" });
    }
    const result = loginUser(emailOrUsername, password);
    if (!result.success) {
      return res.status(400).json({ error: result.error });
    }
    return res.json({ user: result.user });
  });

  // Get active signals log
  app.get("/api/signals", (req, res) => {
    const signals = getSavedSignals();
    res.json(signals);
  });

  // Analyze Chart & Generate Trading Signal Endpoint
  app.post("/api/signals/analyze", async (req, res) => {
    try {
      const { image, mimeType, pairHint, timeframeHint, userId, username } = req.body;

      if (!image) {
        return res.status(400).json({ error: "Chart screenshot image is required for analysis." });
      }

      const activeMime = mimeType || "image/png";
      
      // Analyze using Google Gemini Vision API
      const aiResult = await analyzeTradingChart(image, activeMime, pairHint, timeframeHint);

      // Save generated signal into database
      const createdSignal = createSignalDB({
        pairName: aiResult.pairName,
        timeframe: aiResult.timeframe,
        direction: aiResult.direction,
        entryPrice: aiResult.entryPrice,
        stopLoss: aiResult.stopLoss,
        takeProfit1: aiResult.takeProfit1,
        takeProfit2: aiResult.takeProfit2,
        riskRewardRatio: aiResult.riskRewardRatio,
        confidenceScore: aiResult.confidenceScore,
        smcReason: aiResult.smcReason,
        ictReason: aiResult.ictReason,
        marketStructure: aiResult.marketStructure,
        createdBy: username || "Guest_Analyst",
        imageUrl: image // Store base64 so users can see exactly which chart they uploaded!
      });

      return res.json(createdSignal);
    } catch (err: any) {
      console.error("Analysis route error:", err);
      return res.status(500).json({ 
        error: "Failed to analyze layout. Details: " + (err instanceof Error ? err.message : String(err)) 
      });
    }
  });

  // Serve Vite development assets or static built client
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Production statics
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Smart ICT Signal Pro Server live at http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((error) => {
  console.error("Failed to start full-stack server:", error);
});
