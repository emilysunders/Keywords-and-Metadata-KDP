import express from 'express';
import cors from 'cors';
import path from 'path';
import { createServer as createViteServer } from 'vite';

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(cors());
  app.use(express.json());

  // NVIDIA API config
  const NVIDIA_API_KEY = process.env.NVIDIA_API_KEY || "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";
  const NVIDIA_API_URL = "https://integrate.api.nvidia.com/v1/chat/completions";

  app.post('/api/analyze', async (req, res) => {
    try {
      const { prompt, model } = req.body;

      const payload = {
        model: model || "google/gemma-2-9b-it", // A solid default text model available on NVIDIA NIM
        messages: [{ role: "user", content: prompt }],
        max_tokens: 4096,
        temperature: 0.7,
        top_p: 0.95,
        stream: false,
      };

      const response = await fetch(NVIDIA_API_URL, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${NVIDIA_API_KEY}`,
          'Accept': 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error("NVIDIA API Error:", errorText);
        return res.status(response.status).json({ error: 'NVIDIA API failed', details: errorText });
      }

      const data = await response.json();
      res.json(data);
    } catch (error: any) {
      console.error("Server Error:", error);
      res.status(500).json({ error: 'Internal Server Error', message: error.message });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
