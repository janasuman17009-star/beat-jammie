import type { ReactNode } from 'react';
import { ArrowLeft, RotateCcw, Sparkles } from 'lucide-react';

interface AppShellProps {
  children: ReactNode;
  showNav?: boolean;
  stepLabel?: string;
  isExample?: boolean;
  onBack?: () => void;
  onStartOver?: () => void;
  disableBack?: boolean;
}

export function AppShell({
  children,
  showNav = false,
  stepLabel,
  isExample = false,
  onBack,
  onStartOver,
  disableBack = false,
}: AppShellProps) {
  return (
    <div className="app-bg">
      <div className="app-container">
        <header style={{ marginBottom: 14 }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 8,
              marginBottom: showNav ? 10 : 0,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
              <div
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: 10,
                  background: 'linear-gradient(135deg, #9333ea, var(--red-primary), var(--red-primary))',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  boxShadow: '0 4px 14px rgba(200, 16, 46, 0.45)',
                }}
              >
                <Sparkles size={17} color="#140724" strokeWidth={2.5} />
              </div>
              <div style={{ minWidth: 0 }}>
                <div
                  className="font-display"
                  style={{
                    fontSize: 15,
                    fontWeight: 700,
                    color: 'var(--text-primary)',
                    lineHeight: 1.1,
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  Beat Jammie AI
                </div>
                <div
                  style={{
                    fontSize: 11,
                    color: '#cbbdf4',
                    fontWeight: 600,
                    letterSpacing: '0.02em',
                  }}
                >
                  Play. Create. Share.
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
              {isExample && (
                <span className="badge-pill badge-example" aria-label="Example mode">
                  Example
                </span>
              )}
              {stepLabel && <span className="badge-pill badge-step">{stepLabel}</span>}
            </div>
          </div>

          {showNav && (
            <nav
              aria-label="Battle navigation"
              style={{
                display: 'grid',
                gridTemplateColumns: onBack && !disableBack ? '1fr 1fr' : '1fr',
                gap: 8,
              }}
            >
              {onBack && !disableBack && (
                <button
                  type="button"
                  onClick={onBack}
                  className="btn-base btn-ghost"
                  style={{ minHeight: 48, padding: '8px 12px', fontSize: 14 }}
                >
                  <ArrowLeft size={16} />
                  Back
                </button>
              )}
              {onStartOver && (
                <button
                  type="button"
                  onClick={onStartOver}
                  className="btn-base btn-ghost"
                  style={{ minHeight: 48, padding: '8px 12px', fontSize: 14 }}
                >
                  <RotateCcw size={15} />
                  Start over
                </button>
              )}
            </nav>
          )}
        </header>

        <main style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>{children}</main>

        <footer
          style={{
            marginTop: 22,
            paddingTop: 12,
            borderTop: '1px solid rgba(200, 16, 46, 0.2)',
            textAlign: 'center',
            fontSize: 12,
            color: 'var(--text-muted)',
            display: 'flex',
            flexDirection: 'column',
            gap: 2,
          }}
        >
          <span style={{ fontWeight: 700, color: '#e9d5ff' }}>Powered by Jammie.ai</span>
          <span style={{ fontSize: 11, color: '#9c8ec8' }}>Play. Create. Share.</span>
        </footer>
      </div>
    </div>
  );
}
