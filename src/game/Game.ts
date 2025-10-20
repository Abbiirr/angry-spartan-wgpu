// ===== src/game/Game.ts =====
import { Application, Assets } from 'pixi.js';
import { SceneManager } from './managers/SceneManager';
import { AssetManager } from './managers/AssetManager';
import { InputSystem } from './systems/InputSystem';
import { PhysicsSystem } from './systems/PhysicsSystem';
import { GameScene } from './scenes/GameScene';
import { GAME_WIDTH, GAME_HEIGHT } from './utils/constants';

export class Game {
    app: Application;
    sceneManager: SceneManager;
    assetManager: AssetManager;
    input: InputSystem;
    physics: PhysicsSystem;

    constructor() {
        this.app = new Application();
        this.sceneManager = new SceneManager(this);
        this.assetManager = new AssetManager();
        this.input = new InputSystem();
        this.physics = new PhysicsSystem();
    }

    async init(): Promise<void> {
        await this.app.init({
            width: GAME_WIDTH,
            height: GAME_HEIGHT,
            background: 0x87CEEB,
            resizeTo: window,
        });

        const mount = document.getElementById('app') ?? document.body;
        mount.appendChild(this.app.canvas);

        await Assets.init({ basePath: '/assets' });

        try {
            await this.assetManager.load([
                'characters/gladiator.json',
                'characters/gladiator.png',
                'backgrounds/oceanside.png'
            ]);
        } catch (err) {
            console.warn('Some assets failed to load:', err);
        }

        const gameScene = new GameScene(this);
        this.sceneManager.changeScene(gameScene);

        this.app.ticker.add((ticker) => {
            const delta = ticker.deltaTime;
            this.sceneManager.update(delta);
        });
    }
}