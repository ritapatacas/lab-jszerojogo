# Pontos

<div class="pair" data-default data-title="Pontos">

O teu player tem um score e pode somar pontos a apanhar moedas!

```js
player.addScore(1);
```

<div class="note">

Os pontos são do player: estão em `player.score`, começam a 0 e aparecem sozinhos no canto do ecrã, logo ao primeiro ponto. Cada objeto pode ter os seus pontos: num jogo a dois, `player1.score` e `player2.score`.

Já tens uma condição que pergunta se o player toca na moeda: o `if` da `catchCoin()`.

</div>

</div>

### Adiciona pontos

<div class="step">

Na tua função `catchCoin`, adiciona pontos ao player se ele tocou na moeda.

```js {3}
let catchCoin = function () {
  if (player.isTouching(coin)) {
    player.addScore(1);
    coin.getNewPosition();
  }
};
```

<div class="note">

Tem de ficar **dentro** do `if`: só ganhas o ponto quando tocas na moeda.

Fora do `if`, ganhavas 60 pontos por segundo!

Não precisas de pôr os pontos a 0: começam a 0 sozinhos, também quando o jogo recomeça.

Mais em [score](../reference/objects.md#score-lives).

</div>

</div>

##### Experimenta

<div class="tryRow">

<div class="pixelHand" aria-hidden="true"></div>

<div class="live side" data-engine data-before="let speed = 4; let player; let coin; let start = function () { player = Draw.square({ position: &quot;center&quot;, color: &quot;blue&quot; }); player.move = function (xSpeed, ySpeed) { if (player.staysOnScreenX(player.x + xSpeed)) { player.x = player.x + xSpeed; } if (player.staysOnScreenY(player.y + ySpeed)) { player.y = player.y + ySpeed; } }; player.x = 40; coin = Draw.circle({ radius: 10, color: &quot;yellow&quot;, position: &quot;random&quot; }); };" data-after="let run = function () { catchCoin(); }; Keyboard.onHold({ up: function () { player.move(0, -speed); }, down: function () { player.move(0, speed); }, left: function () { player.move(-speed, 0); }, right: function () { player.move(speed, 0); } });">

```js
let catchCoin = function () {
  if (player.isTouching(coin)) {
    player.addScore(1);
    coin.getNewPosition();
  }
};
```

</div>

</div>

<div class="tryText">

Carrega em ▶, clica no jogo e apanha moedas: os pontos aparecem no canto.\
E se cada moeda desse 5 pontos?

</div>

<details class="stuck">
<summary>Não funciona?</summary>

| Problema | Solução |
|---|---|
| Os pontos sobem sem parar | O `player.addScore(1)` está dentro do `if`? |
| Os pontos não sobem | Chamaste `catchCoin()` dentro do `run()`? |
| Os pontos não voltam a 0 | O player é criado dentro do `start()`? |

</details>

<div class="next">

[← Apanhar moedas](coins.md)

[Extras →](extras.md)

</div>
