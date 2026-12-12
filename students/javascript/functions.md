# Funções

<div class="pair" data-default data-title="Funções">

Um bloco de código com um nome, que corre quando o chamas.

<div class="note">

Cada regra do jogo é uma função.

</div>

</div>

##### Declarar

<div class="step" id="funcoes">

Um bloco de código com um nome. Ainda **não corre**.

```js
let catchCoin = function () {
  coin.getNewPosition();
};
```

<div class="note">

Declarar é como escrever uma receita: ainda não cozinhaste nada.

</div>

</div>

##### Chamar

<div class="step">

Com `( )`: agora corre.

```js
catchCoin();
```

<div class="note">

Chamar é cozinhar a receita. Podes chamá-la as vezes que quiseres.

Sem `( )`, `catchCoin` sozinho não faz nada.

</div>

</div>

##### Com detalhes

<div class="step">

Entre `( )`, o que a função recebe.

```js
player.move(4, 0);
```

<div class="note">

Os detalhes vão separados por vírgulas. Aqui: anda 4 para o lado e 0 para baixo.

Na declaração, dás-lhes nomes: `function (xSpeed, ySpeed)`.

</div>

</div>

##### Responder

<div class="step" id="return">

Com `return`, a função dá uma resposta.

```js
let isWinning = function () {
  return player.score >= 10;
};

if (isWinning()) {
  Game.gameOver("GANHASTE!");
}
```

<div class="note">

`return` devolve a resposta a quem chamou a função. Aqui, `true` ou `false`.

Por isso a função pode ir dentro de um `if`, como uma pergunta. O `player.isTouching` e o `player.staysOnScreenX` são funções assim.

</div>

</div>

##### Uma função para cada regra

<div class="step">

O `run()` só chama as regras.

```js
let run = function () {
  catchCoin();
  touchEnemy();
};
```

<div class="note">

Cada regra do jogo tem a sua função, com um nome que diz o que faz.

Só de ler o `run()`, percebes o que o jogo faz.

</div>

</div>

<div class="next">

[← Objetos](objects.md)

[if →](if.md)

</div>
