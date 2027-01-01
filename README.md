# Harbour Brawl

A 2D pixel-art fighting game in the style of the old arcade classics. It runs in any modern browser, with nothing to install.

![The title screen, a fight, the tournament and the skill tree](screenshot.png)

## Play

**[Play in your browser](https://lazyscans2022-stack.github.io/harbour-brawl/)**, or download the code and open `index.html`.

- **2 players** on one keyboard
- **Play online** against a friend: create a room and send them the link
- **Vs computer** at three levels
- **Tournament**: 12 fights, three bosses and a skill tree
- **Training** against a dummy

On a phone, touch controls let you play against the computer or a friend online.

Online fights connect the two browsers directly. The free [PeerJS](https://peerjs.com) service introduces them, so nobody needs an account. Some office and college networks block this kind of connection.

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

Plain JavaScript with no build step. The only library is PeerJS (MIT licence), used for online play. All the art, sound and music is made in code.

| File | What it does |
|---|---|
| `data.js` | Fighters, moves, tournament and skills. Change the numbers here to retune the game. |
| `fight.js` | The rules of a fight |
| `ai.js` | The computer opponent |
| `art.js` | Fighters, body movement and effects |
| `stages.js` | The three stages |
| `sound.js` | Sound effects and music |
| `main.js` | Menus, display and controls |
| `net.js` | Online play |
