# Vidas

<div class="pair" data-default data-title="Vidas">

Em vez de perder logo à primeira, o player tem 3 vidas. O problema: o inimigo toca no player 60 vezes por segundo e tirava as 3 de uma vez. A solução: o player pisca e, enquanto pisca, não perde vidas.

<div class="note">

Só mudas duas coisas: uma linha no `start()` e a função `touchEnemy`.

</div>

</div>

### Dá vidas ao player

<div class="step">

No `start()`, logo a seguir a criares o player.

```js {3}
let start = function () {
  player = Draw.square({ position: "center", color: "blue" });
  player.lives = 3;
  // ...
};
```

<div class="note">

As vidas são do player, como os pontos: `player.lives`, ao lado de `player.score`. Aparecem no canto, como corações.

Como está no `start()`, voltam a 3 quando o jogo recomeça.

</div>

</div>

<div class="substeps">

##### Atualiza a tua função `touchEnemy`

<div class="step">

Na `touchEnemy`, troca o `Game.gameOver` por uma vida a menos e um segundo a piscar. À volta, um `if` novo: só perde a vida se **não** estiver já a piscar.

```js {2,4-5,7}
let touchEnemy = function () {
  if (!player.isBlinking()) {
    if (player.isTouching(enemy)) {
      player.loseLife();
      player.blink(1000);
    }
  }
};
```

<div class="note">

- `!` quer dizer **não**: `!player.isBlinking()` é "o player **não** está a piscar". Não te esqueças dos `( )`
- `player.loseLife()`: tira uma vida
- `player.blink(1000)`: pisca durante 1000 milissegundos, 1 segundo

Um `if` dentro de outro só é perguntado se o de fora der `true`.

Experimenta já: deves perder uma vida de cada vez. Ainda não há game over.

</div>

</div>

<div class="substeps">

##### Sem vidas, game over

<div class="step">

Logo a seguir a perder a vida, pergunta se ainda há vidas. Se já não houver, game over.

```js {6-8}
let touchEnemy = function () {
  if (!player.isBlinking()) {
    if (player.isTouching(enemy)) {
      player.loseLife();
      player.blink(1000);
      if (player.lives < 1) {
        Game.gameOver("GAME OVER");
      }
    }
  }
};
```

<div class="note">

`<` quer dizer **menor**: com menos de 1 vida, já não há nenhuma.

Conta as chavetas: cada `{` tem a sua `}`. O editor alinha-as por ti em **Definições → Formatar**.

</div>

</div>

</div>

</div>

##### Experimenta

<div class="tryRow">

<div class="pixelHand" aria-hidden="true"></div>

<div class="live side gameOnly" data-engine data-before="let player; let enemy; let start = function () { player = Draw.square({ position: &quot;center&quot;, color: &quot;blue&quot; }); player.lives = 3; enemy = Draw.square({ position: &quot;center&quot;, color: &quot;red&quot; }); enemy.x = 20; enemy.speedX = 3; }; let bounceEnemy = function () { if (enemy.isOnWallX(enemy.x + enemy.speedX)) { enemy.speedX = -enemy.speedX; } };" data-after="let run = function () { bounceEnemy(); touchEnemy(); }; Keyboard.onHold({ enter: function () { if (Game.isGameOver) { Game.restart(); } } });">

```js
let touchEnemy = function () {
  if (!player.isBlinking()) {
    if (player.isTouching(enemy)) {
      player.loseLife();
      player.blink(1000);
      if (player.lives < 1) {
        Game.gameOver("GAME OVER");
      }
    }
  }
};
```

</div>

</div>

<div class="tryText">

Carrega em ▶ e vê o player a perder um coração, e a piscar, cada vez que o inimigo lhe toca. À terceira, game over.\
Clica no jogo e carrega no Enter: as vidas voltam a 3.

</div>

<details class="extra" id="mais-do-que-um-inimigo">
<summary>Tens mais do que um inimigo?</summary>

<div class="step" data-title="Os inimigos numa lista">

Não precisas de uma `touchEnemy` para cada um. Põe-nos numa lista, como as moedas, e pergunta pela lista.

No topo, junta a lista. Os `let` de cada inimigo ficam.

```js
let enemies = newList();
```

No fim do `start()`, depois de os criares, põe cada um na lista.

```js
enemies.add(enemy);
enemies.add(enemy2);
```

Na `touchEnemy`, troca `enemy` por `enemies`.

```js
if (player.isTouching(enemies)) {
```

<div class="note">

Cada inimigo continua a andar e a ressaltar como antes: só a pergunta é que muda.

Se tinhas uma `touchEnemy2`, apaga-a, e apaga também a linha que a chama no `run()`.

Usa os nomes que deste aos teus inimigos.

</div>

</div>

</details>

<details class="stuck">
<summary>Não funciona?</summary>

| Problema | Solução |
|---|---|
| Perdes as 3 vidas de uma vez | Tens o `if (!player.isBlinking())` à volta e o `player.blink(1000)` lá dentro? |
| Nunca perdes vidas | Escreveste os `( )` em `isBlinking()`? |
| É game over logo à primeira | `player.lives = 3;` está no `start()`, depois de criares o player? Escreveste `< 1`, e não `> 1`? |
| Ficas sem vidas e o jogo continua | Escreveste `player.lives < 1`? O `if` está a seguir ao `loseLife()`? |
| Um dos inimigos ainda dá game over | Vê [Tens mais do que um inimigo?](#mais-do-que-um-inimigo) |

</details>

<div class="next">

[← Várias moedas](coins.md)

[Adiciona imagens →](picture.md)

</div>
