// ===== src/game/managers/AssetManager.ts =====
import { Assets } from 'pixi.js';

export class AssetManager {
    async load(list: string[]) {
        await Promise.all(list.map((p) => Assets.load(p)));
    }
}