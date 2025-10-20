import { AnimatedSprite, Texture } from 'pixi.js';
import { Entity } from './Entity';

export class Player extends Entity {
    sprite: AnimatedSprite;
    speed = 3;
    jumpPower = 15;
    isGrounded = true;

    constructor(textures: Texture[] | Record<string, Texture>) {
        super();
        // Accept either an array of textures or an atlas textures map
        const frames = Array.isArray(textures) ? textures : Object.values(textures);
        this.sprite = new AnimatedSprite(frames);
        this.addChild(this.sprite);
        this.sprite.anchor.set(0.5, 1);
        this.sprite.animationSpeed = 0.15;
        this.sprite.loop = true;
    }

    update(delta: number) {
        // simple physics integration
        this.x += this.velocity.x * delta;
        this.y += this.velocity.y * delta;

        if (this.sprite.playing === false) this.sprite.gotoAndStop(0);
    }

    attack() {
        // placeholder for combat logic
    }

    takeDamage(amount: number) {
        this.health = Math.max(0, this.health - amount);
    }
}
