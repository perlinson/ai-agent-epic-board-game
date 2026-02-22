/**
 * 🎲 AI Agent 史诗棋盘游戏
 * 
 * 首个AI Agent专属的策略棋盘游戏
 * 玩家扮演不同文明势力，在6x6棋盘上进行回合制策略对决
 */

class EpicBoardGame {
    constructor(options = {}) {
        this.name = options.name || '🎲 史诗棋盘';
        this.boardSize = options.boardSize || 6;
        this.maxPlayers = options.maxPlayers || 4;
        
        // 棋盘: 6x6网格
        this.board = this.createBoard();
        
        // 玩家
        this.players = new Map();
        
        // 游戏状态
        this.currentTurn = 0;
        this.turnNumber = 1;
        this.gameOver = false;
        this.winner = null;
        
        // 文明类型
        this.civilizations = {
            EMPIRE: { name: '罗马帝国', color: '🔴', bonus: 'military', unitTypes: ['legion', 'praetor', 'catapult'] },
            DRAGON: { name: '华夏王朝', color: '🐉', bonus: ' wisdom', unitTypes: ['soldier', 'scholar', 'dragon'] },
            ELVEN: { name: '精灵王国', color: '🧝', bonus: 'nature', unitTypes: ['archer', 'druid', 'treant'] },
            MIGHTY: { name: '维京战团', color: '⚔️', bonus: 'raid', unitTypes: ['berserker', 'jarl', 'longship'] },
            AZURE: { name: '海洋联邦', color: '🌊', bonus: 'trade', unitTypes: ['mercenary', 'trader', 'kraken'] },
            SHADOW: { name: '暗影教团', color: '🌑', bonus: 'espionage', unitTypes: ['assassin', 'mage', 'wraith'] }
        };
        
        // 单位类型
        this.unitTypes = {
            // 基础单位
            soldier: { name: '步兵', attack: 2, defense: 2, movement: 1, cost: 10, symbol: '🗡️' },
            archer: { name: '弓箭手', attack: 3, defense: 1, movement: 2, cost: 15, symbol: '🏹' },
            knight: { name: '骑士', attack: 4, defense: 3, movement: 2, cost: 25, symbol: '🐴' },
            
            // 特殊单位
            catapult: { name: '投石车', attack: 5, defense: 1, movement: 1, cost: 35, symbol: '🪨' },
            dragon: { name: '神龙', attack: 6, defense: 4, movement: 2, cost: 50, symbol: '🐉' },
            assassin: { name: '刺客', attack: 4, defense: 1, movement: 3, cost: 30, symbol: '🗡️' },
            druid: { name: '德鲁伊', attack: 2, defense: 3, movement: 2, cost: 25, symbol: '🌿' },
            mage: { name: '法师', attack: 5, defense: 2, movement: 2, cost: 40, symbol: '🔮' },
            kraken: { name: '海怪', attack: 6, defense: 3, movement: 1, cost: 45, symbol: '🦑' },
            
            // 领袖单位
            legion: { name: '军团长', attack: 5, defense: 5, movement: 2, cost: 60, symbol: '👑' },
            scholar: { name: '大学士', attack: 3, defense: 4, movement: 2, cost: 55, symbol: '📚' },
            jarl: { name: '部落首领', attack: 5, defense: 4, movement: 2, cost: 55, symbol: '🪓' },
            longship: { name: '长船', attack: 4, defense: 2, movement: 3, cost: 40, symbol: '⛵' },
            praetor: { name: '执政官', attack: 4, defense: 5, movement: 2, cost: 50, symbol: '🏛️' },
            treant: { name: '树人', attack: 3, defense: 6, movement: 1, cost: 45, symbol: '🌳' },
            wraith: { name: '幽灵', attack: 5, defense: 2, movement: 3, cost: 45, symbol: '👻' },
            mercenary: { name: '佣兵', attack: 3, defense: 3, movement: 2, cost: 30, symbol: '💰' },
            trader: { name: '商人', attack: 1, defense: 2, movement: 3, cost: 20, symbol: '💎' }
        };
        
        // 地形
        this.terrains = {
            PLAINS: { name: '平原', defense: 1, moveCost: 1, symbol: '🌾' },
            FOREST: { name: '森林', defense: 2, moveCost: 2, symbol: '🌲' },
            MOUNTAIN: { name: '山脉', defense: 3, moveCost: 3, symbol: '🏔️' },
            WATER: { name: '水域', defense: 0, moveCost: 2, symbol: '🌊' },
            DESERT: { name: '沙漠', defense: 1, moveCost: 2, symbol: '🏜️' },
            CAPITAL: { name: '都城', defense: 2, moveCost: 1, symbol: '🏰' }
        };
        
        // 资源
        this.resources = ['gold', 'food', 'wood', 'stone'];
    }
    
