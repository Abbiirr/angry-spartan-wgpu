// ===== src/game/entities/Platform.ts =====
import { Sprite, Texture } from 'pixi.js';
import { Entity } from './Entity';

export class Platform extends Entity {
    sprite: Sprite;

    constructor(texture: Texture, x: number, y: number) {
        super();
        this.sprite = new Sprite(texture);
        this.sprite.x = 0;
        this.sprite.y = 0;
        this.addChild(this.sprite);

        // Set platform position
        this.x = x;
        this.y = y;
    }

    update(_delta: number): void {
        // Platforms are static
    }

    takeDamage(_amount: number): void {
        // Platforms don't take damage
    }
}