# Mais inimigos

<div class="pair" data-default data-title="Mais inimigos">

Dois, três, quatro inimigos, cada um com a sua velocidade. Uma só função serve para todos.

<div class="note">

Os exemplos têm dois inimigos. Para mais, repete as linhas com `enemy3`, `enemy4`...

</div>

</div>

### Cria o segundo inimigo

<div class="step">

No topo, a variável dele e uma lista para todos.

```js
let enemy2;
let enemies = newList();
```

No `start()`, depois do primeiro inimigo:

```js
enemy2 = Draw.square({ x: 50, y: 50, color: "orange" });
enemy2.speedX = 3;
enemy2.speedY = 1;

enemies.add(enemy);
enemies.add(enemy2);
```

</div>

### Uma `bounceEnemy` para todos

<div class="step">

Dá-lhe um parâmetro, `who`, e troca cada `enemy` por `who`.

```js
let bounceEnemy = function (who) {
  if (who.isOnWallX(who.x + who.speedX)) {
    who.speedX = -who.speedX;
  }
  if (who.isOnWallY(who.y + who.speedY)) {
    who.speedY = -who.speedY;
  }
};
```

No `run()`, chama-a uma vez para cada um:

```js
bounceEnemy(enemy);
bounceEnemy(enemy2);
```

<div class="note">

`who` é o inimigo que lhe deres, como o `player.move` recebe a velocidade.

</div>

</div>

### Todos te tiram vidas

<div class="step">

Na `touchEnemy`, pergunta pela lista.

```js
if (player.isTouching(enemies)) {
```

<div class="note">

É a mesma ideia das moedas: `isTouching` com uma lista pergunta por qualquer um.

O resto da função fica igual.

</div>

</div>

<details class="stuck">
<summary>Não funciona?</summary>

| Problema | Solução |
|---|---|
| Erro em `who` | No `run()`, deste um inimigo a cada `bounceEnemy(...)`? |
| O segundo inimigo sai do ecrã | Falta a linha `bounceEnemy(enemy2);` no `run()` |
| O segundo inimigo não te tira vidas | Está na lista, com `enemies.add(enemy2);`? A `touchEnemy` pergunta por `enemies`? |
| Só o primeiro acelera | Na `catchCoin`, repete as duas linhas com `enemy2` |

</details>

<div class="next">

[← Extras](../extras.md)

</div>
