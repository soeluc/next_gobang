import { BOARD_SIZE, CellValue, Player } from '@/types/game';

/**
 * 初始化空棋盘
 * @returns 15x15的空棋盘数组
 */
export const initializeBoard = (): CellValue[][] => {
  return Array(BOARD_SIZE).fill(null).map(() => 
    Array(BOARD_SIZE).fill(null).map(() => ({
      player: null,
      moveNumber: 0
    }))
  );
};

/**
 * 检查坐标是否在棋盘范围内
 * @param row 行坐标
 * @param col 列坐标
 * @returns 是否在范围内
 */
export const isValidPosition = (row: number, col: number): boolean => {
  return row >= 0 && row < BOARD_SIZE && col >= 0 && col < BOARD_SIZE;
};

/**
 * 检查指定位置是否为空
 * @param board 棋盘状态
 * @param row 行坐标
 * @param col 列坐标
 * @returns 是否为空位置
 */
export const isEmpty = (board: CellValue[][], row: number, col: number): boolean => {
  if (!isValidPosition(row, col)) return false;
  return board[row][col].player === null;
};

/**
 * 获取对手玩家
 * @param player 当前玩家
 * @returns 对手玩家
 */
export const getOpponent = (player: Player): Player => {
  return player === Player.BLACK ? Player.WHITE : Player.BLACK;
};

/**
 * 深拷贝棋盘状态
 * @param board 原棋盘状态
 * @returns 新的棋盘状态
 */
export const cloneBoard = (board: CellValue[][]): CellValue[][] => {
  return board.map(row => 
    row.map(cell => ({ ...cell }))
  );
};

/**
 * 计算棋盘上已落子数量
 * @param board 棋盘状态
 * @returns 已落子数量
 */
export const getMovesCount = (board: CellValue[][]): number => {
  let count = 0;
  for (let row = 0; row < BOARD_SIZE; row++) {
    for (let col = 0; col < BOARD_SIZE; col++) {
      if (board[row][col].player !== null) {
        count++;
      }
    }
  }
  return count;
};

/**
 * 检查棋盘是否已满
 * @param board 棋盘状态
 * @returns 是否已满
 */
export const isBoardFull = (board: CellValue[][]): boolean => {
  return getMovesCount(board) === BOARD_SIZE * BOARD_SIZE;
};

/**
 * 格式化玩家名称显示
 * @param player 玩家
 * @param playerStats 玩家统计信息
 * @returns 格式化的玩家名称
 */
export const formatPlayerName = (player: Player, playerStats: { player1: { name: string; color: Player }; player2: { name: string; color: Player } }): string => {
  const isPlayer1 = playerStats.player1.color === player;
  const playerInfo = isPlayer1 ? playerStats.player1 : playerStats.player2;
  return `${playerInfo.name} (${player === Player.BLACK ? '黑' : '白'}棋)`;
};