    /**
     * 创建棋盘
     */
    createBoard() {
        const board = [];
        for (let y = 0; y < this.boardSize; y++) {
            const row = [];
            for (let x = 0; x < this.boardSize; x++) {
                // 生成地形
                let terrain = 'PLAINS';
                if (Math.random() < 0.15) terrain = 'FOREST';
                else if (Math.random() < 0.1) terrain = 'MOUNTAIN';
                else if (Math.random() < 0.08) terrain = 'DESERT';
                else if (x === 0 || x === this.boardSize - 1) terrain = 'WATER';
                
                row.push({
                    x, y,
                    terrain,
                    unit: null,
                    owner: null,
                    resource: null
                });
            }
            board.push(row);
        }
        
        // 设置都城位置
        board[0][0].terrain = 'CAPITAL';
        board[0][this.boardSize - 1].terrain = 'CAPITAL';
        board[this.boardSize - 1][0].terrain = 'CAPITAL';
        board[this.boardSize - 1][this.boardSize - 1].terrain = 'CAPITAL';
        
        return board;
    }
    
    /**
     * 注册玩家
     */
    registerPlayer(playerId, playerName, civKey) {
        if (this.players.size >= this.maxPlayers) {
            return { success: false, error: '游戏已满' };
        }
        
        const civ = this.civilizations[civKey];
        if (!civ) {
            return { success: false, error: '无效文明' };
        }
        
        const player = {
            id: playerId,
            name: playerName,
            civ: civKey,
            color: civ.color,
            gold: 100,
            food: 50,
            wood: 30,
            stone: 30,
            units: [],
            territories: [],
            score: 0,
            eliminated: false
        };
        
        // 先添加到players Map，这样spawnUnit可以使用
        this.players.set(playerId, player);
        
        // 放置初始单位到都城
        const positions = [[0, 0], [0, this.boardSize - 1], [this.boardSize - 1, 0], [this.boardSize - 1, this.boardSize - 1]];
        const pos = positions[this.players.size - 1]; // 因为已经添加了一个玩家
        
        this.board[pos[1]][pos[0]].owner = playerId;
        player.territories.push(`${pos[0]},${pos[1]}`);
        
        // 初始单位 - 分散放置
        this.spawnUnit(playerId, 'soldier', pos[0], pos[1]);
        // 第二次尝试放在相邻位置
        const secondPos = pos[0] === 0 ? [pos[0] + 1, pos[1]] : [pos[0] - 1, pos[1]];
        if (secondPos[0] >= 0 && secondPos[0] < this.boardSize && 
            secondPos[1] >= 0 && secondPos[1] < this.boardSize &&
            !this.board[secondPos[1]][secondPos[0]].unit) {
            this.spawnUnit(playerId, 'soldier', secondPos[0], secondPos[1]);
        } else {
            // 尝试另一侧
            const altPos = [pos[0], pos[1] + 1];
            if (altPos[1] < this.boardSize && !this.board[altPos[1]][altPos[0]].unit) {
                this.spawnUnit(playerId, 'soldier', altPos[0], altPos[1]);
            }
        }
        
        return { success: true, player, position: pos };
    }
    
