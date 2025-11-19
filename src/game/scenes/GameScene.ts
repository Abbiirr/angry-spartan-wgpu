// ===== src/game/scenes/GameScene.ts =====
import { Assets, Container, Graphics } from 'pixi.js';
import { Scene } from './Scene';
import { Player, PlayerState } from '../entities/Player';
import { Platform } from '../entities/Platform';
import { Game } from '../Game';
import { PLAYER_SPEED, JUMP_POWER } from '../utils/constants';
import { CollisionSystem } from '../systems/CollisionSystem';
import { BackgroundSystem } from '../systems/BackgroundSystem';

export class GameScene extends Scene {
    player!: Player;
    platforms: Platform[] = [];
    platformContainer!: Container;
    collisionSystem: CollisionSystem;
    backgroundSystem!: BackgroundSystem;
    worldContainer!: Container;

    constructor(game: Game) {
        super(game);
        this.collisionSystem = new CollisionSystem();
    }

    onEnter(): void {
        // Create world container for camera movement
        this.worldContainer = new Container();
        this.addChild(this.worldContainer);

        this.setupBackground();
        this.setupPlatforms();
        this.setupPlayer();
    }

    setupBackground(): void {
        // Create background container inside world container so it scrolls
        const bgContainer = new Container();
        this.worldContainer.addChildAt(bgContainer, 0); // Add at bottom layer of world

        // Create background system with scrolling backgrounds
        const backgroundSequence = ['bg-oceanside', 'bg-desert-to-ocean', 'bg-desert2'];
        this.backgroundSystem = new BackgroundSystem(
            bgContainer,
            backgroundSequence,
            this.game.app.screen.width,
            this.game.app.screen.height
        );
    }

    setupPlatforms(): void {
        this.platformContainer = new Container();
        this.worldContainer.addChild(this.platformContainer);

        // Try to load platform textures
        const platformLongTexture = Assets.get('platform-long');
        const platformMediumTexture = Assets.get('platform-medium');
        const platformSmallTexture = Assets.get('platform-small');

        if (platformLongTexture) {
            // Create ground platform - very long
            const platformWidth = platformLongTexture.width;
            const groundY = 650;
            const totalGroundLength = 5000;
            const repeatCount = Math.ceil(totalGroundLength / platformWidth);

            for (let i = 0; i < repeatCount; i++) {
                const platformX = i * platformWidth - i;
                const platform = new Platform(platformLongTexture, platformX, groundY);
                this.platforms.push(platform);
                this.platformContainer.addChild(platform);
            }

            // Add elevated platforms for platforming gameplay
            // Medium platforms
            if (platformMediumTexture) {
                // First set of platforms
                this.addPlatform(platformMediumTexture, 600, 500);
                this.addPlatform(platformMediumTexture, 900, 450);
                this.addPlatform(platformMediumTexture, 1200, 400);
                this.addPlatform(platformMediumTexture, 1500, 350);

                // Second set - going back down
                this.addPlatform(platformMediumTexture, 1800, 400);
                this.addPlatform(platformMediumTexture, 2100, 450);
                this.addPlatform(platformMediumTexture, 2400, 500);

                // Third set - higher platforms
                this.addPlatform(platformMediumTexture, 2800, 350);
                this.addPlatform(platformMediumTexture, 3200, 300);
                this.addPlatform(platformMediumTexture, 3600, 350);

                // Fourth set - back to ground level area
                this.addPlatform(platformMediumTexture, 4000, 500);
                this.addPlatform(platformMediumTexture, 4400, 550);
            }

            // Small platforms for challenging jumps
            if (platformSmallTexture) {
                this.addPlatform(platformSmallTexture, 750, 400);
                this.addPlatform(platformSmallTexture, 1050, 350);
                this.addPlatform(platformSmallTexture, 1350, 300);
                this.addPlatform(platformSmallTexture, 2950, 250);
                this.addPlatform(platformSmallTexture, 3400, 250);
            }
        } else {
            // Fallback: Create simple graphics platforms
            const platformGraphics = new Graphics();
            platformGraphics.beginFill(0x8B4513);
            platformGraphics.drawRect(0, 0, 200, 40);
            platformGraphics.endFill();

            const texture = this.game.app.renderer.generateTexture(platformGraphics);
            const platformWidth = 200;
            const platformY = 550;
            const totalPlatformLength = 5000;
            const repeatCount = Math.ceil(totalPlatformLength / platformWidth);

            for (let i = 0; i < repeatCount; i++) {
                const platformX = i * platformWidth - i;
                const platform = new Platform(texture, platformX, platformY);
                this.platforms.push(platform);
                this.platformContainer.addChild(platform);
            }
        }
    }

