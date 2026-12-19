# Criar uma moeda

<div class="pair" data-default data-title="Criar uma moeda">

O jogo precisa de uma moeda para o player apanhar. Primeiro, cria-a: um círculo amarelo, num sítio ao acaso do ecrã.

<div class="note">

A moeda é como o player: uma variável com um objeto lá dentro, criado no `start()`.

</div>

</div>

### Declara a variável

<div class="step">

No topo do ficheiro, ao lado de `let player;`, declara a variável que vai guardar a moeda.

```js
let coin;
```

<div class="note">

Por agora está vazia: é só um nome. O `start()` é que a enche.

Mais sobre [variáveis](../javascript/variables.md).

</div>

</div>

### Cria uma moeda

<div class="step">

Dentro do `start()`, a seguir ao player, usa a função `Draw.circle` para a criares com a forma de um círculo.

```js
coin = Draw.circle({ radius: 10, color: "yellow", position: "random" });
```

<div class="note">

Entre `{ }` vão as suas propriedades: um nome, dois pontos e o valor, separadas por vírgulas.

- `radius`: o raio do círculo, em pixels
- `color`: a cor, entre aspas
- `position: "random"`: um sítio ao acaso. Muda de cada vez que o jogo corre

Sem `let`: a variável já existe, só lhe dás o valor.

Mais sobre [objetos](../javascript/objects.md) e as [opções de `Draw`](../reference/draw.md#opções).

</div>

</div>

##### Experimenta

<div class="tryRow">

<div class="pixelHand" aria-hidden="true"></div>

<div class="live side" data-engine>

```js
let coin;

let start = function () {
  coin = Draw.circle({
    radius: 10,
    color: "yellow",
    position: "random"
  });
};
```

</div>

</div>

<div class="tryText">

Carrega em ▶ várias vezes: a moeda aparece sempre noutro sítio. Muda a cor e o tamanho.\
Depois, cria uma moeda no teu `game.js`, corre o código e vê o resultado na tab **Jogo**.

</div>

<details class="stuck">
<summary>Não funciona?</summary>

| Problema | Solução |
|---|---|
| A moeda não aparece | O `coin = Draw.circle(...)` está dentro do `start()`? |
| `coin is not defined` | Declaraste `let coin;` no topo? |
| Erro na linha da moeda | Há uma vírgula entre cada opção? A cor tem aspas dos dois lados? |

</details>

<div class="next">

[← Sessão 1](session.md)

[Mover o player →](arrows.md)

</div>
