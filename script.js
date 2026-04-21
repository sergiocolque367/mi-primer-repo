/**
 * Super Mario Engine Advanced
 * Architecture: ES6 Classes
 */

// ==========================================
// CONSTANTS & CONFIG
// ==========================================
const GAME_WIDTH = 1280;
const GAME_HEIGHT = 720;
const TILE_SIZE = 64;
const GRAVITY = 0.8;

const CHARACTERS = {
    fire: { color: '#FF4500', speedMult: 1.2, jumpMult: 1.0, scoreMult: 1.0, frictionMult: 1.0, gravityMult: 1.0, earthImmunity: false },
    air: { color: '#E0FFFF', speedMult: 1.0, jumpMult: 1.0, scoreMult: 1.0, frictionMult: 1.0, gravityMult: 0.8, earthImmunity: false },
    earth: { color: '#32CD32', speedMult: 1.0, jumpMult: 1.0, scoreMult: 1.0, frictionMult: 1.0, gravityMult: 1.0, earthImmunity: true },
    water: { color: '#1E90FF', speedMult: 1.0, jumpMult: 1.0, scoreMult: 1.0, frictionMult: 0.98, gravityMult: 1.0, earthImmunity: false },
    lightning: { color: '#FFD700', speedMult: 1.0, jumpMult: 1.0, scoreMult: 2.0, frictionMult: 1.0, gravityMult: 1.0, earthImmunity: false }
};

const BIOMES = [
    {
        id: 1, name: "Bosque Antiguo",
        bgStart: '#1a4a20', bgEnd: '#0d2610',
        platColor: '#3a5f2b', groundTop: '#4ade80',
        friction: 0.85, wind: 0, gravityMult: 1.0,
        storyTitle: "Capítulo 1", storyText: "El antiguo bosque esconde secretos... y peligros."
    },
    {
        id: 2, name: "La Forja",
        bgStart: '#4a1a1a', bgEnd: '#260d0d',
        platColor: '#5f2b2b', groundTop: '#de4a4a',
        friction: 0.85, wind: 0, gravityMult: 1.0, isBlinking: true,
        storyTitle: "Capítulo 2", storyText: "Plataformas que aparecen y desaparecen. Calcula tus saltos."
    },
    {
        id: 3, name: "El Glaciar",
        bgStart: '#1a3a4a', bgEnd: '#0d1f26',
        platColor: '#2b4a5f', groundTop: '#4a9cde',
        friction: 0.98, wind: 0, gravityMult: 1.0,
        storyTitle: "Capítulo 3", storyText: "El hielo no perdona. Tus pasos resbalarán."
    },
    {
        id: 4, name: "El Abismo",
        bgStart: '#2a1a4a', bgEnd: '#140d26',
        platColor: '#3d2b5f', groundTop: '#8c4ade',
        friction: 0.85, wind: 0, gravityMult: 1.2, movingPlatforms: true,
        storyTitle: "Capítulo 4", storyText: "La gravedad aumenta y la tierra se mueve. Resiste."
    },
    {
        id: 5, name: "El Trono",
        bgStart: '#171717', bgEnd: '#000000',
        platColor: '#404040', groundTop: '#9ca3af',
        friction: 0.85, wind: 0, gravityMult: 1.0, isBossLevel: true,
        storyTitle: "Capítulo Final", storyText: "El señor de los elementos te espera."
    }
];

// ==========================================
// UTILS
// ==========================================
function rectIntersect(r1, r2) {
    return !(r2.x > r1.x + r1.w || 
             r2.x + r2.w < r1.x || 
             r2.y > r1.y + r1.h ||
             r2.y + r2.h < r1.y);
}

// ==========================================
// INPUT MANAGER
// ==========================================
class InputManager {
    constructor() {
        this.moveLeft = false;
        this.moveRight = false;
        this.jump = false;
        this.action = false;
    }