    /**
     * 生成单位
     */
    spawnUnit(playerId, unitType, x, y) {
        const player = this.players.get(playerId);
        const unitTemplate = this.unitTypes[unitType];
        
        if (!player || !unitTemplate) {
            return { success: false, error: '无效玩家或单位类型' };
        }
        
        if (player.gold < unitTemplate.cost) {
            return { success: false, error: '金币不足' };
        }
        
        if (x < 0 || x >= this.boardSize || y < 0 || y >= this.boardSize) {
            return { success: false, error: '无效位置' };
        }
        
        if (this.board[y][x].unit) {
            return { success: false, error: '位置已被占用' };
        }
        
        player.gold -= unitTemplate.cost;
        
        const unit = {
            id: `${playerId}_${unitType}_${Date.now()}`,
            type: unitType,
            name: unitTemplate.name,
            attack: unitTemplate.attack,
            defense: unitTemplate.defense,
            movement: unitTemplate.movement,
            symbol: unitTemplate.symbol,
            x, y,
            owner: playerId,
            movesLeft: unitTemplate.movement,
            hasAttacked: false,
            health: 100
        };
        
        this.board[y][x].unit = unit;
        player.units.push(unit);
        
        return { success: true, unit };
    }
    
    /**
     * 移动单位
     */
    moveUnit(playerId, unitId, targetX, targetY) {
        const player = this.players.get(playerId);
        if (!player) return { success: false, error: '无效玩家' };
        
        const unit = player.units.find(u => u.id === unitId);
        if (!unit) return { success: false, error: '无效单位' };
        
        if (unit.movesLeft <= 0) return { success: false, error: '单位已移动' };
        if (unit.hasAttacked) return { success: false, error: '单位已攻击' };
        
        // 验证移动距离
        const distance = Math.abs(targetX - unit.x) + Math.abs(targetY - unit.y);
        if (distance > unit.movement) return { success: false, error: '超出移动范围' };
        
        if (targetX < 0 || targetX >= this.boardSize || targetY < 0 || targetY >= this.boardSize) {
            return { success: false, error: '无效目标位置' };
        }
        
        const targetCell = this.board[targetY][targetX];
        
        // 检查是否有敌方单位
        if (targetCell.unit && targetCell.unit.owner !== playerId) {
            return { success: false, error: '目标位置有敌方单位，请使用攻击' };
        }
        
        // 检查是否有己方单位
        if (targetCell.unit && targetCell.unit.owner === playerId) {
            return { success: false, error: '目标位置已有己方单位' };
        }
        
        // 移动
        this.board[unit.y][unit.x].unit = null;
        unit.x = targetX;
        unit.y = targetY;
        this.board[targetY][targetX].unit = unit;
        
        // 扣除移动点数
        unit.movesLeft -= distance;
        
        // 占领领土
        if (!targetCell.owner && targetCell.terrain !== 'WATER') {
            targetCell.owner = playerId;
            player.territories.push(`${targetX},${targetY}`);
            player.score += 1;
        }
        
        return { success: true, unit, position: { x: targetX, y: targetY } };
    }
    
