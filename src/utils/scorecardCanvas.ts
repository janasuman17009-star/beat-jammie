import { BattleResult, BattleSetup } from '../../shared/types';
import { THEME_COLORS } from '../theme/colors';
import {
  getHonestStrength,
  getPublicGameLink,
  getScorecardTrophyMeta,
  SCORECARD_BOTTOM_CHALLENGE,
} from './scorecardCopy';

export interface ScorecardData {
  playerName: string;
  setup: BattleSetup;
  result: BattleResult;
}

/**
 * Word-wraps text to fit within maxWidth, breaking oversized single tokens
 * so long URLs or hooks never clip or overflow.
 */
export function wrapTextLines(
  text: string,
  maxWidth: number,
  measureWidth: (candidate: string) => number
): string[] {
  const cleaned = text.trim().replace(/\s+/g, ' ');
  if (!cleaned) return [];

  const words = cleaned.split(' ');
  const lines: string[] = [];
  let currentLine = '';

  const pushBrokenWord = (word: string) => {
    let chunk = '';
    for (const char of word) {
      const candidate = chunk + char;
      if (chunk && measureWidth(candidate) > maxWidth) {
        lines.push(chunk);
        chunk = char;
      } else {
        chunk = candidate;
      }
    }
    if (chunk) {
      currentLine = chunk;
    }
  };

  for (const word of words) {
    const candidate = currentLine ? `${currentLine} ${word}` : word;
    if (measureWidth(candidate) <= maxWidth) {
      currentLine = candidate;
    } else if (!currentLine) {
      pushBrokenWord(word);
    } else {
      lines.push(currentLine);
      currentLine = '';
      if (measureWidth(word) <= maxWidth) {
        currentLine = word;
      } else {
        pushBrokenWord(word);
      }
    }
  }

  if (currentLine) {
    lines.push(currentLine);
  }

  return lines;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number
) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + width - radius, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
  ctx.lineTo(x + width, y + height - radius);
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  ctx.lineTo(x + radius, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function drawConfettiAndEmojis(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  isWin: boolean
) {
  const colors = isWin
    ? [THEME_COLORS.redPrimary, '#E63946', '#1A1A1A', '#FDE8EC', '#9E0B23']
    : [THEME_COLORS.redPrimary, '#E63946', '#FDE8EC', '#6E6E6E'];

  const pieces = [
    { x: 58, y: 88, r: 0.4, c: 0, w: 14, h: 7 },
    { x: 160, y: 52, r: -0.5, c: 1, w: 12, h: 6 },
    { x: 580, y: 74, r: 0.7, c: 2, w: 16, h: 7 },
    { x: 660, y: 150, r: -0.3, c: 3, w: 12, h: 6 },
    { x: 46, y: 310, r: 0.9, c: 4, w: 14, h: 6 },
    { x: 672, y: 360, r: -0.8, c: 0, w: 14, h: 7 },
    { x: 84, y: h - 180, r: 0.5, c: 1, w: 14, h: 6 },
    { x: 640, y: h - 140, r: -0.6, c: 2, w: 15, h: 7 },
    { x: 240, y: h - 70, r: 0.3, c: 3, w: 12, h: 6 },
    { x: 500, y: h - 55, r: -0.4, c: 4, w: 14, h: 6 },
  ];

  for (const p of pieces) {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.r);
    ctx.fillStyle = colors[p.c % colors.length];
    ctx.globalAlpha = 0.85;
    ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
    ctx.restore();
  }

  const emojis = isWin ? ['🔥', '✨', '🏆', '🎉'] : ['🔥', '✨', '⚡', '🎯'];
  const emojiSpots = [
    { x: 38, y: 185, s: 26 },
    { x: w - 68, y: 215, s: 26 },
    { x: 36, y: h - 250, s: 24 },
    { x: w - 66, y: h - 230, s: 24 },
  ];
  ctx.save();
  ctx.globalAlpha = 0.85;
  emojiSpots.forEach((spot, i) => {
    ctx.font = `${spot.s}px "Apple Color Emoji", "Segoe UI Emoji", sans-serif`;
    ctx.fillText(emojis[i % emojis.length], spot.x, spot.y);
  });
  ctx.restore();
}

