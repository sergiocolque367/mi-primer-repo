# Super Mario Bros Clone - Specification

## Project Overview
- **Name**: Super Mario Bros Clone
- **Type**: 2D Platformer Game
- **Core Functionality**: Complete Mario-style platformer with all specified mechanics
- **Target Users**: Browser game players

## Visual & Rendering Specification

### Canvas Setup
- **Resolution**: 800x600 pixels (responsive)
- **Rendering**: HTML5 Canvas 2D context
- **Frame Rate**: 60 FPS target

### Art Style
- **Pixel Art Style**: Using colored rectangles (no external sprites)
- **Color Palette**:
  - Mario: Red (#FF0000), Brown (#8B4513), Blue (#0000FF)
  - Ground: Brown (#8B4513) with grass green (#228B22) top
  - Platforms: Brown (#8B4513) with grass
  - Goomba: Brown (#8B4513)
  - Coins: Gold (#FFD700)
  - Background: Sky blue (#87CEEB)
  - Flag: Green/Red

### Visual Elements
- Mario: 32x32 pixel character with hat, overalls
- Goomba: 28x28 pixel mushroom enemy
- Coins: 20x20 pixel rotating gold circles
- Ground: 64px height segments
- Platforms: 180px width, 32px height
- Checkpoints: Invisible (no visual, functional only)
- Flag: At x=14,800

## Game Mechanics Specification

### Physics Constants
- **Gravity**: 0.42
- **Jump Force**: -14 (initial)
- **Minimum Jump Force**: -7 (variable jump)
- **Movement Speed**: 5.8 px/frame
- **Air Control**: 85% of normal speed (4.93 px/frame)

### Player Properties
- **Size**: 32x32 pixels
- **Lives**: 3
- **Invincibility Duration**: 3 seconds (180 frames at 60fps)
- **Starting Position**: x=100

### Level Specification
- **Total Length**: 15,000 pixels
- **Ground Distribution**:
  - 0-5,000: Continuous ground
  - 5,000-7,000: Gap (floating platforms only)
  - 7,000-12,000: Continuous ground
  - 12,000-14,000: Gap (floating platforms only)
  - 14,000-15,000: Ground with finish flag

### Platforms
- **Ground Height**: y=536 (600 - 64)
- **Floating Platform Size**: 180x32 pixels
- **Platform Spacing**: Every 220 pixels in gap zones
- **Platform Heights**: Varied (y positions: 400, 350, 300)

### Enemies (Goombas)
- **Count**: 40 total
- **Size**: 28x28 pixels
- **Speed**: Random 1.5-2.1 px/frame
- **Jump Interval**: Random 80-200 frames
- **Jump Height**: -8 to -10
- **Behavior**: Walk, change direction at edges, die if fall
- **Kill Method**: Land on top = +100 points
- **Damage**: Touch from side = lose life

### Coins
- **Count**: 30 total
- **Size**: 20x20 pixels
- **Points**: +50 each
- **Distribution**: Scattered throughout level

### Checkpoints
- **Locations**: x=100 (start), x=3,100, x=6,100, x=9,100, x=12,100
- **Behavior**: Save position on pass, respawn at last checkpoint

## Control Specification

### Keyboard Controls
- **Move Left**: Arrow Left (keyCode 37)
- **Move Right**: Arrow Right (keyCode 39)
- **Jump**: Spacebar (keyCode 32)
- **Variable Jump**: Hold space for higher jump, release for lower

### Physics Behaviors
- **Ground Movement**: Full speed (5.8)
- **Air Movement**: 85% speed (4.93)
- **Jump**: Initial velocity -14, minimum -7
- **Gravity**: Applied every frame

## Animation Specification

### Mario Animations
- **Walking**: 3 frames, cycling every 8 frames
- **Jumping**: Different sprite when in air
- **Invincibility**: Blink every 4 frames (visible/hidden)

### Coin Animation
- **Rotation**: 2 frames, cycle every 10 frames

### Camera
- **Behavior**: Follow Mario, clamped to level bounds
- **Offset**: Mario centered horizontally

## HUD Specification

### Display Elements
- **Lives**: Top-left, "LIVES: X" format
- **Score**: Top-right, "SCORE: XXXXXX" format (6 digits, zero-padded)
- **Debug Position**: "X: XXXXX / 15000" (bottom-right, optional)

## Game States

### States
1. **Playing**: Normal gameplay
2. **Dead**: Brief death animation, respawn
3. **Victory**: Reached flag at end

### Transition Conditions
- **Death**: Touch enemy from side → decrement lives → respawn at checkpoint
- **Game Over**: Lives = 0 → show game over screen
- **Victory**: Reach x >= 14,800 → show victory screen

## Acceptance Criteria

1. ✅ Player can move left/right with arrow keys
2. ✅ Player can jump with spacebar
3. ✅ Variable jump height works (hold for higher)
4. ✅ Air control at 85% speed
5. ✅ Gravity pulls player down
6. ✅ Player collides with ground and platforms
7. ✅ 40 Goombas spawn and move
8. ✅ Goombas change direction at edges
9. ✅ Jump on Goomba = kill +100 points
10. ✅ Side collision with Goomba = lose life
11. ✅ 30 coins collectible for +50 points each
12. ✅ Checkpoints save spawn position
13. ✅ Death respawns at last checkpoint
14. ✅ Invincibility after taking damage (3 seconds)
15. ✅ Game over when lives = 0
16. ✅ Victory screen at level end
17. ✅ Camera follows player
18. ✅ HUD shows lives and score
19. ✅ Level is 15,000 pixels long
20. ✅ Ground distribution matches spec