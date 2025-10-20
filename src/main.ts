import {
  Application,
  Assets,
  AnimatedSprite,
  TilingSprite,
  Texture,
} from 'pixi.js';
import './style.css';

async function boot() {
  const app = new Application();
  await app.init({
    resizeTo: window,
    background: '#000000',
    preference: 'webgpu', // you can switch to 'webgl' temporarily if debugging
  });
  document.getElementById('app')!.appendChild(app.canvas);

  // --- Load assets from /public/assets ---
  await Assets.init({ basePath: '/assets' });
  const bgPath = 'backgrounds/oceanside.png';     // make sure these paths exist
  const sheetPath = 'characters/gladiator.json';

  const [bgTex, sheet] = await Promise.all([
    Assets.load<Texture>(bgPath),
    Assets.load<any>(sheetPath),
  ]);

  // --- Background (v8 constructor signature) ---
  // TilingSprite expects (texture, width, height)
  const bg = new TilingSprite(bgTex, app.screen.width, app.screen.height);
  // ensure tilePosition exists and is numeric
  if (!bg.tilePosition) bg.tilePosition = { x: 0, y: 0 } as any;
  if (!Number.isFinite(bg.tilePosition.x)) bg.tilePosition.x = 0;
  if (!Number.isFinite(bg.tilePosition.y)) bg.tilePosition.y = 0;
  app.stage.addChild(bg);

  // --- Player animation ---
  let player: AnimatedSprite;
  if (sheet?.animations && Object.keys(sheet.animations).length) {
    const name = Object.keys(sheet.animations).find(n => /run|walk/i.test(n)) ?? Object.keys(sheet.animations)[0];
    player = new AnimatedSprite(sheet.animations[name]);
  } else {
    const frames = Object.keys(sheet.textures)
      .sort()
      .map((k) => sheet.textures[k])
      .filter(Boolean) as Texture[];
    player = new AnimatedSprite(frames);
  }

  const groundY = () => app.screen.height - 40;

  player.anchor.set(0.5, 1);
  player.x = app.screen.width * 0.25;
  player.y = groundY();
  player.animationSpeed = 0.15;
  player.loop = true;
  player.scale.set(1, 1);
  player.gotoAndStop(0);               // idle pose
  app.stage.addChild(player);

  // --- Keyboard handling (prevent page from reacting to arrows) ---
  const keys: Record<string, boolean> = {};
  const handle = (type: 'down' | 'up') => (e: KeyboardEvent) => {
    const k = e.key.toLowerCase();
    if (['arrowleft', 'arrowright', 'arrowup', 'arrowdown', ' '].includes(k)) e.preventDefault();
    keys[k] = type === 'down';
  };
  window.addEventListener('keydown', handle('down'), { passive: false });
  window.addEventListener('keyup', handle('up'), { passive: false });

  // --- Game loop ---
  // Replace the movement logic in your ticker with this:
  app.ticker.add((dt) => {
    try {
      const movingRight = keys['arrowright'] || keys['d'];
      const movingLeft = keys['arrowleft'] || keys['a'];
      const moving = movingRight || movingLeft;

      // flip to face movement
      if (movingRight) player.scale.x = 1;
      if (movingLeft) player.scale.x = -1;

      // animate only while moving
      if (moving) {
        if (!player.playing) player.play();
      } else if (player.playing) {
        player.gotoAndStop(0);
      }

      const delta = Number(dt) || 0;
      const px = 3 * delta;

      // Use actual sprite dimensions from the texture
      const playerWidth = player.texture ? player.texture.width * Math.abs(player.scale.x) : 167;

      if (movingRight) {
        player.x = Math.min(player.x + px, app.screen.width - playerWidth * 0.5);
        bg.tilePosition.x -= 0.5 * delta;
      } else if (movingLeft) {
        player.x = Math.max(player.x - px, playerWidth * 0.5);
        bg.tilePosition.x += 0.5 * delta;
      }

      player.y = groundY();
    } catch (err) {
      console.error('[ticker error]', err);
    }
  });

  // --- Resize ---
  window.addEventListener('resize', () => {
    bg.width = app.screen.width;
    bg.height = app.screen.height;
    player.y = groundY();
  });
}

boot();
