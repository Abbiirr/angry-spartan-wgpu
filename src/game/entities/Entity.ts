// ===== src/game/entities/Entity.ts =====
import { Container } from 'pixi.js';

export abstract class Entity extends Container {
    velocity = { x: 0, y: 0 };
    health = 100;
    maxHealth = 100;

    abstract update(delta: number): void;
    abstract takeDamage(amount: number): void;
}