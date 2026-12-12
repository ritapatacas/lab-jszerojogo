# Extras da sessão 2

Para quando acabares. Escolhe os que quiseres.

## 1. Justo, mas difícil

Afina as velocidades do player e do inimigo até o jogo ser difícil, mas justo. Pede a um colega para testar.

## 2. Ganhar

Aos 10 pontos, o jogo acaba e aparece "GANHASTE!". A tecla que já recomeça depois do game over também serve aqui.

Os pontos estão em `player.score`: lê-os como uma variável.

```js
if (player.score >= 10) {
  Game.gameOver("GANHASTE!");
}
```

Põe este `if` na `catchCoin()`, logo a seguir ao `player.addScore(1)`: é aí que os pontos mudam. Mais em [score](../reference/objects.md#score-lives).

## 3. Um inimigo diferente

Um triângulo, um círculo, outra cor, outro tamanho...

<!-- include: ../reference/draw.md#funções | rows: triangle, rectangle -->

## 4. Dois inimigos

Um segundo inimigo, com a sua variável, a sua velocidade e as suas paredes. Também te faz perder.

## 5. Os pontos num texto

Mostra os pontos num texto teu, maior ou noutro sítio do ecrã. Os pontos do canto continuam lá.

<!-- include: ../reference/draw.md#funções | rows: text -->

<!-- include: ../reference/objects.md#objetos | rows: text -->

Para juntar texto e um número, usa `+`: `"Pontos: " + player.score` dá `"Pontos: 3"`. Muda o texto no `run()`, para estar sempre certo.

## 6. Ressaltar sem `if`

Há uma opção que faz uma coisa ressaltar sozinha nas paredes. Experimenta-a num segundo inimigo:

<!-- include: ../reference/draw.md#funções | rows: bounce -->

## Para te adiantares

Desafios de outras sessões que já consegues fazer.

### O inimigo começa numa direção ao acaso

`luck()` dá `true` ou `false` ao acaso, como atirar uma moeda ao ar. No `start()`, logo a seguir a criares o inimigo: **se** `luck()`, troca o sinal do `speedX`. Faz o mesmo para o `speedY`.

### Um fundo

Estrelas, céu, uma cor ou uma imagem atrás do jogo. Está em `Game`:

<!-- include: ../reference/game.md#game | rows: createBackground -->

```js
Game.createGame();
Game.createBackground("sky");    // right after createGame(), outside start()
```

O fundo fica depois de `Game.clear()`, por isso cria-o **fora** de `start()`.

### Uma imagem para o player

Troca o quadrado do player por uma imagem, e vira-a para o lado para onde o player anda:

<!-- include: ../reference/draw.md#funções | rows: image, flipX -->

```js
player = Draw.image("img/sprites/pacman/2.png", { position: "center" });
player.flipX = true;    // looks the other way
```

Há mais imagens na pasta `img/sprites/` (fantasmas, maçã, morango).

<div class="next">

[← Game over](game-over.md)

</div>
