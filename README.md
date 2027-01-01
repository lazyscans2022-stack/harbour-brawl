# Harbour Brawl

A 2D pixel-art fighting game in the style of the old arcade classics. It runs in any modern browser, with nothing to install.

![The title screen, a fight, the tournament and the skill tree](screenshot.png)

## Play

Download the code and open `index.html` in a browser.

- **2 players** on one keyboard
- **Vs computer** at three levels
- **Tournament**: 12 fights, three bosses and a skill tree
- **Training** against a dummy

On a phone, touch controls let you play against the computer.

## Controls

| | Move, jump, crouch | Punch | Kick |
|---|---|---|---|
| Player 1 | W A S D | F | G |
| Player 2 | Arrow keys | K | L |

- **Block:** hold away from your opponent. Crouch as well to block low kicks.
- **Throw:** punch and kick together, up close.
- **Dash:** tap toward or away twice.
- **Specials:** down, toward + punch. Down, away + kick. Down, down + punch.
- **Super:** down, down + kick when the meter is full.

Every direction changes your punch and kick. The full move list is on the game page, below the screen.

## Code

Plain JavaScript with no build step and no libraries. All the art, sound and music is made in code.

| File | What it does |
|---|---|
| `data.js` | Fighters, moves, tournament and skills. Change the numbers here to retune the game. |
| `fight.js` | The rules of a fight |
| `ai.js` | The computer opponent |
| `art.js` | Fighters, body movement and effects |
| `stages.js` | The three stages |
| `sound.js` | Sound effects and music |
| `main.js` | Menus, display and controls |
