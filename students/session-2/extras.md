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
if (player.score > 9) {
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

<!-- include: ../reference/draw.md#draw | rows: bounce -->

</div>

</div>

## Para te adiantares

Desafios que já consegues fazer, mesmo sem a sessão 3.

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

Está em [Um fundo](../session-1/extras.md#um-fundo), nos extras da sessão 1.

</div>

</div>

### Uma imagem para o player

<div class="step">

Troca o quadrado do player por uma imagem, e vira-a para o lado para onde o player anda.

<div class="note">

Está em [Adiciona imagens](../session-3/picture.md), na sessão 3.

</div>

</div>

<div class="next">

[← Game over](game-over.md)

</div>
