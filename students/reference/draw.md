# Draw

<div class="pair" data-default data-title="Draw">

Cria tudo o que vês no jogo: quadrados, círculos, triângulos, imagens e texto.

Aqui encontras uma função para cada forma, como a `square`, e as opções que lhes podes dar, por exemplo para escolher a cor, o tamanho ou o sítio onde aparecem.

<div class="note">

Dás os detalhes entre `{ }`, as **opções**. Depois podes mudá-los, com um ponto:

```js
coin = Draw.circle({ radius: 10, color: "yellow" });
coin.color = "orange";
```

O que crias fica no jogo até lhe fazeres `remove()`. O que crias **primeiro** fica desenhado **por trás**.

</div>

</div>

```js
Draw = {
  square(),               // cria um quadrado
  rectangle(),            // cria um retângulo
  circle(),               // cria um círculo
  triangle(),             // cria um triângulo
  image(),                // cria uma imagem
  text()                  // cria texto
}
```

## Funções

Escreve `Draw.` e o nome da função: `Draw.square()`. Cada uma devolve uma coisa nova, um **objeto**, que guardas numa variável. O que um objeto tem e sabe fazer está em [Objetos](objects.md).

### `square(opções)`

<div class="step">

Cria um quadrado. Tamanho: `size` (por omissão 32).

```js
player = Draw.square({ color: "blue" });
```

<div class="note">

Sem opções, é um quadrado branco de 32 × 32 no meio do ecrã.

Opções próprias:

- `size`: o lado do quadrado, em pixels

