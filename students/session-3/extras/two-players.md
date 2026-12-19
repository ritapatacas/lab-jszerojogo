# Dois jogadores

<div class="pair" data-default data-title="Dois jogadores">

Um segundo player, com `w`, `a`, `s` e `d`. Cada um tem os seus pontos e as suas vidas: ganha quem chegar primeiro a 10 pontos, ou quem ainda tiver vidas quando o outro as perder todas.

<div class="note">

O teu player fica como está. O novo chama-se `player2`.

</div>

</div>

### Cria o `player2`

<div class="step">

No topo, a variável.

```js
let player2;
```

No `start()`, o segundo player, com o seu `move`:

```js
player2 = Draw.square({ x: 50, y: 200, color: "white" });
player2.score = 0;
player2.move = function (xSpeed, ySpeed) {
  if (player2.staysOnScreenX(player2.x + xSpeed)) {
    player2.x = player2.x + xSpeed;
  }
  if (player2.staysOnScreenY(player2.y + ySpeed)) {
    player2.y = player2.y + ySpeed;
  }
};
```

<div class="note">

É o código do teu player, com `player2` em todo o lado. Se deixares lá um `player`, o segundo mexe o primeiro.

</div>

</div>

### As teclas dele

<div class="step">

No teu `Keyboard.onHold`, junta as quatro letras às setas.

```js {3-6}
Keyboard.onHold({
  // ... up, down, left, right, enter ...
  w: function () { player2.move(0, -speed); },
  s: function () { player2.move(0, speed); },
  a: function () { player2.move(-speed, 0); },
  d: function () { player2.move(speed, 0); }
});
```

<div class="note">

Cada tecla é separada da seguinte por uma vírgula. Falta alguma depois do `enter`?

</div>

</div>

### Também apanha moedas

<div class="step">

Uma função para ele. Cada um tem os seus pontos.

```js
let catchCoin2 = function () {
  if (player2.isTouching(coins)) {
    player2.addScore(1);
    player2.getTouching(coins).getNewPosition();
  }
};
```

<div class="note">

Os pontos aparecem sozinhos, um em cada canto, ao lado da cor de cada player.

Mais em [score](../../reference/objects.md#score-lives).

</div>

</div>

### Também tem vidas

<div class="step">

As vidas são de cada player, como os pontos. No `start()`, a seguir a `player2.score = 0;`, dá-lhe as dele:

```js
player2.lives = 3;
```

Depois, uma `touchEnemy` só para ele. Se ficar sem vidas, ganha o outro.

```js
let touchEnemy2 = function () {
  if (!player2.isBlinking()) {
    if (player2.isTouching(enemy)) {
      player2.loseLife();
      player2.blink(1000);
      if (player2.lives < 1) {
        Game.gameOver("GANHOU O AZUL!");
      }
    }
  }
};
```

Na `touchEnemy` que já tinhas, muda só a mensagem: se o primeiro ficar sem vidas, ganha o `player2`.

```js
Game.gameOver("GANHOU O BRANCO!");
```

<div class="note">

É o código do guia [Vidas](../lives.md), com `player2` em todo o lado. Cada um pisca sozinho: enquanto um pisca, o outro ainda pode perder vidas.

Os corações aparecem sozinhos, no canto de cada player, por baixo dos pontos.

Tens os inimigos numa lista? Pergunta por ela: `player2.isTouching(enemies)`.

</div>

</div>

### Quem ganha?

<div class="step">

Com as vidas já está. Falta ganhar com os pontos: outra função, que olha para os pontos dos dois.

```js
let checkWinner = function () {
  if (player.score > 9) {
    Game.gameOver("GANHOU O AZUL!");
  }
  if (player2.score > 9) {
    Game.gameOver("GANHOU O BRANCO!");
  }
};
```

No `run()`, chama as três funções novas:

```js
catchCoin2();
touchEnemy2();
checkWinner();
```

<div class="note">

Já tinhas uma `checkWin`? Esta fica no lugar dela.

</div>

</div>

<details class="stuck">
<summary>Não funciona?</summary>

| Problema | Solução |
|---|---|
| As letras mexem o primeiro player | Dentro do `player2.move`, é tudo `player2`? |
| O `player2` não se mexe | Clica no jogo. As quatro letras estão dentro do `Keyboard.onHold`? |
| O `player2` não apanha moedas | Chamaste `catchCoin2()` no `run()`? |
| O `player2` não perde vidas | Chamaste `touchEnemy2()` no `run()`? |
| O `player2` perde logo à primeira | `player2.lives = 3;` está no `start()`, depois de o criares? |
| O inimigo toca num e é o outro que perde a vida | Dentro da `touchEnemy2`, é tudo `player2`? |

</details>

<div class="next">

[← Extras](../extras.md)

</div>
