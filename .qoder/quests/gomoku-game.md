# 五子棋小游戏设计文档

## 概述

本项目是一个基于Next.js开发的五子棋小游戏，专为父女互动娱乐设计。游戏支持双人对战模式，提供简洁友好的用户界面和流畅的游戏体验。

### 项目目标
- 创建一个简单易用的五子棋游戏
- 提供父女互动的娱乐平台
- 实现响应式设计，适配不同设备
- 确保游戏逻辑准确性和公平性

### 技术栈
- **前端框架**: Next.js 14+ (React)
- **样式方案**: Tailwind CSS
- **状态管理**: React Hooks (useState, useEffect)
- **部署平台**: Vercel

## 架构设计

### 整体架构

```mermaid
graph TB
    A[用户界面 UI] --> B[游戏控制器 GameController]
    B --> C[棋盘状态管理 BoardState]
    B --> D[游戏逻辑 GameLogic]
    D --> E[胜负判断 WinChecker]
    D --> F[落子验证 MoveValidator]
    C --> G[棋盘数据 BoardData]
    
    subgraph "核心组件"
        H[GameBoard 棋盘组件]
        I[GameInfo 游戏信息]
        J[PlayerStatus 玩家状态]
    end
    
    A --> H
    A --> I
    A --> J
```

### 组件架构

#### 主要组件层次结构

```
App (游戏应用)
├── GameContainer (游戏容器)
│   ├── GameBoard (游戏棋盘)
│   │   └── Cell (棋盘格子) × 225
│   ├── GameInfo (游戏信息面板)
│   │   ├── CurrentPlayer (当前玩家显示)
│   │   ├── GameStatus (游戏状态)
│   │   └── GameControls (游戏控制按钮)
│   └── PlayerPanel (玩家面板)
│       ├── Player1Info (玩家1信息)
│       └── Player2Info (玩家2信息)
```

#### 组件职责定义

| 组件名称 | 职责描述 | 主要Props |
|---------|---------|----------|
| `GameContainer` | 游戏主容器，管理整体游戏状态 | - |
| `GameBoard` | 渲染15×15棋盘，处理点击事件 | `board`, `onCellClick`, `currentPlayer` |
| `Cell` | 单个棋盘格子，显示棋子状态 | `value`, `onClick`, `position` |
| `GameInfo` | 显示游戏信息和控制按钮 | `currentPlayer`, `gameStatus`, `onRestart` |
| `PlayerPanel` | 显示玩家信息和状态 | `player1`, `player2`, `currentTurn` |

## 数据模型设计

### 游戏状态模型

```typescript
interface GameState {
  board: CellValue[][];           // 15×15 棋盘状态
  currentPlayer: Player;          // 当前玩家
  gameStatus: GameStatus;         // 游戏状态
  winner: Player | null;          // 获胜者
  moveHistory: Move[];            // 落子历史
  playerStats: PlayerStats;       // 玩家统计
}

interface CellValue {
  player: Player | null;          // 棋子所属玩家
  moveNumber: number;             // 落子序号
}

enum Player {
  BLACK = 'black',               // 黑棋玩家
  WHITE = 'white'                // 白棋玩家
}

enum GameStatus {
  WAITING = 'waiting',           // 等待开始
  PLAYING = 'playing',           // 游戏中
  FINISHED = 'finished',         // 游戏结束
  PAUSED = 'paused'             // 游戏暂停
}

interface Move {
  row: number;                   // 行坐标
  col: number;                   // 列坐标
  player: Player;                // 落子玩家
  timestamp: number;             // 落子时间戳
}

interface PlayerStats {
  player1: {
    name: string;                // 玩家姓名
    wins: number;                // 胜局数
    color: Player;               // 棋子颜色
  };
  player2: {
    name: string;
    wins: number;
    color: Player;
  };
}
```

### 棋盘数据结构

```typescript
// 棋盘大小常量
const BOARD_SIZE = 15;

// 棋盘初始化
const initializeBoard = (): CellValue[][] => {
  return Array(BOARD_SIZE).fill(null).map(() => 
    Array(BOARD_SIZE).fill(null).map(() => ({
      player: null,
      moveNumber: 0
    }))
  );
};

// 坐标系统：左上角为(0,0)，右下角为(14,14)
interface Position {
  row: number;    // 0-14
  col: number;    // 0-14
}
```

