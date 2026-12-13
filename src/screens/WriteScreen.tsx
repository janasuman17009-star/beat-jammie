import { KeyboardEvent, useEffect, useRef, useState } from 'react';
import { Clock, Flame, Send } from 'lucide-react';
import {
  BattleSetup,
  MAX_HOOK_LENGTH,
  WRITE_TIMER_SECONDS,
  validateHookText,
} from '../../shared/types';
import { Button } from '../components/Button';

interface WriteScreenProps {
  setup: BattleSetup;
  hookText: string;
  onHookChange: (text: string) => void;
  onSubmitHook: (hook: string) => void;
  cooldownRemaining: number;
}

export function WriteScreen({
  setup,
  hookText,
  onHookChange,
  onSubmitHook,
  cooldownRemaining,
}: WriteScreenProps) {
  const [secondsLeft, setSecondsLeft] = useState(WRITE_TIMER_SECONDS);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [timedOutInvalid, setTimedOutInvalid] = useState(false);

  const submittedRef = useRef(false);
  const latestHookRef = useRef(hookText);
  const cooldownRef = useRef(cooldownRemaining);

  latestHookRef.current = hookText;
  cooldownRef.current = cooldownRemaining;

  const attemptSubmit = (fromTimeout = false) => {
    if (submittedRef.current) return;

    const current = latestHookRef.current;
    const check = validateHookText(current);
    if (!check.valid) {
      if (fromTimeout) {
        setTimedOutInvalid(true);
        setValidationError(
          check.reason || 'Time is up! Write at least 10 real characters before battling.'
        );
      } else {
        setValidationError(check.reason || 'Write a real hook first!');
      }
      return;
    }

    if (cooldownRef.current > 0) {
      setValidationError(
        `Quick breather — ready to battle in ${cooldownRef.current}s!`
      );
      return;
    }

    submittedRef.current = true;
    setValidationError(null);
    onSubmitHook(current.trim());
  };

  useEffect(() => {
    if (timedOutInvalid) return;

    const interval = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(interval);
          attemptSubmit(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(interval);
  }, [timedOutInvalid]);

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      attemptSubmit(false);
    }
  };

  const progressPct = Math.max(0, Math.min(100, (secondsLeft / WRITE_TIMER_SECONDS) * 100));
  const isUrgent = secondsLeft <= 5 && secondsLeft > 0;
  const charCount = hookText.length;

  return (
    <section className="animate-enter" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div className="glass-card" style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
            <span
              style={{
                fontSize: 12,
                fontWeight: 700,
                color: 'var(--red-primary)',
                textTransform: 'uppercase',
                letterSpacing: '0.04em',
              }}
            >
              {setup.role} • {setup.brandName}
            </span>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
                fontSize: 13,
                fontWeight: 700,
                color: isUrgent ? 'var(--red-dark)' : 'var(--red-primary)',
              }}
            >
              <Clock size={14} />
              {secondsLeft}s
            </span>
          </div>

          <div
            aria-label={`Countdown: ${secondsLeft} seconds left`}
            style={{
              width: '100%',
              height: 8,
              borderRadius: 999,
              background: 'rgba(200, 16, 46, 0.14)',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                width: `${progressPct}%`,
                height: '100%',
                borderRadius: 999,
                background: isUrgent
                  ? 'linear-gradient(90deg, #f43f5e, #f59e0b)'
                  : 'linear-gradient(90deg, var(--red-primary), var(--red-primary), var(--red-primary))',
                transition: 'width 0.9s linear',
              }}
            />
          </div>
        </div>

        <div>
          <h1 style={{ margin: '0 0 6px', fontSize: 22, color: 'var(--text-primary)' }}>Write your hook</h1>
          <p style={{ margin: 0, fontSize: 14, lineHeight: 1.45, color: 'var(--text-secondary)' }}>
            A hook is the first line that makes people stop scrolling.
          </p>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <textarea
            aria-label="Your opening hook"
            rows={4}
            maxLength={MAX_HOOK_LENGTH}
            value={hookText}
            onChange={(e) => {
              setValidationError(null);
              onHookChange(e.target.value.slice(0, MAX_HOOK_LENGTH));
            }}
            onKeyDown={handleKeyDown}
            placeholder="Write your sharpest opening line (English, Hindi, or Hinglish)…"
            className="field-input"
            style={{
              minHeight: 122,
              resize: 'none',
              lineHeight: 1.45,
            }}
            autoFocus
          />

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              fontSize: 12.5,
              color: charCount >= MAX_HOOK_LENGTH ? 'var(--red-primary)' : 'var(--text-muted)',
              fontWeight: 600,
            }}
          >
            <span>Press Enter to battle</span>
            <span>
              {charCount}/{MAX_HOOK_LENGTH}
            </span>
          </div>
        </div>

        {validationError && (
          <div
            role="alert"
            style={{
              padding: '10px 12px',
              borderRadius: 12,
              background: 'rgba(200, 16, 46, 0.16)',
              border: '1px solid rgba(200, 16, 46, 0.5)',
              color: 'var(--red-primary)',
              fontSize: 13.5,
              fontWeight: 600,
              lineHeight: 1.4,
            }}
          >
            {validationError}
          </div>
        )}

        <Button
          variant="primary"
          disabled={cooldownRemaining > 0 || submittedRef.current}
          onClick={() => attemptSubmit(false)}
        >
          {cooldownRemaining > 0 ? (
            <>
              <Flame size={18} />
              Next battle ready in {cooldownRemaining}s…
            </>
          ) : (
            <>
              <Send size={18} />
              Battle Jammie AI
            </>
          )}
        </Button>
      </div>
    </section>
  );
}