    initPC() {
        window.addEventListener('keydown', (e) => {
            if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' '].includes(e.key)) {
                e.preventDefault(); // Prevención de Scroll
            }
            this.handleKey(e.key, true);
        });

        window.addEventListener('keyup', (e) => {
            this.handleKey(e.key, false);
        });

        const mobileControls = document.getElementById('mobile-controls');
        if (mobileControls) mobileControls.style.display = 'none';
    }

    initMobile() {
        const mobileControls = document.getElementById('mobile-controls');
        if (mobileControls) mobileControls.style.display = 'flex';

        this.bindTouch('btn-left', 'left');
        this.bindTouch('btn-right', 'right');
        this.bindTouch('btn-jump', 'jump');
        this.bindTouch('btn-action', 'action');
    }

    handleKey(key, state) {
        const k = key.toLowerCase();
        if (k === 'arrowleft' || k === 'a') this.moveLeft = state;
        if (k === 'arrowright' || k === 'd') this.moveRight = state;
        if (k === 'arrowup' || k === 'w' || k === ' ') this.jump = state;
        if (k === 'z') this.action = state;
    }

    bindTouch(btnId, actionName) {
        const btn = document.getElementById(btnId);
        if (!btn) return;
        
        const setAction = (state) => {
            if (actionName === 'left') this.moveLeft = state;
            if (actionName === 'right') this.moveRight = state;
            if (actionName === 'jump') this.jump = state;
            if (actionName === 'action') this.action = state;
        };

        const onStart = (e) => {
            e.preventDefault();
            setAction(true);
            if (navigator.vibrate) navigator.vibrate(10);
        };
        const onEnd = (e) => {
            e.preventDefault();
            setAction(false);
        };

        btn.addEventListener('touchstart', onStart, { passive: false });
        btn.addEventListener('touchend', onEnd, { passive: false });
        btn.addEventListener('touchcancel', onEnd, { passive: false });
    }
}

// ==========================================
// PARTICLES
// ==========================================
class Particle {
    constructor(x, y, color, speed, life) {
        this.x = x;
        this.y = y;
        this.color = color;
        this.vx = (Math.random() - 0.5) * speed;
        this.vy = (Math.random() - 0.5) * speed;
        this.life = life;
        this.maxLife = life;
        this.size = Math.random() * 6 + 2;
    }
    update(dt) {
        this.x += this.vx * dt * 60;
        this.y += this.vy * dt * 60;
        this.life -= dt * 60;
    }
    draw(ctx, camX, camY) {
        ctx.fillStyle = this.color;
        ctx.globalAlpha = Math.max(0, this.life / this.maxLife);
        ctx.fillRect(this.x - camX, this.y - camY, this.size, this.size);
        ctx.globalAlpha = 1;
    }
}

// ==========================================
// ENTITIES
// ==========================================
class Player {
    constructor(x, y, charKey) {
        this.x = x;
        this.y = y;
        this.w = 40;
        this.h = 40;
        this.vx = 0;
        this.vy = 0;
        this.onGround = false;
        
        this.stats = CHARACTERS[charKey];
        this.color = this.stats.color;
        
        this.baseSpeed = 8 * this.stats.speedMult;
        this.baseJump = -16 * this.stats.jumpMult;
        
        this.isInvincible = false;
        this.invincibleTimer = 0;
        this.hasShield = false;
        this.hasLightning = false;
        this.lightningTimer = 0;
        
        this.dead = false;
        this.jumpPressed = false;
    }

    update(dt, input, level) {
        if (this.dead) return;

        // Apply Powerups
        let currentSpeed = this.baseSpeed;
        if (this.hasLightning) {
            currentSpeed *= 1.5;
            this.lightningTimer -= dt;
            if (this.lightningTimer <= 0) this.hasLightning = false;
        }

        // Check Input Manager keys
        const isLeft = input.moveLeft;
        const isRight = input.moveRight;
        const isJump = input.jump;

        // Horizontal movement
        const accel = this.onGround ? 1.0 : 0.5;
        const speed = accel * dt * 60;

        // Prioridad de Movimiento y Fricción Unificada
        if (isLeft && isRight) {
            this.vx = 0;
        } else if (isRight) {
            this.vx += speed;
        } else if (isLeft) {
            this.vx -= speed;
        } else {
            // Aplicar fricción específica de 0.8 cuando no se pulsa tecla
            this.vx *= 0.8;
        }

        // Apply wind
        this.vx += level.currentBiome.wind * dt * 60;

        // Clamp speed
        if (this.vx > currentSpeed) this.vx = currentSpeed;
        if (this.vx < -currentSpeed) this.vx = -currentSpeed;

        // Vertical movement
        if (isJump) {
            if (this.onGround && !this.jumpPressed) {
                this.vy = this.baseJump;
                this.onGround = false;
                level.engine.spawnParticles(this.x + this.w/2, this.y + this.h, '#fff', 10, 5);
            }
            this.jumpPressed = true;
        } else {
            this.jumpPressed = false;
            // Variable jump
            if (this.vy < -8) {
                this.vy = -8;
            }
        }

        this.vy += GRAVITY * dt * 60;

        // Integration & Collisions
        this.x += this.vx * dt * 60;
        this.checkCollisions(level, true);
        
        this.y += this.vy * dt * 60;
        this.onGround = false;
        this.checkCollisions(level, false);

        // Invincibility
        if (this.isInvincible) {
            this.invincibleTimer -= dt;
            if (this.invincibleTimer <= 0) this.isInvincible = false;
        }

        // Death by falling
        if (this.y > GAME_HEIGHT + 200) {
            this.takeDamage(level.engine);
        }
    }

