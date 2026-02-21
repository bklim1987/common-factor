import { useState, useEffect } from 'react';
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

function App() {
  const [appMode, setAppMode] = useState<AppMode>('menu');

  const versus = useGameState();
  const solo = useSoloGameState();

  // Toggle body class to control overflow behavior
  useEffect(() => {
    // Only hide overflow during active versus gameplay (not on landing screen)
    if (appMode === 'versus' && versus.state.phase !== 'landing') {
      document.body.classList.add('versus-mode');
    } else {
      document.body.classList.remove('versus-mode');
    }
    return () => {
      document.body.classList.remove('versus-mode');
    };
  }, [appMode, versus.state.phase]);

  // Handle starting a versus game
  const handleStartVersus = (mode: GameMode, p1Name: string, p2Name: string, difficulty: Difficulty) => {
    setAppMode('versus');
    versus.startGame(mode, p1Name, p2Name, difficulty);
  };

  // Handle starting solo training
  const handleStartSolo = (playerName: string, difficulty: Difficulty) => {
    setAppMode('solo');
    solo.startSoloGame(playerName, difficulty);
  };

  // Handle resetting to menu
  const handleResetToMenu = () => {
    setAppMode('menu');
    versus.resetGame();
    solo.resetGame();
  };

  // Show landing screen when in menu mode or in landing phase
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

  // Solo mode
  if (appMode === 'solo') {
    const soloState = solo.state;

    switch (soloState.phase) {
      case 'landing':
        // Should not reach here since we handle menu above
        setAppMode('menu');
        return null;

      case 'countdown':
        return (
          <SoloCountdownScreen
            roundNumber={soloState.currentRound}
            playerName={soloState.playerName}
            countdownSeconds={soloState.countdownSeconds}
            onStart={solo.startCountdown}
          />
        );

      case 'playing':
      case 'wrong':
        return (
          <SoloGameScreen
            state={soloState}
            onPlace={solo.placeNumber}
            onSwap={solo.swapPositions}
            onSubmit={solo.submitAnswer}
            onPlaceMultiplier={solo.placeMultiplier}
            onRemoveMultiplier={solo.removeMultiplier}
            onPeelMultiplier={solo.peelMultiplier}
            onHome={handleResetToMenu}
          />
        );

      case 'correct':
        return (
          <>
            <SoloGameScreen
              state={soloState}
              onPlace={solo.placeNumber}
              onSwap={solo.swapPositions}
              onSubmit={solo.submitAnswer}
              onPlaceMultiplier={solo.placeMultiplier}
              onRemoveMultiplier={solo.removeMultiplier}
              onPeelMultiplier={solo.peelMultiplier}
              onHome={handleResetToMenu}
            />
            <SoloCorrectScreen
              state={soloState}
              countdownSeconds={null}
              onNextQuestion={solo.nextQuestion}
              onShowSummary={solo.showSummary}
            />
          </>
        );

      case 'nextCountdown':
        return (
          <>
            <SoloGameScreen
              state={soloState}
              onPlace={solo.placeNumber}
              onSwap={solo.swapPositions}
              onSubmit={solo.submitAnswer}
              onPlaceMultiplier={solo.placeMultiplier}
              onRemoveMultiplier={solo.removeMultiplier}
              onPeelMultiplier={solo.peelMultiplier}
              onHome={handleResetToMenu}
            />
            <SoloCorrectScreen
              state={soloState}
              countdownSeconds={soloState.countdownSeconds}
              onNextQuestion={solo.nextQuestion}
              onShowSummary={solo.showSummary}
            />
          </>
        );

      case 'summary':
        return (
          <SoloSummaryScreen
            state={soloState}
            onPlayAgain={handleResetToMenu}
          />
        );

      default:
        return null;
    }
  }

  // Versus mode
  const versusState = versus.state;

  switch (versusState.phase) {
    case 'countdown':
      return (
        <CountdownScreen
          roundNumber={versusState.currentRound}
          totalRounds={versusState.totalRounds}
          player1Name={versusState.player1.name}
          player2Name={versusState.player2.name}
          countdownSeconds={versusState.countdownSeconds}
          onStart={versus.startCountdown}
        />
      );

    case 'playing':
    case 'oneSubmitted':
      return (
        <GameScreen
          state={versusState}
          onPlace={versus.placeNumber}
          onSwap={versus.swapPositions}
          onSubmit={versus.submitAnswer}
          onPlaceMultiplier={versus.placeMultiplier}
          onRemoveMultiplier={versus.removeMultiplier}
          onPeelMultiplier={versus.peelMultiplier}
          onHome={handleResetToMenu}
        />
      );

    case 'roundResult':
      return (
        <>
          <GameScreen
            state={versusState}
            onPlace={versus.placeNumber}
            onSwap={versus.swapPositions}
            onSubmit={versus.submitAnswer}
            onPlaceMultiplier={versus.placeMultiplier}
            onRemoveMultiplier={versus.removeMultiplier}
            onPeelMultiplier={versus.peelMultiplier}
            onHome={handleResetToMenu}
          />
          <RoundResultScreen
            state={versusState}
            onNextRound={versus.nextRound}
            onShowMatchResult={versus.showMatchResult}
          />
        </>
      );

    case 'matchResult':
      return <MatchResultScreen state={versusState} onPlayAgain={handleResetToMenu} />;

    default:
      return null;
  }
}

export default App;
