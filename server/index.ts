import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  BATTLE_COOLDOWN_SECONDS,
  BattleRequest,
  PRE_SAVED_EXAMPLE_RESULT,
  USER_ROLES,
  validateHookText,
} from '../shared/types.ts';
import { runHookBattle } from './gemini.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

const app = express();
app.use(express.json({ limit: '32kb' }));

// Simple per-IP cooldown map to reinforce the 5-second battle cooldown server-side
const lastBattleByIp = new Map<string, number>();

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    configured: Boolean(
      process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'your_gemini_api_key_here'
    ),
  });
});

app.post('/api/battle', async (req, res) => {
  const body = req.body as Partial<BattleRequest> | undefined;
  if (!body) {
    res.status(400).json({ error: 'Missing request payload.' });
    return;
  }

  const role = body.role;
  const brandName = typeof body.brandName === 'string' ? body.brandName.trim() : '';
  const offer = typeof body.offer === 'string' ? body.offer.trim() : '';
  const playerHook = typeof body.playerHook === 'string' ? body.playerHook.trim() : '';
  const isExample = Boolean(body.isExample);

  if (!role || !USER_ROLES.includes(role)) {
    res.status(400).json({ error: 'Please choose who you are (Marketer, Creator, Developer, or Founder).' });
    return;
  }
  if (!brandName || brandName.length > 80) {
    res.status(400).json({ error: 'Please enter a valid brand or project name.' });
    return;
  }
  if (!offer || offer.length > 220) {
    res.status(400).json({ error: 'Please describe what you offer in one short line.' });
    return;
  }

  const hookCheck = validateHookText(playerHook);
  if (!hookCheck.valid) {
    res.status(400).json({ error: hookCheck.reason || 'Please write a valid hook first.' });
    return;
  }

  // Enforce 5-second cooldown for non-example battles
  const clientIp = req.ip || 'local';
  const now = Date.now();
  const lastAt = lastBattleByIp.get(clientIp);
  if (!isExample && lastAt && now - lastAt < BATTLE_COOLDOWN_SECONDS * 1000) {
    const remaining = Math.ceil((BATTLE_COOLDOWN_SECONDS * 1000 - (now - lastAt)) / 1000);
    res.status(429).json({
      error: `Quick breather! Wait ${remaining}s before your next battle.`,
      cooldownRemaining: remaining,
    });
    return;
  }

  try {
    const result = await runHookBattle({ role, brandName, offer }, playerHook, isExample);
    if (!isExample) {
      lastBattleByIp.set(clientIp, Date.now());
    }
    res.json(result);
  } catch (err) {
    console.error('[Beat Jammie AI] Gemini battle error:', err instanceof Error ? err.message : err);

    if (isExample) {
      // Robustness: if Gemini fails during "See an example battle", return pre-saved example marked "Example"
      res.json(PRE_SAVED_EXAMPLE_RESULT);
      return;
    }

    res.status(502).json({
      error: 'Jammie AI is taking a breath. Tap to try again.',
    });
  }
});

async function startServer() {
  const port = Number(process.env.PORT) || 3000;
  const isProd = process.env.NODE_ENV === 'production';

  if (isProd) {
    const distDir = path.join(ROOT_DIR, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
      root: ROOT_DIR,
    });
    app.use(vite.middlewares);
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Beat Jammie AI running at http://localhost:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
