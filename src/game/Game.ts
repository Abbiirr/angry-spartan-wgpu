// ===== src/game/Game.ts (simplified loading) =====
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

        // Load assets directly without manifest
        try {
            // Load all assets with absolute paths from public folder
            await Assets.load([
                { alias: 'player', src: '/assets/characters/gladiator.json' },
                { alias: 'bg-oceanside', src: '/assets/backgrounds/oceanside.png' },
                { alias: 'bg-desert-to-ocean', src: '/assets/backgrounds/desert_to_ocean.png' },
                { alias: 'bg-desert2', src: '/assets/backgrounds/desert2.png' },
                { alias: 'platform-long', src: '/assets/platforms/platform_long.png' },
                { alias: 'platform-medium', src: '/assets/platforms/platform_medium.png' },
                { alias: 'platform-small', src: '/assets/platforms/platform_small.png' }
            ]);
            console.log('Assets loaded successfully');
        } catch (err) {
            console.error('Failed to load assets:', err);
            console.warn('Using fallback graphics');
        } const gameScene = new GameScene(this);
        this.sceneManager.changeScene(gameScene);

        this.app.ticker.add((ticker) => {
            const delta = ticker.deltaTime;
            this.sceneManager.update(delta);
        });
    }
}