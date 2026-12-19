# JavaScript

<div class="pair" data-default data-title="JavaScript">

A própria linguagem: o que usas em todo o lado.

<div class="note">

Passa o rato por cima de cada exemplo para veres a explicação.

O que o jogo sabe fazer (`Game`, `Draw`, `Keyboard`...) está na [Documentação](../reference/documentation.md).

</div>

</div>

##### Palavras

<div class="step">

No código há palavras e símbolos com um significado especial.

```js
let greeting = "Hello World!";
let alive = true; // this is a comment
```

*Usamos `let` para guardar um valor e dar-lhe um nome; os comentários, para escrever notas para nós: o texto que estiver depois das barras vai ser ignorado.*

<div class="note">

- `let`: cria uma variável
- `function`: cria uma função
- `if`, `else`: se, senão
- `true`, `false`: verdadeiro, falso
- `//`: um comentário, uma nota que não corre

Não as podes usar como nomes. Escreve-as sempre em minúsculas.

Mais no [Glossário](glossary.md).

</div>

</div>

##### Uma instrução

<div class="step">

Uma ordem para o computador. Acaba com `;`.

```js
console.log(greeting);
```

*Esta instrução serve para imprimir o `greeting`.*

<div class="note">

O código corre de **cima para baixo**, uma instrução de cada vez.

`console.log` escreve na **Consola**, por baixo do código. Serve para veres o que se passa:

```js
console.log(player.x);
console.log("pontos:", player.score);
```

</div>

</div>

##### Blocos de código

<div class="step" id="blocos">

Várias instruções juntas, entre `{` e `}`.

```js
if (alive) {
  console.log(greeting);
}
```

<div class="note">

Cada `{` tem a sua `}`. A `}` fecha o último bloco que ficou aberto.

O código lá dentro anda 2 espaços para a direita: vês logo onde cada bloco começa e acaba.

**Faltou uma `}`?** O editor pinta de amarelo a `{` que ficou aberta.

| `{` | `}` |
| --- | --- |
| `AltGr + 7` ou `⌥ + ⇧ + 8` | `AltGr + 0` ou `⌥ + ⇧ + 9` |

</div>

</div>

##### Experimenta:

Carrega em ▶ para correres o código. O que o `console.log` escreve aparece na consola, por baixo.

<div class="mini below">

```js
let greeting = "Hello World!";
let alive = true;

if (alive) {
  console.log(greeting);
}
```

</div>

<div class="next">

[← Início](../game.md)

[Variáveis →](variables.md)

</div>