    checkCollisions(level, horizontal) {
        // Culling bounds
        const bounds = {
            x: this.x - 100, w: this.w + 200,
            y: this.y - 100, h: this.h + 200
        };

        for (const plat of level.platforms) {
            if (!rectIntersect(bounds, plat)) continue;

            if (rectIntersect(this, plat)) {
                if (horizontal) {
                    if (this.vx > 0) this.x = plat.x - this.w;
                    else if (this.vx < 0) this.x = plat.x + plat.w;
                    this.vx = 0;
                } else {
                    if (this.vy > 0) {
                        this.y = plat.y - this.h;
                        this.onGround = true;
                    } else if (this.vy < 0) {
                        this.y = plat.y + plat.h;
                    }
                    this.vy = 0;
                }
            }
        }
    }

    takeDamage(engine) {
        if (this.isInvincible) return;

        if (this.hasShield) {
            this.hasShield = false;
            this.isInvincible = true;
            this.invincibleTimer = 1.0; // 1s if-frames
            engine.playSound('shield_break');
            return;
        }

        engine.loseLife();
    }

    draw(ctx, camX, camY) {
        if (this.dead) return;
        if (this.isInvincible && Math.floor(Date.now() / 100) % 2 === 0) return;

        const px = this.x - camX;
        const py = this.y - camY;

        // Shield Aura
        if (this.hasShield) {
            ctx.beginPath();
            ctx.arc(px + this.w/2, py + this.h/2, this.w, 0, Math.PI*2);
            ctx.fillStyle = 'rgba(51, 204, 255, 0.3)';
            ctx.fill();
            ctx.strokeStyle = '#33CCFF';
            ctx.lineWidth = 2;
            ctx.stroke();
        }

        // Character Body (Gradient)
        const grad = ctx.createLinearGradient(px, py, px, py + this.h);
        grad.addColorStop(0, '#fff');
        grad.addColorStop(1, this.color);
        
        ctx.fillStyle = grad;
        ctx.shadowColor = this.color;
        ctx.shadowBlur = 10;
        ctx.fillRect(px, py, this.w, this.h);
        ctx.shadowBlur = 0;

        // Eyes
        ctx.fillStyle = '#000';
        const eyeOffset = this.vx > 1 ? 5 : (this.vx < -1 ? -5 : 0);
        ctx.fillRect(px + 10 + eyeOffset, py + 10, 6, 6);
        ctx.fillRect(px + 24 + eyeOffset, py + 10, 6, 6);
        
        // Lightning effect
        if (this.hasLightning && Math.random() > 0.5) {
            ctx.strokeStyle = '#FFCC00';
            ctx.beginPath();
            ctx.moveTo(px + Math.random()*this.w, py + Math.random()*this.h);
            ctx.lineTo(px + Math.random()*this.w, py + Math.random()*this.h);
            ctx.stroke();
        }
    }
}

