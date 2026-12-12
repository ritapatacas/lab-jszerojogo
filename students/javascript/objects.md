# Objetos

<div class="pair" data-default data-title="Objetos">

Várias coisas guardadas juntas, com um nome só.

<div class="note">

O player, a moeda e o inimigo são objetos.

</div>

</div>

##### Criar

<div class="step" id="objetos-js">

Um objeto guarda várias coisas: as suas **propriedades**.

```js
coin = Draw.circle({ radius: 10, color: "yellow" });
```

<div class="note">

É como um **baú**: uma caixa só, com muitas coisas lá dentro.

Entre `{ }`: um nome, dois pontos e o valor, separados por vírgulas.

</div>

</div>

##### Ler e mudar

<div class="step">

Com um ponto: o objeto, `.`, a propriedade.

```js
player.x = 100;
coin.color = "orange";
```

<div class="note">

`player.x` é o `x` do player.

Tudo o que um objeto do jogo tem está em [Objetos](../reference/objects.md).

</div>

</div>

##### As suas funções

<div class="step">

Um objeto também tem funções.

```js
coin.getNewPosition();
player.isTouching(coin);
```

<div class="note">

Também lhe podes dar funções tuas:

```js
player.move = function (xSpeed, ySpeed) {
  player.x = player.x + xSpeed;
  player.y = player.y + ySpeed;
};
```

</div>

</div>

<div class="next">

[← Variáveis](variables.md)

[Funções →](functions.md)

</div>