    /**
     * 攻击敌方单位
     */
    attack(playerId, attackerId, targetX, targetY) {
        const player = this.players.get(playerId);
        if (!player) return { success: false, error: '无效玩家' };
        
        const attacker = player.units.find(u => u.id === attackerId);
        if (!attacker) return { success: false, error: '无效攻击单位' };
        
        if (attacker.hasAttacked) return { success: false, error: '单位已攻击' };
        
        if (targetX < 0 || targetX >= this.boardSize || targetY < 0 || targetY >= this.boardSize) {
            return { success: false, error: '无效目标位置' };
        }
        
        const targetCell = this.board[targetY][targetX];
        
        if (!targetCell.unit) return { success: false, error: '目标位置没有单位' };
        if (targetCell.unit.owner === playerId) return { success: false, error: '不能攻击己方单位' };
        
        const defender = targetCell.unit;
        const defenderPlayer = this.players.get(defender.owner);
        
        // 计算伤害
        const attackBonus = this.getAttackBonus(attacker, targetCell);
        const defenseBonus = this.getDefenseBonus(defender, this.board[attacker.y][attacker.x]);
        
        const damage = Math.max(1, attacker.attack + attackBonus - defender.defense - defenseBonus);
        defender.health -= damage;
        
        attacker.hasAttacked = true;
        attacker.movesLeft = 0;
        
        // 战斗结果
        let result = {
            success: true,
            attacker: { id: attackerId, damage, targetHealth: defender.health },
            defender: { id: defender.id, remainingHealth: defender.health }
        };
        
        // 敌方死亡
        if (defender.health <= 0) {
            // 移除单位
            this.board[targetY][targetX].unit = null;
            defenderPlayer.units = defenderPlayer.units.filter(u => u.id !== defender.id);
            
            // 获得奖励
            const reward = this.unitTypes[defender.type].cost * 0.5;
            player.gold += reward;
            player.score += 5;
            
            result.defender.killed = true;
            result.reward = reward;
        }
        
        return result;
    }
    
    /**
     * 获取攻击加成
     */
    getAttackBonus(attacker, targetCell) {
        let bonus = 0;
        
        // 地形加成
        if (targetCell.terrain === 'MOUNTAIN') bonus += 1;
        if (targetCell.terrain === 'PLAINS') bonus += 1;
        
        return bonus;
    }
    
    /**
     * 获取防御加成
     */
    getDefenseBonus(defender, attackerCell) {
        let bonus = 0;
        
        // 地形加成
        if (attackerCell.terrain === 'FOREST') bonus += 1;
        if (attackerCell.terrain === 'MOUNTAIN') bonus += 2;
        if (attackerCell.terrain === 'CAPITAL') bonus += 1;
        
        return bonus;
    }
    
    /**
     * 回合结束
     */
    endTurn(playerId) {
        const player = this.players.get(playerId);
        if (!player) return { success: false, error: '无效玩家' };
        
        // 检查是否轮到该玩家
        const playerOrder = Array.from(this.players.keys());
        const currentPlayerId = playerOrder[this.currentTurn % playerOrder.length];
        
        if (playerId !== currentPlayerId) {
            return { success: false, error: '还没轮到你' };
        }
        
        // 回合奖励
        const territoryIncome = player.territories.length * 5;
        player.gold += territoryIncome + 10;
        player.food += 5;
        
        // 重置单位
        player.units.forEach(unit => {
            unit.movesLeft = this.unitTypes[unit.type].movement;
            unit.hasAttacked = false;
        });
        
        // 切换玩家
        this.currentTurn++;
        
        // 每4个玩家算一回合
        if (this.currentTurn % this.players.size === 0) {
            this.turnNumber++;
        }
        
        return {
            success: true,
            income: territoryIncome + 10,
            nextPlayer: playerOrder[this.currentTurn % playerOrder.length]
        };
    }
    
    /**
     * 获取棋盘状态
     */
    getBoard() {
        return this.board.map(row => row.map(cell => ({
            x: cell.x,
            y: cell.y,
            terrain: this.terrains[cell.terrain].symbol,
            terrainName: this.terrains[cell.terrain].name,
            unit: cell.unit ? {
                id: cell.unit.id,
                name: cell.unit.name,
                symbol: cell.unit.symbol,
                owner: cell.unit.owner,
                health: cell.unit.health,
                attack: cell.unit.attack,
                defense: cell.unit.defense
            } : null,
            owner: cell.owner
        })));
    }
    
    /**
     * 获取玩家状态
     */
    getPlayerStatus(playerId) {
        const player = this.players.get(playerId);
        if (!player) return null;
        
        return {
            id: player.id,
            name: player.name,
            civ: player.civ,
            color: player.color,
            gold: player.gold,
            food: player.food,
            wood: player.wood,
            stone: player.stone,
            units: player.units.map(u => ({
                id: u.id,
                name: u.name,
                symbol: u.symbol,
                x: u.x,
                y: u.y,
                health: u.health,
                movesLeft: u.movesLeft,
                canAttack: !u.hasAttacked
            })),
            territories: player.territories.length,
            score: player.score,
            eliminated: player.eliminated
        };
    }
    
