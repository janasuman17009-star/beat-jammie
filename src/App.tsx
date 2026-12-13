import { useCallback, useEffect, useRef, useState } from 'react';
import {
  BATTLE_COOLDOWN_SECONDS,
  BattleResult,
  BattleSetup,
  EXAMPLE_PRESETS,
  MAX_RETRY_ATTEMPTS_PER_SESSION,
  PRE_SAVED_EXAMPLE_RESULT,
} from '../shared/types';
import { AppShell } from './components/AppShell';
import { BattleLoadingScreen } from './screens/BattleLoadingScreen';
import { HomeScreen } from './screens/HomeScreen';
import { ResultScreen } from './screens/ResultScreen';
import { SetupScreen } from './screens/SetupScreen';
import { WriteScreen } from './screens/WriteScreen';

type Screen = 'home' | 'setup' | 'write' | 'battle' | 'result';

const INITIAL_SETUP: BattleSetup = {
  role: 'Marketer',
  brandName: '',
  offer: '',
};

export function App() {
  const [screen, setScreen] = useState<Screen>('home');
  const [setup, setSetup] = useState<BattleSetup>(INITIAL_SETUP);
  const [hookText, setHookText] = useState('');
  const [isExampleMode, setIsExampleMode] = useState(false);

  const [battleResult, setBattleResult] = useState<BattleResult | null>(null);
  const [battleError, setBattleError] = useState<string | null>(null);
  const [sessionBattlesUsed, setSessionBattlesUsed] = useState(0);
  const [cooldownUntil, setCooldownUntil] = useState<number>(0);
  const [cooldownRemaining, setCooldownRemaining] = useState<number>(0);

  const inFlightRef = useRef(false);
  const abortControllerRef = useRef<AbortController | null>(null);

  // Tick 5-second cooldown timer between battles
  useEffect(() => {
    const updateCooldown = () => {
      const diffMs = cooldownUntil - Date.now();
      const secs = diffMs > 0 ? Math.ceil(diffMs / 1000) : 0;
      setCooldownRemaining(secs);
    };

    updateCooldown();
    if (cooldownUntil <= Date.now()) return;

    const timer = window.setInterval(updateCooldown, 250);
    return () => window.clearInterval(timer);
  }, [cooldownUntil]);

  const cancelInFlight = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    inFlightRef.current = false;
  }, []);

  const executeBattle = useCallback(
    async (battleSetup: BattleSetup, playerHook: string, exampleFlag: boolean) => {
      if (inFlightRef.current) return;
      inFlightRef.current = true;
      setBattleError(null);
      setScreen('battle');

      const controller = new AbortController();
      abortControllerRef.current = controller;

      try {
        const res = await fetch('/api/battle', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify({
            role: battleSetup.role,
            brandName: battleSetup.brandName,
            offer: battleSetup.offer,
            playerHook,
            isExample: exampleFlag,
          }),
        });

        const data = (await res.json().catch(() => null)) as
          | (BattleResult & { error?: string; cooldownRemaining?: number })
          | null;

        if (!res.ok || !data || !('playerScore' in data)) {
          if (exampleFlag) {
            setBattleResult(PRE_SAVED_EXAMPLE_RESULT);
            setScreen('result');
            return;
          }
          if (data?.cooldownRemaining) {
            setCooldownUntil(Date.now() + data.cooldownRemaining * 1000);
          }
          setBattleError(data?.error || 'Jammie AI is taking a breath. Tap to try again.');
          return;
        }

        setBattleResult(data);
        if (!exampleFlag) {
          setSessionBattlesUsed((prev) => prev + 1);
          setCooldownUntil(Date.now() + BATTLE_COOLDOWN_SECONDS * 1000);
        }
        setScreen('result');
      } catch (err) {
        if ((err as Error)?.name === 'AbortError') {
          return;
        }
        if (exampleFlag) {
          setBattleResult(PRE_SAVED_EXAMPLE_RESULT);
          setScreen('result');
          return;
        }
        setBattleError('Jammie AI is taking a breath. Tap to try again.');
      } finally {
        inFlightRef.current = false;
        abortControllerRef.current = null;
      }
    },
    []
  );

  const handleStartOver = () => {
    cancelInFlight();
    setScreen('home');
    setSetup(INITIAL_SETUP);
    setHookText('');
    setIsExampleMode(false);
    setBattleResult(null);
    setBattleError(null);
    setSessionBattlesUsed(0);
  };

  const handlePlayNow = () => {
    cancelInFlight();
    setIsExampleMode(false);
    setBattleError(null);
    setBattleResult(null);
    setScreen('setup');
  };

  const handleSeeExample = () => {
    cancelInFlight();
    const preset = EXAMPLE_PRESETS.Marketer;
    const exampleSetup: BattleSetup = {
      role: preset.role,
      brandName: preset.brandName,
      offer: preset.offer,
    };
    setSetup(exampleSetup);
    setHookText(preset.sampleHook);
    setIsExampleMode(true);
    setBattleResult(null);
    setBattleError(null);
    void executeBattle(exampleSetup, preset.sampleHook, true);
  };

  const handleTryAnotherHook = () => {
    if (sessionBattlesUsed >= MAX_RETRY_ATTEMPTS_PER_SESSION && !isExampleMode) return;
    setIsExampleMode(false);
    setHookText('');
    setBattleError(null);
    setScreen('write');
  };

  const handleBack = () => {
    cancelInFlight();
    setBattleError(null);
    if (screen === 'setup') {
      setScreen('home');
    } else if (screen === 'write') {
      setScreen('setup');
    } else if (screen === 'battle') {
      setScreen(isExampleMode ? 'home' : 'write');
    } else if (screen === 'result') {
      setScreen(isExampleMode ? 'home' : 'write');
    }
  };

  const stepLabel =
    screen === 'setup'
      ? 'Step 1 of 3'
      : screen === 'write' || screen === 'battle'
        ? 'Step 2 of 3'
        : screen === 'result'
          ? 'Step 3 of 3'
          : undefined;

  return (
    <AppShell
      showNav={screen !== 'home'}
      stepLabel={stepLabel}
      isExample={isExampleMode && screen !== 'home'}
      onBack={handleBack}
      onStartOver={handleStartOver}
    >
      {screen === 'home' && (
        <HomeScreen onPlayNow={handlePlayNow} onSeeExample={handleSeeExample} />
      )}

      {screen === 'setup' && (
        <SetupScreen
          setup={setup}
          onChange={(next) => {
            setIsExampleMode(false);
            setSetup(next);
          }}
          onContinue={() => setScreen('write')}
        />
      )}

      {screen === 'write' && (
        <WriteScreen
          setup={setup}
          hookText={hookText}
          onHookChange={setHookText}
          cooldownRemaining={cooldownRemaining}
          onSubmitHook={(validHook) => {
            setIsExampleMode(false);
            void executeBattle(setup, validHook, false);
          }}
        />
      )}

      {screen === 'battle' && (
        <BattleLoadingScreen
          error={battleError}
          isExample={isExampleMode}
          onRetry={() => {
            void executeBattle(setup, hookText.trim(), isExampleMode);
          }}
        />
      )}

      {screen === 'result' && battleResult && (
        <ResultScreen
          setup={setup}
          result={battleResult}
          sessionBattlesUsed={sessionBattlesUsed}
          cooldownRemaining={cooldownRemaining}
          onTryAnotherHook={handleTryAnotherHook}
          onStartOver={handleStartOver}
        />
      )}
    </AppShell>
  );
}
