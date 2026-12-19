# O inimigo começa numa direção ao acaso

<div class="pair" data-default data-title="O inimigo começa numa direção ao acaso">

Em cada jogo, o inimigo começa a andar para um lado diferente. Já não dá para decorar.

<div class="note">

`luck()` dá `true` ou `false` ao acaso, como atirar uma moeda ao ar.

</div>

</div>

### Atira a moeda ao ar

<div class="step">

No `start()`, logo a seguir às velocidades do inimigo.

```js {3-8}
enemy.speedX = 2;
enemy.speedY = 2;
if (luck()) {
  enemy.speedX = -enemy.speedX;
}
if (luck()) {
  enemy.speedY = -enemy.speedY;
}
```

<div class="note">

Trocar o sinal troca o sentido: é o que a `bounceEnemy` faz nas paredes.

São dois `if`, um para cada direção: assim, há quatro começos possíveis.

Mais em [luck](../../javascript/extras.md#luck).

</div>

</div>

<details class="stuck">
<summary>Não funciona?</summary>

| Problema | Solução |
|---|---|
| Começa sempre igual | Os `if` estão depois do `speedX` e do `speedY`? Recomeça várias vezes: às vezes sai o mesmo |
| Erro com `enemy` | Os `if` estão depois de criares o inimigo? |

</details>

<div class="next">

[← Extras](../extras.md)

</div>
