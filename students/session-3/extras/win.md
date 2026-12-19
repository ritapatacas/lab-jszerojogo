# Ganhar aos 10 pontos

<div class="pair" data-default data-title="Ganhar aos 10 pontos">

O jogo só acaba quando perdes. Vamos dar-lhe um fim feliz.

<div class="note">

A tecla que recomeça depois do game over também serve aqui.

</div>

</div>

### Faz a função `checkWin`

<div class="step">

Junto às tuas outras funções.

```js
let checkWin = function () {
  if (player.score > 9) {
    Game.gameOver("GANHASTE!");
  }
};
```

<div class="note">

`player.score` são os pontos: lê-os como uma variável.

`>` quer dizer **maior**: com mais de 9 pontos, ou seja, 10 ou mais, ganhas. Assim também funciona se uma moeda valer 5 pontos, e passares de 9 para 14.

</div>

</div>

### Chama-a no `run()`

<div class="step">

Assim, pergunta sempre, venham os pontos de onde vierem.

```js {5}
let run = function () {
  bounceEnemy();
  catchCoin();
  touchEnemy();
  checkWin();
};
```

</div>

<details class="stuck">
<summary>Não funciona?</summary>

| Problema | Solução |
|---|---|
| Nunca ganhas | Chamaste `checkWin()` no `run()`, com os `( )`? |
| Ganhas logo no início | Escreveste `>`, e não `<`? |

</details>

<div class="next">

[← Extras](../extras.md)

</div>
