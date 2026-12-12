# Sessão 1 — Comandar

![Sessão 1: o que o jogo vai ter e o que vais aprender](../../img/guides/sessions-1.png)

<div class="goals" data-title="Objetivos da sessão">

No fim desta sessão vais ter um jogo em que:

- [ ] **moves o player** com as setas
- [ ] **apanhas moedas**
- [ ] **ganhas pontos**

Vais também aprender:

- [ ] o que é uma **variável**
- [ ] o que é um **objeto**
- [ ] como **dar ordens** ao jogo (funções)
- [ ] como dizer "**se** isto acontecer, faz aquilo"

</div>

<details id="o-codigo-de-inicio">
<summary>O código de início</summary>

O jogo já tem um quadrado azul. O código dele tem **3 partes**: experimenta-as aqui.

Podes mudar o código dos blocos. Carrega em **▶** (ou `Ctrl` + `Enter`) para correr. Por baixo de cada bloco tens a **consola** e o **jogo**.

No `game.js` há uma primeira linha, `/// <reference ...>`: ignora-a.

##### 1. Criar o jogo e as variáveis

Cria o ecrã e uma caixa vazia para o player.

<div class="live" data-section="1" data-label="Variáveis">

```js
/*  =========================================================================
    ------------------------- JS: DO ZERO AO JOGO! --------------------------
    =========================================================================  */

Game.createGame();   // creates the game: the screen where everything shows up




/*  ------------------------  DECLARE VARIABLES  ------------------------  */

let player;   // our main object, created in start()
```

</div>

- [`Game`](../reference/game.md): a **caixa de ferramentas** do jogo. Escreve `Game.` e o nome da ferramenta
- [`createGame()`](../reference/game.md#creategameopções): cria o **ecrã**
- `let player;`: uma **variável**, ainda vazia. O `start()` é que a enche

Para mudar uma variável, só `=`:

```js
let speed = 4;
speed = 8;
```

Mais em [variáveis](../javascript/variables.md).

##### 2. Declarar as funções

Diz o que o jogo faz. Ainda **não corre**.

<div class="live" data-section="2" data-label="Funções">

```js
/*  ------------------------  START FUNCTION  ------------------------  */

let start = function () {   // the place to create the objects
  player = Draw.square({ position: "center", color: "blue" });

};
/*  -------------------------------------------------------------------  */




/*  ------------------------  YOUR FUNCTIONS  ------------------------  */


/*  -------------------------------------------------------------------  */




/*  ------------------------  RUN FUNCTION  ------------------------  */
let run = function () {     // where you call your functions, to make them run 60 times per second


};
/*  -------------------------------------------------------------------  */
```

</div>

- `start()`: cria as tuas coisas, no início
- `run()`: corre **60 vezes por segundo**. Aqui ficam as regras. Está vazio
- [`Draw.square`](../reference/draw.md#squareopções): cria um **objeto**, um quadrado azul. Cada detalhe entre `{ }` é uma **opção**

Um objeto tem **propriedades**: `player.x`, `player.color`.

Mais em [funções](../javascript/functions.md) e [objetos](../javascript/objects.md).

##### 3. Chamar as funções

Põe tudo a correr. Sem estas linhas, **nada acontece**.

<div class="live" data-section="3" data-label="Chamar">

```js
/*  -------------------------  CALL FUNCTIONS  --------------------------  */

Keyboard.onHold({
  left: function () {

  },
  right: function () {

  }
});




/*  ------------------------- DONT CHANGE THIS ------------------------  */
Game.startGame(start);   // starts the game: runs start() and turns the game on
Game.onUpdate(run);      // runs run() 60 times per second
```

</div>

- [`Keyboard.onHold`](../reference/keyboard.md#onhold-tecla-função-): corre uma função **enquanto** a tecla está carregada
- [`startGame(start)`](../reference/game.md#startgamestart): corre o `start()` e liga o jogo
- [`onUpdate(run)`](../reference/game.md#onupdatefunção): corre o `run()` 60 vezes por segundo

**A tua primeira missão:** as funções das setas estão vazias. Põe o quadrado a mexer! Clica no jogo para ele ouvir as setas.

</details>

<details>
<summary>Estás perdido?</summary>

Abre o [editor](../../editor/index.html), muda o código e carrega em **▶ Correr** (ou `Ctrl` + `R`).

Se algo correr mal, aparece uma barra **vermelha** com a mensagem e a linha.

Em cada página, passa o rato por cima de um passo: a explicação aparece ao lado.

</details>

<details id="o-codigo-do-fim-da-sessao">
<summary>O código do fim da sessão</summary>

Não acabaste a sessão 1, ou o teu jogo não funciona? Podes começar a sessão 2 com este código: copia-o todo para o teu `game.js`.

```js
/*  =========================================================================
    ------------------------- JS: DO ZERO AO JOGO! --------------------------
    =========================================================================  */

Game.createGame();




/*  ------------------------  DECLARE VARIABLES  ------------------------  */

let speed = 4;
let player;
let coin;




/*  ------------------------  START FUNCTION  ------------------------  */
let start = function () {
  player = Draw.square({ position: "center", color: "blue" });
  player.move = function (xSpeed, ySpeed) {
    player.x = player.x + xSpeed;
    player.y = player.y + ySpeed;
  };

  coin = Draw.circle({ radius: 10, color: "yellow" });
};
/*  -------------------------------------------------------------------  */




/*  ------------------------  YOUR FUNCTIONS  ------------------------  */
let catchCoin = function () {
  if (player.isTouching(coin)) {
    player.addScore(1);
    coin.getNewPosition();
  }
};
/*  -------------------------------------------------------------------  */




/*  ------------------------  RUN FUNCTION  ------------------------  */
let run = function () {
  catchCoin();
};
/*  -------------------------------------------------------------------  */




/*  -------------------------  CALL FUNCTIONS  --------------------------  */
Keyboard.onHold({                                 
  up: function () { player.move(0, -speed); },
  down: function () { player.move(0, speed); },
  left: function () { player.move(-speed, 0); },
  right: function () { player.move(speed, 0); }
});




/*  ------------------------- DONT CHANGE THIS ------------------------  */
Game.startGame(start);
Game.onUpdate(run);
```

</details>

<div class="next">

[← if](../javascript/if.md)

[Mover o player com as setas →](arrows.md)

</div>
