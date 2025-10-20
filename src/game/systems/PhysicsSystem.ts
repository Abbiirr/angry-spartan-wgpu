// ===== src/game/systems/PhysicsSystem.ts =====
export class PhysicsSystem {
    gravity = 0.8;
    friction = 0.9;

    applyGravity(entity: any) {
        if (!entity.isGrounded) {
            entity.velocity.y += this.gravity;
        }
    }

    applyFriction(entity: any) {
        entity.velocity.x *= this.friction;
    }
}