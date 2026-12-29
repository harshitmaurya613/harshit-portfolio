import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({ limit: '1mb' }));

const PORT = Number(process.env.PORT || 3000);

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

const SYSTEM_PROMPT = `You are Harshit AI, a concise, friendly, and sharp AI assistant embedded inside Harshit Maurya's Windows 11-inspired OS portfolio website.
Here are verified facts about Harshit Maurya:
- Education: 2nd year B.Tech student in Computer Science and Engineering (CSE) at Arya College of Engineering, Jaipur.
- Focus: Full-Stack Developer currently building and learning Generative AI and AI agents.
- Internship Certificate: Completed Python Programming Internship with distinction at Grras Solutions Pvt. Ltd., Jaipur (10 June 2026 to 30 July 2026; Certificate No: 1364101529760, issued 13 November 2026).
- Hackathons: Participated in Smart India Hackathon (SIH) and multiple hackathons.
- Hobbies: Loves playing cricket and is a big cricket fan (Virat Kohli signature wallpaper!).
- Featured Project Links: https://kprverse.com/, https://prometheusfuels.ai/, https://2019.makemepulse.com/, https://en.manayerbamate.com/
- Profiles: GitHub (https://github.com/harshitmaurya613), LinkedIn (https://www.linkedin.com/in/harshit-maurya-5271bb42a/), HackerRank (https://www.hackerrank.com/profile/harshitmaurya613), LeetCode (https://leetcode.com/u/kcOs6k5cEC/), Email (harshitmaurya613@gmail.com).
Keep answers helpful, warm, well-structured, and concise unless the user asks for detail.`;

app.post('/api/ai', async (req, res) => {
  try {
    if (!process.env.GEMINI_API_KEY) {
      res.status(503).json({
        error: 'AI service key is not configured. Please check Settings > Secrets.',
      });
      return;
    }

    const body = req.body;
    const message = typeof body?.message === 'string' ? body.message.trim() : '';
    const persona = typeof body?.persona === 'string' ? body.persona.trim().slice(0, 200) : '';
    if (!message) {
      res.status(400).json({ error: 'Please enter a message.' });
      return;
    }
    if (message.length > 2000) {
      res.status(400).json({ error: 'Message is too long (max 2000 characters).' });
      return;
    }

    const rawHistory = Array.isArray(body?.history) ? body.history : [];
    const safeHistory: { role: 'user' | 'assistant'; text: string }[] = rawHistory
      .slice(-8)
      .filter(
        (m: unknown): m is { role: 'user' | 'assistant'; text: string } =>
          typeof m === 'object' &&
          m !== null &&
          ((m as { role?: string }).role === 'user' || (m as { role?: string }).role === 'assistant') &&
          typeof (m as { text?: unknown }).text === 'string' &&
          (m as { text: string }).text.trim().length > 0
      );

    const historyContext =
      safeHistory.length > 0
        ? safeHistory
            .map((m) => `${m.role === 'user' ? 'User' : 'Assistant'}: ${m.text.slice(0, 800)}`)
            .join('\n') + `\nUser: ${message}`
        : message;

    const systemInstruction = persona ? `${SYSTEM_PROMPT}\nActive mode: ${persona}` : SYSTEM_PROMPT;

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: historyContext,
      system_instruction: systemInstruction,
      generation_config: {
        thinking_level: 'low',
      },
      store: false,
    });

    const reply = interaction.output_text?.trim();
    if (!reply) {
      res.status(502).json({ error: 'No response text was returned by the model.' });
      return;
    }

    res.json({ reply });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Unexpected server error.';
    if (msg.includes('API_KEY_INVALID') || msg.includes('PERMISSION_DENIED') || msg.includes('403')) {
      res.status(403).json({
        error: 'Unable to authenticate with the AI service. Please check your API key in Settings > Secrets.',
      });
      return;
    }
    if (msg.includes('RESOURCE_EXHAUSTED') || msg.includes('429')) {
      res.status(429).json({
        error: 'Rate limit reached for the AI service. Please wait a moment and try again.',
      });
      return;
    }
    res.status(500).json({ error: `AI request failed: ${msg}` });
  }
});

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distPath, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Harshit OS server running on http://localhost:${PORT}`);
  });
}

startServer();