class Enemy {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.w = 36;
        this.h = 36;
        this.vx = (Math.random() > 0.5 ? 1 : -1) * 2;
        this.vy = 0;
        this.dead = false;
    }

    update(dt, level, engine) {
        if (this.dead) return;
        
        // Simple physics
        this.vy += GRAVITY * dt * 60;
        
        this.x += this.vx * dt * 60;
        this.checkCollisions(level, true);
        
        this.y += this.vy * dt * 60;
        this.checkCollisions(level, false);

        // Player interaction
        if (rectIntersect(this, engine.player)) {
            const p = engine.player;
            if (p.vy > 0 && p.y + p.h - p.vy * dt * 60 <= this.y + 10) {
                // Kill enemy
                this.dead = true;
                p.vy = -12; // Bounce
                engine.addScore(100);
                engine.spawnParticles(this.x + this.w/2, this.y + this.h/2, '#FF5500', 15, 8);
                engine.haptic(50);
            } else {
                p.takeDamage(engine);
            }
        }
        
        // Fall off edge
        if (this.y > GAME_HEIGHT) this.dead = true;
    }

    checkCollisions(level, horizontal) {
        let hit = false;
        for (const plat of level.platforms) {
            if (rectIntersect(this, plat)) {
                if (horizontal) {
                    this.vx *= -1; // Reverse direction
                    if(this.vx > 0) this.x = plat.x + plat.w;
                    else this.x = plat.x - this.w;
                } else {
                    if (this.vy > 0) {
                        this.y = plat.y - this.h;
                        // Edge detection to reverse
                        if (this.x < plat.x || this.x + this.w > plat.x + plat.w) {
                            this.vx *= -1;
                        }
                    }
                    this.vy = 0;
                }
                hit = true;
            }
        }
        return hit;
    }

    draw(ctx, camX, camY) {
        if (this.dead) return;
        const px = this.x - camX;
        const py = this.y - camY;

        ctx.fillStyle = '#8B4513';
        ctx.fillRect(px, py, this.w, this.h);
        
        // Angry eyes
        ctx.fillStyle = '#FF0000';
        const eyeOffset = this.vx > 0 ? 4 : -4;
        ctx.fillRect(px + 8 + eyeOffset, py + 8, 8, 4);
        ctx.fillRect(px + 20 + eyeOffset, py + 8, 8, 4);
    }
}

class Item {
    constructor(x, y, type) {
        this.x = x;
        this.y = y;
        this.w = 24;
        this.h = 24;
        this.type = type; // 'coin', 'shield', 'lightning', 'checkpoint'
        this.collected = false;
        this.floatY = 0;
        this.time = Math.random() * 100;
        
        if (type === 'checkpoint') {
            this.w = 40;
            this.h = 100;
            this.y -= 76;
        }
    }

    update(dt, engine) {
        if (this.collected) return;
        
        this.time += dt * 5;
        if (this.type !== 'checkpoint') {
            this.floatY = Math.sin(this.time) * 5;
        }

        if (rectIntersect(this, engine.player)) {
            this.collected = true;
            if (this.type === 'coin') {
                engine.addScore(50);
                engine.haptic(50);
            } else if (this.type === 'shield') {
                engine.player.hasShield = true;
                engine.addScore(200);
                engine.haptic(100);
            } else if (this.type === 'lightning') {
                engine.player.hasLightning = true;
                engine.player.lightningTimer = 5.0;
                engine.addScore(200);
                engine.haptic(100);
            } else if (this.type === 'checkpoint') {
                engine.checkpoint = { x: this.x, y: this.y, biomeIdx: engine.level.currentBiomeIdx };
                engine.spawnParticles(this.x, this.y, '#33FF99', 30, 8);
                engine.addScore(500);
                setTimeout(() => engine.advanceBiome(), 500);
            }
        }
    }

    draw(ctx, camX, camY) {
        if (this.collected && this.type !== 'checkpoint') return;
        
        const px = this.x - camX;
        const py = this.y - camY + this.floatY;

        if (this.type === 'checkpoint') {
            ctx.fillStyle = '#654321';
            ctx.fillRect(px, py, 10, this.h); // Pole
            ctx.fillStyle = this.collected ? '#33FF99' : '#FF3366';
            ctx.beginPath();
            ctx.moveTo(px + 10, py + 10);
            ctx.lineTo(px + 40, py + 30);
            ctx.lineTo(px + 10, py + 50);
            ctx.fill();
        } else {
            ctx.beginPath();
            ctx.arc(px + this.w/2, py + this.h/2, this.w/2, 0, Math.PI*2);
            
            if (this.type === 'coin') {
                ctx.fillStyle = '#FFCC00';
                ctx.shadowColor = '#FFCC00';
            } else if (this.type === 'shield') {
                ctx.fillStyle = '#33CCFF';
                ctx.shadowColor = '#33CCFF';
            } else if (this.type === 'lightning') {
                ctx.fillStyle = '#fff';
                ctx.shadowColor = '#FFCC00';
            }
            
            ctx.shadowBlur = 15;
            ctx.fill();
            ctx.shadowBlur = 0;
            
            // Inner mark
            ctx.fillStyle = '#000';
            if (this.type === 'lightning') {
                ctx.fillText("⚡", px + 4, py + 18);
            }
        }
    }
}

class Boss extends Enemy {
    constructor(x, y) {
        super(x, y);
        this.w = 120;
        this.h = 120;
        this.y -= 80;
        this.maxHp = 10;
        this.hp = 10;
        this.state = 'idle'; // idle, dash, shoot
        this.timer = 0;
    }