export async function renderScorecardPngBlob(data: ScorecardData): Promise<Blob> {
  const { playerName, result } = data;
  const displayName = playerName.trim() || 'Player';
  const meta = getScorecardTrophyMeta(result);
  const strength = getHonestStrength(result.playerRuleScores);
  const gameLink = getPublicGameLink();
  const isWin = result.winner === 'player';

  const width = 720;
  const padX = 48;
  const cardPad = 24;
  const innerWidth = width - padX * 2;
  const textWidth = innerWidth - cardPad * 2;

  const measureCanvas = document.createElement('canvas');
  const mCtx = measureCanvas.getContext('2d');
  if (!mCtx) {
    throw new Error('Canvas 2D context unavailable');
  }

  const measure = (font: string) => (candidate: string) => {
    mCtx.font = font;
    return mCtx.measureText(candidate).width;
  };

  const headlineFont = '800 28px "Space Grotesk", Inter, sans-serif';
  const subCommentFont = '600 19px Inter, sans-serif';
  const strengthFont = '700 19px Inter, sans-serif';
  const hookFont = '600 19px Inter, sans-serif';
  const challengeFont = '800 26px "Space Grotesk", Inter, sans-serif';
  const linkFont = '700 16px Inter, sans-serif';

  const headlineLines = wrapTextLines(meta.headline, innerWidth, measure(headlineFont));
  const subCommentLines = wrapTextLines(meta.subComment, textWidth, measure(subCommentFont));
  const strengthLines = wrapTextLines(strength, textWidth, measure(strengthFont));
  const playerHookLines = wrapTextLines(`“${result.playerHook}”`, textWidth, measure(hookFont));
  const challengeLines = wrapTextLines(SCORECARD_BOTTOM_CHALLENGE, textWidth, measure(challengeFont));

  const headerH = 44 + headlineLines.length * 36;
  const centerScoreH = 196 + subCommentLines.length * 26;
  const infoCardH = 54 + strengthLines.length * 26 + 38 + playerHookLines.length * 26 + 18;
  const bottomH = 34 + challengeLines.length * 34 + (gameLink ? 32 : 8);
  const totalHeight = 36 + headerH + centerScoreH + infoCardH + bottomH + 16 * 3 + 28;

  const targetWidth = 1080;
  const targetHeight = 1350;
  const scaleX = targetWidth / width;
  const scaleY = targetHeight / totalHeight;
  const fitScale = Math.min(scaleX, scaleY);

  const canvas = document.createElement('canvas');
  canvas.width = targetWidth;
  canvas.height = targetHeight;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas 2D context unavailable');
  }

  // Red & white trophy card background
  const bg = ctx.createLinearGradient(0, 0, targetWidth, targetHeight);
  bg.addColorStop(0, THEME_COLORS.bgPage);
  bg.addColorStop(0.55, THEME_COLORS.bgSurface);
  bg.addColorStop(1, THEME_COLORS.redLight);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, targetWidth, targetHeight);

  // Confetti & emojis across the full 1080x1350 canvas
  drawConfettiAndEmojis(ctx, targetWidth, targetHeight, isWin);

  ctx.save();
  ctx.translate((targetWidth - width * fitScale) / 2, (targetHeight - totalHeight * fitScale) / 2);
  ctx.scale(fitScale, fitScale);

  let y = 36;

  // Player name pill
  ctx.textAlign = 'center';
  ctx.fillStyle = THEME_COLORS.redPrimary;
  ctx.font = '800 16px Inter, sans-serif';
  ctx.fillText(`BEAT JAMMIE AI  •  ${displayName.toUpperCase()}`, width / 2, y + 18);

  // Headline
  let hY = y + 54;
  ctx.fillStyle = THEME_COLORS.textPrimary;
  ctx.font = headlineFont;
  for (const line of headlineLines) {
    ctx.fillText(line, width / 2, hY);
    hY += 36;
  }

  y += headerH + 16;

  // Center Trophy Score Card (deep red with white text)
  drawRoundedRect(ctx, padX, y, innerWidth, centerScoreH, 26);
  ctx.fillStyle = THEME_COLORS.redPrimary;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = THEME_COLORS.redDark;
  ctx.stroke();

  // Very large score in the centre
  ctx.fillStyle = THEME_COLORS.textOnRed;
  ctx.font = '800 96px "Space Grotesk", Inter, sans-serif';
  ctx.fillText(String(result.playerScore), width / 2, y + 106);

  // Smaller YOU vs JAMMIE AI comparison
  ctx.fillStyle = THEME_COLORS.textOnRed;
  ctx.font = '700 18px Inter, sans-serif';
  ctx.fillText(`YOU ${result.playerScore}  vs  JAMMIE AI ${result.aiScore}`, width / 2, y + 142);

  // Sub-comment
  let scY = y + 178;
  ctx.fillStyle = THEME_COLORS.redLight;
  ctx.font = subCommentFont;
  for (const line of subCommentLines) {
    ctx.fillText(line, width / 2, scY);
    scY += 26;
  }

  // Tilted round sticker badge
  ctx.save();
  ctx.translate(width - padX - 64, y + 46);
  ctx.rotate(0.14);
  ctx.beginPath();
  ctx.arc(0, 0, 56, 0, Math.PI * 2);
  ctx.fillStyle = THEME_COLORS.bgPage;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = THEME_COLORS.redPrimary;
  ctx.stroke();

  const badgeWords = meta.badgeText.split(' ');
  const badgeEmoji = badgeWords[0];
  const badgeLabel = badgeWords.slice(1).join(' ');
  ctx.fillStyle = THEME_COLORS.redPrimary;
  ctx.font = '24px "Apple Color Emoji", "Segoe UI Emoji", sans-serif';
  ctx.fillText(badgeEmoji, 0, -8);
  ctx.font = '800 13px "Space Grotesk", Inter, sans-serif';
  const badgeLines = wrapTextLines(badgeLabel, 92, measure('800 13px "Space Grotesk", Inter, sans-serif'));
  let bY = 14;
  for (const bLine of badgeLines.slice(0, 2)) {
    ctx.fillText(bLine, 0, bY);
    bY += 15;
  }
  ctx.restore();

  y += centerScoreH + 16;

  // Strength + Player's Hook Card
  ctx.textAlign = 'left';
  drawRoundedRect(ctx, padX, y, innerWidth, infoCardH, 22);
  ctx.fillStyle = THEME_COLORS.bgCard;
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = THEME_COLORS.redBorder;
  ctx.stroke();

  ctx.fillStyle = THEME_COLORS.redPrimary;
  ctx.font = '800 13px Inter, sans-serif';
  ctx.fillText('YOUR STRENGTH', padX + cardPad, y + 30);

  let sY = y + 58;
  ctx.fillStyle = THEME_COLORS.textPrimary;
  ctx.font = strengthFont;
  for (const line of strengthLines) {
    ctx.fillText(line, padX + cardPad, sY);
    sY += 26;
  }

  sY += 12;
  ctx.fillStyle = THEME_COLORS.redPrimary;
  ctx.font = '800 13px Inter, sans-serif';
  ctx.fillText('YOUR HOOK', padX + cardPad, sY);
  sY += 26;

  ctx.fillStyle = THEME_COLORS.textPrimary;
  ctx.font = hookFont;
  for (const line of playerHookLines) {
    ctx.fillText(line, padX + cardPad, sY);
    sY += 26;
  }

  y += infoCardH + 16;

  // Bottom Challenge + Optional Public Game Link
  ctx.textAlign = 'center';
  drawRoundedRect(ctx, padX, y, innerWidth, bottomH, 20);
  ctx.fillStyle = THEME_COLORS.redPrimary;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = THEME_COLORS.redDark;
  ctx.stroke();

  let cY = y + 38;
  ctx.fillStyle = THEME_COLORS.textOnRed;
  ctx.font = challengeFont;
  for (const line of challengeLines) {
    ctx.fillText(line, width / 2, cY);
    cY += 34;
  }

  if (gameLink) {
    ctx.fillStyle = THEME_COLORS.redLight;
    ctx.font = linkFont;
    ctx.fillText(gameLink, width / 2, cY + 4);
  }

  ctx.restore();

  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) {
        resolve(blob);
      } else {
        reject(new Error('Failed to export scorecard PNG'));
      }
    }, 'image/png');
  });
}
