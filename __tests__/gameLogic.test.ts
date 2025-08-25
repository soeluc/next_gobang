import { 
  checkWinner, 
  validateMove, 
  makeMove, 
  checkDraw 
} from '../src/logic/gameLogic';
import { 
  Player, 
  CellValue, 
  Position 
} from '../src/types/game';
import { initializeBoard } from '../src/utils/gameUtils';

describe('Game Logic Tests', () => {
  describe('validateMove', () => {
    test('should allow move on empty cell', () => {
      const board = initializeBoard();
      const position: Position = { row: 7, col: 7 };
      const result = validateMove(board, position);
      
      expect(result.isValid).toBe(true);
    });

    test('should reject move on occupied cell', () => {
      const board = initializeBoard();
      board[7][7] = { player: Player.BLACK, moveNumber: 1 };
      const position: Position = { row: 7, col: 7 };
      const result = validateMove(board, position);
      
      expect(result.isValid).toBe(false);
      expect(result.reason).toBe('该位置已有棋子');
    });

    test('should reject move outside board', () => {
      const board = initializeBoard();
      const position: Position = { row: 15, col: 15 };
      const result = validateMove(board, position);
      
      expect(result.isValid).toBe(false);
      expect(result.reason).toBe('坐标超出棋盘范围');
    });
  });

  describe('checkWinner', () => {
    test('should detect horizontal win', () => {
      const board = initializeBoard();
      
      // 创建水平五子连线
      for (let i = 0; i < 5; i++) {
        board[7][i] = { player: Player.BLACK, moveNumber: i + 1 };
      }
      
      const winner = checkWinner(board, { row: 7, col: 4 }, Player.BLACK);
      expect(winner).toBe(Player.BLACK);
    });

    test('should detect vertical win', () => {
      const board = initializeBoard();
      
      // 创建垂直五子连线
      for (let i = 0; i < 5; i++) {
        board[i][7] = { player: Player.WHITE, moveNumber: i + 1 };
      }
      
      const winner = checkWinner(board, { row: 4, col: 7 }, Player.WHITE);
      expect(winner).toBe(Player.WHITE);
    });

    test('should detect diagonal win (top-left to bottom-right)', () => {
      const board = initializeBoard();
      
      // 创建左上到右下对角线五子连线
      for (let i = 0; i < 5; i++) {
        board[i][i] = { player: Player.BLACK, moveNumber: i + 1 };
      }
      
      const winner = checkWinner(board, { row: 4, col: 4 }, Player.BLACK);
      expect(winner).toBe(Player.BLACK);
    });

    test('should detect diagonal win (top-right to bottom-left)', () => {
      const board = initializeBoard();
      
      // 创建右上到左下对角线五子连线
      for (let i = 0; i < 5; i++) {
        board[i][9 - i] = { player: Player.WHITE, moveNumber: i + 1 };
      }
      
      const winner = checkWinner(board, { row: 4, col: 5 }, Player.WHITE);
      expect(winner).toBe(Player.WHITE);
    });

    test('should not detect win with only 4 pieces', () => {
      const board = initializeBoard();
      
      // 创建只有4子的连线
      for (let i = 0; i < 4; i++) {
        board[7][i] = { player: Player.BLACK, moveNumber: i + 1 };
      }
      
      const winner = checkWinner(board, { row: 7, col: 3 }, Player.BLACK);
      expect(winner).toBe(null);
    });

    test('should detect win in middle of line', () => {
      const board = initializeBoard();
      
      // 创建五子连线，检查中间位置
      const positions = [
        { row: 7, col: 3 },
        { row: 7, col: 4 },
        { row: 7, col: 5 },
        { row: 7, col: 6 },
        { row: 7, col: 7 }
      ];
      
      positions.forEach((pos, index) => {
        board[pos.row][pos.col] = { player: Player.BLACK, moveNumber: index + 1 };
      });
      
      // 检查中间位置是否能检测到获胜
      const winner = checkWinner(board, { row: 7, col: 5 }, Player.BLACK);
      expect(winner).toBe(Player.BLACK);
    });
  });

  describe('makeMove', () => {
    test('should place piece correctly', () => {
      const board = initializeBoard();
      const position: Position = { row: 7, col: 7 };
      const newBoard = makeMove(board, position, Player.BLACK, 1);
      
      expect(newBoard[7][7].player).toBe(Player.BLACK);
      expect(newBoard[7][7].moveNumber).toBe(1);
      
      // 确保原棋盘没有被修改
      expect(board[7][7].player).toBe(null);
    });
  });

  describe('checkDraw', () => {
    test('should detect draw when board is full', () => {
      const board = initializeBoard();
      
      // 填满整个棋盘
      for (let row = 0; row < 15; row++) {
        for (let col = 0; col < 15; col++) {
          board[row][col] = { 
            player: (row + col) % 2 === 0 ? Player.BLACK : Player.WHITE, 
            moveNumber: row * 15 + col + 1 
          };
        }
      }
      
      const isDraw = checkDraw(board);
      expect(isDraw).toBe(true);
    });

    test('should not detect draw when board has empty cells', () => {
      const board = initializeBoard();
      board[0][0] = { player: Player.BLACK, moveNumber: 1 };
      
      const isDraw = checkDraw(board);
      expect(isDraw).toBe(false);
    });
  });

  describe('Edge Cases', () => {
    test('should detect win at board edges', () => {
      const board = initializeBoard();
      
      // 在棋盘边缘创建水平五子连线
      for (let i = 0; i < 5; i++) {
        board[0][i] = { player: Player.BLACK, moveNumber: i + 1 };
      }
      
      const winner = checkWinner(board, { row: 0, col: 4 }, Player.BLACK);
      expect(winner).toBe(Player.BLACK);
    });

    test('should detect win at board corners', () => {
      const board = initializeBoard();
      
      // 在棋盘角落创建对角线五子连线
      for (let i = 0; i < 5; i++) {
        board[i][i] = { player: Player.WHITE, moveNumber: i + 1 };
      }
      
      const winner = checkWinner(board, { row: 0, col: 0 }, Player.WHITE);
      expect(winner).toBe(Player.WHITE);
    });

    test('should handle six pieces in a row correctly', () => {
      const board = initializeBoard();
      
      // 创建六子连线
      for (let i = 0; i < 6; i++) {
        board[7][i] = { player: Player.BLACK, moveNumber: i + 1 };
      }
      
      const winner = checkWinner(board, { row: 7, col: 5 }, Player.BLACK);
      expect(winner).toBe(Player.BLACK);
    });
  });
});