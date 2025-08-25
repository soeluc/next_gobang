import { useState, useCallback } from 'react';
import { 
  GameState, 
  GameStatus, 
  Player, 
  Position, 
  Move
} from '@/types/game';
import { initializeBoard, getOpponent } from '@/utils/gameUtils';
import { 
  validateMove, 
  checkWinner, 
  checkDraw, 
  makeMove as makeGameMove,
  undoLastMove 
} from '@/logic/gameLogic';

/**
 * 游戏状态管理 Hook
 */
export const useGameState = () => {
  // 初始化游戏状态
  const [gameState, setGameState] = useState<GameState>({
    board: initializeBoard(),
    currentPlayer: Player.BLACK,
    gameStatus: GameStatus.PLAYING,
    winner: null,
    moveHistory: [],
    playerStats: {
      player1: { name: '爸爸', wins: 0, color: Player.BLACK },
      player2: { name: '女儿', wins: 0, color: Player.WHITE }
    }
  });

  /**
   * 执行落子操作
   */
  const makeMove = useCallback((position: Position) => {
    // 检查游戏是否可以继续
    if (gameState.gameStatus !== GameStatus.PLAYING) {
      return;
    }

    // 验证落子是否有效
    const validation = validateMove(gameState.board, position);
    if (!validation.isValid) {
      console.warn('无效落子:', validation.reason);
      return;
    }

    setGameState(prevState => {
      const moveNumber = prevState.moveHistory.length + 1;
      
      // 执行落子
      const newBoard = makeGameMove(
        prevState.board, 
        position, 
        prevState.currentPlayer, 
        moveNumber
      );

      // 创建新的落子记录
      const newMove: Move = {
        row: position.row,
        col: position.col,
        player: prevState.currentPlayer,
        timestamp: Date.now()
      };

      // 检查是否获胜
      const winner = checkWinner(newBoard, position, prevState.currentPlayer);
      
      // 检查是否平局
      const isDraw = !winner && checkDraw(newBoard);

      // 更新玩家统计信息
      const newPlayerStats = { ...prevState.playerStats };
      if (winner) {
        const isPlayer1Winner = newPlayerStats.player1.color === winner;
        if (isPlayer1Winner) {
          newPlayerStats.player1.wins++;
        } else {
          newPlayerStats.player2.wins++;
        }
      }

      // 确定新的游戏状态
      let newGameStatus = GameStatus.PLAYING;
      if (winner || isDraw) {
        newGameStatus = GameStatus.FINISHED;
      }

      return {
        ...prevState,
        board: newBoard,
        currentPlayer: winner || isDraw ? prevState.currentPlayer : getOpponent(prevState.currentPlayer),
        gameStatus: newGameStatus,
        winner,
        moveHistory: [...prevState.moveHistory, newMove],
        playerStats: newPlayerStats
      };
    });
  }, [gameState.gameStatus, gameState.board, gameState.currentPlayer]);

  /**
   * 重新开始游戏
   */
  const restartGame = useCallback(() => {
    setGameState(prevState => ({
      ...prevState,
      board: initializeBoard(),
      currentPlayer: Player.BLACK,
      gameStatus: GameStatus.PLAYING,
      winner: null,
      moveHistory: []
    }));
  }, []);

  /**
   * 暂停/继续游戏
   */
  const togglePause = useCallback(() => {
    setGameState(prevState => ({
      ...prevState,
      gameStatus: prevState.gameStatus === GameStatus.PLAYING 
        ? GameStatus.PAUSED 
        : GameStatus.PLAYING
    }));
  }, []);

  /**
   * 悔棋操作
   */
  const undoMove = useCallback(() => {
    if (gameState.moveHistory.length === 0 || gameState.gameStatus === GameStatus.FINISHED) {
      return;
    }

    setGameState(prevState => {
      const { newBoard, newHistory } = undoLastMove(prevState.board, prevState.moveHistory);
      
      // 悔棋后切换回上一个玩家
      const previousPlayer = prevState.moveHistory.length > 0 
        ? getOpponent(prevState.currentPlayer)
        : Player.BLACK;

      return {
        ...prevState,
        board: newBoard,
        currentPlayer: previousPlayer,
        gameStatus: GameStatus.PLAYING,
        winner: null,
        moveHistory: newHistory
      };
    });
  }, [gameState.moveHistory, gameState.gameStatus]);

  /**
   * 更新玩家名称
   */
  const updatePlayerNames = useCallback((player1Name: string, player2Name: string) => {
    setGameState(prevState => ({
      ...prevState,
      playerStats: {
        ...prevState.playerStats,
        player1: { ...prevState.playerStats.player1, name: player1Name },
        player2: { ...prevState.playerStats.player2, name: player2Name }
      }
    }));
  }, []);

  /**
   * 重置游戏统计
   */
  const resetStats = useCallback(() => {
    setGameState(prevState => ({
      ...prevState,
      playerStats: {
        ...prevState.playerStats,
        player1: { ...prevState.playerStats.player1, wins: 0 },
        player2: { ...prevState.playerStats.player2, wins: 0 }
      }
    }));
  }, []);

  /**
   * 获取当前玩家信息
   */
  const getCurrentPlayerInfo = useCallback(() => {
    const isPlayer1 = gameState.playerStats.player1.color === gameState.currentPlayer;
    return isPlayer1 ? gameState.playerStats.player1 : gameState.playerStats.player2;
  }, [gameState.currentPlayer, gameState.playerStats]);

  /**
   * 获取获胜玩家信息
   */
  const getWinnerInfo = useCallback(() => {
    if (!gameState.winner) return null;
    const isPlayer1Winner = gameState.playerStats.player1.color === gameState.winner;
    return isPlayer1Winner ? gameState.playerStats.player1 : gameState.playerStats.player2;
  }, [gameState.winner, gameState.playerStats]);

  /**
   * 检查是否可以悔棋
   */
  const canUndo = useCallback(() => {
    return gameState.moveHistory.length > 0 && gameState.gameStatus !== GameStatus.FINISHED;
  }, [gameState.moveHistory, gameState.gameStatus]);

  return {
    // 游戏状态
    gameState,
    
    // 操作函数
    makeMove,
    restartGame,
    togglePause,
    undoMove,
    updatePlayerNames,
    resetStats,
    
    // 辅助函数
    getCurrentPlayerInfo,
    getWinnerInfo,
    canUndo,
    
    // 快捷访问
    board: gameState.board,
    currentPlayer: gameState.currentPlayer,
    gameStatus: gameState.gameStatus,
    winner: gameState.winner,
    moveHistory: gameState.moveHistory,
    playerStats: gameState.playerStats
  };
};