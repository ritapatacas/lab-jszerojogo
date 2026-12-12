# JavaScript

<div class="pair" data-default data-title="JavaScript">

A própria linguagem: o que usas em todo o lado.

<div class="note">

Passa o rato por cima de cada exemplo para veres a explicação.

O que o jogo sabe fazer (`Game`, `Draw`, `Keyboard`...) está na [Documentação](../reference/documentation.md).

</div>

</div>

## Instruções

##### Hello World!

A primeira coisa que se faz numa linguagem nova: pôr o computador a dizer olá. Carrega em **▶** e vê a mensagem na **consola**, à direita. Depois muda o texto entre aspas e corre outra vez.

<div class="mini">

```js
console.log("Hello World!");
```

</div>

##### Uma instrução

<div class="step">

Uma ordem para o computador. Acaba com `;`.

```js
console.log("Olá!");
```

<div class="note">

O código corre de **cima para baixo**, uma instrução de cada vez.

`console.log` escreve na **Consola**, por baixo do código. Serve para veres o que se passa:

```js
console.log(player.x);
console.log("pontos:", player.score);
```

</div>

</div>

##### Blocos `{ }`

<div class="step" id="blocos">

Várias instruções juntas, entre `{` e `}`.

```js
let catchCoin = function () {
  if (player.isTouching(coin)) {
    coin.getNewPosition();
  }
};
```

<div class="note">

Cada `{` tem a sua `}`. A `}` fecha o último bloco que ficou aberto: primeiro o do `if`, depois o da função.

O código lá dentro anda 2 espaços para a direita: vês logo onde cada bloco começa e acaba.

**Faltou uma `}`?** O editor pinta de amarelo a `{` que ficou aberta.

| Teclado | `{` | `}` |
| --- | --- | --- |
| Windows (português) | `AltGr` + `7` | `AltGr` + `0` |
| Mac (português) | `⌥ Option` + `⇧ Shift` + `8` | `⌥ Option` + `⇧ Shift` + `9` |
| Inglês (EUA) | `⇧ Shift` + `[` | `⇧ Shift` + `]` |

</div>

</div>

##### Palavras da linguagem

<div class="step">

Palavras com um significado especial.

```js
let speed = 4;
let alive = true;
```

<div class="note">

- `let`: cria uma variável
- `function`: cria uma função
- `if`, `else`: se, senão
- `true`, `false`: verdadeiro, falso

Não as podes usar como nomes. Escreve-as sempre em minúsculas.

</div>

</div>

##### Comentários

<div class="step">

Notas para quem lê. Não correm.

```js
let speed = 4;   // pixels per step
```

<div class="note">

Tudo o que está depois de `//`, até ao fim da linha, é ignorado.

</div>

</div>

<div class="next">

[← Início](../game.md)

[Variáveis →](variables.md)

</div>
