# Objetos

<div class="pair" data-default data-title="Objetos">

Tudo o que crias com [`Draw`](draw.md) é um **objeto**: o player, as moedas, o inimigo... Cada objeto tem **variáveis** que podes ler e mudar, e **funções**.

<div class="note">

Aqui `player` é só um exemplo: usa o nome da **tua** variável.

```js
player.color = "red";
player.addScore(1);
```

- `color` é uma variável: muda-se com `=`
- `addScore` é uma função: chama-se com `( )`

</div>

</div>

**Nesta página:**

- [Variáveis](#variáveis)
- [Funções](#funções)

```js
player = {
  x,                      // coordenada horizontal
  y,                      // coordenada vertical
  width,                  // largura
  height,                 // altura
  color,                  // cor
  image,                  // imagem, ou null
  shape,                  // forma
  speedX,                 // quantos pixels anda de cada vez, para os lados
  speedY,                 // quantos pixels anda de cada vez, para cima ou para baixo
  visible,                // visível ou escondido
  flipX,                  // espelhado na horizontal
  flipY,                  // espelhado na vertical
  bounce,                 // ressalta nas bordas
  name,                   // nome
  text,                   // para objetos de texto
  size,                   // tamanho (num texto, o tamanho das letras)
  removed,                // true depois de remove()
  score,                  // os pontos deste objeto (começa em 0)
  lives,                  // as vidas deste objeto
  speed,                  // quantos pixels anda com moveUp(), moveLeft()... (começa em 4)

  move(),                 // move-o
  moveUp(),               // anda speed pixels para cima (e moveDown, moveLeft, moveRight)
  setPosition(),          // salta para um sítio
  getNewPosition(),       // salta para um sítio ao acaso
  isTouching(),           // true se está a tocar
  isNear(),               // true se está perto
  getTouching(),          // a coisa em que está a tocar
  staysOnScreenX(),       // true se o novo x fica dentro do ecrã (e staysOnScreenY, staysOnScreen)
  isOnWallX(),            // true se o novo x bate na parede (e isOnWallY)
  setColor(),             // muda a cor
  setImage(),             // muda a imagem
  animate(),              // troca de imagem sozinho
  stopAnimation(),        // pára a animação
  show(),                 // mostra-o
  hide(),                 // esconde-o
  addScore(),             // soma pontos ao score
  loseLife(),             // tira uma vida
  blink(),                // pisca
  isBlinking(),           // true enquanto pisca
  remove()                // apaga-o do jogo
}
```

A maioria das funções devolve o próprio objeto, por isso podes juntá-las: `player.setColor("red").show()`.

## Variáveis

As variáveis do objeto. Escreve o nome do objeto, um ponto e a variável: `player.x`. Para a ler, usa só o nome; para a mudar, usa `=`.

<div class="step topic" data-title="x, y">

- `x`, `y`: Coordenadas: horizontal (`x`) e vertical (`y`)

<div class="note">

```js
player.x = 100;
player.y = player.y + 5;   // 5 pixels down
```

- `x`: a coordenada horizontal. Quantos pixels há desde a borda **esquerda** do ecrã até ao objeto. Para a direita, aumenta
- `y`: a coordenada vertical. Quantos pixels há desde a borda **de cima** do ecrã até ao objeto. Para **baixo**, aumenta

O ponto que contam é o canto de cima à esquerda do objeto (num círculo, o da caixa à volta dele). O canto de cima à esquerda do ecrã é `(0, 0)`.

Não sair do ecrã pela esquerda:

```js
if (player.x < 0) {
  player.x = 0;
}
```

</div>

</div>

<div class="step topic" data-title="width, height">

- `width`, `height`: Tamanho

<div class="note">

```js
player.width = 64;
player.height = 64;
```

- `width`: a largura, em pixels
- `height`: a altura, em pixels

Úteis para saber onde fica o outro lado do objeto: a borda direita do player é `player.x + player.width`.

</div>

</div>

<div class="step topic" data-title="color">

- `color`: Cor

<div class="note">

```js
player.color = "red";
```

Podes usar as cores `"blue"`, `"red"`, `"yellow"`, `"white"`, `"dark"` ou um código de cor como `"#ff8800"`. Procura mais cores em [coolors.co](https://coolors.co).

O mesmo que `player.setColor("red")`. Num objeto com imagem, a cor não se vê.

</div>

</div>

<div class="step topic" data-title="image">

- `image`: A imagem, ou `null`

<div class="note">

```js
player.image = "img/sprites/pacman/3.png";
```

O nome do ficheiro da imagem que o objeto mostra, com aspas. Se não tiver imagem, é `null`.

- **trocar** de imagem: dá-lhe o nome de outro ficheiro
- **tirar** a imagem: `player.image = null`. O objeto volta a mostrar a sua cor
- **perguntar** qual é a imagem de agora, num `if`:

```js
if (player.image === "img/sprites/pacman/3.png") {
  player.image = "img/sprites/pacman/2.png";
}
```

Também funciona num quadrado ou num círculo: passa a mostrar a imagem. O mesmo que `player.setImage(...)`. Há imagens na pasta `img/sprites/`.

</div>

</div>

<div class="step topic" data-title="shape">

- `shape`: `"rect"`, `"circle"`, `"triangle"` ou `"text"`

<div class="note">

A forma do objeto: diz com que função de `Draw` foi criado. Os quadrados, os retângulos e as imagens são `"rect"`.

```js
if (thing.shape === "circle") {
  thing.setColor("yellow");
}
```

Tocar conta sempre com o retângulo à volta do objeto, qualquer que seja a forma.

</div>

</div>

<div class="step topic" data-title="speedX, speedY">

- `speedX`, `speedY`: Quantos pixels anda de cada vez

<div class="note">

```js
enemy.speedX = 3;
enemy.speedY = 2;
```

Com velocidade, o objeto anda **sozinho**, 60 vezes por segundo, sem precisares de o mexer no `run()`.

- `speedX`: para os lados. Negativo vai para a esquerda
- `speedY`: para cima ou para baixo. Negativo vai para cima

Virar ao contrário (por exemplo, ao bater numa parede):

```js
enemy.speedX = -enemy.speedX;
```

</div>

</div>

<div class="step topic" data-title="visible">

- `visible`: Visível ou escondido

<div class="note">

```js
supercoin.visible = false;
```

`true` vê-se, `false` está escondido. Escondido, não toca em nada.

O mesmo que `hide()` e `show()`. Para perguntar:

```js
if (supercoin.visible) {
  // it can be caught
}
```

</div>

</div>

<div class="step topic" data-title="flipX">

- `flipX`: Espelhado: esquerda ↔ direita

<div class="note">

```js
player.flipX = true;
```

Vira a imagem para o outro lado. Bom para o player olhar para onde anda:

```js
player.flipX = true;    // looks left
player.flipX = false;   // looks right
```

Só muda o desenho: tocar nas coisas continua igual.

</div>

</div>

<div class="step topic" data-title="flipY">

- `flipY`: Espelhado: cima ↔ baixo

<div class="note">

```js
spike.flipY = true;
```

Vira o objeto de pernas para o ar. Um triângulo passa a apontar para baixo.

</div>

</div>

<div class="step topic" data-title="bounce">

- `bounce`: Ressalta nas bordas

<div class="note">

```js
enemy.bounce = true;
```

Com `true`, o objeto ressalta quando chega a uma borda do ecrã. Só se nota se tiver velocidade (`speedX` ou `speedY`).

</div>

</div>

<div class="step topic" data-title="name">

- `name`: O nome (para encontrar erros e para `Game.getObjects`)

<div class="note">

```js
coin = Draw.circle({ radius: 10, name: "coin" });
```

Dá-se ao criar. Várias coisas podem ter o mesmo nome, e depois encontras todas de uma vez com `player.isTouching("coin")`. Para várias moedas, é mais simples uma [lista](../javascript/extras.md#newlist): `player.isTouching(coins)`.

Também aparece nas mensagens de erro, para saberes de que objeto se trata.

</div>

</div>

<div class="step topic" data-title="size">

- `size`: Tamanho. Num quadrado é o lado, num círculo a largura, num texto o tamanho das letras

<div class="note">

```js
coin.size = 20;
```

Ao mudar o `size`, o centro do objeto fica no mesmo sítio.

Num retângulo ou numa imagem, a largura e a altura ficam as duas iguais ao `size`. Para não a esticar, muda só o `width`.

</div>

</div>

<div class="step topic" data-title="text">

- `text`: Só para texto: as palavras

<div class="note">

```js
label.text = "Nível 2";
```

Só existe nos objetos criados com `Draw.text`. As palavras vão com aspas.

Mostrar os pontos (`"" +` transforma o número em texto):

```js
label.text = "" + player.score;
```

</div>

</div>

<div class="step topic" data-title="removed">

- `removed`: `true` depois de `remove()` (só se pode ler)

<div class="note">

```js
if (coin.removed) {
  // this coin is gone
}
```

Diz se o objeto já foi apagado com `remove()`. Não o podes mudar: um objeto apagado não volta.

</div>

</div>

<div class="step topic" id="score-lives" data-title="score, lives">

- `score`, `lives`: os **pontos** e as **vidas** deste objeto. Começam em 0

<div class="note">

```js
player.addScore();        // one more point
player.lives = 3;         // 3 lives
player.loseLife();        // now 2
```

- `score`: os pontos. Soma com [`addScore()`](#addscoren), ou muda com `=`: `player.score = 0`
- `lives`: as vidas. Tira uma com [`loseLife()`](#loselife); nunca fica abaixo de 0

Os pontos e as vidas aparecem sozinhos no topo do ecrã, a partir do primeiro ponto ou vida. Com dois jogadores, cada um no seu canto.

Para saber os pontos, lê a variável: `if (player.score >= 10) { ... }`.

Cada objeto tem os seus: num jogo a dois, `player1.score` e `player2.score` (ou `player.score` e `enemy.score`), e quem chega primeiro a 10 ganha.

Se o teu jogo usar [`Game.score`](game.md#score) ou `Game.lives` (a maneira antiga), o topo do ecrã mostra só esses, e os pontos dos objetos deixam de aparecer. Usa um ou outro, não os dois.

</div>

</div>

<div class="step topic" id="speed" data-title="speed">

- `speed`: quantos pixels o objeto anda de cada vez com `moveUp()`, `moveDown()`, `moveLeft()` e `moveRight()`. Começa em 4

<div class="note">

```js
player.speed = 6;
player.moveRight();   // 6 pixels to the right
```

Muda-a para o player andar mais depressa ou mais devagar. Não é o mesmo que `speedX` e `speedY`, que fazem o objeto andar **sozinho**.

</div>

</div>

## Funções

### `move(xSpeed, ySpeed)`

<div class="step">

Move-o `xSpeed` pixels para os lados e `ySpeed` para baixo.

```js
player.move(5, 0);
```

<div class="note">

- `xSpeed`: pixels para os lados. Positivo vai para a direita, negativo para a esquerda
- `ySpeed`: pixels para cima ou para baixo. Positivo vai para **baixo**, negativo para **cima**

```js
player.move(0, -5);    // 5 pixels up
player.move(-5, 5);    // left and down at the same time
```

Costuma ir dentro de uma tecla, no `Keyboard.onHold`, com uma variável `speed` em vez do número.

</div>

</div>

### `moveUp()`, `moveDown()`, `moveLeft()`, `moveRight()`

<div class="step">

Anda [`speed`](#speed) pixels nessa direção.

```js
player.moveRight();
```

<div class="note">

Não recebe nada entre `( )`: anda o que estiver em `player.speed` (por omissão, 4).

Com as setas, no fim do ficheiro:

```js
Keyboard.onHold({
  up: function () { player.moveUp(); },
  down: function () { player.moveDown(); },
  left: function () { player.moveLeft(); },
  right: function () { player.moveRight(); }
});
```

É o mesmo que `player.move(0, -player.speed)`, sem teres de pensar no sinal.

Dentro do `start()`, logo a seguir a criares o player, há uma forma mais curta: dás a função à tecla, **sem** `( )`, e o `Keyboard` chama-a enquanto a seta está carregada.

```js
Keyboard.onHold({ up: player.moveUp, down: player.moveDown, left: player.moveLeft, right: player.moveRight });
```

</div>

</div>

### `setPosition(x, y)`

<div class="step">

Salta para um sítio.

```js
player.setPosition(50, 300);
```

<div class="note">

- `x`: pixels a contar da esquerda
- `y`: pixels a contar de cima

O mesmo que mudar `x` e `y` ao mesmo tempo. Bom para pôr o player no início outra vez:

```js
player.setPosition(Game.width / 2, Game.height / 2);
```

</div>

</div>

### `getNewPosition()`

<div class="step">

Salta para um sítio qualquer do ecrã.

```js
coin.getNewPosition();
```

<div class="note">

Não recebe nada entre `( )`. O sítio novo fica sempre dentro do ecrã.

Ótimo para uma moeda depois de ser apanhada:

```js
if (player.isTouching(coin)) {
  player.addScore(1);
  coin.getNewPosition();
}
```

</div>

</div>

### `isTouching(enemy)`

<div class="step">

`true` se está a tocar em `enemy`. Com uma lista, `isTouching(coins)`, é `true` se está a tocar em qualquer coisa da lista.

```js
if (player.isTouching(enemy)) {
  Game.gameOver("GAME OVER");
}
```

<div class="note">

Dá `true` ou `false`, por isso usa-se dentro de um **`if`**.

Entre `( )` podes dar:

- um **objeto**: `player.isTouching(enemy)`
- uma **lista**: `player.isTouching(coins)`, para qualquer coisa da lista feita com [`newList()`](../javascript/extras.md#newlist)
- um **nome**, com aspas: `player.isTouching("coin")`, para qualquer coisa criada com `name: "coin"`

Tocar conta sempre com o retângulo à volta do objeto (também nos círculos e nos triângulos). Objetos escondidos nunca tocam em nada.

</div>

</div>

### `isNear(enemy, distância)`

<div class="step">

`true` se está perto de `enemy`: os centros estão a menos de `distância` pixels (por omissão, 80).

```js
if (player.isNear(coin)) {
  player.addScore();
}
```

<div class="note">

Dá `true` ou `false`, por isso usa-se dentro de um **`if`**.

- `enemy`: o outro objeto
- `distância`: opcional, em pixels. `player.isNear(enemy, 40)` é mais perto

Mais fácil de acertar do que `isTouching`: não é preciso tocar mesmo.

</div>

</div>

### `getTouching(coins)`

<div class="step">

A coisa da lista em que está a tocar, ou `null`.

```js
if (player.isTouching(coins)) {
  player.getTouching(coins).getNewPosition();
}
```

<div class="note">

Útil quando há várias moedas numa [lista](../javascript/extras.md#newlist) e queres mexer **naquela** em que tocaste. Logo a seguir, com um ponto, dizes o que lhe acontece:

- `player.getTouching(coins).getNewPosition()`: vai para outro sítio
- `coins.remove(player.getTouching(coins))`: desaparece

Também aceita um nome: `player.getTouching("coin")`.

Se não estiver a tocar em nenhuma, dá `null`: por isso fica sempre **dentro** do `if` que pergunta com `isTouching`.

</div>

</div>

### `staysOnScreenX(x)`, `staysOnScreenY(y)`

<div class="step" id="staysonscreen">

`true` se, no `x` (ou `y`) novo, fica dentro do ecrã. Pergunta-se **antes** de mexer.

```js
if (player.staysOnScreenX(player.x + xSpeed)) {
  player.x = player.x + xSpeed;
}
```

<div class="note">

- `x`, `y`: o sítio novo, o canto de cima à esquerda. `player.x + xSpeed` só **calcula**: ainda não mexe
- conta com o tamanho do objeto: à direita, a parede é `Game.width - player.width`

Para os dois de uma vez: `player.staysOnScreen(x, y)`.

Para ressaltar, usa a contrária: [`isOnWallX`](#isonwall).

</div>

</div>

### `isOnWallX(x)`, `isOnWallY(y)`

<div class="step" id="isonwall">

`true` se, no `x` (ou `y`) novo, **bate na parede**. É o contrário do `staysOnScreenX`.

```js
if (enemy.isOnWallX(enemy.x + enemy.speedX)) {
  enemy.speedX = -enemy.speedX;
}
```

<div class="note">

- `x`, `y`: o sítio novo. `enemy.x + enemy.speedX` é onde o inimigo vai estar no próximo passo

Bom para ressaltar: se o próximo passo bate na parede, troca o sinal da velocidade. Nas paredes dos lados usa `isOnWallX`, com `x` e `speedX`. Em cima e em baixo, `isOnWallY`, com `y` e `speedY`.

</div>

</div>

### `setColor(cor)`

<div class="step">

Muda a cor.

```js
player.setColor("yellow");
```

<div class="note">

Podes usar as cores `"blue"`, `"red"`, `"yellow"`, `"white"`, `"dark"` ou até um código de uma cor como `"#ff8800"`. Procura mais cores em [coolors.co](https://coolors.co).

O mesmo que `player.color = "yellow"`. Numa imagem, a cor não se vê.

</div>

</div>

### `setImage(imagem)`

<div class="step">

Muda a imagem (`null` volta à cor).

```js
player.setImage("img/sprites/pacman/3.png");
```

<div class="note">

Dás o nome do ficheiro, com aspas, como em `Draw.image`.

```js
player.setImage(null);   // back to a coloured square
```

Para trocar de imagem sozinho, usa uma [animação](draw.md#animação).

</div>

</div>

### `animate(ms)`

<div class="step">

Troca de imagem a cada `ms` milissegundos, na lista que deste a `Draw.image`.

```js
player.animate(100);
```

<div class="note">

- `ms`: de quantos em quantos milissegundos muda de imagem (1000 = 1 segundo)

Só funciona se criaste a imagem com uma **lista** de ficheiros. Chamá-la várias vezes seguidas não reinicia o tempo, por isso podes pô-la dentro de `Keyboard.onHold`. Vê [Animação](draw.md#animação).

</div>

</div>

### `stopAnimation()`

<div class="step">

Pára a animação e fica na imagem que está a aparecer.

```js
player.stopAnimation();
```

<div class="note">

Por exemplo, quando largas a seta:

```js
Keyboard.onUp({ left: function () { player.stopAnimation(); } });
```

</div>

</div>

### `show()`

<div class="step">

Mostra-o. Com tempo, `show(3000)` mostra-o durante 3 segundos e depois esconde-o sozinho.

```js
supercoin.show();
```

<div class="note">

- sem nada: fica visível até o esconderes com `hide()`
- com um tempo em milissegundos: esconde-se sozinho passado esse tempo

Uma moeda especial que só aparece durante uns segundos:

```js
supercoin.show(3000);
```

</div>

</div>

### `hide()`

<div class="step">

Esconde-o (e cancela o tempo do `show`).

```js
supercoin.hide();
```

<div class="note">

Escondido, não toca em nada, mas continua no jogo: volta com `show()`.

Para o apagar de vez, usa `remove()`.

</div>

</div>

### `addScore(n)`

<div class="step">

Soma `n` pontos ao [`score`](#score-lives) do objeto. Sem nada entre `( )`, soma 1.

```js
player.addScore();
```

<div class="note">

- `n`: opcional, quantos pontos. `player.addScore(5)` soma 5

Os pontos aparecem sozinhos no topo do ecrã. Ao apanhar uma moeda:

```js
let catchCoin = function () {
  if (player.isTouching(coin)) {
    player.addScore();
    coin.getNewPosition();
  }
};
```

Não te esqueças de chamar `catchCoin();` dentro do `run()`.

</div>

</div>

### `loseLife()`

<div class="step">

Tira uma vida ao objeto. Nunca fica abaixo de 0.

```js
player.loseLife();
```

<div class="note">

Começa por dar vidas ao objeto, no `start()`: `player.lives = 3;`. Depois:

```js
if (player.lives === 0) {
  Game.gameOver();
}
```

</div>

</div>

### `blink(ms)`

<div class="step">

Pisca durante `ms` milissegundos (continua a tocar nas coisas).

```js
player.blink(1000);
```

<div class="note">

- `ms`: quanto tempo pisca, em milissegundos (1000 = 1 segundo)

Bom para mostrar que o player perdeu uma vida. Para saber se ainda está a piscar, usa `isBlinking()`.

</div>

</div>

### `isBlinking()`

<div class="step">

`true` enquanto está a piscar.

```js
if (player.isBlinking()) {
  // still blinking
}
```

<div class="note">

Dá `true` ou `false`, por isso usa-se dentro de um **`if`**.

Por exemplo, enquanto pisca, não perde outra vida:

```js
if (!player.isBlinking()) {
  if (player.isTouching(enemy)) {
    player.loseLife();
    player.blink(1000);
  }
}
```

O `!` quer dizer "não": "se **não** está a piscar".

</div>

</div>

### `remove()`

<div class="step">

Apaga-o do jogo (`Game.getObjects` deixa de o dar).

```js
coin.remove();
```

<div class="note">

Depois de `remove()`, `removed` fica `true` e o objeto não volta.

Se só o queres esconder por um tempo, usa `hide()`.

</div>

</div>

<div class="next">

[← Draw](draw.md)

[Keyboard →](keyboard.md)

</div>
