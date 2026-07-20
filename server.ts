import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  app.use(express.json());

  // Copilot AI Assistant Route (Gemini)
  app.post('/api/copilot', async (req, res) => {
    try {
      const { message, history } = req.body;
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        return res.status(500).json({ error: 'GEMINI_API_KEY is not configured in secrets.' });
      }

      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          }
        }
      });

      // Map chat history to correct parts/role format
      let contents: any[] = [];
      if (history && Array.isArray(history)) {
        contents = history.map((h: any) => ({
          role: h.role === 'user' ? 'user' : 'model',
          parts: [{ text: h.text }]
        }));
      }
      contents.push({ role: 'user', parts: [{ text: message }] });

      const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents,
        config: {
          systemInstruction: 'You are Copilot, a highly intelligent and friendly AI assistant integrated into a high-fidelity Windows 11 Desktop Web Simulator. The simulator is beautifully designed with glassmorphic cards, draggable windows, an interactive system dashboard, a virtual file explorer, Notepad, calculator, settings, weather forecasting, and minesweeper. Provide helpful, structured, and engaging answers. You can help users with programming, brainstorming, general facts, or simulating desktop features. Be supportive and maintain the fantasy of being an operating system agent.',
        }
      });

      res.json({ text: response.text });
    } catch (err: any) {
      console.error('Error with Gemini API:', err);
      res.status(500).json({ error: err.message || 'Error communicating with Gemini' });
    }
  });

  if (process.env.NODE_ENV === 'production') {
    app.use(express.static(path.join(__dirname, 'dist')));
    app.get('*', (req, res) => {
      res.sendFile(path.join(__dirname, 'dist', 'index.html'));
    });
  } else {
    // Integrate Vite in development mode
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  const port = 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`Windows Desktop Simulator running at http://localhost:${port}`);
  });
}

startServer();
