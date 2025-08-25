'use client';

import React from 'react';
import GameBoard from './GameBoard';
import GameInfo from './GameInfo';
import PlayerPanel from './PlayerPanel';
import { useGameState } from '@/hooks/useGameState';

/**
 * 游戏主容器组件
 */
const GameContainer: React.FC = () => {
  const {
    makeMove,
    restartGame,
    togglePause,
    undoMove,
    getCurrentPlayerInfo,
    getWinnerInfo,
    canUndo,
    board,
    currentPlayer,
    gameStatus,
    winner,
    moveHistory,
    playerStats
  } = useGameState();

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="container mx-auto max-w-7xl">
        {/* 游戏标题 */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">
            🎯 五子棋游戏
          </h1>
          <p className="text-gray-600">
            父女对战，其乐无穷！
          </p>
        </div>

        {/* 主要游戏区域 */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* 左侧玩家面板 */}
          <div className="lg:col-span-1 order-2 lg:order-1">
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-4 text-center">
                玩家信息
              </h2>
              <PlayerPanel
                playerStats={playerStats}
                currentPlayer={currentPlayer}
                winner={winner}
              />
            </div>
          </div>

          {/* 中间游戏棋盘 */}
          <div className="lg:col-span-2 order-1 lg:order-2">
            <div className="bg-white rounded-xl shadow-lg p-6">
              <GameBoard
                board={board}
                onCellClick={makeMove}
                gameStatus={gameStatus}
                moveHistory={moveHistory}
              />
            </div>
          </div>

          {/* 右侧游戏控制 */}
          <div className="lg:col-span-1 order-3 lg:order-3">
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-4 text-center">
                游戏控制
              </h2>
              <GameInfo
                currentPlayer={currentPlayer}
                gameStatus={gameStatus}
                winner={winner}
                currentPlayerInfo={getCurrentPlayerInfo()}
                winnerInfo={getWinnerInfo()}
                canUndo={canUndo()}
                onRestart={restartGame}
                onTogglePause={togglePause}
                onUndo={undoMove}
              />
            </div>
          </div>
        </div>

        {/* 移动端优化：游戏状态快速显示 */}
        <div className="lg:hidden mt-6">
          <div className="bg-white rounded-xl shadow-lg p-4">
            <div className="text-center">
              {winner ? (
                <div className="text-green-600 font-bold">
                  🎉 {getWinnerInfo()?.name} 获胜！
                </div>
              ) : (
                <div className="text-gray-700">
                  轮到 <span className="font-bold">{getCurrentPlayerInfo()?.name}</span> 
                  <span className="ml-1">
                    ({currentPlayer === 'black' ? '黑' : '白'}棋)
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* 页脚信息 */}
        <div className="mt-8 text-center text-gray-500 text-sm">
          <p>五子棋小游戏 - 为父女互动而设计</p>
          <p className="mt-1">在15×15棋盘上率先连成五子的玩家获胜</p>
        </div>
      </div>
    </div>
  );
};

export default GameContainer;