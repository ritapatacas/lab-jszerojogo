# Uma moeda especial

<div class="pair" data-default data-title="Uma moeda especial">

Uma moeda diferente, que vale 5 pontos. Primeiro está sempre no ecrã. Depois, só aparece às vezes.

<div class="note">

Não vai para a lista `coins`: como vale outros pontos, tem a sua variável e a sua função.

</div>

</div>

### Cria a moeda

<div class="step">

No topo, a variável.

```js
let bigCoin;
```

No `start()`, a moeda:

```js
bigCoin = Draw.image("sprites/items/strawberry.png", { position: "random", width: 32 });
```

Podes usar outra imagem, ou um círculo de outra cor.

</div>

### Apanha-a

<div class="step">

Junto às tuas funções, uma só para ela.

```js
let catchBigCoin = function () {
  if (player.isTouching(bigCoin)) {
    player.addScore(5);
    bigCoin.getNewPosition();
  }
};
```

E chama-a no `run()`:

```js
catchBigCoin();
```

<div class="note">

Aqui não há `getTouching`: só há uma moeda especial, já sabes qual é.

</div>

</div>

### Só aparece às vezes

<div class="step">

No `start()`, esconde-a logo a seguir a criá-la.

```js
bigCoin.hide();
```

Na `catchCoin`, dentro do `if`, metade das vezes ela aparece durante 3 segundos:

```js
if (luck()) {
  bigCoin.getNewPosition();
  bigCoin.show(3000);
}
```

Na `catchBigCoin`, troca o `getNewPosition()` por `hide()`:

```js
player.addScore(5);
bigCoin.hide();
```

<div class="note">

`luck()` dá `true` metade das vezes.

`show(3000)` mostra-a durante 3000 milissegundos, 3 segundos, e volta a escondê-la.

Enquanto está escondida, nada lhe toca.

</div>

</div>

<details class="stuck">
<summary>Não funciona?</summary>

| Problema | Solução |
|---|---|
| A moeda não conta | Chamaste `catchBigCoin()` no `run()`? |
| Ganhas pontos sem parar | Falta o `getNewPosition()` ou o `hide()` dentro do `if` |
| Nunca aparece | O `show(3000)` está na `catchCoin`, dentro do `if (luck())`? |

</details>

<div class="next">

[← Extras](../extras.md)

</div>
