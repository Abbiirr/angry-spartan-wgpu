// ===== src/game/scenes/Scene.ts =====
import { Container } from 'pixi.js';
import { Game } from '../Game';

export abstract class Scene extends Container {
    game: Game;

    constructor(game: Game) {
        super();
        this.game = game;
    }

    abstract onEnter(): void;
    abstract onExit(): void;
    abstract update(delta: number): void;
}