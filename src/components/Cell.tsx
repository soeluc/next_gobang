import React from 'react';
import { CellValue, Player, Position } from '@/types/game';

interface CellProps {
  value: CellValue;
  position: Position;
  onClick: (position: Position) => void;
  isDisabled?: boolean;
  isLastMove?: boolean;
}

/**
 * 棋盘格子组件
 */
const Cell: React.FC<CellProps> = ({ 
  value, 
  position, 
  onClick, 
  isDisabled = false,
  isLastMove = false 
}) => {
  const handleClick = () => {
    if (!isDisabled && !value.player) {
      onClick(position);
    }
  };

  const renderPiece = () => {
    if (!value.player) return null;

    const pieceClasses = [
      'absolute inset-1 rounded-full shadow-lg transition-all duration-200',
      value.player === Player.BLACK 
        ? 'bg-gray-900 border-2 border-gray-700' 
        : 'bg-white border-2 border-gray-300',
      isLastMove && 'ring-4 ring-yellow-400 ring-opacity-70'
    ].filter(Boolean).join(' ');

    return (
      <div className={pieceClasses}>
        {/* 棋子光泽效果 */}
        <div 
          className={[
            'absolute top-1 left-1 w-2 h-2 rounded-full opacity-60',
            value.player === Player.BLACK ? 'bg-gray-600' : 'bg-gray-100'
          ].join(' ')}
        />
        {/* 显示落子序号（可选） */}
        {value.moveNumber > 0 && (
          <div className={[
            'absolute inset-0 flex items-center justify-center text-xs font-bold',
            value.player === Player.BLACK ? 'text-white' : 'text-gray-800'
          ].join(' ')}>
            {value.moveNumber}
          </div>
        )}
      </div>
    );
  };

  return (
    <div
      className={[
        'relative border border-gray-400 cursor-pointer transition-all duration-150',
        'hover:bg-yellow-100 active:bg-yellow-200',
        'flex items-center justify-center',
        'w-6 h-6 sm:w-7 sm:h-7 md:w-8 md:h-8', // 响应式尺寸
        isDisabled && 'cursor-not-allowed opacity-50',
        !value.player && !isDisabled && 'hover:shadow-inner'
      ].filter(Boolean).join(' ')}
      onClick={handleClick}
      style={{
        backgroundColor: '#F5DEB3', // 浅木色背景
      }}
    >
      {/* 棋盘交叉点标记 */}
      <div className="absolute w-1 h-1 bg-gray-600 rounded-full opacity-30" />
      
      {/* 棋子 */}
      {renderPiece()}
      
      {/* 悬停提示（仅在空格子上显示） */}
      {!value.player && !isDisabled && (
        <div className="absolute inset-0 bg-gray-500 rounded-full opacity-0 hover:opacity-20 transition-opacity duration-200" />
      )}
    </div>
  );
};

export default Cell;