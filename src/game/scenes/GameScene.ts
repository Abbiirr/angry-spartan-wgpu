// ===== src/game/scenes/GameScene.ts =====
import { Assets, TilingSprite } from 'pixi.js';
import { Scene } from './Scene';
import { Player } from '../entities/Player';
import { Game } from '../Game';
import { GROUND_Y, PLAYER_SPEED, JUMP_POWER } from '../utils/constants';

export class GameScene extends Scene {
    player!: Player;
    background!: TilingSprite;

    constructor(game: Game) {
        super(game);
    }

    onEnter(): void {
        this.setupBackground();
        this.setupPlayer();
    }

    setupBackground(): void {
        const bgTexture = Assets.get('backgrounds/oceanside.png');
        if (bgTexture) {
            this.background = new TilingSprite(bgTexture, this.game.app.screen.width, this.game.app.screen.height);
            this.background.tilePosition.x = 0;
            this.background.tilePosition.y = 0;
            this.addChild(this.background);
        }
    }

    setupPlayer(): void {
        const sheet = Assets.get('characters/gladiator.json');
        if (!sheet) return;

        const textures = Object.keys(sheet.textures)
            .sort()
            .map(k => sheet.textures[k])
            .filter(Boolean);

        this.player = new Player(textures);
        this.player.x = this.game.app.screen.width * 0.25;
        this.player.y = GROUND_Y;
        this.addChild(this.player);
    }

    update(delta: number): void {
        if (!this.player) return;

        const input = this.game.input;
        const physics = this.game.physics;

        const movingRight = input.isKeyDown('arrowright') || input.isKeyDown('d');
        const movingLeft = input.isKeyDown('arrowleft') || input.isKeyDown('a');

        if (movingRight) {
            this.player.velocity.x = PLAYER_SPEED;
            this.player.sprite.scale.x = Math.abs(this.player.sprite.scale.x);
            if (!this.player.sprite.playing) this.player.sprite.play();
        } else if (movingLeft) {
            this.player.velocity.x = -PLAYER_SPEED;
            this.player.sprite.scale.x = -Math.abs(this.player.sprite.scale.x);
            if (!this.player.sprite.playing) this.player.sprite.play();
        } else {
            this.player.velocity.x = 0;
            if (this.player.sprite.playing) {
                this.player.sprite.gotoAndStop(0);
            }
        }

        const jump = input.isKeyDown(' ') || input.isKeyDown('arrowup');
        if (jump && this.player.isGrounded) {
            this.player.velocity.y = -JUMP_POWER;
            this.player.isGrounded = false;
        }

        physics.applyGravity(this.player);
        physics.applyFriction(this.player);

        this.player.update(delta);

        if (this.player.y >= GROUND_Y) {
            this.player.y = GROUND_Y;
            this.player.velocity.y = 0;
            this.player.isGrounded = true;
        }

        const playerWidth = this.player.sprite.texture ?
            this.player.sprite.texture.width * Math.abs(this.player.sprite.scale.x) : 167;

        this.player.x = Math.max(playerWidth * 0.5,
            Math.min(this.player.x, this.game.app.screen.width - playerWidth * 0.5));

        if (this.background) {
            this.background.tilePosition.x -= this.player.velocity.x * 0.5 * delta;
        }
    }

    onExit(): void { }
}
