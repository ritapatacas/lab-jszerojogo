# Níveis

<div class="pair" data-default data-title="Níveis">

Aos 10 pontos começa o nível 2: outro fundo e mais um inimigo. O resto é ideia tua.

<div class="note">

Uma variável guarda o nível em que estás. Assim, a mudança só acontece uma vez.

</div>

</div>

### Guarda o nível

<div class="step">

No topo, as variáveis. A lista `enemies` é a de [Mais inimigos](more-enemies.md): se já a tens, não a repitas.

```js
let level = 1;
let enemies = newList();
```

No `start()`, volta tudo ao nível 1:

```js
level = 1;
Game.createBackground("stars");
```

E, depois de criares o inimigo, põe-no na lista:

```js
enemies.add(enemy);
```

<div class="note">

O `level` muda durante o jogo: por isso, tem de voltar a 1 no `start()`. O fundo também.

</div>

</div>

### Passa ao nível 2

<div class="step">

Uma função nova. Só muda se estiveres no nível 1 **e** já tiveres 10 pontos.

```js
let checkLevel = function () {
  if (level === 1) {
    if (player.score > 9) {
      level = 2;
      Game.createBackground("navy");
      enemies.add(Draw.square({ x: 50, y: 50, color: "orange", speedX: 3, speedY: 2, bounce: true }));
    }
  }
};
```

Chama-a no `run()`:

```js
checkLevel();
```

<div class="note">

Com `bounce: true`, o inimigo novo ressalta sozinho.

Sem o `level = 2;`, nascia um inimigo a cada instante.

</div>

</div>

### O inimigo novo também conta

<div class="step">

Na `touchEnemy`, pergunta pela lista.

```js
if (player.isTouching(enemies)) {
```

</div>

### Mais ideias

<div class="step">

Para o nível 3, junta outro `if` à `checkLevel`: `if (level === 2)`, com 20 pontos.

<div class="note">

O que pode mudar num nível:

- o fundo
- a velocidade do inimigo: `enemy.speedX = enemy.speedX * 2;`
- o número de moedas: outro `loop` com `coins.add(...)`
- o tamanho do player: `player.size = 50;`

Se ganhas aos 10 pontos, muda esse número: senão, nunca chegas ao nível 2.

</div>

</div>

<details class="stuck">
<summary>Não funciona?</summary>

| Problema | Solução |
|---|---|
| Aparecem inimigos sem parar | Falta o `level = 2;` dentro do `if` |
| Depois do Enter, continua no nível 2 | Tens `level = 1;` no `start()`, sem `let`? |
| O inimigo novo não te tira vidas | A `touchEnemy` pergunta por `enemies`? |

</details>

<div class="next">

[← Extras](../extras.md)

</div>
