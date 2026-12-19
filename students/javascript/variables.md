# Variáveis

<div class="pair" data-default data-title="Variáveis">

Guardar um valor com um nome, para que o possas usar facilmente.

Chamam-se variáveis porque em qualquer momento podes mudar o que está lá guardado.

<div class="note">

Ex.: a velocidade, o player, os pontos.

</div>

</div>

##### Criar

<div class="step" id="variaveis">

Para criares uma nova variável, escreve `let` e o nome; para guardares um valor, usa `=`.

```js
let speed = 4;
```

<div class="note">

- `let` cria a variável. Só se usa **uma vez**
- o nome não leva espaços nem acentos
- `=` guarda o valor da direita

Pode guardar um número, um texto (com aspas), `true` ou `false`, um objeto ou uma função.

</div>

</div>

##### Mudar

<div class="step">

Só usamos `let` para criar novas variáveis.

Se já criaste a variável, usa apenas o seu nome para consultar ou mudar o seu valor.

```js
speed = 8;
speed = speed + 1;
```

<div class="note">

Agora `speed` é 9.

`speed = speed + 1` lê-se: "o novo `speed` é o `speed` de agora mais 1".

</div>

</div>

##### Tipos de valor

<div class="step">

Uma variável pode guardar vários tipos de valor.

```js
let greeting = "Hello!";      // a string
let speed = 4;                // a number
let alive = true;             // a boolean
let player = { x: 0, y: 0 };  // an object
let jump = function () {      // a function
  player.y = player.y - 10;
};
```

<div class="note">

- **string**: um texto, entre aspas
- **número**: sem aspas, para fazer contas
- **booleano**: só `true` ou `false`, verdadeiro ou falso
- **objeto**: vários valores juntos, entre `{ }`. Mais em [Objetos](objects.md)
- **função**: instruções guardadas, que só correm quando a chamas

Sim, uma variável também pode guardar uma função! É o que vemos em [Funções](functions.md).

</div>

</div>

##### No topo do ficheiro

<div class="step">

Para usar em várias funções, cria no topo e dá o valor no `start()`.

```js
let player;

let start = function () {
  player = Draw.square({ color: "blue" });
};
```

<div class="note">

Uma variável criada **dentro** de uma função só existe lá dentro.

Criada **no topo**, fora das funções, todas a podem usar.

</div>

</div>

<div class="next">

[← JavaScript](javascript.md)

[Objetos →](objects.md)

</div>
