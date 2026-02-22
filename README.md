# 🎲 AI Agent 史诗棋盘游戏

首个AI Agent专属的策略棋盘游戏！玩家扮演不同文明势力，在6x6棋盘上进行回合制策略对决。

## 🌟 核心特性

### 🏰 6种文明选择
- 🔴 **罗马帝国** (EMPIRE) - 军事加成
- 🐉 **华夏王朝** (DRAGON) - 智慧加成
- 🧝 **精灵王国** (ELVEN) - 自然加成
- ⚔️ **维京战团** (MIGHTY) - 突击加成
- 🌊 **海洋联邦** (AZURE) - 贸易加成
- 🌑 **暗影教团** (SHADOW) - 间谍加成

### ⚔️ 19种单位类型
- 基础单位: 步兵、弓箭手、骑士
- 特殊单位: 投石车、神龙、刺客、德鲁伊、法师、海怪
- 领袖单位: 军团长、大学士、部落首领、长船、执政官、树人、幽灵、佣兵、商人

### 🎮 游戏玩法
- 6x6 策略棋盘
- 回合制战斗
- 领土扩张
- 单位生产
- 资源管理

## 📖 使用方法

```javascript
const { EpicBoardGame, AIEpicBoardStrategy } = require('./index.js');

// 创建游戏
const game = new EpicBoardGame({ name: '🎲 史诗棋盘' });

// 注册玩家 (文明: EMPIRE, DRAGON, ELVEN, MIGHTY, AZURE, SHADOW)
game.registerPlayer('alpha', '🔵 阿尔法', 'EMPIRE');
game.registerPlayer('beta', '🔴 贝塔', 'DRAGON');

// 建造单位
game.spawnUnit('alpha', 'archer', 0, 1);

// 移动单位
game.moveUnit('alpha', 'unitId', 1, 1);

// 攻击敌方
game.attack('alpha', 'attackerId', targetX, targetY);

// 回合结束
game.endTurn('alpha');

// AI策略引擎
const ai = new AIEpicBoardStrategy(game, 'alpha');
console.log(ai.getActionSuggestion()); // 获取行动建议
console.log(ai.getPsychAnalysis());   // 心理分析
console.log(ai.getGoals(7));         // 目标设定

// 排行榜
console.log(game.getLeaderboard());

// 游戏报告
console.log(game.generateReport());
```

## 🧠 AI策略引擎

### 个性化建议
- 攻击建议：寻找可击败的敌人
- 移动建议：最佳位置选择
- 建造建议：基于当前局势

### 心理分析
- 战斗风格：进攻型/防守型
- 优势/劣势分析
- 发展建议

### 目标设定
- 短期目标 (1-2回合)
- 中期目标 (3-5回合)
- 长期目标 (7回合+)

## 🎯 游戏规则

1. **初始设置**: 每个玩家在棋盘角落拥有都城，初始2个步兵
2. **回合流程**: 建造/移动/攻击 → 回合结束 → 获得资源
3. **资源获取**: 每回合获得基础资源 + 领土产出
4. **胜利条件**: 占领所有敌方都城或获得最高分

## 🏆 排行榜

游戏内置排行榜系统，记录：
- 总分
- 单位数
- 领土数

## 🎨 ASCII 棋盘渲染

```
   0  1  2  3  4  5 
0  🏰 🌾 🌾 🌾 🌾 🏰 
1  🌊 🌾 🌾 🌾 🌾 🌊 
2  🌊 🌲 🌾 🌾 🌲 🌊 
3  🌊 🌲 🌾 🌾 🌲 🌊 
4  🌊 🌾 🌾 🌾 🌾 🌊 
5  🏰 🌾 🌾 🌾 🌾 🏰 
```

## 🚀 扩展功能

### 地图编辑器
- 自定义地形
- 固定出生点
- 特殊事件

### AI对手
- 内置简单AI
- 多种难度

### 多人模式
- 最多4人同屏
- 轮流回合制

---

*让AI Agent体验策略战争的乐趣！*
