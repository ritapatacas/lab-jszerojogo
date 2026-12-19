# Inimigo

![O inimigo vermelho a ressaltar nas paredes](../../img/guides/enemy-walls.gif)

<div class="pair" data-default data-title="Inimigo">

Queremos um inimigo que anda sozinho e não sai do ecrã. Quando o próximo passo o levaria para fora, troca de sentido.

<div class="note">

É parecido com os [limites do ecrã](walls.md) do player. A diferença: o player pára, o inimigo ressalta.

</div>

</div>

### Cria um inimigo

<div class="step">

O inimigo é um quadrado vermelho, como o player. Cria-o no `start()` e, logo a seguir, dá-lhe velocidade.

```js
enemy = Draw.square({ x: Game.width - 80, y: 50, color: "red" });
enemy.speedX = 2;
enemy.speedY = 2;
```

<div class="note">

Declara `let enemy;` no topo, ao lado de `let player;`.

`Game.width` é a largura do ecrã do jogo. Com `- 80`, o inimigo começa perto da borda direita, em qualquer ecrã.

Com `speedX` e `speedY`, o inimigo anda **sozinho**:

- `speedX`: quantos pixels anda para os lados, de cada vez. Positivo vai para a direita, negativo para a esquerda
- `speedY`: quantos pixels anda para cima ou para baixo. Positivo vai para baixo, negativo para cima

Com os dois, anda na diagonal.

**Experimenta:** muda as velocidades. O que acontece quando chega à borda?

</div>

</div>

### Cria uma função para o inimigo ressaltar (`bounceEnemy`)

<div class="step">

Esta função vai ter a regra do inimigo: se o próximo passo bate na parede, troca de sentido.

```js
let bounceEnemy = function () {
  // the rule of the enemy goes here
};
```

<div class="note">

Fica **fora** das outras funções, ao lado da `catchCoin`.

Por agora está vazia. Nos dois passos seguintes, escreves o que vai lá dentro.

</div>

</div>

<div class="substeps">

##### Verifica se bate na parede

<div class="step">

A função `isOnWallX` responde `true` ou `false`: o próximo passo do inimigo bate na parede? Vai na condição do `if`.

```js
let bounceEnemy = function () {
  if («enemy.isOnWallX(enemy.x + enemy.speedX)») {
  }
  if («enemy.isOnWallY(enemy.y + enemy.speedY)») {
  }
};
```

<div class="note">

- `enemy.x + enemy.speedX`: onde o inimigo vai estar no próximo passo. É só uma conta, como `player.x + xSpeed`
- [`isOnWallX`](../reference/objects.md#isonwall): o contrário de `staysOnScreenX`. Dá `true` se esse sítio **bate na parede**

Um `if` para os lados (`isOnWallX`, com `x` e `speedX`) e outro para cima e para baixo (`isOnWallY`, com `y` e `speedY`).

</div>

</div>

##### Muda a direção invertendo a velocidade

<div class="step">

Entre os `{ }` de cada `if`: um `-` à frente da velocidade.

```js {3,6}
let bounceEnemy = function () {
  if (enemy.isOnWallX(enemy.x + enemy.speedX)) {
    enemy.speedX = -enemy.speedX;
  }
  if (enemy.isOnWallY(enemy.y + enemy.speedY)) {
    enemy.speedY = -enemy.speedY;
  }
};
```

<div class="note">

`2` passa a `-2`, e `-2` passa a `2`: a mesma velocidade, para o outro lado.

Nas paredes dos lados, inverte o `speedX`. Em cima e em baixo, o `speedY`. A outra velocidade fica igual: é por isso que o inimigo ressalta na diagonal.

</div>

</div>

</div>

### Usa a função no jogo

<div class="step">

Chama a `bounceEnemy` dentro do `run()`.

```js {2}
let run = function () {
  bounceEnemy();
  catchCoin();
};
```

<div class="note">

O `run()` corre **60 vezes por segundo**: assim, o jogo está sempre a verificar se o inimigo bateu na parede.

Sem esta linha, a `bounceEnemy` existe mas nunca corre: o inimigo sai do ecrã.

</div>

</div>

##### Experimenta

<div class="tryRow">

<div class="pixelHand" aria-hidden="true"></div>

<div class="live side" data-engine data-before="let enemy; let start = function () { enemy = Draw.square({ position: &quot;center&quot;, color: &quot;red&quot; }); enemy.speedX = 5; enemy.speedY = 3; };" data-after="let run = function () { bounceEnemy(); };">

```js
let bounceEnemy = function () {
  if (enemy.isOnWallX(enemy.x + enemy.speedX)) {
    enemy.speedX = -enemy.speedX;
  }
};
```

</div>

</div>

<div class="tryText">

Corre o código: o inimigo ressalta nas paredes dos lados, mas sai por cima ou por baixo.\
Escreve a condição para as paredes de cima e de baixo, com `isOnWallY`, `enemy.y` e `enemy.speedY`.

</div>

<details class="extra" id="velocidade-do-inimigo">
<summary>Extra: muda a velocidade do inimigo</summary>

<div class="step">

O jogo fica mais difícil a cada moeda: o inimigo anda mais depressa, no mesmo sentido. Multiplica as duas velocidades dentro do `if` da `catchCoin()`.

```js {4-5}
if (player.isTouching(coin)) {
  player.addScore(1);
  coin.getNewPosition();
  enemy.speedX = enemy.speedX * 1.1;
  enemy.speedY = enemy.speedY * 1.1;
}
```

<div class="note">

`* 1.1` é 10% mais rápido. `* 2` é o dobro.

Multiplicar mantém o sentido: `-3 * 1.1` continua negativo.

Experimenta outros números até o jogo ser difícil, mas justo.

</div>

</div>

</details>

<details class="stuck">
<summary>Não funciona?</summary>

| Problema | Solução |
|---|---|
| O inimigo não se mexe | Deste-lhe `speedX` e `speedY` logo a seguir a criá-lo? |
| O inimigo não ressalta | Chamaste `bounceEnemy()` dentro do `run()`? |
| O inimigo fica a tremer na parede | Usaste `isOnWallX` (e não `staysOnScreenX`)? |
| Ressalta mal em cima e em baixo | No Y usa `isOnWallY`, `enemy.y` e `speedY` |
| O inimigo não acelera | As linhas estão dentro do `if` da `catchCoin()`? |
| O inimigo abranda numa direção | Multiplicaste (`*`) em vez de somar (`+`)? |

</details>

<div class="next">

[← Limites do ecrã](walls.md)

[Game over →](game-over.md)

</div>
