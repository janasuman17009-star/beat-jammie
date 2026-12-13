import { BattleResult, RuleKey, RuleScores } from '../../shared/types';

export interface ScorecardTrophyMeta {
  headline: string;
  badgeText: string;
  subComment: string;
}

const LOSS_COMMENTS: Record<'potato' | 'training' | 'almost', [string, string, string]> = {
  potato: [
    'My hook was so weak, even my mom scrolled past.',
    'I brought a butter knife to a copywriting duel.',
    'Plot twist: the scroll button won this round.',
  ],
  training: [
    'Not bad, not viral—just warming up the keyboard.',
    'Jammie AI got me this time, but my rematch is loading.',
    'Halfway to stopping the scroll. Send backup!',
  ],
  almost: [
    'So close I could almost taste the algorithm.',
    'Jammie AI won by a hair—next round is mine.',
    'One tiny tweak away from full scroll domination.',
  ],
};

function pickDeterministic(options: [string, string, string], seedText: string, score: number): string {
  let hash = 0;
  for (let i = 0; i < seedText.length; i += 1) {
    hash = (hash * 31 + seedText.charCodeAt(i)) >>> 0;
  }
  return options[(hash + score) % options.length];
}

export function getScorecardTrophyMeta(result: BattleResult): ScorecardTrophyMeta {
  if (result.winner === 'player') {
    return {
      headline: "I ROASTED JAMMIE AI 🔥 Now it's your turn!",
      badgeText: result.playerScore >= 76 ? '👑 Hook Legend' : '🏆 AI Slayer',
      subComment:
        result.playerScore >= 76
          ? 'Certified scroll-stopper. The feed never stood a chance!'
          : 'Took down Jammie AI fair and square!',
    };
  }

  if (result.winner === 'tie') {
    return {
      headline: "It's a tie! Can you break it?",
      badgeText: '🤝 Neck and Neck',
      subComment: 'Dead even with Jammie AI—one sharper line wins it!',
    };
  }

  // Player lost
  if (result.playerScore <= 25) {
    return {
      headline: 'Jammie AI roasted me 😭 Can you avenge me?',
      badgeText: '🥔 Potato Hook',
      subComment: pickDeterministic(LOSS_COMMENTS.potato, result.playerHook, result.playerScore),
    };
  }

  if (result.playerScore <= 50) {
    return {
      headline: 'Jammie AI roasted me 😭 Can you avenge me?',
      badgeText: '🌱 Hook in Training',
      subComment: pickDeterministic(LOSS_COMMENTS.training, result.playerHook, result.playerScore),
    };
  }

  return {
    headline: 'Jammie AI roasted me 😭 Can you avenge me?',
    badgeText: '⚡ Almost There',
    subComment: pickDeterministic(LOSS_COMMENTS.almost, result.playerHook, result.playerScore),
  };
}

const RULE_STRENGTHS: Record<RuleKey, string> = {
  audience: "Crystal clear who it's for",
  curiosity: 'Sparks real curiosity',
  specific: 'Concrete & specific details',
  reason: 'Strong reason to keep reading',
};

/**
 * Returns one short, honest strength based on the player's actual rule scores.
 * If no rule was passed (all 0), returns an honest, playful fallback.
 */
export function getHonestStrength(ruleScores: RuleScores): string {
  const entries: Array<[RuleKey, number]> = [
    ['audience', ruleScores.audience],
    ['curiosity', ruleScores.curiosity],
    ['specific', ruleScores.specific],
    ['reason', ruleScores.reason],
  ];

  const maxScore = Math.max(...entries.map(([, val]) => val));
  if (maxScore <= 0) {
    return 'Courage: you hit submit';
  }

  const best = entries.find(([, val]) => val === maxScore);
  return best ? RULE_STRENGTHS[best[0]] : 'Courage: you hit submit';
}

/**
 * Returns the public game link from VITE_PUBLIC_GAME_URL or window.location.origin,
 * hiding it if it points to localhost / 127.0.0.1.
 */
export function getPublicGameLink(): string | null {
  const envUrl = (import.meta as { env?: Record<string, string | undefined> }).env
    ?.VITE_PUBLIC_GAME_URL;
  const raw = (envUrl || (typeof window !== 'undefined' ? window.location.origin : '')).trim();
  if (!raw) return null;
  if (/localhost|127\.0\.0\.1/i.test(raw)) return null;
  return raw.replace(/\/+$/, '');
}

export const SCORECARD_BOTTOM_CHALLENGE = 'Think you can beat my score?';