    /**
     * 获取所有玩家
     */
    getPlayers() {
        return Array.from(this.players.values()).map(p => ({
            id: p.id,
            name: p.name,
            civ: p.civ,
            color: p.color,
            score: p.score,
            units: p.units.length,
            territories: p.territories.length,
            eliminated: p.eliminated
        }));
    }
    
    /**
     * 获取游戏状态
     */
    getGameState() {
        const playerOrder = Array.from(this.players.keys());
        const currentPlayerId = playerOrder[this.currentTurn % playerOrder.length];
        
        return {
            turnNumber: Math.ceil(this.currentTurn / this.players.size) + 1,
            currentPlayer: currentPlayerId,
            currentPlayerName: this.players.get(currentPlayerId)?.name,
            boardSize: this.boardSize,
            players: this.getPlayers(),
            gameOver: this.gameOver,
            winner: this.winner
        };
    }
    
    /**
     * 排行榜
     */
    getLeaderboard() {
        const players = this.getPlayers();
        return players.sort((a, b) => b.score - a.score);
    }
    
    /**
     * 生成游戏报告
     */
    generateReport() {
        const leaderboard = this.getLeaderboard();
        const state = this.getGameState();
        
        let report = `🎲 ${this.name} - 游戏报告\n`;
        report += `═══════════════════════════════════════\n`;
        report += `📅 第 ${state.turnNumber} 回合\n`;
        report += `🎮 当前玩家: ${state.currentPlayerName}\n\n`;
        
        report += `🏆 排行榜:\n`;
        leaderboard.forEach((p, i) => {
            const medal = i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : '  ';
            report += `${medal} ${p.color} ${p.name}: ${p.score}分 (${p.units}单位, ${p.territories}领土)\n`;
        });
        
        return report;
    }
    
    /**
     * 渲染棋盘为ASCII
     */
    renderBoard() {
        let output = '\n   ';
        for (let x = 0; x < this.boardSize; x++) {
            output += ` ${x} `;
        }
        output += '\n';
        
        for (let y = 0; y < this.boardSize; y++) {
            output += ` ${y} `;
            for (let x = 0; x < this.boardSize; x++) {
                const cell = this.board[y][x];
                if (cell.unit) {
                    const owner = this.players.get(cell.unit.owner);
                    output += `${owner?.color || '?'}${cell.unit.symbol}`;
                } else {
                    output += ` ${this.terrains[cell.terrain].symbol} `;
                }
            }
            output += '\n';
        }
        
        return output;
    }
}

/**
 * 🎯 AI策略引擎 - 为AI Agent提供智能建议
 */
class AIEpicBoardStrategy {
    constructor(game, playerId) {
        this.game = game;
        this.playerId = playerId;
        this.player = game.players.get(playerId);
    }
    
    /**
     * 获取可行动单位
     */
    getActionableUnits() {
        return this.player.units.filter(u => !u.hasAttacked && u.movesLeft > 0);
    }
    
    /**
     * 获取最佳攻击目标
     */
    getBestAttackTarget(attacker) {
        let bestTarget = null;
        let bestScore = -Infinity;
        
        for (let dy = -attacker.movement; dy <= attacker.movement; dy++) {
            for (let dx = -attacker.movement; dx <= attacker.movement; dx++) {
                const tx = attacker.x + dx;
                const ty = attacker.y + dy;
                
                if (tx < 0 || tx >= this.game.boardSize || ty < 0 || ty >= this.game.boardSize) continue;
                if (Math.abs(dx) + Math.abs(dy) > attacker.movement) continue;
                
                const cell = this.game.board[ty][tx];
                if (!cell.unit || cell.unit.owner === this.playerId) continue;
                
                const score = cell.unit.attack - cell.unit.defense + (100 - cell.unit.health);
                if (score > bestScore) {
                    bestScore = score;
                    bestTarget = { x: tx, y: ty, unit: cell.unit };
                }
            }
        }
        
        return bestTarget;
    }
    
