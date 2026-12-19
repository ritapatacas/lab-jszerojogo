# Adiciona imagens

<div class="pair" data-default data-title="Adiciona imagens">

Em vez de quadrados e círculos, o teu jogo pode ter personagens. Começamos pelo player: trocamos o quadrado por uma imagem, que olha para o lado para onde anda.

<div class="note">

Um **sprite** é uma imagem de um jogo: uma personagem, uma moeda, uma fruta.

Na página [Sprites prontos a usar](../reference/sprites.md) vês todos, com o caminho que tens de escrever no código.

</div>

</div>

### Troca o quadrado por uma imagem

<div class="step">

No `start()`, só muda a linha que cria o player. As vidas e o `player.move` ficam como estão.

```js {2}
let start = function () {
  player = Draw.image("sprites/characters/pacman/pacman.png", { position: "center", width: 40 });
  player.lives = 3;
  // ...
};
```

<div class="note">

O caminho da imagem vai entre aspas.

Dá só `width`: a altura acompanha, e a imagem não fica esticada.

Sem `width`, a imagem fica com o seu tamanho, e as mais pequenas aparecem ao dobro. É esse tamanho que conta para as paredes e para tocar.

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
    player.flipX = false;
    player.move(-speed, 0);
  },
  right: function () {
    player.flipX = true;
    player.move(speed, 0);
  },
  // ... up, down, enter ...
});
```

<div class="note">

- `flipX = false`: a imagem como é, a olhar para a esquerda
- `flipX = true`: a imagem fica espelhada, a olhar para a direita

O Pac-Man e os outros [sprites](../reference/sprites.md) de lado olham para a esquerda. Se usares uma imagem tua que olhe para a direita, troca o `true` com o `false`.

</div>

</div>

</div>

**Escolhe as tuas imagens: [Sprites prontos a usar →](../reference/sprites.md)**

##### Experimenta

<div class="tryRow">

<div class="pixelHand" aria-hidden="true"></div>

<div class="live side" data-engine data-before="let player; let enemy;">

```js
Game.createBackground("stars");

let start = function () {
  player = Draw.image("sprites/characters/pacman/pacman.png", {
    position: "center",
    width: 40
  });
  enemy = Draw.image("sprites/characters/ghosts/blinky/blinky.png", {
    position: "random",
    width: 40
  });
};
```

</div>

</div>

<div class="tryText">

Muda o fundo: experimenta `"sky"` ou uma cor, como `"navy"`.\
Troca as imagens: escolhe outras em [Sprites prontos a usar](../reference/sprites.md).\
Quando gostares do resultado, faz o mesmo no teu `game.js`.

</div>

<details class="extra" id="imagens-para-o-resto">
<summary>Extra: imagens para o inimigo e para as moedas</summary>

<div class="step">

É a mesma ideia: troca `Draw.square` ou `Draw.circle` por `Draw.image`.

```js
enemy = Draw.image("sprites/characters/ghosts/blinky/blinky.png", { x: Game.width - 80, y: 50 });
```

```js
coins.add(Draw.image("sprites/items/apple.png", { position: "random", width: 16 }));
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
| A imagem não aparece | Lê a caixa vermelha: diz-te o caminho que não encontrou |
| A imagem fica esticada | Dá só `width` |
| A imagem olha sempre para o mesmo lado | Tens `true` numa tecla e `false` na outra? |

</details>

<div class="next">

[← Vidas](lives.md)

[Mais animação →](animation.md)

</div>
