// ===== src/game/managers/SceneManager.ts =====
import { Container } from 'pixi.js';
import { Game } from '../Game';
import { Scene } from '../scenes/Scene';

export class SceneManager {
    game: Game;
    current?: Scene;
    root: Container;

    constructor(game: Game) {
        this.game = game;
        this.root = new Container();
        this.game.app.stage.addChild(this.root);
    }

    changeScene(scene: Scene) {
        if (this.current) {
            this.current.onExit();
            this.root.removeChild(this.current);
        }
        this.current = scene;
        this.root.addChild(scene);
        scene.onEnter();
    }

    update(delta: number) {
        if (this.current) this.current.update(delta);
    }
}