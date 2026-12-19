# Draw

<div class="pair" data-default data-title="Draw">

Cria tudo o que vês no jogo: quadrados, círculos, triângulos, imagens e texto.

<div class="note">

Dás os detalhes entre `{ }`, as **opções**. Depois podes mudá-los, com um ponto:

```js
coin = Draw.circle({ radius: 10, color: "yellow" });
coin.color = "orange";
```

O que crias fica no jogo até lhe fazeres `remove()`. O que crias **primeiro** fica desenhado **por trás**.

</div>

</div>

**Nesta página:**

- [Funções](#funções)
- [Opções](#opções)
- [Animação](#animação)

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

Cada uma devolve uma coisa nova, um **objeto**, que guardas numa variável. O que um objeto tem e sabe fazer está em [Objetos](objects.md).

## Funções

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

Cria uma imagem, a partir do nome do ficheiro ou de um endereço web. 32 × 32 por omissão.

```js
player = Draw.image("img/sprites/pacman/2.png");
```

<div class="note">

Primeiro o ficheiro, com aspas, e depois as opções.

Opções próprias:

- `width`, `height`: o tamanho. Se deres só um, o outro acompanha a proporção da imagem
- `flipX`, `flipY`: espelha a imagem

Há imagens na pasta `img/sprites/` (pacman, fantasmas, maçã, morango).

```js
player = Draw.image("img/sprites/pacman/2.png", { position: "center", width: 48 });
```

Se deres uma **lista** de ficheiros, é uma [animação](#animação).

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

### Opções

<div class="step">

Todas são opcionais, e servem para todas as funções de `Draw`. Vão entre `{ }`, separadas por vírgulas.

Quase todas são também propriedades do objeto: `{ color: "red" }` é o mesmo que `enemy.color = "red";` depois de o criares. As exceções são o `position` (depois de criar, usa `getNewPosition()` ou `setPosition(x, y)`) e o `radius` (usa `size`, a largura).

- `x`, `y`: Posição: pixels desde a borda esquerda (`x`) e desde a borda de cima (`y`) do ecrã até ao canto de cima à esquerda do objeto (por omissão, o meio do ecrã)
- `position`: Em vez de `x` e `y`: `"random"` (num sítio qualquer) ou `"center"` (no meio). Com aspas
- `color`: As cores do curso: `"blue"`, `"red"`, `"yellow"`, `"white"`, `"dark"` (preto). Ou qualquer código de cor: `"#ff8800"` (por omissão `"white"`)
- `speedX`, `speedY`: Pixels que anda sozinho a cada atualização (por omissão 0)
- `bounce`: `true` faz ressaltar nas bordas do ecrã (usa com `speedX` / `speedY`)
- `visible`: `false` esconde-o. Objetos escondidos não tocam em nada (por omissão `true`)
- `flipX`: `true` espelha-o: esquerda ↔ direita
- `flipY`: `true` espelha-o: cima ↔ baixo
- `name`: Um nome. Ajuda a encontrar erros, e `Game.getObjects("coin")` dá todos os objetos com esse nome

<div class="note">

Com as opções mais usadas nos exemplos:

```js
player = Draw.square({ position: "center", color: "blue" });
coin = Draw.circle({ radius: 10, position: "random", color: "yellow", name: "coin" });
enemy = Draw.square({ x: Game.width - 80, y: 50, color: "red", speedX: 3, speedY: 2, bounce: true });
```

O `enemy` anda sozinho (3 pixels para o lado e 2 para baixo de cada vez) e ressalta nas bordas.

</div>

</div>

## Animação

Dás uma **lista** de imagens e a biblioteca troca de imagem sozinha. `animate(ms)` diz de quantos em quantos milissegundos, e `stopAnimation()` pára a animação:

```js
player = Draw.image(["img/sprites/pacman/1.png", "img/sprites/pacman/2.png", "img/sprites/pacman/3.png"], { position: "center" });

Keyboard.onHold({
  left: function () { player.flipX = true; player.move(-speed, 0); player.animate(100); }   // changes picture every 100 ms
});
Keyboard.onUp({ left: function () { player.stopAnimation(); } });                       // stops when you let go of the arrow
```

Chamar `animate()` várias vezes seguidas não reinicia o tempo, por isso podes pô-lo dentro de `Keyboard.onHold`. Também podes fazer a troca de imagem tu próprio: guarda as imagens numa lista e, de tantas em tantas vezes que o player anda, muda para a seguinte com `setImage`.

<div class="next">

[← Game](game.md)

[Objetos →](objects.md)

</div>
