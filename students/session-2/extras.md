# Extras da sessão 2

<div class="pair" data-default data-title="Extras">

Para quando acabares. Escolhe os que quiseres, pela ordem que quiseres.

<div class="note">

Cada extra tem **dicas** aqui ao lado: passa o rato por cima do extra para as veres.

Tenta primeiro sozinho. Se ficares preso, as dicas ajudam.

</div>

</div>

### Justo, mas difícil

<div class="step">

Afina as velocidades do player e do inimigo até o jogo ser difícil, mas justo.\
Pede a um colega para testar.

<div class="note">

A velocidade do player é a variável `speed`, no topo. A do inimigo, o `enemy.speedX` e o `enemy.speedY`, no `start()`.

Muda-as e corre outra vez.

</div>

</div>

### Ganhar

<div class="step">

Aos 10 pontos, o jogo acaba e aparece "GANHASTE!".\
A tecla que recomeça depois do game over também serve aqui.

<div class="note">

Os pontos estão em `player.score`: lê-os como uma variável.

```js
if (player.score >= 10) {
  Game.gameOver("GANHASTE!");
}
```

Põe este `if` na `catchCoin`, logo a seguir ao `player.addScore(1)`: é aí que os pontos mudam. Mais em [score](../reference/objects.md#score-lives).

</div>

</div>

### Um inimigo diferente

<div class="step">

Um triângulo, um círculo, outra cor, outro tamanho...

<div class="note">

<!-- include: ../reference/draw.md#funções | rows: triangle, rectangle -->

</div>

</div>

### Dois inimigos

<div class="step">

Um segundo inimigo, com a sua variável, a sua velocidade e as suas paredes.\
Também te faz perder.

<div class="note">

Precisa da sua **própria variável** (`let enemy2;`), criada no `start()` como o primeiro.

Nas funções `bounceEnemy` e `touchEnemy`, repete os `if` com o `enemy2`.

</div>

</div>

### Os pontos num texto

<div class="step">

Mostra os pontos num texto teu, maior ou noutro sítio do ecrã.\
Os pontos do canto continuam lá.

<div class="note">

<!-- include: ../reference/draw.md#funções | rows: text -->

<!-- include: ../reference/objects.md#objetos | rows: text -->

Para juntar texto e um número, usa `+`: `"Pontos: " + player.score` dá `"Pontos: 3"`. Muda o texto no `run()`, para estar sempre certo.

</div>

</div>

### Ressaltar sem `if`

<div class="step">

Há uma opção que faz uma coisa ressaltar sozinha nas paredes.\
Experimenta-a num segundo inimigo.

<div class="note">

<!-- include: ../reference/draw.md#funções | rows: bounce -->

</div>

</div>

## Para te adiantares

Desafios de outras sessões que já consegues fazer.

### O inimigo começa numa direção ao acaso

<div class="step">

Em cada jogo, o inimigo começa a andar para um lado diferente.

<div class="note">

`luck()` dá `true` ou `false` ao acaso, como atirar uma moeda ao ar. No `start()`, logo a seguir a criares o inimigo: **se** `luck()`, troca o sinal do `speedX`. Faz o mesmo para o `speedY`.

</div>

</div>

### Um fundo

<div class="step">

Estrelas, céu, uma cor ou uma imagem atrás do jogo.

<div class="note">

Cria-o **fora** do `start()`, logo a seguir ao `Game.createGame();`:

```js
Game.createGame();
Game.createBackground("sky");
```

Podes dar `"stars"`, `"sky"`, uma cor ou o nome de uma imagem. Mais em [createBackground](../reference/game.md#createbackgroundfundo).

</div>

</div>

### Uma imagem para o player

<div class="step">

Troca o quadrado do player por uma imagem, e vira-a para o lado para onde o player anda.

<div class="note">

<!-- include: ../reference/draw.md#funções | rows: image, flipX -->

```js
player = Draw.image("img/sprites/pacman/2.png", { position: "center" });
player.flipX = true;    // looks the other way
```

Há mais imagens na pasta `img/sprites/` (fantasmas, maçã, morango).

</div>

</div>

<div class="next">

[← Game over](game-over.md)

</div>
