# O inimigo ressalta sozinho

<div class="pair" data-default data-title="O inimigo ressalta sozinho">

Há uma opção que faz o ressalto por ti. O teu código fica mais curto.

<div class="note">

Faz o mesmo que a tua `bounceEnemy()`: nas paredes, troca o sinal da velocidade.

</div>

</div>

### Junta a opção `bounce`

<div class="step">

No `start()`, onde crias o inimigo. As velocidades ficam como estão.

```js {1}
enemy = Draw.square({ x: Game.width - 80, y: 50, color: "red", bounce: true });
enemy.speedX = 2;
enemy.speedY = 2;
```

<div class="note">

O teu inimigo é uma imagem? É igual: junta `bounce: true` às opções do `Draw.image`.

</div>

</div>

### Apaga a `bounceEnemy`

<div class="step">

Já não precisas dela. Apaga a função e, no `run()`, a linha que a chama.

```js
let run = function () {
  catchCoin();
  touchEnemy();
};
```

<div class="note">

Apaga as duas coisas: se apagares só a função, o `run()` chama uma que já não existe.

</div>

</div>

<details class="stuck">
<summary>Não funciona?</summary>

| Problema | Solução |
|---|---|
| O inimigo sai do ecrã | Escreveste `bounce: true` entre as `{ }`, com uma vírgula antes? |
| Erro com `bounceEnemy` | Ainda a chamas no `run()`: apaga essa linha |
| O inimigo não se mexe | Precisa de `speedX` e `speedY` |

</details>

<div class="next">

[← Extras](../extras.md)

</div>
