import { useEffect, useState } from 'react';
import { RefreshCw, Sparkles, Zap } from 'lucide-react';
import { Button } from '../components/Button';

const LOADING_LINES = [
  'Jammie AI is thinking of something clever…',
  'Testing scroll-stopping punch…',
  'Sending both hooks to the blind judge…',
  'Scoring all 4 hook rules fairly…',
  'Polishing your instant upgrade…',
];

interface BattleLoadingScreenProps {
  error: string | null;
  isExample: boolean;
  onRetry: () => void;
}

export function BattleLoadingScreen({ error, isExample, onRetry }: BattleLoadingScreenProps) {
  const [lineIndex, setLineIndex] = useState(0);

  useEffect(() => {
    if (error) return;
    const timer = window.setInterval(() => {
      setLineIndex((prev) => (prev + 1) % LOADING_LINES.length);
    }, 1800);
    return () => window.clearInterval(timer);
  }, [error]);

  return (
    <section
      className="animate-enter"
      style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
      }}
    >
      <div
        className="glass-card-gold"
        style={{
          padding: '28px 20px',
          textAlign: 'center',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 16,
        }}
      >
        {isExample && (
          <span className="badge-pill badge-example">Example Battle</span>
        )}

        {error ? (
          <>
            <div
              style={{
                width: 64,
                height: 64,
                borderRadius: 20,
                background: 'rgba(200, 16, 46, 0.2)',
                border: '1.5px solid rgba(200, 16, 46, 0.5)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Zap size={28} color="var(--red-primary)" />
            </div>
            <h1 style={{ margin: 0, fontSize: 22, color: 'var(--text-primary)' }}>
              Jammie AI is taking a breath.
            </h1>
            <p style={{ margin: 0, fontSize: 15, color: '#dfd6fa', lineHeight: 1.45 }}>
              {error === 'Jammie AI is taking a breath. Tap to try again.'
                ? 'Tap below to jump right back into the battle.'
                : error}
            </p>
            <Button variant="primary" onClick={onRetry}>
              <RefreshCw size={18} />
              Tap to try again
            </Button>
          </>
        ) : (
          <>
            <div
              className="animate-pulse-glow"
              style={{
                width: 72,
                height: 72,
                borderRadius: 24,
                background: 'linear-gradient(135deg, #9333ea 0%, var(--red-primary) 55%, var(--red-primary) 120%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Sparkles size={32} color="#140724" strokeWidth={2.4} />
            </div>

            <h1 style={{ margin: 0, fontSize: 22, color: 'var(--text-primary)' }}>
              Hook Battle in Progress
            </h1>

            <p
              key={lineIndex}
              className="animate-enter"
              style={{
                margin: 0,
                minHeight: 44,
                fontSize: 15.5,
                lineHeight: 1.45,
                color: 'var(--text-primary)',
                fontWeight: 500,
              }}
            >
              {LOADING_LINES[lineIndex]}
            </p>

            <div
              style={{
                width: '100%',
                display: 'flex',
                justifyContent: 'center',
                gap: 6,
                marginTop: 4,
              }}
            >
              {LOADING_LINES.map((_, idx) => (
                <span
                  key={idx}
                  style={{
                    width: idx === lineIndex ? 22 : 7,
                    height: 7,
                    borderRadius: 999,
                    background:
                      idx === lineIndex
                        ? 'linear-gradient(90deg, var(--red-primary), var(--red-primary))'
                        : 'rgba(255, 255, 255, 0.18)',
                    transition: 'all 0.25s ease',
                  }}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
