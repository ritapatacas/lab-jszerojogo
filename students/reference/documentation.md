# Documentação

<div class="pair" data-default data-title="Documentação">

Tudo o que precisas para o teu jogo, para consultares depressa. Clica num nome para veres a explicação completa, com exemplos.

<div class="note">

Para usar uma ferramenta, escreve o nome dela, um ponto e o nome da função: `Game.restart()`, `Draw.circle()`, `Keyboard.onHold({ ... })`, `player.addScore()`.

</div>

</div>

<div class="note">

Todas as palavras do código: [Glossário](../javascript/glossary.md). A linguagem: [JavaScript](../javascript/javascript.md).

</div>

## Como…

<ul class="linkList">
<li><a href="../javascript/variables.md">criar e usar variáveis</a></li>
<li><a href="../javascript/objects.md">criar e usar objetos</a></li>
<li><a href="../javascript/functions.md">criar e chamar funções</a></li>
<li><a href="../javascript/if.md">criar condições</a></li>
<li><a href="../javascript/extras.md#loop">repetir</a></li>
<li><a href="../javascript/extras.md#newlist">criar listas</a></li>
<li><a href="../javascript/extras.md#luck">usar a sorte</a></li>
</ul>

<h3 class="tool">Guias</h3>

<ul class="linkList">
<li data-session="1"><a href="../session-1/create-coin.md">Criar uma moeda</a></li>
<li data-session="1"><a href="../session-1/arrows.md">Mover o player</a></li>
<li data-session="1"><a href="../session-1/coins.md">Apanhar moedas</a></li>
<li data-session="1"><a href="../session-1/points.md">Pontos</a></li>
<li data-session="2"><a href="../session-2/walls.md">Limites do ecrã</a></li>
<li data-session="2"><a href="../session-2/bounce.md">Inimigo</a></li>
<li data-session="2"><a href="../session-2/game-over.md">Game over</a></li>
<li data-session="3"><a href="../session-3/coins.md">Várias moedas</a></li>
<li data-session="3"><a href="../session-3/lives.md">Vidas</a></li>
<li data-session="3"><a href="../session-3/picture.md">Adiciona imagens</a></li>
<li data-session="3"><a href="../session-3/animation.md">Mais animação</a></li>
<li data-session="3"><a href="../session-3/extras.md">Extras</a></li>
<li data-session="3"><a href="../session-3/tidy.md">Arruma o teu jogo</a></li>
<li data-session="3"><a href="../session-3/publish.md">Publicar o jogo</a></li>
</ul>

## Ferramentas <span class="logo" role="img" aria-label="JS: do Zero ao Jogo"></span>

<h3 class="tool"><a href="game.md">Game</a></h3>

<div class="step">

O jogo em si: cria o ecrã, começa, acaba e recomeça o jogo, e corre as regras 60 vezes por segundo.

Aqui encontras funções indispensáveis, como a `createGame`, e variáveis que podes alterar, por exemplo para definir o tamanho do ecrã de jogo.

</div>

<h3 class="tool"><a href="draw.md">Draw</a></h3>

<div class="step">

Cria tudo o que vês no jogo: quadrados, círculos, triângulos, imagens e texto.

Aqui encontras uma função para cada forma, como a `square`, e as opções que lhes podes dar, por exemplo para escolher a cor, o tamanho ou o sítio onde aparecem.

</div>

<h3 class="tool"><a href="keyboard.md">Keyboard</a></h3>

<div class="step">

Ouve o teclado: dizes-lhe, para cada tecla, que função correr, e fica à escuta durante o jogo todo.

Aqui encontras as funções que ligam as teclas ao teu código, como a `onHold`, que usas para mexer o player, e os nomes de todas as teclas.

</div>

<h3 class="tool"><a href="objects.md">objetos</a></h3>

<div class="step">

Tudo o que crias com [`Draw`](draw.md) é um objeto: o player, as moedas, o inimigo...

Aqui encontras as variáveis de cada objeto, que podes ler e mudar, por exemplo a posição ou a cor, e as funções que dizem o que ele sabe fazer, como a `isTouching`, para saber se toca noutro.

</div>

<h3 class="tool">Mais funções</h3>

<div class="step">

Usam-se sozinhas, sem nada à frente.

</div>

#### `randomNum(min, max)`

<div class="step">

Um número inteiro de `min` a `max` (**os dois incluídos**).

```js
let x = randomNum(0, Game.width - coin.width);
```

<div class="note">

- `min`: o menor número que pode sair
- `max`: o maior número que pode sair

Um dado: `randomNum(1, 6)`.

</div>

</div>

#### `showMessage(texto)`

<div class="step">

Mostra uma mensagem grande no meio do ecrã (`\n` = linha nova).

```js
showMessage("PAUSA");
```

<div class="note">

- `texto`: as palavras, com aspas. `\n` muda de linha

Fica no ecrã até chamares `hideMessage()` ou `Game.restart()`. Para o fim do jogo, o [`Game.gameOver`](game.md#gameovermensagem) já mostra a mensagem.

</div>

</div>

#### `hideMessage()`

<div class="step">

Esconde a mensagem.

```js
hideMessage();
```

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
