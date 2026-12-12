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

##### Adiciona pontos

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

##### Alternativa: os pontos do jogo

<div class="step">

Em vez dos pontos do player, podes usar os pontos do jogo todo, sem dono:

```js {3}
let catchCoin = function () {
  if (player.isTouching(coin)) {
    Game.score.add(1);
    coin.getNewPosition();
  }
};
```

<div class="note">

Estes pontos não voltam a 0 sozinhos: põe `Game.score.set(0);` dentro do `start()`.

Usa um ou outro, não os dois: com `Game.score`, os pontos do player deixam de aparecer.

Mais em [Game.score](../reference/game.md#score).

</div>

</div>

<details class="stuck">
<summary>Não funciona?</summary>

| Problema | Solução |
|---|---|
| Os pontos sobem sem parar | O `player.addScore(1)` está dentro do `if`? |
| Os pontos não sobem | Chamaste `catchCoin()` dentro do `run()`? |
| Os pontos não voltam a 0 | O player é criado dentro do `start()`? |
| Os pontos não voltam a 0 com `Game.score` | Tens `Game.score.set(0);` dentro do `start()`? |
| Os pontos do player não aparecem | Tens também `Game.score` no código? Usa só um dos dois. |

</details>

<div class="next">

[← Moedas](coins.md)

[Extras →](extras.md)

</div>
