# Glossário

As palavras e os símbolos com um significado especial em JavaScript. Não os podes usar como nomes, e as palavras escrevem-se sempre em minúsculas.

##### `let`

Cria uma **variável**: uma caixa com um nome, onde guardas um valor (um número, um texto, `true` ou `false`...). Só usas o `let` uma vez, quando a crias; depois, para mudar o valor, basta o `=`.

```js
let speed = 4;
speed = 8;
```

Mais em [Variáveis](variables.md).

##### `function`

Cria uma **função**: uma receita, um conjunto de instruções com um nome. A função não corre quando a escreves: só corre quando a **chamas**, com o nome e `()`.

```js
let jump = function () {
  player.moveUp();
};

jump();
```

Mais em [Funções](functions.md).

##### `if` e `else`

**Se** e **senão**. O código entre as `{ }` do `if` só corre se a condição for verdadeira (`true`); o do `else` corre quando é falsa (`false`).

```js
if (alive) {
  console.log("Ainda estás vivo!");
} else {
  console.log("Game over");
}
```

Mais em [if](if.md).

##### `//`

Um **comentário**: uma nota para quem lê o código. Tudo o que está depois das duas barras, até ao fim da linha, é ignorado: não corre.

```js
let speed = 4; // pixels per step
```

##### `console.log`

Escreve na **Consola**, por baixo do código. Serve para veres o que se passa no teu programa: o valor de uma variável, ou se uma parte do código chegou a correr.

```js
console.log(greeting);
console.log("pontos:", player.score);
```

<div class="next">

[← Extras](extras.md)

[Documentação →](../reference/documentation.md)

</div>