## 核心游戏逻辑

### 胜负判断算法

```mermaid
flowchart TD
    A[玩家落子] --> B[检查水平方向]
    A --> C[检查垂直方向]
    A --> D[检查左斜方向]
    A --> E[检查右斜方向]
    
    B --> F{连续5子?}
    C --> F
    D --> F
    E --> F
    
    F -->|是| G[玩家获胜]
    F -->|否| H[检查棋盘是否已满]
    
    H -->|是| I[平局]
    H -->|否| J[继续游戏]
```

#### 胜负判断逻辑

| 判断方向 | 检查方式 | 实现要点 |
|---------|---------|----------|
| 水平 | 检查同一行的连续棋子 | 从当前位置向左右扩展 |
| 垂直 | 检查同一列的连续棋子 | 从当前位置向上下扩展 |
| 左斜 | 检查左上到右下对角线 | 斜率为1的对角线方向 |
| 右斜 | 检查右上到左下对角线 | 斜率为-1的对角线方向 |

### 落子验证规则

```typescript
interface MoveValidation {
  isValid: boolean;              // 是否有效
  reason?: string;               // 无效原因
}

// 落子验证函数
const validateMove = (
  board: CellValue[][],
  position: Position,
  player: Player
): MoveValidation => {
  // 1. 检查坐标是否在棋盘范围内
  if (position.row < 0 || position.row >= BOARD_SIZE ||
      position.col < 0 || position.col >= BOARD_SIZE) {
    return { isValid: false, reason: '坐标超出棋盘范围' };
  }
  
  // 2. 检查该位置是否已有棋子
  if (board[position.row][position.col].player !== null) {
    return { isValid: false, reason: '该位置已有棋子' };
  }
  
  // 3. 检查是否轮到该玩家
  // (在上层组件中处理)
  
  return { isValid: true };
};
```

## 用户界面设计

### 界面布局

```
┌─────────────────────────────────────────┐
│              游戏标题栏                    │
├─────────────────────────────────────────┤
│  玩家1信息  │              │  玩家2信息    │
│  (黑棋)    │              │  (白棋)      │
├───────────┼──────────────┼─────────────┤
│           │              │             │
│  游戏      │   15×15      │   游戏       │
│  统计      │   棋盘区域     │   控制       │
│  信息      │              │   按钮       │
│           │              │             │
├───────────┴──────────────┴─────────────┤
│              游戏状态信息                  │
└─────────────────────────────────────────┘
```

### 棋盘设计规格

