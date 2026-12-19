# Sprites prontos a usar

Todas as personagens e todos os items que podes pôr no teu jogo. Há duas maneiras de usar cada um:

```js
player = Draw.image("sprites/characters/robot/blue/blue.png", { position: "center" });   // one picture
player = Draw.image("sprites/characters/robot/blue/left", { position: "center" });       // a folder: it moves
```

Carrega num movimento para o veres. Carrega no ícone da direita para copiares o caminho e cola-o no teu código, entre aspas.

O que querem dizer os nomes:

- `img`: uma imagem parada
- `up`, `down`, `left`: a andar para cima, para baixo, para a esquerda
- `idle`: parado, mas a mexer-se
- `run`: a correr
- `hit`: quando leva uma pancada

<div class="note">

As imagens de lado, e as pastas `left`, `idle`, `run` e `hit`, olham para a esquerda. Para olharem para a direita, usa `player.flipX = true;`.

</div>

Como usar: [Adiciona imagens](../session-3/picture.md). Uma animação para cada seta: [Mais animação](../session-3/animation.md)

## Personagens

<div class="sprites" data-folder="characters"></div>

## Items

<div class="sprites" data-folder="items"></div>

<div class="next">

[← Adiciona imagens](../session-3/picture.md)

</div>
