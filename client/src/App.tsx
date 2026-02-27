import { useState, useEffect, useRef, useCallback } from 'react';
import type { GameMode, Difficulty } from './types/game';
import { useGameState } from './hooks/useGameState';
import { useSoloGameState } from './hooks/useSoloGameState';
import LandingScreen from './components/screens/LandingScreen';
import CountdownScreen from './components/screens/CountdownScreen';
import GameScreen from './components/screens/GameScreen';
import RoundResultScreen from './components/screens/RoundResultScreen';
import MatchResultScreen from './components/screens/MatchResultScreen';
import SoloCountdownScreen from './components/screens/SoloCountdownScreen';
import SoloGameScreen from './components/screens/SoloGameScreen';
import SoloCorrectScreen from './components/screens/SoloCorrectScreen';
import SoloSummaryScreen from './components/screens/SoloSummaryScreen';

type AppMode = 'menu' | 'versus' | 'solo';

function BackExitToast({ visible }: { visible: boolean }) {
  return (
    <div
      data-testid="toast-back-exit"
      style={{
        position: 'fixed',
        bottom: 48,
        left: '50%',
        transform: `translateX(-50%) translateY(${visible ? '0' : '20px'})`,
        opacity: visible ? 1 : 0,
        transition: 'opacity 0.25s ease, transform 0.25s ease',
        pointerEvents: 'none',
        zIndex: 9999,
        background: 'rgba(0, 0, 0, 0.8)',
        color: '#fff',
        padding: '10px 24px',
        borderRadius: 24,
        fontSize: 14,
        whiteSpace: 'nowrap',
        backdropFilter: 'blur(8px)',
        border: '1px solid rgba(255, 255, 255, 0.15)',
      }}
    >
      再点一次回到主页
    </div>
  );
}

