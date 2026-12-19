# Mover o player

<div class="pair" data-default data-title="Mover o player">

Queremos mexer o player com as setas do teclado. O jogo não sabe o que é "mexer": temos de lhe ensinar, com uma função que muda o `x` e o `y` do player, e depois ligar cada seta a essa função.

<div class="note">

Quatro passos:

1. pôr o player num sítio do ecrã
2. uma variável para a velocidade
3. uma função que mexe o player
4. as setas chamam essa função

Passa o rato por cima de cada passo para veres a explicação.

</div>

</div>

### O ecrã

<div class="step">

Põe o player num canto, com `x` e `y`.

```js
player = Draw.square({ x: 0, y: 0, color: "blue" });
```

<div class="note">

O canto de cima à esquerda é `(0, 0)`.

- `x` cresce para a **direita**
- `y` cresce para **baixo**

Experimenta outros sítios. Ou deixa o jogo escolher:

```js
player = Draw.square({ position: "random", color: "blue" });
```

Cores, tamanhos e outras opções: [Draw](../reference/draw.md#opções).

</div>

</div>

### A velocidade

<div class="step">

Uma variável com os pixels que o player anda de cada vez.

```js
let speed = 4;
```

<div class="note">

Cria-a no **topo** do ficheiro, ao lado de `let player;`.

Depois usas `speed` em vez do número. Para mudar a velocidade, só mudas num sítio.

Mais sobre [variáveis](../javascript/variables.md).

</div>

</div>

### A função move

<div class="step">

Dá ao player uma função `move`.

Para andar, o player soma `xSpeed` ao seu `x`. Primeiro calcula onde vai estar, `player.x + xSpeed`; depois vai para lá, com `=`. Para voltar para trás, o `xSpeed` é negativo.

![O player calcula onde vai estar, player.x + xSpeed, e vai para lá com player.x = player.x + xSpeed; três passos para a direita, e depois três para trás com player.x = player.x + (-xSpeed)](../../img/guides/player-move.gif)

```js
player.move = function (xSpeed, ySpeed) {
  player.x = player.x + xSpeed;
  player.y = player.y + ySpeed;
};
```

<div class="note">

Escreve-a dentro do `start()`, logo a seguir a criares o player.

- `xSpeed`: quanto anda para os lados
- `ySpeed`: quanto anda para baixo

O novo `x` é o `x` de agora mais `xSpeed`.

Mais sobre [funções](../javascript/functions.md).

</div>

</div>

### As setas

<div class="step">

Cada seta chama `player.move`.

```js
Keyboard.onHold({
  left: function () { player.move(-speed, 0); },
  right: function () { player.move(speed, 0); }
});
```

<div class="note">

Falta `up` e `down`. Que números lhes dás?

Para a esquerda ou para **cima**, o número é **negativo**.

As setas não fazem nada? Clica uma vez no jogo.

Todas as teclas: [Keyboard](../reference/keyboard.md#nomes-das-teclas).

</div>

</div>

##### Experimenta

<div class="tryRow">

<div class="pixelHand" aria-hidden="true"></div>

<div class="live side" data-engine data-before="let speed = 4; let player; let start = function () { player = Draw.square({ position: &quot;center&quot;, color: &quot;blue&quot; }); player.move = function (xSpeed, ySpeed) { player.x = player.x + xSpeed; player.y = player.y + ySpeed; }; };">

```js
Keyboard.onHold({
  left: function () {
    player.move(-speed, 0);
  },
  right: function () {
    player.move(speed, 0);
  }
});
```

</div>

</div>

<div class="tryText">

Carrega em ▶, clica no jogo e usa as setas da esquerda e da direita.\
Junta as teclas `up` e `down`. Não te esqueças da **vírgula** entre uma tecla e a outra.\
Quando funcionar, faz o mesmo no teu `game.js`.

</div>

<details class="stuck">
<summary>Não funciona?</summary>

| Problema | Solução |
|---|---|
| O player sobe quando devia descer | Para **baixo**, o `y` aumenta |
| `speed is not defined` | Criaste `let speed` no topo? |
| As setas não fazem nada | Clica uma vez no jogo |

</details>

<div class="next">

[← Criar uma moeda](create-coin.md)

[Apanhar moedas →](coins.md)

</div>