    update(dt, level, engine) {
        if (this.dead) return;
        
        document.getElementById('boss-health-container').classList.remove('hidden');
        document.getElementById('boss-health-bar').style.width = `${(this.hp / this.maxHp) * 100}%`;

        this.vy += GRAVITY * dt * 60;
        this.x += this.vx * dt * 60;
        this.checkCollisions(level, true);
        this.y += this.vy * dt * 60;
        this.checkCollisions(level, false);

        // Simple State Machine
        this.timer -= dt;
        if (this.timer <= 0) {
            const r = Math.random();
            if (r < 0.4) {
                this.state = 'dash';
                this.vx = engine.player.x < this.x ? -8 : 8;
                this.timer = 1.0;
            } else if (r < 0.8) {
                this.state = 'shoot';
                this.vx = 0;
                this.timer = 1.5;
                // Spawn projectile
                level.fireballs.push(new Fireball(this.x + this.w/2, this.y + this.h/2, engine.player.x < this.x ? -5 : 5, 0));
            } else {
                this.state = 'idle';
                this.vx = 0;
                this.timer = 1.0;
            }
        }

        // Damage Boss
        if (rectIntersect(this, engine.player)) {
            const p = engine.player;
            if (p.vy > 0 && p.y + p.h - p.vy * dt * 60 <= this.y + 20) {
                this.hp--;
                p.vy = -15;
                engine.spawnParticles(this.x + this.w/2, this.y, '#fff', 30, 10);
                engine.haptic(100);
                
                if (this.hp <= 0) {
                    this.dead = true;
                    engine.addScore(5000);
                    document.getElementById('boss-health-container').classList.add('hidden');
                    setTimeout(() => engine.triggerVictory(), 2000);
                }
            } else {
                p.takeDamage(engine);
            }
        }
    }

    draw(ctx, camX, camY) {
        if (this.dead) return;
        const px = this.x - camX;
        const py = this.y - camY;

        ctx.fillStyle = this.state === 'dash' ? '#FF0000' : '#4a0000';
        ctx.fillRect(px, py, this.w, this.h);
        
        ctx.fillStyle = '#FFCC00';
        ctx.beginPath();
        ctx.arc(px + 30, py + 40, 15, 0, Math.PI*2);
        ctx.arc(px + 90, py + 40, 15, 0, Math.PI*2);
        ctx.fill();
        
        ctx.fillStyle = '#000';
        ctx.fillRect(px + 40, py + 80, 40, 20); // mouth
    }
}

class Fireball {
    constructor(x, y, vx, vy) {
        this.x = x;
        this.y = y;
        this.w = 20;
        this.h = 20;
        this.vx = vx;
        this.vy = vy;
    }
    update(dt, engine) {
        this.x += this.vx * dt * 60;
        this.y += this.vy * dt * 60;
        if (rectIntersect(this, engine.player)) engine.player.takeDamage(engine);
    }
    draw(ctx, camX, camY) {
        ctx.fillStyle = '#FF5500';
        ctx.shadowColor = '#FF0000';
        ctx.shadowBlur = 20;
        ctx.beginPath();
        ctx.arc(this.x - camX + 10, this.y - camY + 10, 10, 0, Math.PI*2);
        ctx.fill();
        ctx.shadowBlur = 0;
    }
}

// ==========================================
// LEVEL MANAGER
// ==========================================
class LevelManager {
    constructor(engine) {
        this.engine = engine;
        this.platforms = [];
        this.enemies = [];
        this.items = [];
        this.fireballs = [];
        this.currentBiomeIdx = 0;
        this.currentBiome = BIOMES[0];
        
        this.levelLength = 8000;
        this.groundY = GAME_HEIGHT - 100;
    }

