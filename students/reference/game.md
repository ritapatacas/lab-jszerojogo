# Game

<div class="pair" data-default data-title="Game">

O jogo em si: cria o ecrã, começa, acaba e recomeça o jogo, e corre as regras 60 vezes por segundo.

Aqui encontras funções indispensáveis, como a `createGame`, e variáveis que podes alterar, por exemplo para definir o tamanho do ecrã de jogo.

<div class="note">

Três linhas fazem o jogo funcionar, e já vêm no teu `game.js`:

```js
Game.createGame();
Game.startGame(start);
Game.onUpdate(run);
```

- `createGame()` cria o ecrã
- `start`: a tua função que **cria** as coisas do jogo. Corre uma vez
- `run`: a tua função que **chama** as regras do jogo. Corre 60 vezes por segundo

</div>

</div>

```js
Game = {
  width,                  // largura do ecrã
  height,                 // altura do ecrã

  createGame(),           // cria o ecrã do jogo
  startGame(),            // começa o jogo
  stopGame(),             // pára o jogo
  gameOver(),             // pára o jogo e mostra a mensagem: o fim do jogo
  restart(),              // recomeça do início: apaga tudo e corre outra vez o start()
  isGameOver,             // true depois do gameOver(), até o jogo recomeçar
  clear(),                // apaga tudo, para recomeçar
  isRunning(),            // true se o jogo está a correr
  onUpdate(),             // corre a tua função 60 vezes por segundo
  isObjectNear(),         // true se duas coisas estão perto uma da outra
  getObjects(),           // lista de tudo o que está no jogo (ou só os que têm um nome)
  createBackground(),     // fundo: "stars", "sky", uma cor ou uma imagem

  delay,                  // funções para correr algo mais tarde
  score,                  // pontos do jogo todo (a maneira antiga)
  lives                   // vidas do jogo todo (a maneira antiga)
}
```

