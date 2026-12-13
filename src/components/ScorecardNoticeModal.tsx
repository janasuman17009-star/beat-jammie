import { useState } from 'react';
import { Check, Copy, Download, Sparkles, X } from 'lucide-react';
import { BattleResult, BattleSetup } from '../../shared/types';
import { THEME_COLORS } from '../theme/colors';
import { renderScorecardPngBlob } from '../utils/scorecardCanvas';
import {
  getHonestStrength,
  getPublicGameLink,
  getScorecardTrophyMeta,
  SCORECARD_BOTTOM_CHALLENGE,
} from '../utils/scorecardCopy';
import { Button } from './Button';

interface ScorecardNoticeModalProps {
  open: boolean;
  setup: BattleSetup;
  result: BattleResult;
  onClose: () => void;
}

export function ScorecardNoticeModal({ open, setup, result, onClose }: ScorecardNoticeModalProps) {
  const [playerName, setPlayerName] = useState('');
  const [copied, setCopied] = useState(false);
  const [downloading, setDownloading] = useState(false);

  if (!open) return null;

  const displayName = playerName.trim() || 'Player';
  const brandName = setup.brandName.trim() || 'Your Brand';
  const meta = getScorecardTrophyMeta(result);
  const strength = getHonestStrength(result.playerRuleScores);
  const gameLink = getPublicGameLink();

  const summaryText = [
    meta.headline,
    `${displayName} (${meta.badgeText}): YOU ${result.playerScore} vs JAMMIE AI ${result.aiScore}`,
    `"${meta.subComment}"`,
    `My Hook: "${result.playerHook}"`,
    SCORECARD_BOTTOM_CHALLENGE,
    ...(gameLink ? [gameLink] : []),
  ].join('\n');

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(summaryText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  const handleDownload = async () => {
    if (downloading) return;
    setDownloading(true);
    try {
      const blob = await renderScorecardPngBlob({
        playerName: displayName,
        setup,
        result,
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `beat-jammie-scorecard-${brandName.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'battle'}.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="scorecard-modal-title"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 60,
        background: 'rgba(26, 26, 26, 0.55)',
        backdropFilter: 'blur(8px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
        overflowY: 'auto',
      }}
    >
      <div
        className="glass-card-gold animate-enter"
        style={{
          width: '100%',
          maxWidth: 420,
          maxHeight: '92vh',
          overflowY: 'auto',
          padding: 20,
          display: 'flex',
          flexDirection: 'column',
          gap: 14,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Sparkles size={18} color={THEME_COLORS.redPrimary} />
            <h2 id="scorecard-modal-title" style={{ margin: 0, fontSize: 18, color: THEME_COLORS.redPrimary }}>
              Your Trophy Scorecard
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="btn-ghost"
            style={{
              minHeight: 44,
              minWidth: 44,
              borderRadius: 12,
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: '1px solid rgba(255,255,255,0.16)',
            }}
          >
            <X size={18} />
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <label
            htmlFor="scorecard-player-name"
            style={{ fontSize: 12, fontWeight: 700, color: THEME_COLORS.textSecondary, letterSpacing: '0.03em' }}
          >
            Your Name (for scorecard)
          </label>
          <input
            id="scorecard-player-name"
            type="text"
            value={playerName}
            onChange={(e) => setPlayerName(e.target.value)}
            placeholder="Player"
            maxLength={40}
            className="field-input"
            style={{ padding: '10px 12px', fontSize: 14 }}
          />
        </div>

        {/* Red & White Trophy Card Preview */}
        <div
          style={{
            position: 'relative',
            padding: 18,
            borderRadius: 20,
            background: `linear-gradient(145deg, ${THEME_COLORS.bgPage} 0%, ${THEME_COLORS.bgSurface} 55%, ${THEME_COLORS.redLight} 100%)`,
            border: `2px solid ${THEME_COLORS.redBorderStrong}`,
            display: 'flex',
            flexDirection: 'column',
            gap: 12,
            overflowWrap: 'anywhere',
            wordBreak: 'break-word',
          }}
        >
          {/* Header */}
          <div style={{ textAlign: 'center', paddingRight: 52 }}>
            <div style={{ fontSize: 10.5, fontWeight: 800, color: THEME_COLORS.redPrimary, letterSpacing: '0.07em' }}>
              BEAT JAMMIE AI • {displayName.toUpperCase()}
            </div>
            <div style={{ marginTop: 4, fontSize: 16, fontWeight: 800, lineHeight: 1.25, color: THEME_COLORS.textPrimary }}>
              {meta.headline}
            </div>
          </div>

          {/* Tilted Round Sticker Badge */}
          <div
            style={{
              position: 'absolute',
              top: 12,
              right: 12,
              width: 68,
              height: 68,
              borderRadius: '50%',
              background: THEME_COLORS.bgPage,
              border: `2.5px solid ${THEME_COLORS.redPrimary}`,
              color: THEME_COLORS.redPrimary,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              textAlign: 'center',
              padding: 4,
              transform: 'rotate(8deg)',
              boxShadow: '0 6px 16px rgba(200, 16, 46, 0.2)',
              fontSize: 10,
              fontWeight: 800,
              lineHeight: 1.1,
            }}
          >
            {meta.badgeText}
          </div>

          {/* Center Score + Comparison */}
          <div
            style={{
              padding: '14px 12px',
              borderRadius: 16,
              background: THEME_COLORS.redPrimary,
              border: `2px solid ${THEME_COLORS.redDark}`,
              textAlign: 'center',
              display: 'flex',
              flexDirection: 'column',
              gap: 4,
            }}
          >
            <div
              className="font-display"
              style={{ fontSize: 52, fontWeight: 800, lineHeight: 1, color: THEME_COLORS.textOnRed }}
            >
              {result.playerScore}
            </div>
            <div style={{ fontSize: 12.5, fontWeight: 700, color: THEME_COLORS.textOnRed }}>
              YOU {result.playerScore} vs JAMMIE AI {result.aiScore}
            </div>
            <p style={{ margin: '4px 0 0', fontSize: 13, fontWeight: 600, lineHeight: 1.35, color: THEME_COLORS.redLight }}>
              {meta.subComment}
            </p>
          </div>

          {/* Strength + Player Hook */}
          <div
            style={{
              padding: 12,
              borderRadius: 14,
              background: THEME_COLORS.bgCard,
              border: `1px solid ${THEME_COLORS.redBorder}`,
              display: 'flex',
              flexDirection: 'column',
              gap: 8,
            }}
          >
            <div>
              <div style={{ fontSize: 10, fontWeight: 800, color: THEME_COLORS.redPrimary, letterSpacing: '0.05em' }}>
                YOUR STRENGTH
              </div>
              <div style={{ fontSize: 13, fontWeight: 700, color: THEME_COLORS.textPrimary }}>{strength}</div>
            </div>
            <div>
              <div style={{ fontSize: 10, fontWeight: 800, color: THEME_COLORS.redPrimary, letterSpacing: '0.05em' }}>
                YOUR HOOK
              </div>
              <div style={{ fontSize: 12.5, lineHeight: 1.4, color: THEME_COLORS.textPrimary }}>
                “{result.playerHook}”
              </div>
            </div>
          </div>

          {/* Bottom Challenge + Optional Game Link */}
          <div
            style={{
              padding: '10px 12px',
              borderRadius: 14,
              background: THEME_COLORS.redPrimary,
              border: `1.5px solid ${THEME_COLORS.redDark}`,
              textAlign: 'center',
            }}
          >
            <div style={{ fontSize: 15, fontWeight: 800, color: THEME_COLORS.textOnRed }}>
              {SCORECARD_BOTTOM_CHALLENGE}
            </div>
            {gameLink && (
              <div style={{ marginTop: 2, fontSize: 11.5, fontWeight: 700, color: THEME_COLORS.redLight }}>
                {gameLink}
              </div>
            )}
          </div>
        </div>

        <Button variant="primary" onClick={handleDownload} disabled={downloading}>
          <Download size={18} />
          {downloading ? 'Generating PNG…' : 'Download Scorecard'}
        </Button>

        <Button variant="secondary" onClick={handleCopy}>
          {copied ? <Check size={18} /> : <Copy size={18} />}
          {copied ? 'Copied Battle Summary!' : 'Copy Battle Summary'}
        </Button>

        <Button variant="ghost" onClick={onClose}>
          Done
        </Button>
      </div>
    </div>
  );
}
