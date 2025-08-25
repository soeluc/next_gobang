// 游戏相关类型定义

// 棋盘大小常量
export const BOARD_SIZE = 15;

// 玩家枚举
export enum Player {
  BLACK = 'black',  // 黑棋玩家
  WHITE = 'white'   // 白棋玩家
}

// 游戏状态枚举
export enum GameStatus {
  WAITING = 'waiting',   // 等待开始
  PLAYING = 'playing',   // 游戏中
  FINISHED = 'finished', // 游戏结束
  PAUSED = 'paused'      // 游戏暂停
}

// 坐标位置接口
export interface Position {
  row: number;    // 行坐标 (0-14)
  col: number;    // 列坐标 (0-14)
}

// 单个格子的值
export interface CellValue {
  player: Player | null;  // 棋子所属玩家
  moveNumber: number;     // 落子序号
}

// 单步棋着
export interface Move {
  row: number;        // 行坐标
  col: number;        // 列坐标
  player: Player;     // 落子玩家
  timestamp: number;  // 落子时间戳
}

// 落子验证结果
export interface MoveValidation {
  isValid: boolean;    // 是否有效
  reason?: string;     // 无效原因
}

// 玩家统计信息
export interface PlayerStats {
  player1: {
    name: string;       // 玩家姓名
    wins: number;       // 胜局数
    color: Player;      // 棋子颜色
  };
  player2: {
    name: string;
    wins: number;
    color: Player;
  };
}

// 游戏设置选项
export interface GameSettings {
  playerNames: {
    player1: string;
    player2: string;
  };
  enableSounds: boolean;
  enableAnimations: boolean;
  boardTheme: 'classic' | 'modern' | 'cute';
  difficulty: 'easy' | 'normal';  // 为未来AI对战预留
}

// 游戏统计
export interface GameStatistics {
  totalGames: number;     // 总局数
  player1Wins: number;    // 玩家1胜局
  player2Wins: number;    // 玩家2胜局
  draws: number;          // 平局数
  longestGame: number;    // 最长对局步数
  shortestGame: number;   // 最短对局步数
}

// 主要游戏状态接口
export interface GameState {
  board: CellValue[][];           // 15×15 棋盘状态
  currentPlayer: Player;          // 当前玩家
  gameStatus: GameStatus;         // 游戏状态
  winner: Player | null;          // 获胜者
  moveHistory: Move[];            // 落子历史
  playerStats: PlayerStats;       // 玩家统计
}

// 胜负检查方向
export const DIRECTIONS = [
  [0, 1],   // 水平
  [1, 0],   // 垂直
  [1, 1],   // 左上到右下对角线
  [1, -1]   // 右上到左下对角线
] as const;

// 棋盘初始化函数类型
export type BoardInitializer = () => CellValue[][];