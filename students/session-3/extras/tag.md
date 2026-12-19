# Apanhada

<div class="pair" data-default data-title="Apanhada">

Dois jogadores, mas um deles **é** o inimigo: anda com `w`, `a`, `s` e `d` e tenta apanhar o outro.

<div class="note">

O player ganha pontos com as moedas. O inimigo ganha pontos a apanhar o player. O primeiro a chegar a 10 ganha.

</div>

</div>

### O inimigo deixa de andar sozinho

<div class="step">

Apaga o que o fazia andar:

- no `start()`: `enemy.speedX = ...` e `enemy.speedY = ...`
- no `run()`: `bounceEnemy();`
- na `catchCoin`: as linhas que o aceleram, se as tiveres

<div class="note">

Podes apagar também a função `bounceEnemy`: já ninguém a chama.

Guarda antes uma cópia do teu jogo: este extra muda-o bastante.

</div>

</div>

### Dá-lhe um `move`

<div class="step">

No `start()`, depois de criares o inimigo. É igual ao do player, com `enemy`.

```js
enemy.score = 0;
enemy.move = function (xSpeed, ySpeed) {
  if (enemy.staysOnScreenX(enemy.x + xSpeed)) {
    enemy.x = enemy.x + xSpeed;
  }
  if (enemy.staysOnScreenY(enemy.y + ySpeed)) {
    enemy.y = enemy.y + ySpeed;
  }
};
```

E as teclas, no teu `Keyboard.onHold`, a seguir às setas:

```js
w: function () { enemy.move(0, -speed); },
s: function () { enemy.move(0, speed); },
a: function () { enemy.move(-speed, 0); },
d: function () { enemy.move(speed, 0); }
```

</div>

### Apanhar dá pontos

<div class="step">

Já não há vidas: apaga `player.lives = 3;` do `start()`. Na `touchEnemy`, o inimigo ganha um ponto e os dois voltam aos seus lugares.

```js {4-6}
let touchEnemy = function () {
  if (!player.isBlinking()) {
    if (player.isTouching(enemy)) {
      enemy.addScore(1);
      player.setPosition(50, 200);
      enemy.setPosition(Game.width - 80, 50);
      player.blink(1000);
    }
  }
};
```

<div class="note">

Enquanto o player pisca, não pode ser apanhado: tem um segundo para fugir.

O `if (player.lives < 1)` também sai.

</div>

</div>

### Quem ganha?

<div class="step">

Uma função que olha para os pontos dos dois. Chama-a no `run()`.

```js
let checkWinner = function () {
  if (player.score > 9) {
    Game.gameOver("GANHOU O AZUL!");
  }
  if (enemy.score > 9) {
    Game.gameOver("GANHOU O VERMELHO!");
  }
};
```

<div class="note">

É fácil de mais para um dos dois? Dá-lhes velocidades diferentes: uma variável `enemySpeed` para as letras.

</div>

</div>

<details class="stuck">
<summary>Não funciona?</summary>

| Problema | Solução |
|---|---|
| O inimigo continua a andar sozinho | Ainda tem `speedX` ou `speedY` no `start()`? |
| O inimigo ganha muitos pontos de uma vez | Tens o `player.blink(1000)` e o `if (!player.isBlinking())`? |
| É game over logo no início | Apagaste o `if (player.lives < 1)`? |

</details>

<div class="next">

[← Extras](../extras.md)

</div>
