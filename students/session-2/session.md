# Sessão 2 — Complicar

<div class="embed view" style="--cx: 575; --cy: 478; --w: 502;">
<iframe title="Sessão 2 — Complicar: o que o jogo vai ter e o que vais aprender" loading="lazy" src="https://miro.com/app/live-embed/uXjVEDZyo7E=/?focusWidget=3458764693557651644&embedMode=view_only_without_ui&embedId=452467324053" scrolling="no" allow="fullscreen; clipboard-read; clipboard-write" allowfullscreen></iframe>
</div>

<div class="goals" data-title="Objetivos da sessão">

No fim desta sessão vais conseguir com que no teu jogo:

- [ ] o player **não sai do ecrã**
- [ ] tens um **inimigo** que anda sozinho e **ressalta nas paredes**
- [ ] pode ficar **mais rápido** a cada moeda
- [ ] tocar no inimigo faz **GAME OVER**

Vais também aprender:

- [ ] a **perguntar antes de mexer**, com um `if`
- [ ] a **trocar o sentido** de uma velocidade

</div>

<details id="o-codigo-da-ultima-sessao">
<summary>Ver o código da última sessão</summary>

Não acabaste a sessão 1, ou o teu jogo não funciona? Podes começar a sessão 2 com este código: copia-o todo para o teu `game.js`.

```js
/*  =========================================================================
    ------------------------- JS: DO ZERO AO JOGO! --------------------------
    =========================================================================  */

Game.createGame();




/*  ------------------------  DECLARE VARIABLES  ------------------------  */

let speed = 4;
let player;
let coin;




/*  ------------------------  START FUNCTION  ------------------------  */
let start = function () {
  player = Draw.square({ position: "center", color: "blue" });
  player.move = function (xSpeed, ySpeed) {
    player.x = player.x + xSpeed;
    player.y = player.y + ySpeed;
  };

  coin = Draw.circle({ radius: 10, color: "yellow" });
};
/*  -------------------------------------------------------------------  */




/*  ------------------------  YOUR FUNCTIONS  ------------------------  */
let catchCoin = function () {
  if (player.isTouching(coin)) {
    player.addScore(1);
    coin.getNewPosition();
  }
};
/*  -------------------------------------------------------------------  */




/*  ------------------------  RUN FUNCTION  ------------------------  */
let run = function () {
  catchCoin();
};
/*  -------------------------------------------------------------------  */




/*  -------------------------  CALL FUNCTIONS  --------------------------  */
Keyboard.onHold({                                 
  up: function () { player.move(0, -speed); },
  down: function () { player.move(0, speed); },
  left: function () { player.move(-speed, 0); },
  right: function () { player.move(speed, 0); }
});




/*  ------------------------- DONT CHANGE THIS ------------------------  */
Game.startGame(start);
Game.onUpdate(run);
```

</details>

<div class="next">

[← Sessão 1](../session-1/session.md)

[Limites do ecrã →](walls.md)

</div>
