# Mais animação

<div class="pair" data-default data-title="Mais animação">

Muitos sprites têm uma **pasta** com várias imagens do mesmo movimento. Mostradas umas a seguir às outras, parece que a personagem se mexe.

<div class="note">

As pastas de cada personagem estão em [Sprites prontos a usar](../reference/sprites.md).

</div>

</div>

### Uma pasta de imagens

<div class="step">

Em vez de uma imagem, dá a pasta ao `Draw.image`:

```js
player = Draw.image("sprites/characters/pacman/left", { position: "center", width: 40 });
```

<div class="note">

Uma pasta escreve-se sem `.png` no fim.

Cada imagem aparece durante 100 milissegundos. Para mudar esse tempo, usa `animate`. Um número mais pequeno anima mais depressa:

```js
player.animate(50);
```

As pastas de lado também olham para a esquerda: o `flipX` das tuas setas fica igual.

</div>

</div>

### Uma animação para cada direção

<div class="step">

O robô tem três pastas: `up` (para cima), `down` (para baixo) e `left` (para a esquerda). No `start()`, começa parado:

```js
player = Draw.image("sprites/characters/robot/blue/blue.png", { position: "center" });
```

Em cada seta, `animate` mostra a pasta dessa direção. Para a direita, usa a pasta `left` com `flipX`:

```js {3,7,11-12,16-17}
Keyboard.onHold({
  up: function () {
    player.animate("sprites/characters/robot/blue/up");
    player.move(0, -speed);
  },
  down: function () {
    player.animate("sprites/characters/robot/blue/down");
    player.move(0, speed);
  },
  left: function () {
    player.animate("sprites/characters/robot/blue/left");
    player.flipX = false;
    player.move(-speed, 0);
  },
  right: function () {
    player.animate("sprites/characters/robot/blue/left");
    player.flipX = true;
    player.move(speed, 0);
  },
  // ... enter ...
});
```

Quando largas a tecla, a animação pára:

```js
Keyboard.onUp({
  up: function () { player.stopAnimation(); },
  down: function () { player.stopAnimation(); },
  left: function () { player.stopAnimation(); },
  right: function () { player.stopAnimation(); }
});
```

<div class="note">

Nem todas as personagens têm as três pastas. Se só houver `left`, usa-a nas quatro setas.

O Pac-Man tem `left` e `up`. Para baixo, usa a `up` virada ao contrário, com `player.flipY = true;`. Nas outras três setas, põe `player.flipY = false;`.

Para outra velocidade, junta o tempo: `player.animate("sprites/characters/robot/blue/up", 50)`.

Se a pasta tiver uma imagem `stand.png`, é essa que aparece quando a animação pára.

Mais em [Animação](../reference/draw.md#animação).

</div>

</div>

### O inimigo e as moedas

<div class="step">

O inimigo e as moedas também podem ter animação. No `start()`:

```js {1,4}
enemy = Draw.image("sprites/characters/ghosts/blinky/down", { x: Game.width - 80, y: 50 });

loop(5, function () {
  coins.add(Draw.image("sprites/items/fruits/cherries", { position: "random" }));
});
```

<div class="note">

O resto do código não muda: uma cereja animada apanha-se como uma moeda.

</div>

</div>

<details class="stuck">
<summary>Não funciona?</summary>

| Problema | Solução |
|---|---|
| A personagem não se mexe | Deste uma pasta, sem `.png` no fim? Essa pasta existe em [Sprites prontos a usar](../reference/sprites.md)? |
| O player continua a mexer as pernas parado | Tens o `Keyboard.onUp` com `stopAnimation()` nas quatro setas? |

</details>

<div class="next">

[← Adiciona imagens](picture.md)

[Extras →](extras.md)

</div>
