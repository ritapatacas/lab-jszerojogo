# As moedas desaparecem

<div class="pair" data-default data-title="As moedas desaparecem">

A moeda apanhada desaparece, em vez de mudar de sítio. Quando já não houver nenhuma, ganhaste.

<div class="note">

Precisas das moedas numa lista: [Várias moedas](../coins.md).

</div>

</div>

### Tira a moeda da lista

<div class="step">

Na `catchCoin`, troca a linha do `getNewPosition()` por esta.

```js {4}
let catchCoin = function () {
  if (player.isTouching(coins)) {
    player.addScore(1);
    coins.remove(player.getTouching(coins));
    // ...
  }
};
```

<div class="note">

`coins.remove(...)` tira a moeda da lista **e** do ecrã.

Lê-se: "da lista, tira a moeda em que o player toca".

</div>

</div>

### Ganha quando acabarem

<div class="step">

Logo a seguir, ainda dentro do `if`, pergunta quantas faltam.

```js {2-4}
    coins.remove(player.getTouching(coins));
    if (coins.count() < 1) {
      Game.gameOver("GANHASTE!");
    }
```

<div class="note">

`coins.count()` diz quantas moedas há na lista.

Para o jogo durar mais, cria mais moedas: muda o `5` do `loop`.

Quando recomeças, o `start()` volta a encher a lista.

</div>

</div>

<details class="stuck">
<summary>Não funciona?</summary>

| Problema | Solução |
|---|---|
| A moeda continua a mudar de sítio | Apagaste a linha do `getNewPosition()`? |
| O jogo nunca acaba | O `if` do `count()` está dentro da `catchCoin`, depois do `remove`? |
| Erro com `null` | O `getTouching` está dentro do `if (player.isTouching(coins))`? |

</details>

<div class="next">

[← Extras](../extras.md)

</div>
