export type UserRole = 'Marketer' | 'Creator' | 'Developer' | 'Founder';

export const USER_ROLES: UserRole[] = ['Marketer', 'Creator', 'Developer', 'Founder'];

export const MAX_HOOK_LENGTH = 150;
export const MIN_HOOK_LENGTH = 10;
export const WRITE_TIMER_SECONDS = 20;
export const BATTLE_COOLDOWN_SECONDS = 5;
export const MAX_RETRY_ATTEMPTS_PER_SESSION = 3;

export type RuleKey = 'audience' | 'curiosity' | 'specific' | 'reason';

export interface RuleDefinition {
  key: RuleKey;
  label: string;
  shortLabel: string;
  description: string;
}

export const RULES: RuleDefinition[] = [
  {
    key: 'audience',
    label: "Clear who it's for",
    shortLabel: 'Audience',
    description: '0 = unclear or generic; 1 = somewhat clear; 2 = crystal clear target audience.',
  },
  {
    key: 'curiosity',
    label: 'Makes you curious / names a problem',
    shortLabel: 'Curiosity',
    description: '0 = flat statement; 1 = mild interest or vague problem; 2 = sharp pain point or strong curiosity gap.',
  },
  {
    key: 'specific',
    label: 'Specific, not vague',
    shortLabel: 'Specific',
    description: '0 = buzzwords/vague; 1 = some concrete detail; 2 = vivid, specific detail, outcome, or situation.',
  },
  {
    key: 'reason',
    label: 'Makes you want more',
    shortLabel: 'Want more',
    description: '0 = dead end; 1 = slight pull to read on; 2 = strong reason to keep reading or watching.',
  },
];

export interface RuleScores {
  audience: number;
  curiosity: number;
  specific: number;
  reason: number;
}

export interface PlayerFeedback {
  strength_rule: string;
  improvement_rule: string;
  strength_line: string;
  improvement_line: string;
  suggestion: string;
  improved_hook: string;
  roast_or_praise: string;
}

export interface BattleSetup {
  role: UserRole;
  brandName: string;
  offer: string;
}

export interface BattleRequest extends BattleSetup {
  playerHook: string;
  isExample?: boolean;
}

export interface BattleResult {
  playerHook: string;
  aiHook: string;
  playerRuleScores: RuleScores;
  aiRuleScores: RuleScores;
  playerScore: number;
  aiScore: number;
  winner: 'player' | 'ai' | 'tie';
  playerFeedback: PlayerFeedback;
  isExample: boolean;
  isFallbackExample?: boolean;
}

export interface ExamplePreset {
  role: UserRole;
  brandName: string;
  offer: string;
  sampleHook: string;
}

export const EXAMPLE_PRESETS: Record<UserRole, ExamplePreset> = {
  Marketer: {
    role: 'Marketer',
    brandName: 'PulseFlow',
    offer: 'AI tool that turns one product webinar into 12 LinkedIn posts in 4 minutes',
    sampleHook: 'B2B marketers: stop letting 60-minute webinars die in a Google Drive folder after 1 post.',
  },
  Creator: {
    role: 'Creator',
    brandName: 'CutCraft',
    offer: 'Mobile reel pacing templates for solo creators who edit at midnight',
    sampleHook: 'Solo creators: if viewers swipe away in 2 seconds, your first frame is missing this 1 cut.',
  },
  Developer: {
    role: 'Developer',
    brandName: 'ShipGuard',
    offer: 'Zero-config API latency alerts in Slack before your users complain',
    sampleHook: 'Indie devs: stop finding out your checkout API is down from an angry customer tweet.',
  },
  Founder: {
    role: 'Founder',
    brandName: 'Jammie Desk',
    offer: 'Automated outbound follow-ups that sound like a real founder wrote them',
    sampleHook: 'Seed founders: 80% of your warm demos ghost because your day-3 follow-up sounds like a bot.',
  },
};

export function clampRuleScore(value: unknown): number {
  const num = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(num)) return 0;
  return Math.max(0, Math.min(2, Math.round(num)));
}

export function normalizeRuleScores(raw: Partial<RuleScores> | undefined | null): RuleScores {
  return {
    audience: clampRuleScore(raw?.audience),
    curiosity: clampRuleScore(raw?.curiosity),
    specific: clampRuleScore(raw?.specific),
    reason: clampRuleScore(raw?.reason),
  };
}

/**
 * Hook Strength Score out of 100 = (sum of 4 scores / 8) * 100.
 * Always calculated in code, never by AI.
 */
export function computeHookScore(scores: RuleScores): number {
  const sum =
    clampRuleScore(scores.audience) +
    clampRuleScore(scores.curiosity) +
    clampRuleScore(scores.specific) +
    clampRuleScore(scores.reason);
  return Math.round((sum / 8) * 100);
}

