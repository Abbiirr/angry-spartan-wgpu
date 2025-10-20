// ===== src/game/utils/types.ts =====
export interface GameConfig {
    width: number;
    height: number;
    backgroundColor: number;
}

export interface EntityStats {
    health: number;
    damage: number;
    speed: number;
}

export type GameState = 'menu' | 'playing' | 'paused' | 'game_over';