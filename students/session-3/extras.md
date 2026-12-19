# Extras da sessão 3

<div class="pair" data-default data-title="Extras">

Ideias para acabares o teu jogo.\
Não é para fazer tudo: escolhe as que gostares, começa pelas fáceis.

<div class="note">

Cada extra tem **dicas** aqui ao lado: passa o rato por cima do extra para as veres.

Tenta primeiro sozinho. Se ficares preso, as dicas ajudam.

</div>

</div>

## Fáceis

### Um fundo

<div class="step">

Põe estrelas, céu, uma cor ou uma imagem atrás do jogo.

<div class="note">

Cria-o **fora** do `start()`, logo a seguir ao `Game.createGame();`:

```js
Game.createGame();
Game.createBackground("sky");
```

Podes dar `"stars"`, `"sky"`, uma cor ou o nome de uma imagem. Mais em [createBackground](../reference/game.md#createbackgroundfundo).

</div>

</div>

### O inimigo ressalta sozinho

<div class="step">

Troca a tua `bounceEnemy()` por uma opção que faz o inimigo ressaltar sozinho.\
Assim, já não precisas de a chamar no `run()`.

<div class="note">

É a opção `bounce`, quando crias o inimigo:

<!-- include: ../reference/draw.md#funções | rows: bounce -->

</div>

</div>

### As moedas desaparecem

<div class="step">

Em vez de mudar de sítio, a moeda apanhada desaparece.\
Quando já não houver moedas, ganhaste.

<div class="note">

A lista `coins` faz as duas coisas:

```js
coins.remove(player.getTouching(coins));   // takes it out of the list and off the screen

if (coins.count() === 0) {                 // how many are left
  Game.gameOver("GANHASTE!");
}
```

Mais em [newList](../javascript/extras.md#newlist).

</div>

</div>

## Médios

### O inimigo começa numa direção ao acaso

<div class="step">

Em cada jogo, o inimigo começa a andar para um lado diferente.

<div class="note">

`luck()` dá `true` ou `false` ao acaso, como atirar uma moeda ao ar. Usa-a num `if`, no `start()`, para trocar o sentido do inimigo.

</div>

</div>

### As moedas não nascem ao pé do player

<div class="step">

Uma moeda que nasce em cima do player é apanhada sem esforço.\
Faz com que as moedas nasçam sempre longe dele.

<div class="note">

Depois de criar cada moeda: enquanto (`while`) estiver perto do player, muda-a de sítio.

Está em `Game`:

<!-- include: ../reference/game.md#game | rows: isObjectNear -->

`while` é como `if`, mas repete enquanto for verdade.

</div>

</div>

### Ganhar ao fim de algum tempo

<div class="step">

Sobrevive 30 segundos e ganhas.

<div class="note">

Está em `Game.delay`:

<!-- include: ../reference/game.md#delay | rows: add -->

</div>

</div>

### Uma tecla especial

<div class="step">

Enquanto carregas no espaço, o player anda mais depressa.

<div class="note">

Faz uma função e chama-a no `run()`: se a tecla `"space"` estiver carregada, a variável `speed` fica maior. Se não (`else`), volta ao normal.

<!-- include: ../reference/keyboard.md#funções | rows: isPressed -->

</div>

</div>

## Difíceis

### Níveis

<div class="step">

Aos 10 pontos, começa o nível 2: um inimigo mais, outra cor de fundo, moedas diferentes... A ideia é tua.

<div class="note">

Os pontos estão em `player.score`. Pergunta por eles num `if`, na `catchCoin`, logo a seguir a somares o ponto.

</div>

</div>

### Dois jogadores

<div class="step">

Um segundo player, com `w`, `a`, `s` e `d`.\
Ganha quem chegar primeiro a 10 pontos.

<div class="note">

Cada um tem os seus pontos: `player1.addScore(1)` e `player2.addScore(1)`. Aparecem sozinhos, um em cada canto, ao lado de um quadrado da cor de cada um.

```js
if (player1.isTouching(coins)) {
  player1.addScore(1);
  player1.getTouching(coins).getNewPosition();
}
```

Faz o mesmo para o `player2`. Mais em [score](../reference/objects.md#score-lives).

</div>

</div>

### Apanhada

<div class="step">

Dois jogadores, mas um deles **é** o inimigo: o vermelho anda com `w`, `a`, `s` e `d` e tenta apanhar o azul.

<div class="note">

O inimigo ganha um ponto cada vez que apanha o azul: `enemy.addScore(1)`.

</div>

</div>

## Das sessões anteriores

Se ainda não os fizeste, estes também ficam bem no teu jogo.

### O inimigo acelera

<div class="step">

A cada moeda, o inimigo anda 10% mais depressa.

<div class="note">

Está em [Muda a velocidade do inimigo](../session-2/bounce.md#velocidade-do-inimigo).

</div>

</div>

### Recomeçar só depois do game over

<div class="step">

O Enter não faz nada a meio do jogo.

<div class="note">

Está em [Faz restart apenas em game over](../session-2/game-over.md#extra-faz-restart-apenas-em-game-over).

</div>

</div>

### Ganhar

<div class="step">

Aos 10 pontos, o jogo pára e aparece "GANHASTE!".

<div class="note">

Os pontos estão em `player.score`:

```js
if (player.score >= 10) {
  Game.gameOver("GANHASTE!");
}
```

Mais em [score](../reference/objects.md#score-lives).

</div>

</div>

### Os pontos num texto

<div class="step">

Mostra os pontos num texto teu, maior ou noutro sítio do ecrã.\
Os pontos do canto continuam lá.

<div class="note">

<!-- include: ../reference/draw.md#funções | rows: text -->

</div>

</div>

### Dois inimigos

<div class="step">

Um segundo inimigo, com a sua variável, a sua velocidade e as suas paredes.\
Também te tira vidas.

<div class="note">

Precisa da sua **própria variável** (`let enemy2;`), criada no `start()` como o primeiro.

Na `bounceEnemy`, repete os `if` com o `enemy2`. Para também te tirar vidas, põe os dois numa lista: [Tens mais do que um inimigo?](lives.md#mais-do-que-um-inimigo)

</div>

</div>

<div class="next">

[← Publicar o jogo](publish.md)

</div>