export function enforceMaxWords(text: string, maxWords: number): string {
  const cleaned = text.trim().replace(/\s+/g, ' ');
  if (!cleaned) return '';
  const words = cleaned.split(' ');
  if (words.length <= maxWords) return cleaned;
  return words.slice(0, maxWords).join(' ').replace(/[.,;:!?]+$/, '') + '…';
}

export function validateHookText(raw: string): { valid: boolean; reason?: string } {
  const text = raw.trim();
  if (!text) {
    return { valid: false, reason: 'Drop a hook first — even one sharp sentence works!' };
  }
  if (text.length < MIN_HOOK_LENGTH) {
    return {
      valid: false,
      reason: `Give us at least ${MIN_HOOK_LENGTH} characters so Jammie AI has a real hook to battle.`,
    };
  }
  if (text.length > MAX_HOOK_LENGTH) {
    return {
      valid: false,
      reason: `Keep it punchy — max ${MAX_HOOK_LENGTH} characters.`,
    };
  }

  // Must contain at least some letters (Latin or Devanagari/Unicode letters)
  const letterMatches = text.match(/[\p{L}]/gu) ?? [];
  if (letterMatches.length < 5) {
    return {
      valid: false,
      reason: 'That looks like symbols or numbers — write a real opening line in English, Hindi, or Hinglish.',
    };
  }

  // Require at least 2 words separated by space
  const words = text.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w));
  if (words.length < 2) {
    return {
      valid: false,
      reason: 'Write at least two words — give Jammie AI a real scroll-stopper!',
    };
  }

  // Reject single character repeated 5+ times in a row (e.g., "aaaaaaaaaa")
  if (/(.)\1{4,}/iu.test(text)) {
    return {
      valid: false,
      reason: 'Looks like key-mashing! Try writing a real hook your audience would stop for.',
    };
  }

  // Check unique character diversity among letters
  const uniqueLetters = new Set(letterMatches.map((c) => c.toLowerCase()));
  if (uniqueLetters.size < 4) {
    return {
      valid: false,
      reason: 'That looks a bit repetitive — give us a real hook to judge!',
    };
  }

  // Detect common Latin keyboard mashing patterns
  const compactLatin = text.toLowerCase().replace(/[^a-z]/g, '');
  if (compactLatin.length >= 8) {
    const mashChunks = ['asdf', 'sdfg', 'dfgh', 'fghj', 'ghjk', 'hjkl', 'qwer', 'wert', 'erty', 'rtyu', 'tyui', 'yuio', 'uiop', 'zxcv', 'xcvb', 'cvbn', 'vbnm', 'qwerty', 'asdfgh', 'zxcvbn'];
    const mashHits = mashChunks.filter((chunk) => compactLatin.includes(chunk)).length;
    if (mashHits >= 2) {
      return {
        valid: false,
        reason: 'Looks like keyboard mash! Write a real opening line in English, Hindi, or Hinglish.',
      };
    }

    // Check if Latin text has almost no vowels at all (except short Hinglish abbreviations)
    const vowels = compactLatin.match(/[aeiouy]/g)?.length ?? 0;
    if (compactLatin.length >= 12 && vowels / compactLatin.length < 0.14) {
      return {
        valid: false,
        reason: 'Hmm, that looks like gibberish — write a clear hook in English, Hindi, or Hinglish.',
      };
    }
  }

  return { valid: true };
}

const FALLBACK_PLAYER_SCORES: RuleScores = {
  audience: 2,
  curiosity: 2,
  specific: 2,
  reason: 1,
};

const FALLBACK_AI_SCORES: RuleScores = {
  audience: 2,
  curiosity: 1,
  specific: 2,
  reason: 1,
};

export const PRE_SAVED_EXAMPLE_RESULT: BattleResult = {
  playerHook: EXAMPLE_PRESETS.Marketer.sampleHook,
  aiHook: `${EXAMPLE_PRESETS.Marketer.brandName} turns one product webinar into 12 LinkedIn posts in 4 minutes—why spend all week writing from scratch?`,
  playerRuleScores: FALLBACK_PLAYER_SCORES,
  aiRuleScores: FALLBACK_AI_SCORES,
  playerScore: computeHookScore(FALLBACK_PLAYER_SCORES),
  aiScore: computeHookScore(FALLBACK_AI_SCORES),
  winner: 'player',
  playerFeedback: {
    strength_rule: 'Makes you curious / names a problem',
    improvement_rule: 'Makes you want more',
    strength_line: 'Calling out webinars dying in Google Drive hits a pain point every B2B marketer feels.',
    improvement_line: 'Adding a quick payoff or tease at the end will pull readers straight into the next line.',
    suggestion: 'Tease the 4-minute fix right after the pain point to create an instant click-worthy gap.',
    improved_hook: 'B2B marketers: stop letting webinars die in Google Drive—turn 1 recording into 12 posts in 4 mins.',
    roast_or_praise: 'Ouch—you nailed the real-world pain better than Jammie AI did!',
  },
  isExample: true,
  isFallbackExample: true,
};
