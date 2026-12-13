import { Flame, Play, Sparkles, Trophy } from 'lucide-react';
import { Button } from '../components/Button';

interface HomeScreenProps {
  onPlayNow: () => void;
  onSeeExample: () => void;
}

export function HomeScreen({ onPlayNow, onSeeExample }: HomeScreenProps) {
  return (
    <section
      className="animate-enter"
      style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        gap: 20,
        paddingTop: 8,
      }}
    >
      <div
        className="glass-card-gold"
        style={{
          padding: '26px 20px',
          display: 'flex',
          flexDirection: 'column',
          gap: 18,
          textAlign: 'center',
        }}
      >
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
            margin: '0 auto',
            padding: '6px 12px',
            borderRadius: 999,
            background: 'rgba(200, 16, 46, 0.22)',
            border: '1px solid rgba(192, 132, 252, 0.42)',
            fontSize: 12,
            fontWeight: 700,
            color: '#f5d0fe',
            letterSpacing: '0.04em',
            textTransform: 'uppercase',
          }}
        >
          <Flame size={14} color="var(--red-primary)" />
          The Hook Battle
        </div>

        <h1
          className="neon-text-gradient"
          style={{
            margin: 0,
            fontSize: 'clamp(30px, 8.5vw, 38px)',
            lineHeight: 1.08,
            fontWeight: 700,
          }}
        >
          Can you beat Jammie AI?
        </h1>

        <p
          style={{
            margin: 0,
            fontSize: 16,
            lineHeight: 1.5,
            color: 'var(--text-secondary)',
            fontWeight: 500,
          }}
        >
          Write one opening line. Jammie AI writes one too. See who wins in 40 seconds.
        </p>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
            gap: 8,
            marginTop: 2,
          }}
        >
          {[
            { icon: <Sparkles size={15} color="var(--red-primary)" />, label: '1. Setup' },
            { icon: <Flame size={15} color="var(--red-primary)" />, label: '2. 20s Hook' },
            { icon: <Trophy size={15} color="var(--red-primary)" />, label: '3. Blind Score' },
          ].map((item) => (
            <div
              key={item.label}
              style={{
                padding: '9px 6px',
                borderRadius: 12,
                background: 'rgba(11, 4, 24, 0.55)',
                border: '1px solid rgba(200, 16, 46, 0.22)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 4,
                fontSize: 12,
                fontWeight: 600,
                color: '#dcd2f8',
              }}
            >
              {item.icon}
              <span>{item.label}</span>
            </div>
          ))}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 4 }}>
          <Button variant="primary" hero onClick={onPlayNow}>
            <Play size={20} fill="#140724" />
            PLAY NOW
          </Button>

          <button
            type="button"
            onClick={onSeeExample}
            style={{
              minHeight: 48,
              width: '100%',
              background: 'transparent',
              border: 'none',
              color: 'var(--red-primary)',
              fontSize: 15,
              fontWeight: 600,
              textDecoration: 'underline',
              textUnderlineOffset: 4,
              borderRadius: 12,
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            See an example battle
          </button>
        </div>
      </div>
    </section>
  );
}