    generateBiome(biomeIdx) {
        this.currentBiomeIdx = biomeIdx;
        this.currentBiome = BIOMES[biomeIdx];
        this.platforms = [];
        this.enemies = [];
        this.items = [];
        this.fireballs = [];

        document.getElementById('level-name').innerText = this.currentBiome.name;

        // Ground
        if (!this.currentBiome.isBossLevel) {
            // Holes in normal levels
            for (let x = -500; x < this.levelLength; x += TILE_SIZE) {
                if (x > 2000 && x < 2500) continue;
                if (x > 4000 && x < 4800) continue;
                if (x > 6000 && x < 6300) continue;
                this.platforms.push({ x, y: this.groundY, w: TILE_SIZE, h: 200 });
            }
            
            // Platforms
            for(let x = 1000; x < this.levelLength - 1000; x += 400 + Math.random()*300) {
                this.platforms.push({ x, y: this.groundY - 150 - Math.random()*150, w: 200, h: 40 });
            }

            // Enemies
            for(let i=0; i<15; i++) {
                this.enemies.push(new Enemy(1000 + Math.random() * (this.levelLength - 2000), this.groundY - 100));
            }

            // Items
            for(let i=0; i<30; i++) {
                this.items.push(new Item(500 + Math.random() * (this.levelLength - 1000), this.groundY - 200, 'coin'));
            }
            this.items.push(new Item(3000, this.groundY - 300, 'shield'));
            this.items.push(new Item(5000, this.groundY - 300, 'lightning'));
            
            // End Checkpoint
            this.items.push(new Item(this.levelLength - 500, this.groundY, 'checkpoint'));

        } else {
            // Boss Arena
            this.levelLength = 2000;
            this.platforms.push({ x: -500, y: this.groundY, w: 3000, h: 200 }); // Solid ground
            this.platforms.push({ x: 0, y: 0, w: 50, h: GAME_HEIGHT }); // Left wall
            this.platforms.push({ x: 1950, y: 0, w: 50, h: GAME_HEIGHT }); // Right wall
            
            this.platforms.push({ x: 300, y: this.groundY - 200, w: 200, h: 40 });
            this.platforms.push({ x: 1500, y: this.groundY - 200, w: 200, h: 40 });

            this.enemies.push(new Boss(1500, this.groundY));
        }
    }

    update(dt) {
        // Fireballs for Biome 4
        if (this.currentBiome.hasFireballs && Math.random() < 0.02) {
            this.fireballs.push(new Fireball(
                this.engine.camX + Math.random() * GAME_WIDTH,
                GAME_HEIGHT + 50,
                0,
                -5 - Math.random() * 5
            ));
        }

        for (const e of this.enemies) e.update(dt, this, this.engine);
        for (const i of this.items) i.update(dt, this.engine);
        for (let i = this.fireballs.length - 1; i >= 0; i--) {
            this.fireballs[i].update(dt, this.engine);
            if (this.fireballs[i].y < -100) this.fireballs.splice(i, 1);
        }
    }

    draw(ctx, camX, camY) {
        // Background Gradient
        const grad = ctx.createLinearGradient(0, 0, 0, GAME_HEIGHT);
        grad.addColorStop(0, this.currentBiome.bgStart);
        grad.addColorStop(1, this.currentBiome.bgEnd);
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

        // Decor
        ctx.fillStyle = 'rgba(255,255,255,0.05)';
        for(let i=0; i<20; i++) {
            ctx.beginPath();
            ctx.arc(((i * 300) - camX*0.2) % GAME_WIDTH, i * 50, Math.random()*50+20, 0, Math.PI*2);
            ctx.fill();
        }

        // Draw items, enemies
        for (const i of this.items) i.draw(ctx, camX, camY);
        for (const e of this.enemies) e.draw(ctx, camX, camY);
        for (const f of this.fireballs) f.draw(ctx, camX, camY);

        // Draw Platforms (culling)
        for (const p of this.platforms) {
            if (p.x + p.w < camX || p.x > camX + GAME_WIDTH) continue;
            
            ctx.fillStyle = this.currentBiome.platColor;
            ctx.fillRect(p.x - camX, p.y - camY, p.w, p.h);
            
            ctx.fillStyle = this.currentBiome.groundTop;
            ctx.fillRect(p.x - camX, p.y - camY, p.w, 10);
        }
    }
}

// ==========================================
// ENGINE (MAIN)
// ==========================================
class Engine {
    constructor() {
        this.canvas = document.getElementById('game-canvas');
        this.ctx = this.canvas.getContext('2d', { alpha: false });
        this.container = document.getElementById('game-container');
        
        this.state = 'DEVICE_SELECT'; // DEVICE_SELECT, MENU, CHAR_SELECT, STORY, PLAYING, END
        this.input = new InputManager();
        this.level = new LevelManager(this);
        
        this.particles = [];
        this.camX = 0;
        this.camY = 0;
        
        this.playerName = "Player1";
        this.selectedChar = "red";
        this.score = 0;
        this.lives = 3;
        this.checkpoint = { x: 200, y: 0, biomeIdx: 0 };
        
        this.lastTime = 0;
        
        this.initUI();
        this.resize();
        window.addEventListener('resize', () => this.resize());
        
        requestAnimationFrame((t) => this.loop(t));
    }

