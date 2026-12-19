# Documentação

<div class="pair" data-default data-title="Documentação">

Tudo o que precisas para o teu jogo, para consultares depressa. Clica num nome para veres a explicação completa, com exemplos.

<div class="note">

Para usar uma ferramenta, escreve o nome dela, um ponto e o nome da função: `Game.restart()`, `Draw.circle()`, `Keyboard.onHold({ ... })`, `player.addScore()`.

</div>

</div>

## Como…

| Como… | Assim |
|---|---|
| [criar e usar variáveis](../javascript/variables.md) e [objetos](../javascript/objects.md) | `let score = 0;` · `player.x = 100;` |
| [criar e chamar funções](../javascript/functions.md) | `let jump = function () { ... };` · `jump();` |
| [criar condições](../javascript/if.md) | `if (player.isTouching(coin)) { ... }` |
| [repetir](../javascript/extras.md#loop) | `loop(5, function () { ... });` |
| [criar listas](../javascript/extras.md#newlist) | `let coins = newList();` |
| [usar a sorte](../javascript/extras.md#luck) | `if (luck()) { ... }` |

Todas as palavras do código: [Glossário](../javascript/glossary.md). A linguagem: [JavaScript](../javascript/javascript.md).

## Ferramentas: 𝟎 ➜ 🕹️

<h3 class="tool">Game</h3>

O jogo. [Página completa →](game.md)

| Nome | O que faz |
|---|---|
| [`Game.createGame()`](game.md#creategameopções) | Cria o ecrã. A primeira linha do jogo |
| [`Game.startGame(start)`](game.md#startgamestart) | Corre o `start()` uma vez e começa o jogo |
| [`Game.onUpdate(run)`](game.md#onupdatefunção) | Corre o `run()` 60 vezes por segundo: as regras |
| [`Game.width`, `Game.height`](game.md#variáveis) | Tamanho do ecrã |
| [`Game.gameOver("GAME OVER")`](game.md#gameovermensagem) | Acaba o jogo |
| [`Game.restart()`](game.md#restart) | Recomeça |
| [`Game.isGameOver`](game.md#variáveis) | `true` depois do game over |
| [`Game.stopGame()`](game.md#stopgame) | Pára |
| [`Game.createBackground("stars")`](game.md#createbackgroundfundo) | Fundo |
| [`Game.delay.add(1000, função)`](game.md#delay) | Corre mais tarde |

<h3 class="tool">Draw</h3>

Cria o que aparece no ecrã. [Página completa →](draw.md)

| Nome | O que faz |
|---|---|
| [`Draw.square()`](draw.md#squareopções) | Quadrado |
| [`Draw.rectangle()`](draw.md#rectangleopções) | Retângulo |
| [`Draw.circle()`](draw.md#circleopções) | Círculo |
| [`Draw.triangle()`](draw.md#triangleopções) | Triângulo |
| [`Draw.image("ficheiro.png")`](draw.md#imageficheiro-opções) | Imagem |
| [`Draw.text("Olá")`](draw.md#texttexto-opções) | Texto |
| [Opções](draw.md#opções) | O que vai entre `{ }` |

<h3 class="tool">Keyboard</h3>

As teclas. [Página completa →](keyboard.md)

| Nome | O que faz |
|---|---|
| [`Keyboard.onHold({ left: função })`](keyboard.md#onhold-tecla-função-) | Corre **enquanto** a tecla está carregada: andar |
| [`Keyboard.onDown({ space: função })`](keyboard.md#ondown-tecla-função-) | Corre **uma vez**, quando carregas |
| [`Keyboard.onUp({ left: função })`](keyboard.md#onup-tecla-função-) | Corre **uma vez**, quando largas |
| [`Keyboard.isPressed("left")`](keyboard.md#ispressedtecla) | Está carregada? |
| [`Keyboard.wasPressed("space")`](keyboard.md#waspressedtecla) | Acabou de ser carregada? |
| [Nomes das teclas](keyboard.md#nomes-das-teclas) | `up`, `left`, `space`, `enter`, as letras... |

<h3 class="tool">objetos</h3>

O que crias com `Draw`: o player, as moedas, o inimigo... [Página completa →](objects.md)

| Nome | O que faz |
|---|---|
| [`x`, `y`, `color`, `size`...](objects.md#variáveis) | Posição, cor, tamanho... |
| [`score`, `lives`](objects.md#score-lives) | Pontos e vidas |
| [`move(xSpeed, ySpeed)`](objects.md#movexspeed-yspeed) | Anda: quanto para os lados, quanto para baixo |
| [`moveUp()`, `moveLeft()`...](objects.md#moveup-movedown-moveleft-moveright) | Anda, sem contas |
| [`getNewPosition()`](objects.md#getnewposition) | Salta para um sítio ao acaso |
| [`isTouching(enemy)`](objects.md#istouchingenemy) | Está a tocar? |
| [`getTouching(coins)`](objects.md#gettouchingcoins) | Em qual está a tocar? |
| [`staysOnScreenX(x)`](objects.md#staysonscreen) | Fica no ecrã? |
| [`isOnWallX(x)`](objects.md#isonwall) | Bate na parede? |
| [`addScore(1)`](objects.md#addscoren) | Soma pontos |
| [`loseLife()`](objects.md#loselife) | Tira uma vida |
| [`blink(1000)`](objects.md#blinkms) | Pisca |
| [`remove()`](objects.md#remove) | Apaga-o |

[Todas as funções dos objetos →](objects.md#funções)

## Guias

Os passos das sessões, para voltares a ver como se faz.

<table>
<thead><tr><th>Guia</th><th>O que usas</th></tr></thead>
<tbody>
<tr data-session="1"><td><a href="../session-1/create-coin.md">Criar uma moeda</a></td><td><code>let</code>, <code>Draw.circle</code></td></tr>
<tr data-session="1"><td><a href="../session-1/arrows.md">Mover o player</a></td><td><code>x</code>, <code>y</code>, <code>Keyboard.onHold</code></td></tr>
<tr data-session="1"><td><a href="../session-1/coins.md">Apanhar moedas</a></td><td><code>if</code>, <code>isTouching</code></td></tr>
<tr data-session="1"><td><a href="../session-1/points.md">Pontos</a></td><td><code>addScore</code></td></tr>
<tr data-session="2"><td><a href="../session-2/walls.md">Limites do ecrã</a></td><td><code>staysOnScreenX</code>, <code>if</code></td></tr>
<tr data-session="2"><td><a href="../session-2/bounce.md">Inimigo</a></td><td><code>speedX</code>, <code>speedY</code>, <code>isOnWallX</code></td></tr>
<tr data-session="2"><td><a href="../session-2/game-over.md">Game over</a></td><td><code>Game.gameOver</code>, <code>Game.restart</code></td></tr>
<tr data-session="3"><td><a href="../session-3/coins.md">Várias moedas</a></td><td><code>newList</code>, <code>loop</code>, <code>getTouching</code></td></tr>
<tr data-session="3"><td><a href="../session-3/lives.md">Vidas</a></td><td><code>lives</code>, <code>loseLife</code>, <code>blink</code></td></tr>
<tr data-session="3"><td><a href="../session-3/picture.md">Uma imagem para o player</a></td><td><code>Draw.image</code>, <code>flipX</code></td></tr>
<tr data-session="3"><td><a href="../session-3/tidy.md">Arruma o teu jogo</a></td><td><code>start</code>, <code>Game.restart</code></td></tr>
<tr data-session="3"><td><a href="../session-3/publish.md">Publicar o jogo</a></td><td>GitHub</td></tr>
</tbody>
</table>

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
showMessage("PAUSA");
```

- `texto`: as palavras, com aspas. `\n` muda de linha

Fica no ecrã até chamares `hideMessage()` ou `Game.restart()`. Para o fim do jogo, o [`Game.gameOver`](game.md#gameovermensagem) já mostra a mensagem.

</div>

</div>

<div class="step topic" data-title="hideMessage()">

- `hideMessage()`: Esconde a mensagem

<div class="note">

```js
hideMessage();
```

</div>

</div>

## Atalhos do editor

Em Mac, usa **Cmd** no lugar de **Ctrl**. Funcionam mesmo quando clicaste no jogo.

<div class="keys">

| Atalho | O que faz |
|---|---|
| `Ctrl` + `R` ou `Ctrl` + `Enter` | Corre o jogo |
| `Ctrl` + `S` | Guarda o código (descarrega o `game.js`). Leva-o contigo para a próxima sessão |
| `Ctrl` + `O` | Abre um `game.js` que guardaste antes |
| `Ctrl` + `J` | Abre ou fecha a consola |
| `Alt` + `Z` | Liga ou desliga a quebra de linha |

</div>

### A consola

Mostra o que escreves com `console.log(...)`, a branco. Os avisos aparecem a amarelo e os erros a vermelho. Arrasta a faixa por cima da consola para a fazer maior ou mais pequena.

```js
console.log("olá");
console.log(player);
```

<div class="next">

[← JS: do Zero ao Jogo](../game.md)

[Game →](game.md)

</div>
