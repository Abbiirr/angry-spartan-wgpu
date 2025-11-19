import { AnimatedSprite, Texture } from 'pixi.js';
import { Entity } from './Entity';

export const PlayerState = {
    IDLE: 'idle',
    RUN: 'run',
    JUMP: 'jump',
    ATTACK: 'attack'
} as const;

export type PlayerState = typeof PlayerState[keyof typeof PlayerState];

export class Player extends Entity {
    sprite: AnimatedSprite;
    speed = 3;
    jumpPower = 15;
    isGrounded = true;
    allTextures: Texture[];
    currentState: PlayerState = PlayerState.IDLE;
    isAttacking = false;
    attackDuration = 400; // milliseconds
    attackTimer = 0;
    facingRight = true;

    // Animation frame ranges
    animations = {
        idle: { start: 0, end: 1 },
        run: { start: 2, end: 5 },
        jump: { start: 0, end: 0 }, // Use idle frame for jump
        attack: { start: 2, end: 3 } // Use frames with sword for attack
    };

    constructor(textures: Texture[] | Record<string, Texture>) {
        super();
        // Accept either an array of textures or an atlas textures map
        this.allTextures = Array.isArray(textures) ? textures : Object.values(textures);
        this.sprite = new AnimatedSprite(this.allTextures);
        this.addChild(this.sprite);
        this.sprite.anchor.set(0.5, 1);
        this.sprite.animationSpeed = 0.15;
        this.sprite.loop = true;
        this.setState(PlayerState.IDLE);
    }

    setState(state: PlayerState) {
        if (this.currentState === state && state !== PlayerState.ATTACK) return;

        this.currentState = state;
        const anim = this.animations[state];

        // Set textures for this animation
        const animTextures = this.allTextures.slice(anim.start, anim.end + 1);
        this.sprite.textures = animTextures;

        // Configure animation based on state
        switch (state) {
            case PlayerState.IDLE:
                this.sprite.animationSpeed = 0.1;
                this.sprite.loop = true;
                this.sprite.gotoAndPlay(0);
                break;
            case PlayerState.RUN:
                this.sprite.animationSpeed = 0.2;
                this.sprite.loop = true;
                this.sprite.gotoAndPlay(0);
                break;
            case PlayerState.JUMP:
                this.sprite.animationSpeed = 0.1;
                this.sprite.loop = false;
                this.sprite.gotoAndStop(0);
                break;
            case PlayerState.ATTACK:
                this.sprite.animationSpeed = 0.25;
                this.sprite.loop = false;
                this.sprite.gotoAndPlay(0);
                this.isAttacking = true;
                this.attackTimer = this.attackDuration;
                break;
        }
    }

    update(delta: number) {
        // Update attack timer
        if (this.isAttacking) {
            this.attackTimer -= delta * 16.67; // Convert delta to ms (assuming 60fps)
            if (this.attackTimer <= 0) {
                this.isAttacking = false;
            }
        }

        // Simple physics integration
        this.x += this.velocity.x * delta;
        this.y += this.velocity.y * delta;
    }

    attack() {
        if (!this.isAttacking) {
            this.setState(PlayerState.ATTACK);
        }
    }

    setFacingDirection(right: boolean) {
        this.facingRight = right;
        this.sprite.scale.x = right ? Math.abs(this.sprite.scale.x) : -Math.abs(this.sprite.scale.x);
    }

    takeDamage(amount: number) {
        this.health = Math.max(0, this.health - amount);
    }
}
