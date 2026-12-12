# Variáveis

<div class="pair" data-default data-title="Variáveis">

Guardar um valor com um nome, para o usar e mudar depois.

<div class="note">

Ex.: a velocidade, o player, os pontos.

</div>

</div>

##### Criar

<div class="step" id="variaveis">

Uma caixa com um nome, onde guardas um valor.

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

Sem `let`: só `=`.

```js
speed = 8;
speed = speed + 1;
```

<div class="note">

Agora `speed` é 9.

`speed = speed + 1` lê-se: "o novo `speed` é o `speed` de agora mais 1".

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
