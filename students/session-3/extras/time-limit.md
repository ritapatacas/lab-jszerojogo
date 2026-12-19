# Ganhar ao fim de algum tempo

<div class="pair" data-default data-title="Ganhar ao fim de algum tempo">

Sobrevive 30 segundos e ganhas.

<div class="note">

`Game.delay.add(tempo, função)` corre uma função mais tarde. O tempo é em milissegundos: 1000 é 1 segundo.

</div>

</div>

### Marca o tempo

<div class="step">

No fim do `start()`.

```js
Game.delay.add(30000, function () {
  Game.gameOver("GANHASTE!");
});
```

<div class="note">

30000 milissegundos são 30 segundos.

Se perderes antes, isto já não acontece. Quando recomeças, a contagem começa do zero, porque está no `start()`.

Mais em [delay](../../reference/game.md#delay).

</div>

</div>

### Experimenta depressa

<div class="step">

Para testares, põe `5000`. Quando funcionar, volta a pôr o tempo que quiseres.

<div class="note">

Ao fim de 30 segundos o jogo ainda é fácil? Junta [o inimigo acelera](faster-enemy.md) ou [mais inimigos](more-enemies.md).

</div>

</div>

<details class="stuck">
<summary>Não funciona?</summary>

| Problema | Solução |
|---|---|
| Ganhas logo | O tempo é em milissegundos: `30` é quase nada, `30000` são 30 segundos |
| Só funciona no primeiro jogo | O `Game.delay.add` está dentro do `start()`? |

</details>

<div class="next">

[← Extras](../extras.md)

</div>