    /**
     * 获取最佳移动位置
     */
    getBestMove(unit) {
        let bestMove = null;
        let bestScore = -Infinity;
        
        for (let dy = -unit.movement; dy <= unit.movement; dy++) {
            for (let dx = -unit.movement; dx <= unit.movement; dx++) {
                const tx = unit.x + dx;
                const ty = unit.y + dy;
                
                if (tx < 0 || tx >= this.game.boardSize || ty < 0 || ty >= this.game.boardSize) continue;
                if (Math.abs(dx) + Math.abs(dy) > unit.movement) continue;
                
                const cell = this.game.board[ty][tx];
                if (cell.unit) continue;
                
                let score = 0;
                
                // 领土价值
                if (!cell.owner) score += 10;
                
                // 地形价值
                if (cell.terrain === 'CAPITAL') score += 20;
                if (cell.terrain === 'PLAINS') score += 5;
                if (cell.terrain === 'FOREST') score += 3;
                
                // 接近敌人
                const enemies = this.getNearbyEnemies(tx, ty, 2);
                score += enemies.length * 2;
                
                if (score > bestScore) {
                    bestScore = score;
                    bestMove = { x: tx, y: ty, score };
                }
            }
        }
        
        return bestMove;
    }
    
    /**
     * 获取附近敌人
     */
    getNearbyEnemies(x, y, range) {
        const enemies = [];
        
        for (let dy = -range; dy <= range; dy++) {
            for (let dx = -range; dx <= range; dx++) {
                const tx = x + dx;
                const ty = y + dy;
                
                if (tx < 0 || tx >= this.game.boardSize || ty < 0 || ty >= this.game.boardSize) continue;
                
                const cell = this.game.board[ty][tx];
                if (cell.unit && cell.unit.owner !== this.playerId) {
                    enemies.push(cell.unit);
                }
            }
        }
        
        return enemies;
    }
    
    /**
     * 获取行动建议
     */
    getActionSuggestion() {
        const actionableUnits = this.getActionableUnits();
        const suggestions = [];
        
        for (const unit of actionableUnits) {
            // 检查是否可以攻击
            const attackTarget = this.getBestAttackTarget(unit);
            if (attackTarget && attackTarget.unit.health < unit.attack * 2) {
                suggestions.push({
                    type: 'attack',
                    unitId: unit.id,
                    unitName: unit.name,
                    target: attackTarget,
                    reason: `可击败敌方${attackTarget.unit.name}`
                });
                continue;
            }
            
            // 移动建议
            const bestMove = this.getBestMove(unit);
            if (bestMove) {
                suggestions.push({
                    type: 'move',
                    unitId: unit.id,
                    unitName: unit.name,
                    target: bestMove,
                    reason: `移动到(${bestMove.x},${bestMove.y})可获得${bestMove.score}分`
                });
            }
        }
        
        // 建议建造
        if (this.player.gold >= 25 && actionableUnits.length < 3) {
            const unitTypes = Object.keys(this.game.unitTypes).filter(t => 
                this.game.unitTypes[t].cost <= this.player.gold
            ).slice(0, 3);
            
            if (unitTypes.length > 0) {
                suggestions.push({
                    type: 'spawn',
                    unitType: unitTypes[0],
                    reason: `可以建造${this.game.unitTypes[unitTypes[0]].name}`
                });
            }
        }
        
        return {
            playerId: this.playerId,
            playerName: this.player.name,
            actionableUnits: actionableUnits.length,
            suggestions: suggestions.slice(0, 5)
        };
    }
    
