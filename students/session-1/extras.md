# Extras da sessão 1

<div class="pair" data-default data-title="Extras">

Para quando acabares. Escolhe os que quiseres, pela ordem que quiseres.

<div class="note">

Cada extra tem **dicas** aqui ao lado: passa o rato por cima do extra para as veres.

Tenta primeiro sozinho. Se ficares preso, as dicas ajudam.

</div>

</div>

### Quatro direções

<div class="step">

O player anda nas quatro direções? Se só anda para os lados, falta-te `up` e `down`.

Em [`Keyboard`](../reference/keyboard.md#nomes-das-teclas) tens os nomes de todas as teclas. Que outras teclas podiam mexer o player? `w`, `a`, `s` e `d`?

<div class="note">

Cada seta chama `player.move`. O que muda de uma direção para a outra é qual dos dois números usas, e o **sinal**.

Lembra-te: para cima, o `y` **diminui**.

```js
player.move(0, -speed)
```

</div>

</div>

### Uma moeda especial

<div class="step">

Cria uma segunda moeda, de outra cor e mais pequena, que vale **5 pontos**.

Em [`score`](../reference/objects.md#score-lives) vês tudo o que podes fazer com os pontos do player, e em [Objetos](../reference/objects.md) o que a moeda sabe fazer. Uma moeda que pisca? Que aparece só durante uns segundos?

<div class="note">

Precisa da sua **própria variável** e do seu **próprio `if`**.

- declara a variável no topo: `let bigCoin;`
- cria a moeda em `start()`, com outro `radius` e outra `color`
- faz uma função como a `catchCoin()` e chama-a no `run()`

```js
player.addScore(5);
```

</div>

</div>

### A tua cara

<div class="step">

Muda as cores, os tamanhos e a velocidade até o jogo ficar com o teu estilo. Vê nas [opções de `Draw`](../reference/draw.md#opções) tudo o que podes mudar ao criar uma coisa, e em [Objetos](../reference/objects.md) o que podes mudar depois, com o jogo a correr.

<div class="note">

As cores podem ser nomes (`"red"`) ou códigos como `"#ff8800"`.

Muda `size` ou `radius` para os tamanhos, e `speed` para a velocidade.

</div>

</div>

### Uma forma diferente

<div class="step">

Explora tudo o que tens disponível em [`Draw`](../reference/draw.md). O player tem de ser um quadrado? Experimenta usar as funções `Draw.circle` ou `Draw.triangle`. E o que fará o `Draw.text`?

<div class="note">

Troca o `Draw.square` do player por outra forma:

```js
Draw.triangle({
  width: 30,
  height: 30,
  color: "red"
})
```

O círculo usa `radius` em vez de `size`.

</div>

</div>

### Outro tamanho de ecrã

<div class="step">

O jogo ocupa o espaço todo que tem. Dá-lhe antes um tamanho teu. Vê em [`Game`](../reference/game.md#funções) que opções aceita o `createGame()`, e o que mais podes pedir ao jogo.

<div class="note">

Dás o tamanho ao criar o jogo, na primeira linha:

```js
Game.createGame({
  width: 800,
  height: 500
})
```

</div>

</div>

### Um fundo

<div class="step">

Estrelas, céu, uma cor ou uma imagem atrás do jogo. Está em [`Game`](../reference/game.md#funções):

<!-- include: ../reference/game.md#game | rows: createBackground -->

```js
Game.createGame();
Game.createBackground("sky");    // right after createGame(), outside start()
```

<div class="note">

Podes dar `"stars"`, `"sky"`, uma cor ou o nome de uma imagem.

Cria o fundo **fora** de `start()`, logo a seguir a `createGame()`: assim, fica quando o jogo recomeça.

</div>

</div>

### Uma imagem para o player

<div class="step">

Troca o quadrado do player por uma imagem, e vira-a para o lado para onde o player anda. Em [`Draw`](../reference/draw.md#funções) há mais sobre imagens, e até como as pôr a mexer, com uma [animação](../reference/draw.md#animação):

<!-- include: ../reference/draw.md#draw | rows: image, flipX -->

```js
player = Draw.image("sprites/characters/pacman/pacman.png", { position: "center" });
player.flipX = true;    // looks the other way
```

<div class="note">

Há mais imagens: robôs, fantasmas, animais, frutas... Vê-as todas em [Sprites prontos a usar](../reference/sprites.md).

`flipX = true` vira a imagem. Os sprites de lado olham para a esquerda: põe `true` na tecla `right`, e `false` na `left`.

</div>

</div>

<div class="next">

[← Pontos](points.md)

</div>