| 元素 | 规格说明 |
|------|---------|
| 棋盘大小 | 15×15 网格 |
| 格子尺寸 | 30px × 30px (移动端适配) |
| 棋子样式 | 圆形，黑白两色，带阴影效果 |
| 网格线条 | 1px 深灰色线条 |
| 背景色 | 棋盘：浅木色 (#F5DEB3) |
| 交互反馈 | 悬停高亮、点击动画 |

### 响应式设计

```css
/* 桌面端 (>= 768px) */
.game-container {
  max-width: 800px;
  grid-template-columns: 1fr 2fr 1fr;
}

.game-board {
  width: 450px;
  height: 450px;
}

/* 移动端 (< 768px) */
@media (max-width: 767px) {
  .game-container {
    grid-template-columns: 1fr;
    grid-template-rows: auto auto 1fr auto;
  }
  
  .game-board {
    width: 90vw;
    height: 90vw;
    max-width: 400px;
    max-height: 400px;
  }
}
```

## 状态管理

### React Hooks 状态管理

```typescript
// 主要游戏状态
const useGameState = () => {
  const [gameState, setGameState] = useState<GameState>({
    board: initializeBoard(),
    currentPlayer: Player.BLACK,
    gameStatus: GameStatus.WAITING,
    winner: null,
    moveHistory: [],
    playerStats: {
      player1: { name: '爸爸', wins: 0, color: Player.BLACK },
      player2: { name: '女儿', wins: 0, color: Player.WHITE }
    }
  });

  // 落子操作
  const makeMove = useCallback((position: Position) => {
    // 落子逻辑实现
  }, [gameState]);

  // 重新开始游戏
  const restartGame = useCallback(() => {
    setGameState(prev => ({
      ...prev,
      board: initializeBoard(),
      currentPlayer: Player.BLACK,
      gameStatus: GameStatus.PLAYING,
      winner: null,
      moveHistory: []
    }));
  }, []);

  // 切换玩家
  const switchPlayer = useCallback(() => {
    setGameState(prev => ({
      ...prev,
      currentPlayer: prev.currentPlayer === Player.BLACK 
        ? Player.WHITE 
        : Player.BLACK
    }));
  }, []);

  return {
    gameState,
    makeMove,
    restartGame,
    switchPlayer
  };
};
```

### 状态更新流程

```mermaid
sequenceDiagram
    participant U as 用户
    participant C as Cell组件
    participant G as GameContainer
    participant L as GameLogic
    participant S as State

    U->>C: 点击格子
    C->>G: onCellClick(position)
    G->>L: validateMove(position)
    L-->>G: validation result
    
    alt 落子有效
        G->>S: 更新棋盘状态
        G->>L: checkWinner(board, position)
        L-->>G: winner result
        G->>S: 更新游戏状态
        G->>S: 切换当前玩家
    else 落子无效
        G->>U: 显示错误提示
    end
```

## 游戏特性功能

### 基础游戏功能

| 功能名称 | 功能描述 | 实现优先级 |
|---------|---------|-----------|
| 标准五子棋规则 | 15×15棋盘，先连成5子获胜 | 高 |
| 双人对战 | 本地双人轮流下棋 | 高 |
| 胜负判断 | 自动检测胜负和平局 | 高 |
| 重新开始 | 快速开始新一局游戏 | 高 |
| 移动端适配 | 响应式设计支持手机平板 | 中 |

### 增强功能

| 功能名称 | 功能描述 | 实现优先级 |
|---------|---------|-----------|
| 悔棋功能 | 允许撤销上一步操作 | 中 |
| 游戏记录 | 记录对局历史和统计 | 中 |
| 提示功能 | 为新手提供落子建议 | 低 |
| 动画效果 | 落子和获胜动画 | 低 |
| 音效支持 | 落子音效和背景音乐 | 低 |

### 用户体验功能

```typescript
// 游戏设置选项
interface GameSettings {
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
interface GameStatistics {
  totalGames: number;
  player1Wins: number;
  player2Wins: number;
  draws: number;
  longestGame: number;  // 最长对局步数
  shortestGame: number; // 最短对局步数
}
```

## 测试策略

### 单元测试覆盖

| 测试模块 | 测试内容 | 测试框架 |
|---------|---------|----------|
| GameLogic | 胜负判断算法正确性 | Jest |
| MoveValidator | 落子验证规则 | Jest |
| BoardState | 棋盘状态管理 | Jest |
| Components | React组件渲染 | React Testing Library |

### 测试用例设计

#### 胜负判断测试

```typescript
describe('胜负判断测试', () => {
  test('水平方向连成5子', () => {
    // 测试水平连线获胜
  });
  
  test('垂直方向连成5子', () => {
    // 测试垂直连线获胜
  });
  
  test('对角线连成5子', () => {
    // 测试对角线连线获胜
  });
  
  test('棋盘填满平局', () => {
    // 测试平局判断
  });
});
```

#### 用户交互测试

```typescript
describe('用户交互测试', () => {
  test('点击空格子成功落子', () => {
    // 测试正常落子流程
  });
  
  test('点击已有棋子位置无效', () => {
    // 测试落子验证
  });
  
  test('游戏结束后无法继续落子', () => {
    // 测试游戏状态控制
  });
});
```

### 端到端测试场景

1. **完整游戏流程测试**
   - 开始新游戏
   - 双方轮流落子
   - 获胜判断
   - 重新开始

2. **边界情况测试**
   - 棋盘边缘位置落子
   - 对角线边界获胜
   - 最后一步获胜

3. **用户体验测试**
   - 移动端触摸交互
   - 页面刷新状态保持
   - 不同屏幕尺寸适配