# Sessão 3 — Completar

<div class="embed view" style="--cx: 575; --cy: 478; --w: 502;">
<iframe title="Sessão 3 — Completar: o que o jogo vai ter e o que vais aprender" loading="lazy" src="https://miro.com/app/live-embed/uXjVEDZyo7E=/?focusWidget=3458764693557651718&embedMode=view_only_without_ui&embedId=452467324053" scrolling="no" allow="fullscreen; clipboard-read; clipboard-write" allowfullscreen></iframe>
</div>

Começas com o teu jogo da sessão 2. Hoje acabas o teu jogo: várias moedas, vidas e uma imagem para o player. No fim, o resto da sessão é para as tuas ideias.

<div class="goals" data-title="Objetivos da sessão">

No fim de hoje vais ter um jogo em que:

- [ ] há **várias moedas** no ecrã ao mesmo tempo
- [ ] tens **3 vidas**, e um momento em que não podes ser atingido
- [ ] o player é uma **imagem**, que vira para a esquerda e para a direita
- [ ] estão **as tuas próprias ideias**
- [ ] está **online**, com um link para partilhares

Vais também aprender:

- [ ] a **repetir** uma ação
- [ ] a guardar várias coisas numa **lista**
- [ ] a pôr um `if` **dentro de outro**

</div>

<details id="o-codigo-da-ultima-sessao">
<summary>Ver o código da última sessão</summary>

Não acabaste a sessão 2, ou o teu jogo não funciona? Podes começar a sessão 3 com este código: copia-o todo para o teu `game.js`.

```js
Game.createGame();




/*  ------------------------  DECLARE VARIABLES  ------------------------  */

let speed = 4;
let player;
let enemy;
let coin;




/*  ------------------------  START FUNCTION  ------------------------  */
let start = function () {
  player = Draw.square({ position: "center", color: "blue" });
  player.move = function (xSpeed, ySpeed) {
    if (player.staysOnScreenX(player.x + xSpeed)) {   // only moves if it stays on the screen
      player.x = player.x + xSpeed;
    }
    if (player.staysOnScreenY(player.y + ySpeed)) {
      player.y = player.y + ySpeed;
    }
  };

  coin = Draw.circle({ radius: 10, color: "yellow", position: "random" });

  enemy = Draw.square({ x: Game.width - 80, y: 50, color: "red" });   // an enemy that moves by itself
  enemy.speedX = 3;
  enemy.speedY = 2;
};
/*  -------------------------------------------------------------------  */




/*  ------------------------  YOUR FUNCTIONS  ------------------------  */
let bounceEnemy = function () {
  if (enemy.isOnWallX(enemy.x + enemy.speedX)) {   // bounces on the walls
    enemy.speedX = -enemy.speedX;
  }
  if (enemy.isOnWallY(enemy.y + enemy.speedY)) {
    enemy.speedY = -enemy.speedY;
  }
};


let catchCoin = function () {
  if (player.isTouching(coin)) {
    player.addScore(1);
    coin.getNewPosition();
    enemy.speedX = enemy.speedX * 1.1;   // the enemy gets 10% faster with each coin
    enemy.speedY = enemy.speedY * 1.1;
  }
};


let touchEnemy = function () {
  if (player.isTouching(enemy)) {        // game over when touching the enemy
    Game.gameOver("GAME OVER");
  }
};
/*  -------------------------------------------------------------------  */




/*  ------------------------  RUN FUNCTION  ------------------------  */

let run = function () {
  bounceEnemy();
  catchCoin();
  touchEnemy();
};
/*  -------------------------------------------------------------------  */




/*  -------------------------  CALL FUNCTIONS  --------------------------  */
Keyboard.onHold({
  up: function () { player.move(0, -speed); },
  down: function () { player.move(0, speed); },
  left: function () { player.move(-speed, 0); },
  right: function () { player.move(speed, 0); },
  enter: function () {
    if (Game.isGameOver) {
      Game.restart();   // Enter starts again, only after the game over
    }
  }
});




/*  ------------------------- DONT CHANGE THIS ------------------------  */
Game.startGame(start);
Game.onUpdate(run);
```

</details>

## Hoje

1. [Várias moedas](coins.md)
2. [Vidas](lives.md)
3. [Uma imagem para o player](picture.md)
4. [Arruma o teu jogo](tidy.md)
5. [Publicar o jogo](publish.md)

Depois, o resto da sessão é teu: escolhe [extras](extras.md) ou inventa os teus. No fim, mostra o teu jogo à turma.

<div class="next">

[← Sessão 2](../session-2/session.md)

[Várias moedas →](coins.md)

</div>
