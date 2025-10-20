// ===== src/game/systems/InputSystem.ts =====
export class InputSystem {
    keys: Record<string, boolean> = {};

    constructor() {
        this.setupListeners();
    }

    setupListeners() {
        window.addEventListener('keydown', (e: KeyboardEvent) => {
            this.keys[e.key.toLowerCase()] = true;
            if (['arrowleft', 'arrowright', 'arrowup', 'arrowdown', ' '].includes(e.key.toLowerCase())) {
                e.preventDefault();
            }
        }, { passive: false });

        window.addEventListener('keyup', (e: KeyboardEvent) => {
            this.keys[e.key.toLowerCase()] = false;
        });
    }

    isKeyDown(key: string): boolean {
        return !!this.keys[key.toLowerCase()];
    }
}