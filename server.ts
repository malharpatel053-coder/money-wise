import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import { createServer } from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface CoachPayload {
  goalTitle?: string;
  goalTarget?: number;
  goalRemaining?: number;
  daysRemaining?: number;
  totalIn?: number;
  totalOut?: number;
  balance?: number;
  thisWeekOut?: number;
  monthlyLimit?: number;
  thisMonthOut?: number;
  noSpendStreak?: number;
  topCategories?: Array<{ category: string; amount: number; percentage: number }>;
  question?: string;
}

async function startServer(): Promise<void> {
  const app = express();
  const httpServer = createServer(app);
  app.use(express.json({ limit: '100kb' }));

  app.post('/api/coach', async (req: Request, res: Response) => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      res.status(503).json({
        error:
          'AI Money Coach requires a GEMINI_API_KEY configured in Settings > Secrets. All core MoneyWise tracking, charts, and smart alerts continue to work offline in your browser.',
      });
      return;
    }

    const body = (req.body ?? {}) as CoachPayload;
    if (typeof body.balance !== 'number' || typeof body.totalOut !== 'number') {
      res.status(400).json({ error: 'Invalid financial summary payload.' });
      return;
    }

    const topCatText = Array.isArray(body.topCategories) && body.topCategories.length > 0
      ? body.topCategories
          .slice(0, 4)
          .map((c) => `${c.category}: ₹${c.amount} (${c.percentage}%)`)
          .join(', ')
      : 'No expenses recorded yet';

    const promptText = [
      `Student Pocket Money Snapshot (values in INR ₹):`,
      `- Total received: ₹${body.totalIn ?? 0}`,
      `- Total spent: ₹${body.totalOut ?? 0}`,
      `- Current balance: ₹${body.balance ?? 0}`,
      `- Spent in last 7 days: ₹${body.thisWeekOut ?? 0}`,
      `- This month spent: ₹${body.thisMonthOut ?? 0} (Monthly budget limit: ₹${body.monthlyLimit ?? 0})`,
      `- No-spend streak: ${body.noSpendStreak ?? 0} day(s)`,
      `- Top spending categories: ${topCatText}`,
      `- Savings goal: "${body.goalTitle ?? 'Savings Goal'}" — target ₹${body.goalTarget ?? 0}, remaining needed ₹${body.goalRemaining ?? 0}, days left: ${body.daysRemaining ?? 0}`,
      body.question ? `- Student question: ${String(body.question).slice(0, 240)}` : '',
      `Provide practical, encouraging student-friendly next steps grounded strictly in these numbers.`,
    ]
      .filter(Boolean)
      .join('\n');

    try {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
      });

      const interaction = await ai.interactions.create({
        model: 'gemini-4-hydrogen',
        input: promptText,
        system_instruction:
          'You are MoneyWise Coach, a practical financial literacy mentor for school and college students in India. Give concise, specific, encouraging advice in INR (₹). Never invent numbers not provided in the snapshot.',
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              headline: {
                type: 'string',
                description: 'One-sentence summary of their current savings momentum.',
              },
              tips: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    title: { type: 'string' },
                    action: { type: 'string' },
                  },
                  required: ['title', 'action'],
                },
                description: '3 practical, actionable next steps tailored to their spending and goal.',
              },
            },
            required: ['headline', 'tips'],
          },
        },
      });

      const raw = interaction.output_text?.trim();
      if (!raw) {
        res.status(502).json({ error: 'Coach returned an empty response. Please try again.' });
        return;
      }

      const parsed = JSON.parse(raw);
      res.json(parsed);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unable to reach AI Money Coach right now.';
      res.status(502).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: { server: httpServer },
        ws: { server: httpServer },
        hmr: process.env.DISABLE_HMR === 'true' ? false : { server: httpServer },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const port = Number(process.env.PORT) || 3000;
  httpServer.listen(port, '0.0.0.0', () => {
    console.log(`MoneyWise server running on http://0.0.0.0:${port}`);
  });
}

startServer();
