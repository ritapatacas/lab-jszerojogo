# Uma imagem para o player

<div class="pair" data-default data-title="Uma imagem para o player">

Queremos trocar o quadrado do player por uma imagem, que olha para o lado para onde anda.

<div class="note">

Imagens que podes usar:

- `img/sprites/pacman/`: `1.png`, `2.png`, `3.png`
- `img/sprites/ghosts/`: `blinky.png`, `blue_ghost.png`, `clyde.png`, `inky.png`, `pinky.png`
- `img/sprites/other/`: `apple.png`, `dot.png`, `strawberry.png`

</div>

</div>

### Troca o quadrado por uma imagem

<div class="step">

No `start()`, só muda a linha que cria o player. As vidas e o `player.move` ficam como estão.

```js {2}
let start = function () {
  player = Draw.image("img/sprites/pacman/2.png", { position: "center", width: 40 });
  player.lives = 3;
  // ...
};
```

<div class="note">

O caminho da imagem vai entre aspas.

Dá só `width`: a altura acompanha, e a imagem não fica esticada.

Mais em [Draw.image](../reference/draw.md#imageficheiro-opções).

</div>

</div>

<div class="substeps">

##### Vira a imagem

<div class="step">

Nas teclas da esquerda e da direita, `flipX` vira a imagem antes de a mover.

```js {3,7}
Keyboard.onHold({
  left: function () {
    player.flipX = true;
    player.move(-speed, 0);
  },
  right: function () {
    player.flipX = false;
    player.move(speed, 0);
  },
  // ... up, down, enter ...
});
```

<div class="note">

- `flipX = true`: a imagem fica espelhada, a olhar para a esquerda
- `flipX = false`: a imagem como é, a olhar para a direita

O Pac-Man olha para a direita. Se a tua imagem olhar para a esquerda, troca o `true` com o `false`.

</div>

</div>

</div>

##### Experimenta

<div class="tryRow">

<div class="pixelHand" aria-hidden="true"></div>

<div class="live side" data-engine data-before="let player; let enemy;">

```js
Game.createBackground("stars");

let start = function () {
  player = Draw.image("img/sprites/pacman/2.png", {
    position: "center",
    width: 40
  });
  enemy = Draw.image("img/sprites/ghosts/blinky.png", {
    position: "random",
    width: 40
  });
};
```

</div>

</div>

<div class="tryText">

Muda o fundo: experimenta `"sky"` ou uma cor, como `"navy"`.\
Troca as imagens: os nomes estão no início desta página.\
Quando gostares do resultado, faz o mesmo no teu `game.js`.

</div>

<details class="extra" id="imagens-para-o-resto">
<summary>Extra: imagens para o inimigo e para as moedas</summary>

<div class="step">

É a mesma ideia: troca `Draw.square` ou `Draw.circle` por `Draw.image`.

```js
enemy = Draw.image("img/sprites/ghosts/blinky.png", { x: Game.width - 80, y: 50 });
```

```js
coins.add(Draw.image("img/sprites/other/apple.png", { position: "random", width: 16 }));
```

<div class="note">

O resto do código fica igual: uma imagem também anda, ressalta e toca.

</div>

</div>

</details>

<details class="stuck">
<summary>Não funciona?</summary>

| Problema | Solução |
|---|---|
| A imagem não aparece | Lê a barra vermelha: diz-te o caminho que não encontrou |
| A imagem fica esticada | Dá só `width` |
| A imagem olha sempre para o mesmo lado | Tens `true` numa tecla e `false` na outra? |

</details>

<div class="next">

[← Vidas](lives.md)

[Arruma o teu jogo →](tidy.md)

</div>
