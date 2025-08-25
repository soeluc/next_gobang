import React from 'react';
import Cell from './Cell';
import { CellValue, Position, Move, GameStatus } from '@/types/game';
import { BOARD_SIZE } from '@/types/game';

interface GameBoardProps {
  board: CellValue[][];
  onCellClick: (position: Position) => void;
  gameStatus: GameStatus;
  moveHistory: Move[];
}

/**
 * 游戏棋盘组件
 */
const GameBoard: React.FC<GameBoardProps> = ({ 
  board, 
  onCellClick, 
  gameStatus,
  moveHistory 
}) => {
  const isGameActive = gameStatus === GameStatus.PLAYING;
  
  // 获取最后一步落子位置
  const getLastMovePosition = (): Position | null => {
    if (moveHistory.length === 0) return null;
    const lastMove = moveHistory[moveHistory.length - 1];
    return { row: lastMove.row, col: lastMove.col };
  };

  const lastMovePosition = getLastMovePosition();

  // 检查是否是最后落子位置
  const isLastMove = (row: number, col: number): boolean => {
    if (!lastMovePosition) return false;
    return lastMovePosition.row === row && lastMovePosition.col === col;
  };

  return (
    <div className="flex flex-col items-center space-y-4">
      {/* 棋盘标题 */}
      <div className="text-2xl font-bold text-gray-800 mb-2">
        五子棋游戏
      </div>
      
      {/* 棋盘容器 */}
      <div className="relative">
        {/* 棋盘网格 */}
        <div 
          className="grid gap-0 p-2 sm:p-3 md:p-4 bg-yellow-100 rounded-lg shadow-lg border-2 sm:border-4 border-yellow-800"
          style={{
            gridTemplateColumns: `repeat(${BOARD_SIZE}, 1fr)`,
            backgroundColor: '#DEB887', // 木色背景
            maxWidth: '90vw',
            maxHeight: '90vw',
            aspectRatio: '1',
          }}
        >
          {board.map((row, rowIndex) =>
            row.map((cell, colIndex) => (
              <Cell
                key={`${rowIndex}-${colIndex}`}
                value={cell}
                position={{ row: rowIndex, col: colIndex }}
                onClick={onCellClick}
                isDisabled={!isGameActive}
                isLastMove={isLastMove(rowIndex, colIndex)}
              />
            ))
          )}
        </div>

        {/* 棋盘坐标标记 */}
        <div className="absolute -left-4 sm:-left-5 md:-left-6 top-2 sm:top-3 md:top-4 flex flex-col justify-between h-full text-xs text-gray-600">
          {Array.from({ length: BOARD_SIZE }, (_, i) => (
            <div key={i} className="h-6 sm:h-7 md:h-8 flex items-center">
              {String.fromCharCode(65 + i)}
            </div>
          ))}
        </div>
        
        <div className="absolute -bottom-4 sm:-bottom-5 md:-bottom-6 left-2 sm:left-3 md:left-4 flex justify-between w-full text-xs text-gray-600">
          {Array.from({ length: BOARD_SIZE }, (_, i) => (
            <div key={i} className="w-6 sm:w-7 md:w-8 flex justify-center">
              {i + 1}
            </div>
          ))}
        </div>

        {/* 天元等重要位置标记 */}
        <div className="absolute inset-0 pointer-events-none">
          {/* 天元 (7,7) */}
          <div 
            className="absolute w-1.5 sm:w-2 md:w-2 h-1.5 sm:h-2 md:h-2 bg-gray-800 rounded-full"
            style={{
              left: `calc(50% - 0.25rem)`, // 使用百分比定位
              top: `calc(50% - 0.25rem)`,
            }}
          />
          
          {/* 四个角上的星位 */}
          {[
            ['21.33%', '21.33%'], // (3,3)
            ['21.33%', '78.67%'], // (3,11)
            ['78.67%', '21.33%'], // (11,3)
            ['78.67%', '78.67%']  // (11,11)
          ].map(([top, left], index) => (
            <div
              key={index}
              className="absolute w-1 sm:w-1.5 md:w-1.5 h-1 sm:h-1.5 md:h-1.5 bg-gray-700 rounded-full"
              style={{
                left,
                top,
                transform: 'translate(-50%, -50%)'
              }}
            />
          ))}
        </div>
      </div>

      {/* 游戏状态指示 */}
      <div className="text-sm text-gray-600 mt-2">
        {gameStatus === GameStatus.PAUSED && (
          <span className="text-yellow-600 font-medium">游戏已暂停</span>
        )}
        {gameStatus === GameStatus.FINISHED && (
          <span className="text-green-600 font-medium">游戏结束</span>
        )}
        {gameStatus === GameStatus.WAITING && (
          <span className="text-blue-600 font-medium">等待开始</span>
        )}
        {moveHistory.length > 0 && (
          <span className="ml-4">
            总步数: {moveHistory.length}
          </span>
        )}
      </div>
    </div>
  );
};

export default GameBoard;