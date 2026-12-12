# Moedas

<div class="pair" data-default data-title="Moedas">

Queremos uma moeda que o player pode apanhar: quando lhe toca, a moeda salta para outro sítio.

```js
// esta linha só pode correr quando o player toca na moeda
coin.getNewPosition();
```

<div class="note">

O jogo tem de perguntar a toda a hora: o player está a tocar na moeda? Se estiver, a moeda muda de sítio.

</div>

</div>

##### Cria uma moeda

<div class="step">

A moeda é um **objeto**, como o player. Cria-a no `start()`.

```js
coin = Draw.circle({ radius: 10, color: "yellow", position: "random" });
```

<div class="note">

Declara `let coin;` no topo, ao lado de `let player;`.

Entre `{ }` vão as suas propriedades: um nome, dois pontos e o valor, separadas por vírgulas.

Mais sobre [objetos](../javascript/objects.md).

</div>

</div>

##### Cria uma função para apanhar moedas (`catchCoin`)

<div class="step">

Uma função junta várias linhas com um nome. Esta vai ter a regra da moeda: se o player lhe toca, a moeda muda de sítio.

```js
let catchCoin = function () {
  // the rule of the coin goes here
};
```

<div class="note">

Fica **fora** das outras funções, ao lado do `run`.

Por agora está vazia. Nos três passos seguintes, escreves o que vai lá dentro.

Mais sobre [funções](../javascript/functions.md).

</div>

</div>

<div class="substeps">

##### Condição

<div class="step" data-title="Condição (if)">

As instruções `if` permitem que linhas de código corram apenas em determinadas condições.

```js
if (someConditionIsTrue) {
  doSomething();
}
```

<div class="note">

Um `if` faz uma pergunta de **sim ou não**:

- entre `( )`: a condição, que dá `true` (sim) ou `false` (não)
- entre `{ }`: o que corre, só se der `true`

Se der `false`, o jogo salta o que está entre `{ }`.

Mais sobre o [`if`](../javascript/if.md).

</div>

</div>

##### Verifica se o player toca na moeda

<div class="step">

A função `isTouching` responde `true` ou `false`. Por isso usa-se na condição, entre os `( )` do `if`.

```js
if (player.isTouching(coin)) {

}
```

<div class="note">

A função é do player: pergunta se **o player** está a tocar na `coin`.

Mais em [isTouching](../reference/objects.md#istouchingenemy).

</div>

</div>

##### Dá uma nova posição à moeda

<div class="step">

Entre os `{ }` do `if`: a moeda vai para outro sítio ao acaso.

```js {3}
let catchCoin = function () {
  if (player.isTouching(coin)) {
    coin.getNewPosition();
  }
};
```

<div class="note">

Fica **dentro** do `if`: a moeda só muda de sítio quando o player lhe toca.

Fora do `if`, a moeda saltava 60 vezes por segundo!

</div>

</div>

</div>

##### Usa a função no jogo

<div class="step">

Uma função só corre quando a chamas. Chama a `catchCoin` dentro do `run()`.

```js {2}
let run = function () {
  catchCoin();
};
```

<div class="note">

O `run()` corre **60 vezes por segundo**: assim, o jogo está sempre a verificar se a moeda foi apanhada.

Sem esta linha, a `catchCoin` existe mas nunca corre: a moeda não faz nada.

</div>

</div>

<details class="stuck">
<summary>Não funciona?</summary>

| Problema | Solução |
|---|---|
| A moeda não faz nada quando lhe tocas | Chamaste `catchCoin()` dentro do `run()`? |
| `coin is not defined` | Declaraste `let coin;` no topo? |
| `catchCoin is not defined` | O nome está igual nos dois sítios? (`catchCoin`, com C grande) |

</details>

<div class="next">

[← Mover o player com as setas](arrows.md)

[Pontos →](points.md)

</div>
