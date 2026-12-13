import { useState } from 'react';
import { Award, Flame, Lightbulb, RotateCcw, Sparkles, TrendingUp } from 'lucide-react';
import { BattleResult, BattleSetup, MAX_RETRY_ATTEMPTS_PER_SESSION } from '../../shared/types';
import { Button } from '../components/Button';
import { Confetti } from '../components/Confetti';
import { RuleBars } from '../components/RuleBars';
import { ScorecardNoticeModal } from '../components/ScorecardNoticeModal';

interface ResultScreenProps {
  setup: BattleSetup;
  result: BattleResult;
  sessionBattlesUsed: number;
  cooldownRemaining: number;
  onTryAnotherHook: () => void;
  onStartOver: () => void;
}

export function ResultScreen({
  setup,
  result,
  sessionBattlesUsed,
  cooldownRemaining,
  onTryAnotherHook,
  onStartOver,
}: ResultScreenProps) {
  const [scorecardOpen, setScorecardOpen] = useState(false);

  const isWin = result.winner === 'player';
  const isTie = result.winner === 'tie';
  const triesRemaining = Math.max(0, MAX_RETRY_ATTEMPTS_PER_SESSION - sessionBattlesUsed);
  const canTryAnother = triesRemaining > 0;

  const bannerHeadline = isWin
    ? `YOU BEAT JAMMIE AI! 🏆 ${result.playerScore} vs ${result.aiScore}`
    : isTie
      ? `It's a tie! 🤝`
      : `Jammie AI roasted your hook 🔥`;

  return (
    <section className="animate-enter" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <Confetti active={isWin} />

      {/* Big Banner First */}
      <div
        className={isWin ? 'glass-card-gold' : 'glass-card'}
        style={{
          padding: '18px 16px',
          textAlign: 'center',
          display: 'flex',
          flexDirection: 'column',
          gap: 8,
          border: isWin
            ? '1.5px solid rgba(200, 16, 46, 0.7)'
            : isTie
              ? '1.5px solid rgba(200, 16, 46, 0.55)'
              : '1.5px solid rgba(200, 16, 46, 0.55)',
        }}
      >
        {result.isExample && (
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <span className="badge-pill badge-example">
              {result.isFallbackExample ? 'Example (Saved Demo)' : 'Example'}
            </span>
          </div>
        )}

        <h1
          className={isWin ? 'gold-gradient-text' : ''}
          style={{
            margin: 0,
            fontSize: isWin ? 24 : 23,
            lineHeight: 1.15,
            color: isWin ? undefined : 'var(--text-primary)',
          }}
        >
          {bannerHeadline}
        </h1>

        {!isWin && (
          <div style={{ fontSize: 18, fontWeight: 700, color: 'var(--red-primary)' }}>
            {result.playerScore} vs {result.aiScore}
          </div>
        )}

        <p style={{ margin: 0, fontSize: 14, lineHeight: 1.45, color: 'var(--text-secondary)', fontWeight: 500 }}>
          {result.playerFeedback.roast_or_praise}
        </p>
      </div>

      {/* Two Hooks Side by Side (YOU vs JAMMIE AI) */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)',
          gap: 10,
        }}
      >
        <div
          className="glass-card"
          style={{
            padding: 12,
            borderColor: 'rgba(200, 16, 46, 0.45)',
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 4 }}>
            <span
              style={{
                fontSize: 12,
                fontWeight: 800,
                letterSpacing: '0.05em',
                color: 'var(--red-primary)',
              }}
            >
              YOU
            </span>
            <span
              className="font-display"
              style={{ fontSize: 18, fontWeight: 700, color: 'var(--text-primary)' }}
            >
              {result.playerScore}
            </span>
          </div>
          <p
            style={{
              margin: 0,
              fontSize: 13.5,
              lineHeight: 1.45,
              color: 'var(--text-primary)',
              overflowWrap: 'anywhere',
            }}
          >
            “{result.playerHook}”
          </p>
        </div>

        <div
          className="glass-card"
          style={{
            padding: 12,
            borderColor: 'rgba(200, 16, 46, 0.45)',
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 4 }}>
            <span
              style={{
                fontSize: 12,
                fontWeight: 800,
                letterSpacing: '0.05em',
                color: 'var(--red-primary)',
              }}
            >
              JAMMIE AI
            </span>
            <span
              className="font-display"
              style={{ fontSize: 18, fontWeight: 700, color: 'var(--text-primary)' }}
            >
              {result.aiScore}
            </span>
          </div>
          <p
            style={{
              margin: 0,
              fontSize: 13.5,
              lineHeight: 1.45,
              color: 'var(--text-primary)',
              overflowWrap: 'anywhere',
            }}
          >
            “{result.aiHook}”
          </p>
        </div>
      </div>

      {/* 4 Rule Bars for Each */}
      <div className="glass-card" style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-primary)' }}>Rule-by-Rule Breakdown</div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)',
            gap: 12,
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ fontSize: 12, fontWeight: 800, color: 'var(--red-primary)', letterSpacing: '0.04em' }}>
              YOU ({result.playerScore}/100)
            </div>
            <RuleBars scores={result.playerRuleScores} accent="gold" compact />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ fontSize: 12, fontWeight: 800, color: 'var(--red-primary)', letterSpacing: '0.04em' }}>
              JAMMIE AI ({result.aiScore}/100)
            </div>
            <RuleBars scores={result.aiRuleScores} accent="violet" compact />
          </div>
        </div>
      </div>

      {/* Strength, Opportunity, Suggestion, Jammie's Upgrade */}
      <div className="glass-card" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
          <Award size={18} color="var(--red-primary)" style={{ flexShrink: 0, marginTop: 2 }} />
          <div>
            <div style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--red-primary)', textTransform: 'uppercase' }}>
              Biggest Strength • {result.playerFeedback.strength_rule}
            </div>
            <p style={{ margin: '3px 0 0', fontSize: 14, lineHeight: 1.45, color: '#efe9ff' }}>
              {result.playerFeedback.strength_line}
            </p>
          </div>
        </div>

        <div style={{ height: 1, background: 'rgba(200, 16, 46, 0.2)' }} />

        <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
          <TrendingUp size={18} color="#c084fc" style={{ flexShrink: 0, marginTop: 2 }} />
          <div>
            <div style={{ fontSize: 12.5, fontWeight: 700, color: '#d8b4fe', textTransform: 'uppercase' }}>
              Growth Opportunity • {result.playerFeedback.improvement_rule}
            </div>
            <p style={{ margin: '3px 0 0', fontSize: 14, lineHeight: 1.45, color: '#efe9ff' }}>
              {result.playerFeedback.improvement_line}
            </p>
          </div>
        </div>

        <div style={{ height: 1, background: 'rgba(200, 16, 46, 0.2)' }} />

        <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
          <Lightbulb size={18} color="var(--red-primary)" style={{ flexShrink: 0, marginTop: 2 }} />
          <div>
            <div style={{ fontSize: 12.5, fontWeight: 700, color: '#f9a8d4', textTransform: 'uppercase' }}>
              Quick Upgrade Tip
            </div>
            <p style={{ margin: '3px 0 0', fontSize: 14, lineHeight: 1.45, color: '#efe9ff' }}>
              {result.playerFeedback.suggestion}
            </p>
          </div>
        </div>

        <div
          style={{
            marginTop: 2,
            padding: 12,
            borderRadius: 14,
            background: 'linear-gradient(135deg, rgba(200, 16, 46, 0.2), rgba(200, 16, 46, 0.12))',
            border: '1px solid rgba(200, 16, 46, 0.4)',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              fontSize: 12,
              fontWeight: 800,
              color: 'var(--red-primary)',
              textTransform: 'uppercase',
              letterSpacing: '0.04em',
              marginBottom: 4,
            }}
          >
            <Sparkles size={14} />
            Jammie's upgrade of your hook
          </div>
          <p style={{ margin: 0, fontSize: 15, lineHeight: 1.45, color: 'var(--text-primary)', fontWeight: 600 }}>
            “{result.playerFeedback.improved_hook}”
          </p>
        </div>
      </div>

      {/* Action Buttons */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <Button variant="primary" onClick={() => setScorecardOpen(true)}>
          <Sparkles size={18} />
          Get my scorecard
        </Button>

        <Button
          variant="secondary"
          disabled={!canTryAnother || cooldownRemaining > 0}
          onClick={onTryAnotherHook}
        >
          <Flame size={18} />
          {!canTryAnother
            ? `Max ${MAX_RETRY_ATTEMPTS_PER_SESSION} hooks used this session`
            : cooldownRemaining > 0
              ? `Try another hook (${cooldownRemaining}s…)`
              : `Try another hook (${triesRemaining} left)`}
        </Button>

        <Button variant="ghost" onClick={onStartOver}>
          <RotateCcw size={16} />
          Start over
        </Button>
      </div>

      <p
        style={{
          margin: '2px 0 0',
          textAlign: 'center',
          fontSize: 12.5,
          color: 'var(--text-muted)',
        }}
      >
        Scored on 4 rules. Your audience has the final say.
      </p>

      <ScorecardNoticeModal
        open={scorecardOpen}
        setup={setup}
        result={result}
        onClose={() => setScorecardOpen(false)}
      />
    </section>
  );
}
