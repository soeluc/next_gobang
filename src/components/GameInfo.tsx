import React from 'react';
import { Player, GameStatus } from '@/types/game';

interface GameInfoProps {
  currentPlayer: Player;
  gameStatus: GameStatus;
  winner: Player | null;
  currentPlayerInfo: {
    name: string;
    wins: number;
    color: Player;
  } | null;
  winnerInfo: {
    name: string;
    wins: number;
    color: Player;
  } | null;
  canUndo: boolean;
  onRestart: () => void;
  onTogglePause: () => void;
  onUndo: () => void;
}

/**
 * 游戏信息和控制面板组件
 */
const GameInfo: React.FC<GameInfoProps> = ({
  currentPlayer,
  gameStatus,
  winner,
  currentPlayerInfo,
  winnerInfo,
  canUndo,
  onRestart,
  onTogglePause,
  onUndo
}) => {
  const renderCurrentPlayer = () => {
    if (gameStatus === GameStatus.FINISHED) {
      if (winner) {
        return (
          <div className="text-center p-4 bg-green-100 rounded-lg border-2 border-green-300">
            <div className="text-2xl font-bold text-green-800 mb-2">
              🎉 游戏结束！
            </div>
            <div className="text-lg text-green-700">
              恭喜 <span className="font-bold">{winnerInfo?.name}</span> 获胜！
            </div>
            <div className="text-sm text-green-600 mt-1">
              ({winner === Player.BLACK ? '黑' : '白'}棋)
            </div>
          </div>
        );
      } else {
        return (
          <div className="text-center p-4 bg-yellow-100 rounded-lg border-2 border-yellow-300">
            <div className="text-xl font-bold text-yellow-800">
              平局！
            </div>
            <div className="text-sm text-yellow-600 mt-1">
              棋盘已满，没有获胜者
            </div>
          </div>
        );
      }
    }

    if (gameStatus === GameStatus.PAUSED) {
      return (
        <div className="text-center p-4 bg-blue-100 rounded-lg border-2 border-blue-300">
          <div className="text-lg font-bold text-blue-800">
            游戏已暂停
          </div>
          <div className="text-sm text-blue-600 mt-1">
            点击继续按钮恢复游戏
          </div>
        </div>
      );
    }

    return (
      <div className="text-center p-4 bg-gray-100 rounded-lg border-2 border-gray-300">
        <div className="text-lg font-bold text-gray-800 mb-2">
          当前轮到
        </div>
        <div className="flex items-center justify-center space-x-3">
          <div 
            className={[
              'w-6 h-6 rounded-full border-2',
              currentPlayer === Player.BLACK 
                ? 'bg-gray-900 border-gray-700' 
                : 'bg-white border-gray-400'
            ].join(' ')}
          />
          <div className="text-xl font-bold text-gray-800">
            {currentPlayerInfo?.name}
          </div>
          <div className="text-sm text-gray-600">
            ({currentPlayer === Player.BLACK ? '黑' : '白'}棋)
          </div>
        </div>
      </div>
    );
  };

  const renderGameControls = () => {
    return (
      <div className="space-y-3">
        <div className="grid grid-cols-2 gap-3">
          {/* 开始新游戏按钮 */}
          <button
            onClick={onRestart}
            className="px-4 py-2 bg-green-500 hover:bg-green-600 text-white rounded-lg font-medium transition-colors duration-200 shadow-md hover:shadow-lg"
          >
            {gameStatus === GameStatus.FINISHED ? '再来一局' : '重新开始'}
          </button>

          {/* 暂停/继续按钮 */}
          <button
            onClick={onTogglePause}
            disabled={gameStatus === GameStatus.FINISHED}
            className={[
              'px-4 py-2 rounded-lg font-medium transition-colors duration-200 shadow-md',
              gameStatus === GameStatus.FINISHED
                ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                : gameStatus === GameStatus.PAUSED
                ? 'bg-blue-500 hover:bg-blue-600 text-white hover:shadow-lg'
                : 'bg-yellow-500 hover:bg-yellow-600 text-white hover:shadow-lg'
            ].join(' ')}
          >
            {gameStatus === GameStatus.PAUSED ? '继续游戏' : '暂停游戏'}
          </button>
        </div>

        {/* 悔棋按钮 */}
        <button
          onClick={onUndo}
          disabled={!canUndo}
          className={[
            'w-full px-4 py-2 rounded-lg font-medium transition-colors duration-200 shadow-md',
            canUndo
              ? 'bg-orange-500 hover:bg-orange-600 text-white hover:shadow-lg'
              : 'bg-gray-300 text-gray-500 cursor-not-allowed'
          ].join(' ')}
        >
          悔棋
        </button>
      </div>
    );
  };

  return (
    <div className="space-y-4">
      {/* 当前游戏状态 */}
      {renderCurrentPlayer()}
      
      {/* 游戏控制按钮 */}
      {renderGameControls()}
      
      {/* 游戏说明 */}
      <div className="text-xs text-gray-500 text-center space-y-1 pt-4 border-t border-gray-200">
        <div>五子棋规则：在15×15棋盘上</div>
        <div>率先连成5子的玩家获胜</div>
        <div>黑棋先手，白棋后手</div>
      </div>
    </div>
  );
};

export default GameInfo;