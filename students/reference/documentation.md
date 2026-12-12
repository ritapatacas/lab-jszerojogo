# Documentação

Aqui tens tudo o que o jogo sabe fazer. Consulta quando precisares: não é para decorar.

Quase tudo está arrumado em três entidades: **Game**, **Draw** e **Keyboard**. O que crias com `Draw` são [objetos](objects.md), com as suas próprias variáveis e funções. Para usar uma coisa, escreve o nome da entidade, um ponto e o nome: `Game.startGame()`, `Draw.circle()`... Há também [outras funções](#mais-funções), que se usam sem nada à frente.

O que é da própria linguagem (blocos `{ }`, variáveis, funções, `if`, `loop`, `luck`...) está em [JavaScript](../javascript/javascript.md).

**Nesta página:**

- [Game](#game)
- [Draw](#draw)
- [Objetos](#objetos)
- [Keyboard](#keyboard)
- [Mais funções](#mais-funções)
- [Atalhos do editor](#atalhos-do-editor)

<div class="step topic group" data-title="Game, Draw, Objetos e Keyboard">

## Game

**O jogo em si**: o ecrã, começar e parar, as regras que correm 60 vezes por segundo, os pontos e as vidas.

Em [Game](game.md) encontras:

- o tamanho do ecrã e como criar, começar, parar e recomeçar o jogo; o fim do jogo com [`gameOver`](game.md#gameovermensagem) e o recomeço com [`restart`](game.md#restart)
- o fundo (estrelas, céu, uma cor ou uma imagem)
- saber se duas coisas estão perto, e encontrar todas as coisas com o mesmo nome
- os [pontos](game.md#score), as [vidas](game.md#lives) e correr uma função [mais tarde](game.md#delay)

## Draw

**Tudo o que aparece no ecrã**: quadrados, círculos, triângulos, imagens e texto.

Em [Draw](draw.md) encontras:

- as formas que podes criar, e as [opções](draw.md#opções) que lhes dás (posição, cor, tamanho, velocidade...)
- como pôr uma imagem a mexer, com uma [animação](draw.md#animação)

## Objetos

**O que crias com `Draw`**: o player, as moedas, o inimigo... Cada um é um objeto, com as suas variáveis e funções.

Em [Objetos](objects.md) encontras:

- as [variáveis](objects.md#variáveis) que podes ler e mudar (posição, tamanho, cor, velocidade...)
- as [funções](objects.md#funções): mexer-se, saltar para outro sítio, tocar noutras coisas, [ficar dentro do ecrã](objects.md#staysonscreen), mudar de cor, piscar, esconder-se...
- os [pontos e as vidas](objects.md#score-lives) de cada objeto (`player.addScore()`) e andar sem contas, com [`player.moveLeft()`](objects.md#moveup-movedown-moveleft-moveright)

## Keyboard

**As teclas**: o que acontece quando carregas, seguras ou largas uma tecla.

Em [Keyboard](keyboard.md) encontras:

- as três formas de reagir a uma tecla, e como saber se está carregada agora
- os [nomes das teclas](keyboard.md#nomes-das-teclas)

<div class="note">

**`Game`**: o jogo em si. Cria o ecrã, começa e pára o jogo, corre as regras 60 vezes por segundo, e guarda os pontos e as vidas.

```js
Game.createGame();
Game.startGame(start);
Game.onUpdate(run);
player.addScore(1);
```

**`Draw`**: tudo o que aparece no ecrã. Cada função cria uma forma e devolve-a como um objeto.

```js
Draw.square({ color: "blue" });
Draw.circle({ position: "random" });
Draw.text("Olá!", { color: "white" });
```

**Objetos**: o que crias com `Draw`. Lês e mudas as suas variáveis, e chamas as suas funções, com um ponto.

```js
ship.x = 100;
ship.color = "red";
ship.isTouching(iceberg)
```

**`Keyboard`**: as teclas. Reage quando carregas, seguras ou largas uma tecla.

```js
Keyboard.onHold({ left: goLeft });
Keyboard.onDown({ enter: restart });
Keyboard.isPressed("space")
```

</div>

</div>

## Mais funções

Usam-se sozinhas, sem nada à frente.

<div class="step topic" data-title="randomNum(min, max)">

- `randomNum(min, max)`: Um número inteiro de `min` a `max` (**os dois incluídos**)

<div class="note">

```js
let x = randomNum(0, Game.width - coin.width);
```

- `min`: o menor número que pode sair
- `max`: o maior número que pode sair

Um dado: `randomNum(1, 6)`.

</div>

</div>

<div class="step topic" data-title="showMessage(texto)">

- `showMessage(texto)`: Mostra uma mensagem grande no meio do ecrã (`\n` = linha nova)

<div class="note">

```js
showMessage("GAME OVER\nCarrega em Enter");
```

- `texto`: as palavras, com aspas. `\n` muda de linha

Costuma ir com `Game.stopGame()`, num final. Fica no ecrã até chamares `hideMessage()` ou `Game.clear()`.

</div>

</div>

<div class="step topic" data-title="hideMessage()">

- `hideMessage()`: Esconde-a

<div class="note">

```js
hideMessage();
```

Põe-na no `start()`, para a mensagem desaparecer quando o jogo recomeça.

</div>

</div>

## Atalhos do editor

No editor online podes usar o teclado para fazer o mais comum. Em Mac, usa **Cmd** no lugar de **Ctrl**.

<div class="keys">

| Atalho | O que faz |
|---|---|
| `Ctrl` + `R` | Corre o jogo |
| `Ctrl` + `Enter` | Corre o jogo |
| `Ctrl` + `S` | Guarda o código (descarrega o `game.js`). Leva-o contigo para a próxima sessão |
| `Ctrl` + `J` | Abre ou fecha a consola |
| `Ctrl` + `O` | Abre um `game.js` que guardaste antes (neste ou noutro computador) |
| `Alt` + `Z` | Liga ou desliga a quebra de linha (também está no menu do botão direito) |

</div>

Os atalhos funcionam mesmo quando clicaste no jogo.

### A consola

Mostra o que escreves com `console.log(...)`, a branco. Os avisos aparecem a amarelo e os erros a vermelho. Arrasta a faixa por cima da barra "Consola" para a fazer maior ou mais pequena.

```js
console.log("olá");
console.log(Game);
```

<div class="next">

[← JS: do Zero ao Jogo](../game.md)

[Game →](game.md)

</div>
