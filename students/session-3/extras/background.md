# Um fundo

<div class="pair" data-default data-title="Um fundo">

Estrelas, céu, uma cor ou uma imagem atrás do jogo. É só uma linha.

<div class="note">

O fundo não é um objeto: nada lhe toca, e não mexe com o resto do teu código.

</div>

</div>

### Cria o fundo

<div class="step">

No topo, logo a seguir ao `Game.createGame()`.

```js {2}
Game.createGame();
Game.createBackground("stars");
```

<div class="note">

Fica **fora** do `start()`: assim, o fundo continua lá quando o jogo recomeça.

</div>

</div>

### Escolhe o teu

<div class="step">

Troca o que está entre aspas.

```js
Game.createBackground("sky");       // a blue sky
Game.createBackground("navy");      // a colour
Game.createBackground("#223344");   // a colour, by its code
```

<div class="note">

Usa só uma destas linhas: se tiveres mais, fica a última.

Mais em [createBackground](../../reference/game.md#createbackgroundfundo).

</div>

</div>

<details class="stuck">
<summary>Não funciona?</summary>

| Problema | Solução |
|---|---|
| O fundo não aparece | O nome está entre aspas? |
| Não se vê o player ou o inimigo | Têm a mesma cor do fundo? Muda uma das duas |

</details>

<div class="next">

[← Extras](../extras.md)

</div>
