# Keyboard

<div class="pair" data-default data-title="Keyboard">

Ouve o teclado: dizes-lhe, para cada tecla, que função correr, e fica à escuta durante o jogo todo.

Aqui encontras as funções que ligam as teclas ao teu código, como a `onHold`, que usas para mexer o player, e os nomes de todas as teclas.

**Como funciona:**

1. Escolhes **quando** a tua função corre:
   - `onHold`: sempre, **enquanto** a tecla está carregada (bom para andar)
   - `onDown`: **uma vez**, quando carregas (bom para saltar)
   - `onUp`: **uma vez**, quando largas
2. Dizes **que tecla** é, pelo [nome](#nomes-das-teclas): `left`, `space`, `a`...
3. Dás a **função** que corre nessa altura.

A tecla e a função vão num objeto, entre `{ }`: `{ left: function () { ... } }`.

<div class="note">

Por exemplo, mexer o player com as setas, enquanto estão carregadas:

```js
Keyboard.onHold({
  up: function () { player.move(0, -speed); },
  down: function () { player.move(0, speed); },
  left: function () { player.move(-speed, 0); },
  right: function () { player.move(speed, 0); }
});
```

Cada tecla tem a sua função, separadas por vírgulas.

Fazes isto **uma só vez**, no fim do ficheiro, fora do `start()`.

Também podes **perguntar** se uma tecla está carregada agora, com `isPressed`, dentro de um `if` no `run()`.

As teclas só chegam ao jogo depois de clicares nele uma vez.

</div>

</div>

```js
Keyboard = {
  onHold(),               // corre a tua função enquanto uma tecla está carregada
  onDown(),               // corre a tua função uma vez quando carregas numa tecla
  onUp(),                 // corre a tua função uma vez quando largas uma tecla
  isPressed(),            // true enquanto uma tecla está carregada
  wasPressed()            // true uma vez, quando carregas numa tecla
}
```

> [!IMPORTANT]
> Regista as teclas **uma só vez**, no fim do ficheiro, fora de `start()`. (As que ficarem dentro de `start()` são apagadas quando o jogo recomeça com `Game.clear()` ou `Game.restart()`, por isso também funcionam.)

## Funções

### `onHold({ tecla: função })`

<div class="step">

Corre outra vez e outra vez **enquanto** a tecla está carregada.

```js
Keyboard.onHold({
  up: function () { player.move(0, -speed); },
  down: function () { player.move(0, speed); },
  left: function () { player.move(-speed, 0); },
  right: function () { player.move(speed, 0); }
});
```

<div class="note">

Dás-lhe um **objeto** entre `{ }`, com várias teclas de uma vez:

- antes dos `:`, o [nome da tecla](#nomes-das-teclas)
- depois dos `:`, a **função** que corre enquanto essa tecla está carregada
- entre cada tecla, uma vírgula

Com o jogo parado (depois de um [`Game.gameOver`](game.md#gameovermensagem)), corre **uma vez** por toque. Por isso também serve para recomeçar: `enter: function () { Game.restart(); }`.

Podes chamá-la mais do que uma vez, por exemplo para um segundo jogador com `w`, `a`, `s` e `d`:

```js
Keyboard.onHold({
  w: function () { player2.move(0, -speed); },
  s: function () { player2.move(0, speed); },
  a: function () { player2.move(-speed, 0); },
  d: function () { player2.move(speed, 0); }
});
```

</div>

</div>

### `onDown({ tecla: função })`

<div class="step">

Corre **uma vez** quando carregas na tecla.

```js
Keyboard.onDown({
  space: function () { player.y = player.y - 60; }
});
```

<div class="note">

Como no `onHold`, dás-lhe um objeto entre `{ }`:

- antes dos `:`, o [nome da tecla](#nomes-das-teclas)
- depois dos `:`, o que fazer quando carregas. Pode ser também o nome de uma função tua, sem `( )`: `{ space: jump }`

Bom para coisas que só acontecem uma vez por toque, como saltar ou disparar. Podes pôr várias teclas no mesmo objeto, separadas por vírgulas.

</div>

</div>

### `onUp({ tecla: função })`

<div class="step">

Corre **uma vez** quando largas a tecla.

```js
Keyboard.onUp({ left: function () { player.stopAnimation(); } });
```

<div class="note">

Como no `onHold`, dás-lhe um objeto entre `{ }`:

- antes dos `:`, o [nome da tecla](#nomes-das-teclas)
- depois dos `:`, o que fazer quando largas

Por exemplo, parar a animação quando largas a seta. Podes pôr várias teclas no mesmo objeto, separadas por vírgulas.

</div>

</div>

### `isPressed(tecla)`

<div class="step">

`true` se a tecla está carregada neste momento.

```js
if (Keyboard.isPressed("space")) {
  player.setColor("yellow");
}
```

<div class="note">

Dá `true` ou `false`, por isso usa-se dentro de um **`if`**.

- `tecla`: o [nome da tecla](#nomes-das-teclas), com aspas

Pergunta-se dentro do `run()`, que corre 60 vezes por segundo. Bom para juntar teclas: "se carregas na seta **e** no `shift`, anda mais depressa".

Também serve para andar, em vez do `onHold`:

```js
let movePlayer = function () {
  if (Keyboard.isPressed("left")) {
    player.moveLeft();
  }
  if (Keyboard.isPressed("right")) {
    player.moveRight();
  }
};
```

E chamas `movePlayer();` dentro do `run()`.

</div>

</div>

### `wasPressed(tecla)`

<div class="step">

`true` **uma só vez**, quando carregas na tecla. Fica `false` enquanto a seguras.

```js
if (Keyboard.wasPressed("space")) {
  player.y = player.y - 60;
}
```

<div class="note">

Dá `true` ou `false`, por isso usa-se dentro de um **`if`**, no `run()`.

- `tecla`: o [nome da tecla](#nomes-das-teclas), com aspas

A diferença para o `isPressed`: segurar a tecla conta **uma vez**. Bom para saltar ou disparar.

</div>

</div>

## Nomes das teclas

`up`, `down`, `left`, `right`, `space`, `enter`, `shift`, `esc`, as letras, como `a`, e os números, de `0` a `9`.

Podes escrevê-los em minúsculas ou maiúsculas: `enter` e `Enter` são a mesma tecla. `esc` também se pode escrever `escape`.

No objeto do `onHold`, `onDown` e `onUp` escrevem-se sem aspas: `{ space: jump }`. No `isPressed`, com aspas: `Keyboard.isPressed("space")`.

<div class="next">

[← Objetos](objects.md)

[Sprites →](sprites.md)

</div>