    resize() {
        // Keep 16:9 aspect ratio
        const aspect = GAME_WIDTH / GAME_HEIGHT;
        const windowAspect = window.innerWidth / window.innerHeight;
        
        let targetW, targetH;
        
        if (windowAspect < aspect) {
            targetW = window.innerWidth;
            targetH = window.innerWidth / aspect;
        } else {
            targetH = window.innerHeight;
            targetW = window.innerHeight * aspect;
        }
        
        this.canvas.style.width = `${targetW}px`;
        this.canvas.style.height = `${targetH}px`;
        
        this.canvas.width = GAME_WIDTH;
        this.canvas.height = GAME_HEIGHT;
        this.ctx.imageSmoothingEnabled = false;
    }

    initUI() {
        // Device Select
        document.getElementById('btn-device-pc').addEventListener('click', () => {
            this.input.initPC();
            this.switchScreen('screen-device-select', 'screen-main');
            this.state = 'MENU';
        });

        document.getElementById('btn-device-mobile').addEventListener('click', () => {
            if (document.documentElement.requestFullscreen) {
                document.documentElement.requestFullscreen().catch(e => console.log(e));
            }
            this.input.initMobile();
            this.switchScreen('screen-device-select', 'screen-main');
            this.state = 'MENU';
        });

        // Main Menu
        document.getElementById('btn-start').addEventListener('click', () => {
            const name = document.getElementById('player-name').value.trim();
            if(name) this.playerName = name;
            this.switchScreen('screen-main', 'screen-char-select');
        });

        // Char Select
        const cards = document.querySelectorAll('.char-card');
        const btnConfirm = document.getElementById('btn-confirm-char');
        
        cards.forEach(card => {
            card.addEventListener('click', () => {
                cards.forEach(c => c.classList.remove('selected'));
                card.classList.add('selected');
                this.selectedChar = card.dataset.char;
                btnConfirm.classList.remove('disabled');
            });
        });

        btnConfirm.addEventListener('click', () => {
            if (btnConfirm.classList.contains('disabled')) return;
            this.startGame();
        });

        // Story
        document.getElementById('btn-continue-story').addEventListener('click', () => {
            this.switchScreen('screen-story', null);
            document.getElementById('hud').classList.remove('hidden');
            this.state = 'PLAYING';
        });

        // End
        document.getElementById('btn-restart').addEventListener('click', () => {
            this.switchScreen('screen-end', 'screen-main');
            this.state = 'MENU';
            document.getElementById('hud').classList.add('hidden');
        });
    }

    switchScreen(hideId, showId) {
        if(hideId) document.getElementById(hideId).classList.remove('active');
        setTimeout(() => {
            if(hideId) document.getElementById(hideId).classList.add('hidden');
            if(showId) {
                document.getElementById(showId).classList.remove('hidden');
                // slight delay for display block to apply before opacity fade
                setTimeout(() => document.getElementById(showId).classList.add('active'), 50);
            }
        }, 400);
    }

    showStory(biomeIdx) {
        this.state = 'STORY';
        const biome = BIOMES[biomeIdx];
        document.getElementById('story-title').innerText = biome.storyTitle;
        document.getElementById('story-text').innerText = biome.storyText;
        this.switchScreen(null, 'screen-story');
        document.getElementById('hud').classList.add('hidden');
    }

    startGame() {
        this.score = 0;
        this.lives = 3;
        this.checkpoint = { x: 200, y: 300, biomeIdx: 0 };
        this.updateHUD();
        this.switchScreen('screen-char-select', null);
        this.loadCheckpoint();
    }

    loadCheckpoint() {
        this.level.generateBiome(this.checkpoint.biomeIdx);
        this.player = new Player(this.checkpoint.x, this.checkpoint.y, this.selectedChar);
        this.player.isInvincible = true;
        this.player.invincibleTimer = 2.0;
        
        if (this.checkpoint.biomeIdx === 0 && this.checkpoint.x === 200) {
            this.showStory(0); // Show story for first level
        } else {
            this.state = 'PLAYING';
            document.getElementById('hud').classList.remove('hidden');
        }
    }

    advanceBiome() {
        const nextIdx = this.level.currentBiomeIdx + 1;
        if (nextIdx < BIOMES.length) {
            this.checkpoint = { x: 200, y: 300, biomeIdx: nextIdx };
            this.showStory(nextIdx);
            this.level.generateBiome(nextIdx);
            this.player.x = 200;
            this.player.y = 300;
            this.player.vx = 0;
            this.player.vy = 0;
        }
    }

