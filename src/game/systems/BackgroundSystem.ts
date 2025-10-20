import { Assets, Container, Sprite, Texture } from 'pixi.js';

export class BackgroundSystem {
    private container: Container;
    private backgrounds: Sprite[] = [];
    private backgroundSequence: string[];
    private currentIndex = 0;
    private scrollSpeed = 0;
    private screenWidth: number;
    private screenHeight: number;

    constructor(
        container: Container,
        backgroundSequence: string[],
        screenWidth: number,
        screenHeight: number
    ) {
        this.container = container;
        this.backgroundSequence = backgroundSequence;
        this.screenWidth = screenWidth;
        this.screenHeight = screenHeight;
        this.setupBackgrounds();
    }

    private setupBackgrounds(): void {
        // Create initial backgrounds to fill the screen and beyond
        for (let i = 0; i < 3; i++) {
            this.addBackground(i);
        }
    }

    private addBackground(index: number): void {
        const bgIndex = index % this.backgroundSequence.length;
        const alias = this.backgroundSequence[bgIndex];
        const texture = Assets.get(alias) as Texture;

        if (!texture) {
            console.warn(`Background texture not found: ${alias}`);
            return;
        }

        const sprite = new Sprite(texture);

        // Scale to fit screen height
        const scale = this.screenHeight / texture.height;
        sprite.scale.set(scale);

        // Position backgrounds side by side
        if (this.backgrounds.length > 0) {
            const lastBg = this.backgrounds[this.backgrounds.length - 1];
            sprite.x = lastBg.x + lastBg.width;
        } else {
            sprite.x = 0;
        }

        sprite.y = 0;

        this.backgrounds.push(sprite);
        this.container.addChild(sprite);
    }

    update(delta: number): void {
        // Move all backgrounds
        for (const bg of this.backgrounds) {
            bg.x += this.scrollSpeed * delta;
        }

        // Check if the first background has moved off screen to the left
        const firstBg = this.backgrounds[0];
        if (firstBg && firstBg.x + firstBg.width < 0) {
            // Remove the first background
            this.container.removeChild(firstBg);
            this.backgrounds.shift();

            // Add a new background at the end
            this.addBackground(this.currentIndex + this.backgrounds.length);
        }

        // Check if we need to add a background on the right
        const lastBg = this.backgrounds[this.backgrounds.length - 1];
        if (lastBg && lastBg.x + lastBg.width < this.screenWidth + this.screenWidth) {
            this.addBackground(this.currentIndex + this.backgrounds.length);
        }

        // Update current index based on how many backgrounds have passed
        while (this.backgrounds.length > 0 && this.backgrounds[0].x + this.backgrounds[0].width < 0) {
            this.currentIndex++;
        }
    }

    setScrollSpeed(speed: number): void {
        this.scrollSpeed = speed;
    }

    getScrollSpeed(): number {
        return this.scrollSpeed;
    }

    destroy(): void {
        for (const bg of this.backgrounds) {
            this.container.removeChild(bg);
            bg.destroy();
        }
        this.backgrounds = [];
    }
}