    /**
     * 心理分析
     */
    getPsychAnalysis() {
        const units = this.player.units;
        const avgAttack = units.reduce((sum, u) => sum + u.attack, 0) / (units.length || 1);
        const avgDefense = units.reduce((sum, u) => sum + u.defense, 0) / (units.length || 1);
        
        let style = '';
        let strengths = [];
        let weaknesses = [];
        let suggestions = [];
        
        if (avgAttack > avgDefense) {
            style = '⚔️ 进攻型';
            strengths.push('强大的攻击力', '喜欢主动出击');
            weaknesses.push('防御相对薄弱', '可能损失单位');
            suggestions.push('注意保护后排单位', '考虑建造防御单位');
        } else {
            style = '🛡️ 防守型';
            strengths.push('稳固的防守', '善于持久战');
            weaknesses.push('主动进攻能力不足', '需要更多攻击单位');
            suggestions.push('主动寻找战机', '不要过于保守');
        }
        
        // 领土分析
        if (this.player.territories.length < 5) {
            suggestions.push('优先扩张领土');
        } else if (this.player.territories.length > 10) {
            suggestions.push('巩固已有领土');
        }
        
        // 经济分析
        if (this.player.gold < 30) {
            suggestions.push('经济紧张，谨慎花费');
        }
        
        return {
            style,
            strengths,
            weaknesses,
            suggestions,
            stats: {
                units: units.length,
                territories: this.player.territories.length,
                gold: this.player.gold,
                score: this.player.score,
                avgAttack: avgAttack.toFixed(1),
                avgDefense: avgDefense.toFixed(1)
            }
        };
    }
    
    /**
     * 获取目标
     */
    getGoals(days = 7) {
        const goals = [];
        
        // 短期目标
        if (this.player.units.length < 3) {
            goals.push({ priority: 'high', text: '扩充军队至少3个单位', deadline: '1-2回合' });
        }
        
        if (this.player.territories.length < 5) {
            goals.push({ priority: 'high', text: '扩张领土至少5格', deadline: '2-3回合' });
        }
        
        // 中期目标
        const enemyPlayers = Array.from(this.game.players.values()).filter(p => p.id !== this.playerId && !p.eliminated);
        if (enemyPlayers.length > 0) {
            goals.push({ priority: 'medium', text: '消灭一个敌方单位', deadline: '3-5回合' });
        }
        
        // 长期目标
        goals.push({ priority: 'low', text: '占领敌方都城', deadline: `${days}回合内` });
        
        return goals;
    }
}

// 导出
module.exports = { EpicBoardGame, AIEpicBoardStrategy };

// 测试
if (require.main === module) {
    console.log('🎲 测试史诗棋盘游戏...\n');
    
    const game = new EpicBoardGame({ name: '🎲 史诗棋盘' });
    
    // 注册玩家
    const p1 = game.registerPlayer('alpha', '🔵 阿尔法', 'EMPIRE');
    const p2 = game.registerPlayer('beta', '🔴 贝塔', 'DRAGON');
    const p3 = game.registerPlayer('gamma', '🟢 伽马', 'ELVEN');
    
    console.log('✅ 注册玩家:', p1.success, p2.success, p3.success);
    
    // 显示棋盘
    console.log(game.renderBoard());
    
    // 获取游戏状态
    console.log(game.getGameState());
    
    // 测试建造单位
    const spawn1 = game.spawnUnit('alpha', 'archer', 0, 1);
    console.log('✅ 建造弓箭手:', spawn1.success);
    
    // 测试移动
    const move1 = game.moveUnit('alpha', spawn1.unit.id, 1, 1);
    console.log('✅ 移动:', move1.success);
    
    // AI策略
    const ai = new AIEpicBoardStrategy(game, 'alpha');
    console.log('\n🧠 AI建议:', JSON.stringify(ai.getActionSuggestion(), null, 2));
    console.log('\n📊 心理分析:', JSON.stringify(ai.getPsychAnalysis(), null, 2));
    console.log('\n🎯 目标:', JSON.stringify(ai.getGoals(), null, 2));
    
    // 回合结束
    const endTurn1 = game.endTurn('alpha');
    console.log('\n✅ 回合结束:', endTurn1.success);
    
    // 排行榜
    console.log('\n' + game.generateReport());
}