Serve também qualquer uma das [opções de `Draw`](#opções): posição, cor, velocidade, nome...

```js
player = Draw.square({ position: "center", size: 40, color: "blue" });
```

</div>

</div>

### `rectangle(opções)`

<div class="step">

Cria um retângulo. Tamanho: `width`, `height` (por omissão 32).

```js
let wall = Draw.rectangle({ width: 200, height: 20 });
```

<div class="note">

Bom para paredes, plataformas ou um chão.

Opções próprias:

- `width`: a largura, em pixels
- `height`: a altura, em pixels

Serve também qualquer uma das [opções de `Draw`](#opções).

```js
let floor = Draw.rectangle({ x: 0, y: 460, width: 800, height: 40, color: "#444444" });
```

</div>

</div>

### `circle(opções)`

<div class="step">

Cria um círculo. Tamanho: `radius`, o raio (por omissão 16).

```js
coin = Draw.circle({ radius: 10, color: "yellow" });
```

<div class="note">

Opções próprias:

- `radius`: o raio, do centro à borda. O círculo tem o dobro de largura

No círculo, o `size` só funciona depois de o criares: `coin.size = 20;`. Ao criar, usa `radius`

`x` e `y` são o canto da caixa à volta do círculo, não o centro.

Serve também qualquer uma das [opções de `Draw`](#opções). Uma moeda num sítio ao acaso:

```js
coin = Draw.circle({ radius: 10, position: "random", color: "yellow", name: "coin" });
```

</div>

</div>

### `triangle(opções)`

<div class="step">

Cria um triângulo a apontar para cima. Tamanho: `width`, `height`.

```js
let spike = Draw.triangle({ width: 30, height: 30, color: "red" });
```

<div class="note">

Opções próprias:

- `width`: a largura da base, em pixels
- `height`: a altura, em pixels

Para o virar para baixo, usa `flipY: true`. Serve também qualquer uma das [opções de `Draw`](#opções).

```js
let spike = Draw.triangle({ x: 300, y: 200, width: 30, height: 30, color: "red", flipY: true });
```

</div>

</div>

### `image(ficheiro, opções)`

<div class="step">

Cria uma imagem, a partir do nome do ficheiro ou de um endereço web. Sem `width` nem `height`, fica com o tamanho da própria imagem.

```js
player = Draw.image("sprites/characters/pacman/pacman.png");
```

<div class="note">

Primeiro o ficheiro, com aspas, e depois as opções.

Opções próprias:

- `width`, `height`: o tamanho. Se deres só um, o outro acompanha a proporção da imagem
- `flipX`, `flipY`: espelha a imagem

Sem tamanho, uma imagem de 46 × 28 pixels ocupa 46 × 28 no jogo, também para tocar e para as paredes. As muito pequenas (até 24 pixels) aparecem ao dobro, e as muito grandes encolhem para 64.

Há imagens prontas em [Sprites prontos a usar](sprites.md).

```js
player = Draw.image("sprites/characters/pacman/pacman.png", { position: "center", width: 48 });
```

Se deres uma **pasta** ou uma **lista** de ficheiros, é uma [animação](#animação).

</div>

</div>

### `text(texto, opções)`

<div class="step">

Cria texto. O texto nunca toca em nada.

```js
label = Draw.text("Nível 1", { x: 10, y: 10 });
```

<div class="note">

Primeiro as palavras, com aspas, e depois as opções.

Opções próprias:

- `size`: o tamanho das letras (por omissão 20)
- `font`: o tipo de letra
- `bold`: `true` põe-no a negrito
- `align`: `"left"`, `"center"` ou `"right"`

```js
label = Draw.text("Nível 1", { x: 10, y: 10, size: 24, bold: true, color: "yellow" });
```

Para mudar as palavras depois, usa `label.text = "..."`.

</div>

</div>

## Opções

Todas são opcionais, e servem para todas as funções de `Draw`. Vão entre `{ }`, separadas por vírgulas: `{ color: "red", speedX: 3 }`.

Quase todas são também [variáveis do objeto](objects.md#variáveis): `{ color: "red" }` é o mesmo que `enemy.color = "red";` depois de o criares.

### `x`, `y`

<div class="step">

Posição do canto de cima à esquerda do objeto (por omissão, o meio do ecrã).

```js
enemy = Draw.square({ x: 100, y: 50 });
```

<div class="note">

- `x`: quantos pixels desde a borda **esquerda** do ecrã
- `y`: quantos pixels desde a borda **de cima** do ecrã

Perto da borda direita, com qualquer tamanho de ecrã:

```js
enemy = Draw.square({ x: Game.width - 80, y: 50 });
```

</div>

</div>

### `position`

<div class="step">

Em vez de `x` e `y`: `"random"` (num sítio qualquer) ou `"center"` (no meio). Com aspas.

```js
player = Draw.square({ position: "center" });
coin = Draw.circle({ position: "random" });
```

<div class="note">

Só serve ao criar. Depois, para mudar de sítio, usa `getNewPosition()` (um sítio ao acaso) ou `setPosition(x, y)`.

</div>

</div>

### `color`

<div class="step">

Cor (por omissão `"white"`).

```js
player = Draw.square({ color: "blue" });
```

<div class="note">

As cores do curso: `"blue"`, `"red"`, `"yellow"`, `"white"` e `"dark"` (preto). Ou qualquer código de cor, como `"#ff8800"`. Procura mais cores em [coolors.co](https://coolors.co).

Numa imagem, a cor não se vê.

</div>

</div>

### `speedX`, `speedY`

<div class="step">

Quantos pixels anda sozinho de cada vez (por omissão 0).

```js
enemy = Draw.square({ speedX: 3, speedY: 2 });
```

<div class="note">

- `speedX`: para os lados. Negativo vai para a esquerda
- `speedY`: para cima ou para baixo. Negativo vai para cima

O `enemy` do exemplo anda 3 pixels para a direita e 2 para baixo, 60 vezes por segundo.

</div>

</div>

### `bounce`

<div class="step">

`true` faz ressaltar nas bordas do ecrã (usa com `speedX` / `speedY`).

```js
enemy = Draw.square({ speedX: 3, bounce: true });
```

<div class="note">

Sem velocidade, não se nota: o objeto está parado.

</div>

</div>

### `visible`

<div class="step">

`false` esconde-o (por omissão `true`).

```js
supercoin = Draw.circle({ visible: false });
```

<div class="note">

Objetos escondidos não tocam em nada. Para o mostrar mais tarde, usa `supercoin.show()`.

</div>

</div>

### `flipX`

<div class="step">

`true` espelha-o: esquerda ↔ direita.

```js
player = Draw.image("sprites/characters/pacman/pacman.png", { flipX: true });
```

<div class="note">

Só muda o desenho: tocar nas coisas continua igual.

</div>

</div>

### `flipY`

<div class="step">

`true` espelha-o: cima ↔ baixo.

```js
let spike = Draw.triangle({ flipY: true });
```

<div class="note">

Um triângulo passa a apontar para baixo.

</div>

</div>

### `name`

<div class="step">

Um nome, com aspas.

```js
coin = Draw.circle({ radius: 10, name: "coin" });
```

<div class="note">

Ajuda a encontrar erros: aparece nas mensagens. E `Game.getObjects("coin")` dá todos os objetos com esse nome.

</div>

</div>

## Animação

Dá uma **pasta** de imagens ao `Draw.image`, sem `.png` no fim, e o objeto mexe-se sozinho. As pastas que há: [Sprites prontos a usar](sprites.md). Passo a passo: [Mais animação](../session-3/animation.md).

```js
enemy = Draw.image("sprites/characters/ghosts/blinky/down", { position: "random" });
```

Depois, o objeto tem estas funções:

### `animate(ms)`

<div class="step">

Muda a velocidade da animação: cada imagem aparece durante `ms` milissegundos.

```js
enemy.animate(150);   // slower
```

<div class="note">

- `ms`: de quantos em quantos milissegundos muda de imagem (1000 = 1 segundo). Se não disseres, são 100

</div>

</div>

### `animate(pasta)`

<div class="step">

Passa a usar outra pasta. Serve para o player ter uma em cada seta.

```js
Keyboard.onHold({
  up: function () {
    player.animate("sprites/characters/robot/blue/up");
    player.move(0, -speed);
  },
  right: function () {
    player.animate("sprites/characters/robot/blue/left");
    player.flipX = true;
    player.move(speed, 0);
  }
});
```

<div class="note">

- `pasta`: o caminho da pasta, com aspas e sem `.png`

As imagens de lado olham para a esquerda. Para a direita, vira-as com `flipX = true`, e põe `false` na seta da esquerda.

Chamar `animate()` várias vezes seguidas não reinicia o tempo, por isso podes pô-lo dentro de `Keyboard.onHold`.

</div>

</div>

### `stopAnimation()`

<div class="step">

Pára a animação.

```js
Keyboard.onUp({
  up: function () { player.stopAnimation(); },
  right: function () { player.stopAnimation(); }
});
```

<div class="note">

No exemplo, pára quando largas a seta. Mostra a imagem `stand.png` da pasta ou, se não houver, fica na que está a aparecer.

</div>

</div>

### `animate(lista, ms)`

<div class="step">

Usa imagens tuas, ou por outra ordem: faz uma lista com `newList()`.

```js
let walk = newList();   // on top
walk.add("img/walk-1.png");
walk.add("img/walk-2.png");

player.animate(walk, 100);   // in start()
```

<div class="note">

- `lista`: uma [lista](../javascript/extras.md#newlist) com os ficheiros das imagens (pelo menos 2)
- `ms`: de quantos em quantos milissegundos muda de imagem. Com uma lista, tens de o dizer sempre

Também a podes dar logo ao criar:

```js
player = Draw.image(walk, { position: "center" });
```

</div>

</div>

<div class="next">

[← Game](game.md)

[Objetos →](objects.md)

</div>
