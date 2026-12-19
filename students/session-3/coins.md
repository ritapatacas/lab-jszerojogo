# Várias moedas

<div class="pair" data-default data-title="Várias moedas">

Queremos cinco moedas em vez de uma. Com cinco, já não dá para ter uma variável para cada: guardamo-las todas numa **lista** e perguntamos pela lista de uma vez.

<div class="note">

A variável `coin` passa a ser `coins`, a lista com todas. No fim, já não há nenhum `coin` sozinho no teu código.

</div>

</div>

### Cria uma lista

<div class="step">

No topo, onde estão as variáveis, troca o `let coin;` por uma lista vazia.

```js
let coins = newList();
```

<div class="note">

`newList()` dá-te uma lista vazia. Ainda não tem moedas: vais pô-las lá no `start()`.

Quando o jogo recomeça, a lista volta a ficar vazia sozinha.

Até acabares esta página o jogo vai dar erro, porque ainda há `coin` noutros sítios. É normal.

</div>

</div>

<div class="substeps">

##### Adiciona cinco moedas à tua lista

<div class="step">

No `start()`, troca a linha que criava a `coin` por um `loop`: cria cinco moedas e põe cada uma na lista.

```js {3-5}
let start = function () {
  // ... the player and the enemy ...
  loop(5, function () {
    coins.add(Draw.circle({ radius: 10, color: "yellow", position: "random" }));
  });
};
```

<div class="note">

`loop(5, ...)` repete a função 5 vezes.

`coins.add(...)` põe a moeda na lista. A moeda é criada dentro dos `( )` do `add`.

O `function () { ... }` à volta é preciso: é ele que o `loop` repete.

Mais sobre o [`loop`](../javascript/extras.md#loop).

</div>

</div>

##### Atualiza a tua função `catchCoin`

<div class="step">

Na `catchCoin`, pergunta se o player toca em **alguma** moeda da lista, e manda essa para outro sítio.

```js {2,4}
let catchCoin = function () {
  if (player.isTouching(coins)) {
    player.addScore(1);
    player.getTouching(coins).getNewPosition();
    enemy.speedX = enemy.speedX * 1.1;
    enemy.speedY = enemy.speedY * 1.1;
  }
};
```

<div class="note">

- `player.isTouching(coins)`: está a tocar em alguma moeda da lista?
- `player.getTouching(coins)`: a moeda em que está a tocar
- `.getNewPosition()`: manda essa moeda para outro sítio

Lê-se: "a moeda em que o player toca, nova posição". Fica **dentro** do `if`: fora dele, pode não haver moeda nenhuma a tocar.

O resto da função fica como já a tinhas.

</div>

</div>

</div>

##### Experimenta

<div class="tryRow">

<div class="pixelHand" aria-hidden="true"></div>

<div class="live side" data-engine>

```js
let coins = newList();

let start = function () {
  loop(5, function () {
    coins.add(Draw.circle({
      radius: 10,
      color: "yellow",
      position: "random"
    }));
  });
};
```

</div>

</div>

<div class="tryText">

Corre o código: aparecem cinco moedas, cada uma num sítio ao acaso.\
Muda o `5` e vê quantas aparecem.

</div>

E que tal **moedas raras**, que dão mais pontos? Vê a ideia no extra [Uma moeda especial](../session-1/extras.md#uma-moeda-especial).

<details class="stuck">
<summary>Não funciona?</summary>

| Problema | Solução |
|---|---|
| Só aparece uma moeda | O `coins.add(...)` está dentro do `function () { ... }` do `loop`? |
| Nenhuma moeda conta | O `isTouching` e o `getTouching` recebem `coins`, a lista? |
| Erro com `coin` | Ainda há um `coin` sozinho no código: troca-o por `coins` |
| Erro com `add` | No topo, escreveste `let coins = newList();`? |
| Erro com `null` | O `player.getTouching(coins)` está dentro do `if`? |

</details>

<div class="next">

[← Sessão 3](session.md)

[Vidas →](lives.md)

</div>
