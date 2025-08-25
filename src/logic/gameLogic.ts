import { 
  CellValue, 
  Player, 
  Position, 
  MoveValidation, 
  BOARD_SIZE, 
  DIRECTIONS,
  Move
} from '@/types/game';
import { isValidPosition, isEmpty } from '@/utils/gameUtils';

/**
 * 验证落子是否有效
 * @param board 棋盘状态
 * @param position 落子位置
 * @param player 落子玩家
 * @returns 验证结果
 */
export const validateMove = (
  board: CellValue[][],
  position: Position
): MoveValidation => {
  const { row, col } = position;

  // 检查坐标是否在棋盘范围内
  if (!isValidPosition(row, col)) {
    return { 
      isValid: false, 
      reason: '坐标超出棋盘范围' 
    };
  }

  // 检查该位置是否已有棋子
  if (!isEmpty(board, row, col)) {
    return { 
      isValid: false, 
      reason: '该位置已有棋子' 
    };
  }

  return { isValid: true };
};

/**
 * 在指定方向检查连续棋子数量
 * @param board 棋盘状态
 * @param row 起始行
 * @param col 起始列
 * @param deltaRow 行方向增量
 * @param deltaCol 列方向增量
 * @param player 目标玩家
 * @returns 连续棋子数量
 */
const countInDirection = (
  board: CellValue[][],
  row: number,
  col: number,
  deltaRow: number,
  deltaCol: number,
  player: Player
): number => {
  let count = 0;
  let currentRow = row + deltaRow;
  let currentCol = col + deltaCol;

  while (
    isValidPosition(currentRow, currentCol) &&
    board[currentRow][currentCol].player === player
  ) {
    count++;
    currentRow += deltaRow;
    currentCol += deltaCol;
  }

  return count;
};

/**
 * 检查指定位置和方向是否形成五子连线
 * @param board 棋盘状态
 * @param row 检查位置行
 * @param col 检查位置列
 * @param player 目标玩家
 * @returns 是否获胜
 */
const checkWinInDirection = (
  board: CellValue[][],
  row: number,
  col: number,
  player: Player
): boolean => {
  // 检查四个方向：水平、垂直、两个对角线
  for (const [deltaRow, deltaCol] of DIRECTIONS) {
    // 统计该方向的连续棋子数（包括当前位置）
    const count1 = countInDirection(board, row, col, deltaRow, deltaCol, player);
    const count2 = countInDirection(board, row, col, -deltaRow, -deltaCol, player);
    const totalCount = count1 + count2 + 1; // +1 包括当前位置

    if (totalCount >= 5) {
      return true;
    }
  }

  return false;
};

/**
 * 检查是否有玩家获胜
 * @param board 棋盘状态
 * @param lastMove 最后一步落子位置
 * @param player 落子玩家
 * @returns 获胜玩家或null
 */
export const checkWinner = (
  board: CellValue[][],
  lastMove: Position,
  player: Player
): Player | null => {
  const { row, col } = lastMove;
  
  // 只需要检查最后落子位置是否形成五子连线
  if (checkWinInDirection(board, row, col, player)) {
    return player;
  }

  return null;
};

/**
 * 检查是否平局（棋盘已满且没有获胜者）
 * @param board 棋盘状态
 * @returns 是否平局
 */
export const checkDraw = (board: CellValue[][]): boolean => {
  // 检查棋盘是否已满
  for (let row = 0; row < BOARD_SIZE; row++) {
    for (let col = 0; col < BOARD_SIZE; col++) {
      if (board[row][col].player === null) {
        return false; // 还有空位，不是平局
      }
    }
  }
  return true; // 棋盘已满，平局
};

/**
 * 执行落子操作
 * @param board 棋盘状态
 * @param position 落子位置
 * @param player 落子玩家
 * @param moveNumber 落子序号
 * @returns 新的棋盘状态
 */
export const makeMove = (
  board: CellValue[][],
  position: Position,
  player: Player,
  moveNumber: number
): CellValue[][] => {
  const newBoard = board.map(row => 
    row.map(cell => ({ ...cell }))
  );
  
  newBoard[position.row][position.col] = {
    player,
    moveNumber
  };

  return newBoard;
};

/**
 * 获取所有空位置
 * @param board 棋盘状态
 * @returns 空位置数组
 */
export const getEmptyPositions = (board: CellValue[][]): Position[] => {
  const emptyPositions: Position[] = [];
  
  for (let row = 0; row < BOARD_SIZE; row++) {
    for (let col = 0; col < BOARD_SIZE; col++) {
      if (board[row][col].player === null) {
        emptyPositions.push({ row, col });
      }
    }
  }
  
  return emptyPositions;
};

/**
 * 撤销最后一步棋
 * @param board 棋盘状态
 * @param moveHistory 落子历史
 * @returns 新的棋盘状态和更新的历史
 */
export const undoLastMove = (
  board: CellValue[][],
  moveHistory: Move[]
): { newBoard: CellValue[][], newHistory: Move[] } => {
  if (moveHistory.length === 0) {
    return { newBoard: board, newHistory: moveHistory };
  }

  const newBoard = board.map(row => 
    row.map(cell => ({ ...cell }))
  );
  
  const lastMove = moveHistory[moveHistory.length - 1];
  newBoard[lastMove.row][lastMove.col] = {
    player: null,
    moveNumber: 0
  };

  const newHistory = moveHistory.slice(0, -1);
  
  return { newBoard, newHistory };
};