Para os pontos e as vidas, usa os do player: [`player.score` e `player.lives`](objects.md#score-lives).

## Variáveis

Escreve `Game.` e o nome da variável: `Game.width`.

### `width`

<div class="step">

Largura do ecrã. Podes mudá-la: `Game.width = 800;`

```js
if (player.x > Game.width - player.width) {
  player.x = Game.width - player.width;
}
```

<div class="note">

A largura do ecrã, em pixels. A borda da **direita** do ecrã é `Game.width`; a da esquerda é `0`.

O exemplo impede o player de sair pela direita: o lado esquerdo dele nunca passa de `Game.width - player.width`.

Para escolher o tamanho do ecrã, usa as opções do [`createGame`](#creategameopções).

</div>

</div>

### `height`

<div class="step">

Altura do ecrã. Também podes mudá-la

```js
if (player.y > Game.height - player.height) {
  player.y = Game.height - player.height;
}
```

<div class="note">

A altura do ecrã, em pixels. A borda de **baixo** do ecrã é `Game.height`; a de cima é `0`.

O exemplo impede o player de sair por baixo.

</div>

</div>

### `isGameOver`

<div class="step">

`true` depois do [`gameOver()`](#gameovermensagem), até o jogo recomeçar

```js
enter: function () {
  if (Game.isGameOver) {
    Game.restart();
  }
}
```

<div class="note">

Assim o Enter só recomeça depois do game over: a meio do jogo, não faz nada. É um valor: escreve-se sem `( )`.

</div>

</div>

## Funções

### `createGame(opções)`

<div class="step">

Cria o ecrã do jogo. Chama-a primeiro.

```js
Game.createGame();
```

<div class="note">

É sempre a primeira linha do jogo. Todas as opções são opcionais e vão entre `{ }`, separadas por vírgulas:

- `width`: a largura do ecrã, em pixels (por omissão, a largura da janela)
- `height`: a altura do ecrã, em pixels (por omissão, a altura da janela)
- `background`: a cor de fundo, como `"#223344"` (por omissão, preto). Para estrelas, céu ou uma imagem, usa [`createBackground`](#createbackgroundfundo)
- `title`: o texto no separador do browser

Com todas as opções:

```js
Game.createGame({
  width: 800,
  height: 500,
  background: "#223344",
  title: "O meu jogo"
});
```

</div>

</div>

### `startGame(start)`

<div class="step">

Corre a tua função `start` e começa o jogo (atualizações, teclas, velocidades e esperas). Sem esta linha, nada acontece.

```js
Game.startGame(start);
```

<div class="note">

- `start`: a tua função que cria as coisas do jogo. Sem `( )`: dás a função, não a chamas

Vai no fim do ficheiro, depois de declarares o `start`. Para recomeçar:

```js
Game.restart();
```

O [`restart()`](#restart) apaga tudo e corre outra vez o teu `start`.

</div>

</div>

### `stopGame()`

<div class="step">

Pára o jogo (o ecrã continua visível).

```js
Game.stopGame();
```

<div class="note">

Tudo pára: o `run()`, as velocidades e as esperas.

Para acabar o jogo com uma mensagem, usa o [`gameOver()`](#gameovermensagem). Para jogar outra vez, o [`restart()`](#restart).

</div>

</div>

### `gameOver(mensagem)`

<div class="step">

O fim do jogo: pára e mostra a mensagem.

```js
if (player.isTouching(enemy)) {
  Game.gameOver("GAME OVER");
}
```

<div class="note">

- `mensagem`: opcional, o texto que aparece. Sem nada, é "GAME OVER". Para ganhar: `Game.gameOver("GANHASTE!")`

Não recomeça sozinho. Para o jogador poder jogar outra vez, chama o [`restart()`](#restart) numa tecla.

</div>

</div>

### `restart()`

<div class="step">

Recomeça o jogo do início: apaga tudo e corre outra vez o teu `start()`, o que deste ao `Game.startGame(start)`.

```js
Keyboard.onHold({
  // ... up, down, left, right ...
  enter: function () {
    if (Game.isGameOver) {
      Game.restart();
    }
  }
});
```

<div class="note">

Põe-na numa tecla à tua escolha (aqui o Enter), no `Keyboard.onHold` das setas. Com o jogo parado, uma tecla do `onHold` corre uma vez por toque: por isso funciona no ecrã de GAME OVER.

Com o `if`, o Enter só recomeça depois do game over. O `Game.isGameOver` é `true` depois do [`gameOver()`](#gameovermensagem), até o jogo recomeçar.

Apaga as coisas, as listas, as esperas e a mensagem. Os pontos e as vidas voltam a 0, porque o `start()` cria um player novo.

É o mesmo que `Game.clear()` e, a seguir, `Game.startGame(start)`.

</div>

</div>

### `clear()`

<div class="step">

Apaga tudo, para recomeçar (as tuas teclas e regras ficam).

```js
Game.clear();
```

<div class="note">

Apaga as coisas, os pontos, as vidas, as esperas e a mensagem. Ficam:

- as teclas que registaste no `Keyboard`, fora do `start()` (as de dentro do `start()` são apagadas: o `start()` volta a criá-las)
- o `run()` do `Game.onUpdate`
- o fundo do `createBackground`

Depois chama `Game.startGame(start)` para criar tudo outra vez.

</div>

</div>

### `isRunning()`

<div class="step">

`true` se o jogo está a correr.

```js
if (Game.isRunning()) {
  // the game has not ended
}
```

<div class="note">

Dá `true` ou `false`, por isso usa-se dentro de um **`if`**.

Por exemplo, com dois finais possíveis na mesma atualização: um só `if (Game.isRunning())` à volta, para não mostrar as duas mensagens:

```js
if (Game.isRunning()) {
  if (player1.score > 9) {
    Game.gameOver("AZUL GANHA!");
  }
  if (player2.score > 9) {
    Game.gameOver("BRANCO GANHA!");
  }
}
```

</div>

</div>

### `onUpdate(função)`

<div class="step">

Corre a função 60 vezes por segundo: `Game.onUpdate(run)`. Põe as regras do jogo nessa função.

```js
Game.onUpdate(run);
```

<div class="note">

- `função`: a tua função com as regras do jogo, sem `( )`

Vai no fim do ficheiro, a seguir ao `startGame`. Dentro do `run()`, chama uma função para cada regra:

```js
let run = function () {
  catchCoin();
  touchEnemy();
};
```

</div>

</div>

### `isObjectNear(a, b, distância)`

<div class="step">

`true` se `a` e `b` estão a menos de `distância` pixels um do outro, de centro a centro (por omissão 80).

```js
if (Game.isObjectNear(enemy, player, 100)) {
  enemy.setColor("red");
}
```

<div class="note">

Dá `true` ou `false`, por isso usa-se dentro de um **`if`**.

- `a`, `b`: os dois objetos
- `distância`: em pixels, de centro a centro. Se não deres nenhuma, é 80

Mudar uma moeda de sítio se estiver perto do player:

```js
if (Game.isObjectNear(coin, player, 80)) {
  coin.getNewPosition();
}
```

</div>

</div>

### `getObjects(nome)`

<div class="step">

Uma lista com todos os objetos do jogo. Com um nome, só os que têm esse `name`: `Game.getObjects("coin")`.

```js
let coins = Game.getObjects("coin");
```

<div class="note">

- `nome`: o `name` que deste ao criar as coisas, com aspas. Sem nome, dá todos os objetos

A lista tem um tamanho, `coins.length`. Quando já não há moedas:

```js
if (Game.getObjects("coin").length < 1) {
  Game.gameOver("GANHASTE!");
}
```

</div>

</div>

### `createBackground(fundo)`

<div class="step">

Um fundo para qualquer tamanho de jogo: `"stars"`, `"sky"`, uma cor (`"#223344"`) ou uma imagem (`"fundo.png"`). Fica depois de `clear()`. `null` tira-o.

```js
Game.createBackground("stars");
```

<div class="note">

O que podes dar:

- `"stars"`: estrelas
- `"sky"`: céu
- uma cor, como `"#223344"`
- o nome de uma imagem, como `"fundo.png"`
- `null`: tira o fundo

Cria-o **fora** de `start()`, logo a seguir a `createGame()`:

```js
Game.createGame();
Game.createBackground("sky");
```

</div>

</div>

## Objetos

Objetos dentro de `Game`, cada um com as suas funções: escreve `Game.`, o nome do objeto, um ponto e a função, como em `Game.delay.add(1000, função)`.

### `delay`

<div class="step">

Corre uma função daqui a pouco. Usa o tempo do jogo, por isso pára quando fazes `stopGame()`.

</div>

#### `delay.add(ms, função)`

<div class="step">

Corre a função passados `ms` milissegundos (1000 = 1 segundo). Dá um número de identificação.

```js
Game.delay.add(1500, function () {
  hideMessage();
});
```

<div class="note">

- `ms`: quanto tempo esperar, em milissegundos (1000 = 1 segundo)
- `função`: o que fazer quando o tempo acabar

Guarda o número que dá, se quiseres cancelar:

```js
let id = Game.delay.add(1500, function () {
  hideMessage();
});
```

</div>

</div>

#### `delay.cancel(id)`

<div class="step">

Cancela-a.

```js
Game.delay.cancel(id);
```

<div class="note">

- `id`: o número que o `add` te deu

Se a espera já correu, não faz nada.

</div>

</div>

### `score`

<div class="step">

Os pontos do jogo todo, sem dono: é a maneira antiga. Nos teus jogos, usa os do player: [`player.score`](objects.md#score-lives). Cada objeto tem os seus, por isso dá para jogar a dois.

Usa uma maneira ou a outra, não as duas: com `Game.score` ou `Game.lives`, os pontos e as vidas dos objetos deixam de aparecer.

</div>

#### `score.set(n)`

<div class="step">

Define os pontos.

```js
Game.score.set(0);
```

<div class="note">

- `n`: o número de pontos

Põe-na no `start()`, para os pontos voltarem a 0 sempre que o jogo recomeça.

</div>

</div>

#### `score.add(n)`

<div class="step">

Soma pontos (`add()` soma 1).

```js
Game.score.add(1);
```

<div class="note">

- `n`: quantos pontos somar. Sem nada, soma 1. Com um número negativo, tira pontos

Uma moeda especial que vale 5:

```js
Game.score.add(5);
```

</div>

</div>

#### `score.get()`

<div class="step">

Dá os pontos.

```js
let points = Game.score.get();
```

<div class="note">

Ganhar ao chegar a 10 pontos:

```js
if (Game.score.get() > 9) {
  Game.gameOver("GANHASTE!");
}
```

</div>

</div>

### `lives`

<div class="step">

As vidas do jogo todo, sem dono. Também é a maneira antiga: nos teus jogos, usa [`player.lives`](objects.md#score-lives). Aparecem no ecrã como corações.

</div>

#### `lives.set(n)`

<div class="step">

Define as vidas (nunca menos de 0).

```js
Game.lives.set(3);
```

<div class="note">

- `n`: o número de vidas. Até 10 aparecem como corações; mais do que isso, como número

Para perder uma vida, dá as vidas de agora menos 1:

```js
Game.lives.set(Game.lives.get() - 1);
```

</div>

</div>

#### `lives.get()`

<div class="step">

Dá as vidas.

```js
let lives = Game.lives.get();
```

<div class="note">

Perder quando as vidas acabam:

```js
if (Game.lives.get() < 1) {
  Game.gameOver("GAME OVER");
}
```

</div>

</div>

<div class="next">

[← Documentação](documentation.md)

[Draw →](draw.md)

</div>
