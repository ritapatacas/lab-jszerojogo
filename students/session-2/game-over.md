# Game over

<div class="pair" data-default data-title="Game over">

Podes adicionar ao teu jogo o estado GAME OVER, por exemplo quando o inimigo tocar no player!

```js
Game.gameOver("GAME OVER");
```

<div class="note">

É a mesma ideia das [moedas](../session-1/coins.md): uma linha que só corre **se** o player tocar em alguma coisa.

</div>

</div>

### Cria uma função para o inimigo apanhar o player (`touchEnemy`)

<div class="step">

Esta função vai ter a regra do inimigo: se toca no player, o jogo acaba.

```js
let touchEnemy = function () {
  // the rule of the game over goes here
};
```

<div class="note">

Fica **fora** das outras funções, ao lado da `catchCoin` e da `bounceEnemy`.

Por agora está vazia. Nos dois passos seguintes, escreves o que vai lá dentro.

</div>

</div>

<div class="substeps">

##### Verifica se o player toca no inimigo

<div class="step">

A mesma função das moedas, agora com o inimigo. Vai na condição do `if`.

```js
let touchEnemy = function () {
  if («player.isTouching(enemy)») {
  }
};
```

<div class="note">

Como responde `true` ou `false`, usa-se numa condição.

</div>

</div>

##### Ativa o game over

<div class="step">

Ativa o estado de game over e mostra uma mensagem chamando essa função no `Game`. Isso faz com que o jogo acabe.

```js {3}
let touchEnemy = function () {
  if (player.isTouching(enemy)) {
    Game.gameOver("GAME OVER");
  }
};
```

<div class="note">

`Game.gameOver` pára o jogo e mostra a mensagem entre `( )`. Para ganhar, podes usar outra: `Game.gameOver("GANHASTE!")`.

Mais em [gameOver](../reference/game.md#gameovermensagem).

</div>

</div>

</div>

### Usa a função no jogo

<div class="step">

Chama a `touchEnemy` dentro do `run()`.

```js {4}
let run = function () {
  bounceEnemy();
  catchCoin();
  touchEnemy();
};
```

<div class="note">

O `run()` corre **60 vezes por segundo**: assim, o jogo está sempre a verificar se o inimigo apanhou o player.

</div>

</div>

### Recomeça o jogo

<div class="step">

Para adicionares a possibilidade de o jogador recomeçar, podes chamar a função `restart` ao carregar numa tecla. Junta a tecla ao `Keyboard.onHold` das setas.

```js {6-8}
Keyboard.onHold({
  up: function () { player.move(0, -speed); },
  down: function () { player.move(0, speed); },
  left: function () { player.move(-speed, 0); },
  right: function () { player.move(speed, 0); }«,»
  enter: function () {
    Game.restart();
  }
});
```

<div class="note">

Não te esqueças da **vírgula** depois da tecla `right`: separa uma tecla da outra.

Podes escolher outra tecla em vez do Enter.

`Game.restart()` apaga tudo e corre outra vez o teu `start()`: o player, a moeda e o inimigo voltam ao início, com a velocidade do início. Os pontos voltam a 0, porque o player é novo.

Para o jogador saber, podes juntar a tecla à mensagem: `Game.gameOver("GAME OVER - carrega em Enter")`.

Mais em [restart](../reference/game.md#restart).

</div>

</div>

##### Experimenta

<div class="tryRow">

<div class="pixelHand" aria-hidden="true"></div>

<div class="live side gameOnly" data-engine data-before="let player; let enemy; let start = function () { player = Draw.square({ position: &quot;center&quot;, color: &quot;blue&quot; }); enemy = Draw.square({ position: &quot;center&quot;, color: &quot;red&quot; }); enemy.x = 20; enemy.speedX = 3; }; let bounceEnemy = function () { if (enemy.isOnWallX(enemy.x + enemy.speedX)) { enemy.speedX = -enemy.speedX; } };" data-after="let run = function () { bounceEnemy(); touchEnemy(); }; Keyboard.onHold({ enter: function () { if (Game.isGameOver) { Game.restart(); } } });">

```js
let touchEnemy = function () {
  if (player.isTouching(enemy)) {
    Game.gameOver("GAME OVER");
  }
};
```

</div>

</div>

<div class="tryText">

Carrega em ▶ e vê o que acontece quando o inimigo apanha o player.\
Clica no jogo e carrega no Enter para recomeçar.\
Aplica a mesma lógica no teu código, com a `touchEnemy` e a tecla `enter`.

</div>

<details class="extra" id="extra-faz-restart-apenas-em-game-over">
<summary>Extra: faz restart apenas em game over</summary>

<div class="step" data-title="Restart apenas em game over">

Assim como está, o Enter recomeça a qualquer momento, mesmo a meio do jogo. Para recomeçar **só** depois do game over, junta uma condição.

```js {2,4}
enter: function () {
  if (Game.isGameOver) {
    Game.restart();
  }
}
```

<div class="note">

`Game.isGameOver` é `true` depois do `Game.gameOver`, e volta a `false` quando o jogo recomeça.

Com o `if`, carregar no Enter a meio do jogo não faz nada.

Mais em [restart](../reference/game.md#restart).

</div>

</div>

</details>

<details class="stuck">
<summary>Não funciona?</summary>

| Problema | Solução |
|---|---|
| O GAME OVER não aparece | Chamaste `touchEnemy()` dentro do `run()`? |
| O Enter não faz nada | O `enter` está dentro do `Keyboard.onHold`, com uma vírgula antes? |
| O inimigo continua rápido depois do Enter | Crias o inimigo **dentro** do `start()`? |
| Os pontos não voltam a 0 | O player é criado **dentro** do `start()`? |

</details>

<div class="next">

[← Inimigo](bounce.md)

[Extras →](extras.md)

</div>
