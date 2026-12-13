import { RULES, RuleScores } from '../../shared/types';

interface RuleBarsProps {
  scores: RuleScores;
  accent: 'gold' | 'violet';
  compact?: boolean;
}

export function RuleBars({ scores, accent, compact = false }: RuleBarsProps) {
  const fillGradient =
    accent === 'gold'
      ? 'linear-gradient(90deg, var(--red-primary) 0%, #f59e0b 100%)'
      : 'linear-gradient(90deg, var(--red-primary) 0%, var(--red-primary) 100%)';

  const badgeColor = accent === 'gold' ? 'var(--red-primary)' : '#e879f9';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: compact ? 8 : 10 }}>
      {RULES.map((rule) => {
        const value = scores[rule.key] ?? 0;
        return (
          <div key={rule.key} style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 6,
                fontSize: compact ? 11.5 : 13,
                lineHeight: 1.25,
              }}
            >
              <span style={{ color: '#ebe4ff', fontWeight: 600 }}>{rule.label}</span>
              <span
                style={{
                  color: badgeColor,
                  fontWeight: 700,
                  fontSize: compact ? 11.5 : 13,
                  flexShrink: 0,
                }}
              >
                {value}/2
              </span>
            </div>

            <div
              role="meter"
              aria-label={rule.label}
              aria-valuemin={0}
              aria-valuemax={2}
              aria-valuenow={value}
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: 4,
              }}
            >
              {[1, 2].map((segment) => {
                const active = value >= segment;
                return (
                  <div
                    key={segment}
                    style={{
                      height: compact ? 7 : 9,
                      borderRadius: 999,
                      background: active ? fillGradient : 'rgba(200, 16, 46, 0.14)',
                      boxShadow: active
                        ? accent === 'gold'
                          ? '0 0 10px rgba(200, 16, 46, 0.35)'
                          : '0 0 10px rgba(200, 16, 46, 0.35)'
                        : 'none',
                      transition: 'background 0.25s ease',
                    }}
                  />
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}
