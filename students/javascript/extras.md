# Extras

<div class="pair" data-default data-title="Extras">

Três funções para quando acabares: `loop`, `newList` e `luck`.

</div>

##### loop

<div class="step">

Repete uma função várias vezes.

```js
loop(5, function () {
  coins.add(Draw.circle({ radius: 10, color: "yellow", position: "random" }));
});
```

<div class="note">

Cria 5 moedas, cada uma num sítio ao acaso, e põe-nas na lista `coins` (ver [newList](#newlist)).

O que se repete fica dentro do `function () { ... }`. Sem ele, corria só uma vez.

Usa-o no `start()`. No `run()`, criava moedas sem parar.

</div>

</div>

##### newList

<div class="step">

Uma lista vazia, para guardar várias coisas numa só variável.

```js
let coins = newList();
```

<div class="note">

Põe-na no topo, com as outras variáveis. Quando o jogo recomeça, volta a ficar vazia sozinha.

- `coins.add(Draw.circle())`: põe uma coisa na lista
- `coins.remove(coin)`: tira-a da lista e do ecrã
- `coins.count()`: quantas há na lista

Com a lista, o player pergunta por todas de uma vez:

```js
if (player.isTouching(coins)) {
  player.getTouching(coins).getNewPosition();
}
```

E para ver se já não sobra nenhuma: `if (coins.count() < 1) { ... }`.

Uma lista também pode guardar imagens, para fazer uma [animação](../reference/draw.md#animação). As imagens ficam na lista quando o jogo recomeça.

</div>

</div>

##### luck

<div class="step">

`true` ou `false` ao acaso, como atirar uma moeda ao ar.

```js
if (luck()) {
  enemy.speedX = -enemy.speedX;
}
```

<div class="note">

Metade das vezes dá `true`. Aqui, o inimigo começa para um lado ou para o outro.

</div>

</div>

<div class="next">

[← if](if.md)

[Glossário →](glossary.md)

</div>