function App() {
  const [appMode, setAppMode] = useState<AppMode>('menu');
  const [showBackToast, setShowBackToast] = useState(false);

  const versus = useGameState();
  const solo = useSoloGameState();

  const versusRef = useRef(versus);
  versusRef.current = versus;
  const soloRef = useRef(solo);
  soloRef.current = solo;

  const backTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const backPendingRef = useRef(false);
  const historyPushedRef = useRef(false);
  const uiBackRef = useRef(false);
  const isInGameRef = useRef(false);

  const isInGame = appMode !== 'menu' && !(appMode === 'versus' && versus.state.phase === 'landing');
  isInGameRef.current = isInGame;

  useEffect(() => {
    if (appMode === 'solo' && solo.state.phase === 'landing') {
      setAppMode('menu');
    }
  }, [appMode, solo.state.phase]);

  const handleResetToMenu = useCallback(() => {
    historyPushedRef.current = false;
    isInGameRef.current = false;
    setAppMode('menu');
    versusRef.current.resetGame();
    soloRef.current.resetGame();
  }, []);

  const handleHomeClick = useCallback(() => {
    if (historyPushedRef.current) {
      uiBackRef.current = true;
      history.back();
    } else {
      handleResetToMenu();
    }
  }, [handleResetToMenu]);

  useEffect(() => {
    if (isInGame && !historyPushedRef.current) {
      history.pushState({ inGame: true }, '');
      historyPushedRef.current = true;
    }
    if (!isInGame) {
      backPendingRef.current = false;
      historyPushedRef.current = false;
      uiBackRef.current = false;
      setShowBackToast(false);
      if (backTimerRef.current) {
        clearTimeout(backTimerRef.current);
        backTimerRef.current = null;
      }
    }
  }, [isInGame]);

  useEffect(() => {
    const onPopState = () => {
      if (!isInGameRef.current) return;

      if (uiBackRef.current) {
        uiBackRef.current = false;
        setShowBackToast(false);
        if (backTimerRef.current) {
          clearTimeout(backTimerRef.current);
          backTimerRef.current = null;
        }
        handleResetToMenu();
        return;
      }

      if (backPendingRef.current) {
        backPendingRef.current = false;
        setShowBackToast(false);
        if (backTimerRef.current) {
          clearTimeout(backTimerRef.current);
          backTimerRef.current = null;
        }
        handleResetToMenu();
      } else {
        backPendingRef.current = true;
        setShowBackToast(true);
        history.pushState({ inGame: true }, '');

        backTimerRef.current = setTimeout(() => {
          backPendingRef.current = false;
          setShowBackToast(false);
          backTimerRef.current = null;
        }, 1500);
      }
    };

    window.addEventListener('popstate', onPopState);
    return () => {
      window.removeEventListener('popstate', onPopState);
    };
  }, [handleResetToMenu]);

  // Toggle body class to control overflow behavior
  useEffect(() => {
    if (appMode === 'versus' && versus.state.phase !== 'landing') {
      document.body.classList.add('versus-mode');
    } else {
      document.body.classList.remove('versus-mode');
    }
    return () => {
      document.body.classList.remove('versus-mode');
    };
  }, [appMode, versus.state.phase]);

  const handleStartVersus = (mode: GameMode, p1Name: string, p2Name: string, difficulty: Difficulty) => {
    setAppMode('versus');
    versus.startGame(mode, p1Name, p2Name, difficulty);
  };

  const handleStartSolo = (playerName: string, difficulty: Difficulty) => {
    setAppMode('solo');
    solo.startSoloGame(playerName, difficulty);
  };

  if (appMode === 'menu' || (appMode === 'versus' && versus.state.phase === 'landing')) {
    return (
      <LandingScreen
        initialP1Name={versus.state.player1.name}
        initialP2Name={versus.state.player2.name}
        onStart={handleStartVersus}
        onStartSolo={handleStartSolo}
      />
    );
  }

  let screenContent: JSX.Element | null = null;

  if (appMode === 'solo') {
    const soloState = solo.state;

    switch (soloState.phase) {
      case 'landing':
        break;

      case 'countdown':
        screenContent = (
          <SoloCountdownScreen
            roundNumber={soloState.currentRound}
            playerName={soloState.playerName}
            countdownSeconds={soloState.countdownSeconds}
            onStart={solo.startCountdown}
          />
        );
        break;

      case 'playing':
      case 'wrong':
        screenContent = (
          <SoloGameScreen
            state={soloState}
            onPlace={solo.placeNumber}
            onSwap={solo.swapPositions}
            onSubmit={solo.submitAnswer}
            onPlaceMultiplier={solo.placeMultiplier}
            onRemoveMultiplier={solo.removeMultiplier}
            onPeelMultiplier={solo.peelMultiplier}
            onHome={handleHomeClick}
          />
        );
        break;

      case 'correct':
        screenContent = (
          <>
            <SoloGameScreen
              state={soloState}
              onPlace={solo.placeNumber}
              onSwap={solo.swapPositions}
              onSubmit={solo.submitAnswer}
              onPlaceMultiplier={solo.placeMultiplier}
              onRemoveMultiplier={solo.removeMultiplier}
              onPeelMultiplier={solo.peelMultiplier}
              onHome={handleHomeClick}
            />
            <SoloCorrectScreen
              state={soloState}
              onNextQuestion={solo.nextQuestion}
              onShowSummary={solo.showSummary}
            />
          </>
        );
        break;

      case 'nextCountdown':
        screenContent = (
          <SoloCountdownScreen
            roundNumber={soloState.currentRound + 1}
            playerName={soloState.playerName}
            countdownSeconds={soloState.countdownSeconds}
            onStart={() => {}}
          />
        );
        break;

      case 'summary':
        screenContent = (
          <SoloSummaryScreen
            state={soloState}
            onPlayAgain={handleHomeClick}
          />
        );
        break;
    }
  } else {
    const versusState = versus.state;

    switch (versusState.phase) {
      case 'countdown':
        screenContent = (
          <CountdownScreen
            roundNumber={versusState.currentRound}
            totalRounds={versusState.totalRounds}
            player1Name={versusState.player1.name}
            player2Name={versusState.player2.name}
            countdownSeconds={versusState.countdownSeconds}
            onStart={versus.startCountdown}
          />
        );
        break;

      case 'playing':
      case 'oneSubmitted':
        screenContent = (
          <GameScreen
            state={versusState}
            onPlace={versus.placeNumber}
            onSwap={versus.swapPositions}
            onSubmit={versus.submitAnswer}
            onPlaceMultiplier={versus.placeMultiplier}
            onRemoveMultiplier={versus.removeMultiplier}
            onPeelMultiplier={versus.peelMultiplier}
            onHome={handleHomeClick}
          />
        );
        break;

      case 'roundResult':
        screenContent = (
          <>
            <GameScreen
              state={versusState}
              onPlace={versus.placeNumber}
              onSwap={versus.swapPositions}
              onSubmit={versus.submitAnswer}
              onPlaceMultiplier={versus.placeMultiplier}
              onRemoveMultiplier={versus.removeMultiplier}
              onPeelMultiplier={versus.peelMultiplier}
              onHome={handleHomeClick}
            />
            <RoundResultScreen
              state={versusState}
              onNextRound={versus.nextRound}
              onShowMatchResult={versus.showMatchResult}
            />
          </>
        );
        break;

      case 'matchResult':
        screenContent = <MatchResultScreen state={versusState} onPlayAgain={handleHomeClick} />;
        break;
    }
  }

  return (
    <>
      {screenContent}
      <BackExitToast visible={showBackToast} />
    </>
  );
}

export default App;