    loseLife() {
        this.lives--;
        this.haptic([100, 50, 100]);
        this.spawnParticles(this.player.x + this.player.w/2, this.player.y + this.player.h/2, '#FF0000', 50, 15);
        this.updateHUD();

        if (this.lives <= 0) {
            this.player.dead = true;
            this.triggerGameOver();
        } else {
            this.player.dead = true;
            setTimeout(() => this.loadCheckpoint(), 1000);
        }
    }

    addScore(pts) {
        this.score += Math.floor(pts * this.player.stats.scoreMult);
        this.updateHUD();
    }

    updateHUD() {
        document.getElementById('lives-count').innerText = this.lives;
        document.getElementById('score-count').innerText = String(this.score).padStart(6, '0');
    }

    haptic(ms) {
        if ("vibrate" in navigator) {
            navigator.vibrate(ms);
        }
    }

    playSound(type) {
        // Placeholder for sound integration
        // e.g., if(type==='shield_break') ...
    }

    spawnParticles(x, y, color, count, speed) {
        for(let i=0; i<count; i++) {
            this.particles.push(new Particle(x, y, color, speed, 0.5 + Math.random()*0.5));
        }
    }

    triggerGameOver() {
        this.state = 'END';
        document.getElementById('hud').classList.add('hidden');
        document.getElementById('end-title').innerText = "GAME OVER";
        document.getElementById('end-title').style.color = "#FF3366";
        document.getElementById('end-title').style.textShadow = "0 0 20px rgba(255,51,102,0.6)";
        this.saveScoreAndShow();
    }

    triggerVictory() {
        this.state = 'END';
        document.getElementById('hud').classList.add('hidden');
        document.getElementById('end-title').innerText = "¡VICTORIA!";
        document.getElementById('end-title').style.color = "#FFCC00";
        document.getElementById('end-title').style.textShadow = "0 0 20px rgba(255,204,0,0.6)";
        this.saveScoreAndShow();
    }

    saveScoreAndShow() {
        document.getElementById('end-stats').innerText = `Jugador: ${this.playerName} | Puntuación Final: ${this.score}`;
        
        let scores = JSON.parse(localStorage.getItem('marioAdvancedScores') || '[]');
        scores.push({ name: this.playerName, score: this.score, date: new Date().toLocaleDateString() });
        scores.sort((a,b) => b.score - a.score);
        scores = scores.slice(0, 5); // Keep top 5
        localStorage.setItem('marioAdvancedScores', JSON.stringify(scores));

        const list = document.getElementById('scoreboard-list');
        list.innerHTML = '';
        scores.forEach((s, i) => {
            list.innerHTML += `<li><span>${i+1}. ${s.name}</span> <span>${s.score} pts</span></li>`;
        });

        this.switchScreen(null, 'screen-end');
    }

    loop(timestamp) {
        const dt = Math.min((timestamp - this.lastTime) / 1000, 0.1); // max delta 0.1s to prevent physics bugs
        this.lastTime = timestamp;

        if (this.state === 'PLAYING') {
            this.update(dt);
            this.draw();
        }

        requestAnimationFrame((t) => this.loop(t));
    }

    update(dt) {
        this.player.update(dt, this.input, this.level);
        this.level.update(dt);

        // Update Camera
        const targetCamX = this.player.x - GAME_WIDTH / 2 + this.player.w / 2;
        this.camX += (targetCamX - this.camX) * 5 * dt;
        
        // Clamp camera
        if (this.camX < 0) this.camX = 0;
        if (this.camX > this.level.levelLength - GAME_WIDTH) this.camX = this.level.levelLength - GAME_WIDTH;

        // Check level advance
        if (this.player.x > this.level.levelLength - 100 && !this.level.currentBiome.isBossLevel) {
            this.advanceBiome();
        }

        // Particles
        for (let i = this.particles.length - 1; i >= 0; i--) {
            this.particles[i].update(dt);
            if (this.particles[i].life <= 0) {
                this.particles.splice(i, 1);
            }
        }
    }

    draw() {
        // Clear & Draw Level
        this.ctx.clearRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
        this.level.draw(this.ctx, this.camX, this.camY);

        // Draw Player
        if (this.player) {
            this.player.draw(this.ctx, this.camX, this.camY);
        }

        // Draw Particles
        for (const p of this.particles) {
            p.draw(this.ctx, this.camX, this.camY);
        }
    }
}

// Start Engine
window.onload = () => {
    new Engine();
};
