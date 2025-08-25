import React from 'react';
import { Player, PlayerStats } from '@/types/game';

interface PlayerPanelProps {
  playerStats: PlayerStats;
  currentPlayer: Player;
  winner: Player | null;
}

/**
 * 玩家信息面板组件
 */
const PlayerPanel: React.FC<PlayerPanelProps> = ({
  playerStats,
  currentPlayer,
  winner
}) => {
  const renderPlayerInfo = (playerInfo: PlayerStats['player1'] | PlayerStats['player2']) => {
    const isCurrentTurn = playerInfo.color === currentPlayer;
    const isWinner = playerInfo.color === winner;
    const pieceColor = playerInfo.color === Player.BLACK ? '黑' : '白';

    return (
      <div 
        className={[
          'p-4 rounded-lg border-2 transition-all duration-200',
          isCurrentTurn && !winner 
            ? 'border-blue-400 bg-blue-50 shadow-lg' 
            : 'border-gray-300 bg-white',
          isWinner && 'border-green-400 bg-green-50 shadow-lg'
        ].join(' ')}
      >
        {/* 玩家头像和基本信息 */}
        <div className="flex items-center space-x-3 mb-3">
          {/* 棋子代表 */}
          <div 
            className={[
              'w-10 h-10 rounded-full border-2 shadow-md relative',
              playerInfo.color === Player.BLACK 
                ? 'bg-gray-900 border-gray-700' 
                : 'bg-white border-gray-400'
            ].join(' ')}
          >
            {/* 光泽效果 */}
            <div 
              className={[
                'absolute top-1 left-1 w-3 h-3 rounded-full opacity-60',
                playerInfo.color === Player.BLACK ? 'bg-gray-600' : 'bg-gray-100'
              ].join(' ')}
            />
            {/* 当前回合指示器 */}
            {isCurrentTurn && !winner && (
              <div className="absolute -top-1 -right-1 w-3 h-3 bg-blue-500 rounded-full animate-pulse" />
            )}
            {/* 获胜者指示器 */}
            {isWinner && (
              <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-500 rounded-full">
                <span className="absolute inset-0 flex items-center justify-center text-white text-xs">
                  ✓
                </span>
              </div>
            )}
          </div>

          <div className="flex-1">
            <div className="font-bold text-lg text-gray-800">
              {playerInfo.name}
            </div>
            <div className="text-sm text-gray-600">
              {pieceColor}棋玩家
            </div>
          </div>
        </div>

        {/* 胜局统计 */}
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">胜局数:</span>
            <span className="font-bold text-lg text-gray-800">
              {playerInfo.wins}
            </span>
          </div>
          
          {/* 胜率计算 */}
          {(playerStats.player1.wins + playerStats.player2.wins) > 0 && (
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">胜率:</span>
              <span className="font-medium text-gray-800">
                {Math.round((playerInfo.wins / (playerStats.player1.wins + playerStats.player2.wins)) * 100)}%
              </span>
            </div>
          )}
        </div>

        {/* 状态标识 */}
        <div className="mt-3 pt-3 border-t border-gray-200">
          {isCurrentTurn && !winner && (
            <div className="text-center">
              <span className="inline-block px-2 py-1 text-xs font-medium bg-blue-100 text-blue-800 rounded-full">
                轮到你了
              </span>
            </div>
          )}
          {isWinner && (
            <div className="text-center">
              <span className="inline-block px-2 py-1 text-xs font-medium bg-green-100 text-green-800 rounded-full">
                🎉 获胜者
              </span>
            </div>
          )}
          {!isCurrentTurn && !winner && (
            <div className="text-center">
              <span className="inline-block px-2 py-1 text-xs font-medium bg-gray-100 text-gray-600 rounded-full">
                等待中
              </span>
            </div>
          )}
        </div>
      </div>
    );
  };

  const totalGames = playerStats.player1.wins + playerStats.player2.wins;

  return (
    <div className="space-y-4">
      {/* 对战统计概览 */}
      <div className="text-center p-3 bg-gray-100 rounded-lg">
        <div className="text-sm text-gray-600 mb-1">总对局数</div>
        <div className="text-2xl font-bold text-gray-800">{totalGames}</div>
        {totalGames > 0 && (
          <div className="text-xs text-gray-500 mt-1">
            {playerStats.player1.name} {playerStats.player1.wins} : {playerStats.player2.wins} {playerStats.player2.name}
          </div>
        )}
      </div>

      {/* 玩家1信息 */}
      <div>
        <div className="text-sm font-medium text-gray-700 mb-2">玩家 1</div>
        {renderPlayerInfo(playerStats.player1)}
      </div>

      {/* 对战分隔线 */}
      <div className="flex items-center justify-center py-2">
        <div className="text-2xl font-bold text-gray-400">VS</div>
      </div>

      {/* 玩家2信息 */}
      <div>
        <div className="text-sm font-medium text-gray-700 mb-2">玩家 2</div>
        {renderPlayerInfo(playerStats.player2)}
      </div>

      {/* 游戏小贴士 */}
      <div className="mt-6 p-3 bg-yellow-50 rounded-lg border border-yellow-200">
        <div className="text-xs text-yellow-800 font-medium mb-1">游戏小贴士</div>
        <div className="text-xs text-yellow-700 space-y-1">
          <div>• 五子连线即可获胜</div>
          <div>• 可以横向、纵向或斜向连线</div>
          <div>• 黑棋先手有轻微优势</div>
        </div>
      </div>
    </div>
  );
};

export default PlayerPanel;