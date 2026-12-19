# As moedas não nascem ao pé do player

<div class="pair" data-default data-title="As moedas não nascem ao pé do player">

Uma moeda que nasce em cima do player é apanhada sem esforço. Vamos pô-las longe dele.

<div class="note">

`Game.isObjectNear(a, b, 80)` pergunta se duas coisas estão a menos de 80 pixels uma da outra.

</div>

</div>

### Quando são criadas

<div class="step">

No `loop` do `start()`, guarda a moeda numa variável. Se estiver perto do player, muda-a de sítio.

```js {2-5}
loop(5, function () {
  let coin = coins.add(Draw.circle({ radius: 10, color: "yellow", position: "random" }));
  if (Game.isObjectNear(coin, player, 80)) {
    coin.getNewPosition();
  }
});
```

<div class="note">

O player tem de ser criado **antes** do `loop`.

O `if` muda a moeda de sítio uma vez. Pode calhar outra vez perto do player, mas é raro.

</div>

</div>

### Quando mudam de sítio

<div class="step">

Na `catchCoin`, a mesma ideia.

```js {4-8}
let catchCoin = function () {
  if (player.isTouching(coins)) {
    player.addScore(1);
    let coin = player.getTouching(coins);
    coin.getNewPosition();
    if (Game.isObjectNear(coin, player, 80)) {
      coin.getNewPosition();
    }
    // ...
  }
};
```

<div class="note">

Guardamos a moeda em `coin` porque, depois de mudar de sítio, o player já não lhe toca: o `getTouching` já não a encontrava.

Mais em [isObjectNear](../../reference/game.md#isobjectneara-b-distância).

</div>

</div>

<details class="stuck">
<summary>Não funciona?</summary>

| Problema | Solução |
|---|---|
| Ainda nascem moedas perto do player | Uma ou outra é normal. Se forem muitas, experimenta um número maior do que `80` |
| Erro com `player` | O player é criado antes do `loop`? |

</details>

<div class="next">

[← Extras](../extras.md)

</div>