    private addPlatform(texture: any, x: number, y: number): void {
        const platform = new Platform(texture, x, y);
        this.platforms.push(platform);
        this.platformContainer.addChild(platform);
    }

    setupPlayer(): void {
        const sheet = Assets.get('player');

        if (sheet && sheet.textures) {
            // Use gladiator sprite
            const textures = Object.keys(sheet.textures)
                .sort()
                .map(k => sheet.textures[k])
                .filter(Boolean);
            this.player = new Player(textures);
        } else {
            // Create simple rectangle player as fallback
            const playerGraphics = new Graphics();
            playerGraphics.beginFill(0xFF0000);
            playerGraphics.drawRect(0, 0, 40, 60);
            playerGraphics.endFill();

            const texture = this.game.app.renderer.generateTexture(playerGraphics);
            this.player = new Player([texture]);
        }

        // Start player on the platform
        this.player.x = 400;
        this.player.y = 550;
        this.worldContainer.addChild(this.player);
    }

    update(delta: number): void {
        if (!this.player) return;

        const input = this.game.input;
        const physics = this.game.physics;

        // Attack input
        if ((input.isKeyDown('x') || input.isKeyDown('j')) && !this.player.isAttacking) {
            this.player.attack();
        }

        // Don't allow movement during attack
        if (!this.player.isAttacking) {
            // Horizontal movement
            const movingRight = input.isKeyDown('arrowright') || input.isKeyDown('d');
            const movingLeft = input.isKeyDown('arrowleft') || input.isKeyDown('a');

            if (movingRight) {
                this.player.velocity.x = PLAYER_SPEED;
                this.player.setFacingDirection(true);
                if (this.player.isGrounded) {
                    this.player.setState(PlayerState.RUN);
                }
            } else if (movingLeft) {
                this.player.velocity.x = -PLAYER_SPEED;
                this.player.setFacingDirection(false);
                if (this.player.isGrounded) {
                    this.player.setState(PlayerState.RUN);
                }
            } else {
                this.player.velocity.x = 0;
                if (this.player.isGrounded) {
                    this.player.setState(PlayerState.IDLE);
                }
            }

            // Jumping
            const jump = input.isKeyDown(' ') || input.isKeyDown('arrowup') || input.isKeyDown('w');
            if (jump && this.player.isGrounded) {
                this.player.velocity.y = -JUMP_POWER;
                this.player.isGrounded = false;
                this.player.setState(PlayerState.JUMP);
            }
        } else {
            // Stop horizontal movement during attack
            this.player.velocity.x = 0;
        }

        // Apply physics
        physics.applyGravity(this.player);
        if (!this.player.isAttacking) {
            physics.applyFriction(this.player);
        }

        // Update player position
        this.player.update(delta);

        // Platform collisions
        const collidedPlatform = this.collisionSystem.checkPlatformCollisions(this.player, this.platforms);

        if (collidedPlatform) {
            // Land on platform
            const platformTop = collidedPlatform.getBounds().y;
            this.player.y = platformTop;
            this.player.velocity.y = 0;

            if (!this.player.isGrounded) {
                // Just landed
                this.player.isGrounded = true;
                if (!this.player.isAttacking) {
                    this.player.setState(PlayerState.IDLE);
                }
            }
        } else {
            // In air
            if (this.player.isGrounded) {
                this.player.isGrounded = false;
                if (!this.player.isAttacking) {
                    this.player.setState(PlayerState.JUMP);
                }
            }
        }

        // Check if player fell off screen (death condition)
        if (this.player.y > this.game.app.screen.height + 100) {
            console.log('Player died!');
            // Reset player position to starting point
            this.player.x = 400;
            this.player.y = 200;
            this.player.velocity.x = 0;
            this.player.velocity.y = 0;
            this.player.setState(PlayerState.IDLE);
        }

        // Camera follows player horizontally
        const screenCenterX = this.game.app.screen.width / 2;
        const cameraX = this.player.x - screenCenterX;

        // Clamp camera to world bounds (don't show before start or after end)
        const maxCameraX = 5000 - this.game.app.screen.width; // Platform length - screen width
        const clampedCameraX = Math.max(0, Math.min(cameraX, maxCameraX));

        // Move world container to create camera effect
        this.worldContainer.x = -clampedCameraX;

        // Prevent player from going off the left edge of the platform
        if (this.player.x < 0) {
            this.player.x = 0;
        }
        // Prevent player from going off the right edge of the platform
        if (this.player.x > 5000) {
            this.player.x = 5000;
        }
    }

    onExit(): void { }
}