# O inimigo acelera

<div class="pair" data-default data-title="O inimigo acelera">

A cada moeda, o inimigo anda 10% mais depressa. O jogo começa fácil e vai ficando difícil.

<div class="note">

Se fizeste este extra na sessão 2, já o tens: passa para o segundo passo.

</div>

</div>

### Multiplica a velocidade

<div class="step">

Na `catchCoin`, dentro do `if`.

```js {5-6}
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

`* 1.1` é 10% mais rápido. `* 2` é o dobro.

Multiplicar mantém o sentido: `-3 * 1.1` continua negativo.

</div>

</div>

### Difícil, mas justo

<div class="step">

Afina os números e pede a um colega para testar.

<div class="note">

Há três coisas para afinar:

- `speed`: a velocidade do player
- `enemy.speedX` e `enemy.speedY`: a velocidade do inimigo no início
- o `1.1`: quanto acelera. Com `1.05`, acelera mais devagar

</div>

</div>

<details class="stuck">
<summary>Não funciona?</summary>

| Problema | Solução |
|---|---|
| O inimigo não acelera | As linhas estão dentro do `if` da `catchCoin`? |
| O inimigo abranda numa direção | Multiplicaste (`*`) em vez de somar (`+`)? |

</details>

<div class="next">

[← Extras](../extras.md)

</div>
