// ===== src/game/systems/CollisionSystem.ts =====
import { Rectangle } from 'pixi.js';
import { Player } from '../entities/Player';
import { Platform } from '../entities/Platform';

export class CollisionSystem {
    checkPlatformCollisions(player: Player, platforms: Platform[]): Platform | null {
        const playerBounds = this.getPlayerBounds(player);

        for (const platform of platforms) {
            const platformBounds = platform.getBounds();
            const platformRect = new Rectangle(
                platformBounds.x,
                platformBounds.y,
                platformBounds.width,
                platformBounds.height
            );

            if (this.intersects(playerBounds, platformRect)) {
                // Check if player is falling onto platform (not jumping through)
                if (player.velocity.y >= 0) {
                    const playerBottom = playerBounds.y + playerBounds.height;
                    const platformTop = platformBounds.y;

                    // Only collide if player's bottom is near platform's top
                    if (playerBottom - platformTop < 20 && playerBottom > platformTop) {
                        return platform;
                    }
                }
            }
        }

        return null;
    }

    private getPlayerBounds(player: Player): Rectangle {
        const width = player.sprite.texture ? player.sprite.texture.width * Math.abs(player.sprite.scale.x) : 167;
        const height = player.sprite.texture ? player.sprite.texture.height : 250;

        return new Rectangle(
            player.x - width * 0.5,
            player.y - height,
            width,
            height
        );
    }

    private intersects(a: Rectangle, b: Rectangle): boolean {
        return a.x < b.x + b.width &&
            a.x + a.width > b.x &&
            a.y < b.y + b.height &&
            a.y + a.height > b.y;
    }
}