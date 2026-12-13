import { FormEvent, useState } from 'react';
import { ArrowRight, Sparkles, Wand2 } from 'lucide-react';
import {
  BattleSetup,
  EXAMPLE_PRESETS,
  USER_ROLES,
  UserRole,
} from '../../shared/types';
import { Button } from '../components/Button';

interface SetupScreenProps {
  setup: BattleSetup;
  onChange: (next: BattleSetup) => void;
  onContinue: () => void;
}

export function SetupScreen({ setup, onChange, onContinue }: SetupScreenProps) {
  const [error, setError] = useState<string | null>(null);

  const handleSelectRole = (role: UserRole) => {
    setError(null);
    onChange({ ...setup, role });
  };

  const handleFillExample = () => {
    const preset = EXAMPLE_PRESETS[setup.role];
    setError(null);
    onChange({
      role: preset.role,
      brandName: preset.brandName,
      offer: preset.offer,
    });
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const brand = setup.brandName.trim();
    const offer = setup.offer.trim();
    if (!brand) {
      setError('Add your brand or project name so Jammie AI knows who it’s up against.');
      return;
    }
    if (offer.length < 5) {
      setError('Describe what you offer in one quick line.');
      return;
    }
    setError(null);
    onChange({ ...setup, brandName: brand, offer });
    onContinue();
  };

  return (
    <section className="animate-enter" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div className="glass-card" style={{ padding: 18 }}>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
            <h1 style={{ margin: 0, fontSize: 22, color: 'var(--text-primary)' }}>Set the stage</h1>
            <button
              type="button"
              onClick={handleFillExample}
              className="btn-secondary"
              style={{
                minHeight: 48,
                padding: '8px 12px',
                borderRadius: 12,
                fontSize: 13.5,
                fontWeight: 700,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                flexShrink: 0,
              }}
            >
              <Wand2 size={15} color="var(--red-primary)" />
              Try an example
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <span style={{ fontSize: 14, fontWeight: 700, color: '#e9d5ff' }}>I am a…</span>
            <div
              role="radiogroup"
              aria-label="I am a"
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                gap: 8,
              }}
            >
              {USER_ROLES.map((role) => {
                const active = setup.role === role;
                return (
                  <button
                    key={role}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => handleSelectRole(role)}
                    className={`chip-btn ${active ? 'active' : ''}`}
                  >
                    {active && <Sparkles size={14} color="var(--red-primary)" />}
                    <span>{role}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <label htmlFor="brand-name" style={{ fontSize: 14, fontWeight: 700, color: '#e9d5ff' }}>
              Brand / project name
            </label>
            <input
              id="brand-name"
              type="text"
              maxLength={80}
              value={setup.brandName}
              onChange={(e) => {
                setError(null);
                onChange({ ...setup, brandName: e.target.value });
              }}
              placeholder="e.g. PulseFlow, CutCraft, ShipGuard"
              className="field-input"
              autoComplete="organization"
            />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <label htmlFor="offer-line" style={{ fontSize: 14, fontWeight: 700, color: '#e9d5ff' }}>
              What do you offer?
            </label>
            <input
              id="offer-line"
              type="text"
              maxLength={220}
              value={setup.offer}
              onChange={(e) => {
                setError(null);
                onChange({ ...setup, offer: e.target.value });
              }}
              placeholder="One line — e.g. Turn 1 webinar into 12 LinkedIn posts"
              className="field-input"
            />
            <span style={{ fontSize: 12, color: '#a89bd4' }}>
              English, Hindi, or Hinglish — Jammie AI will match your language style.
            </span>
          </div>

          {error && (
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
              }}
            >
              {error}
            </div>
          )}

          <Button type="submit" variant="primary">
            Next: Write Your Hook
            <ArrowRight size={18} />
          </Button>
        </form>
      </div>
    </section>
  );
}
