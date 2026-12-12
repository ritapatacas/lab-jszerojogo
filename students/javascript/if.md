# if

<div class="pair" data-default data-title="if">

Uma linha que só corre se uma pergunta der `true`.

<div class="note">

É assim que o jogo decide: se toca na moeda, se sai do ecrã...

</div>

</div>

##### Se

<div class="step">

Uma pergunta de **sim ou não**. Se for sim, corre o bloco.

```js
if (player.isTouching(coin)) {
  coin.getNewPosition();
}
```

<div class="note">

- entre `( )`: a pergunta, que dá `true` ou `false`
- entre `{ }`: o que acontece se for `true`

</div>

</div>

##### Senão

<div class="step">

Com `else`: o que acontece se for não.

```js
if (player.score >= 10) {
  Game.gameOver("GANHASTE!");
} else {
  coin.getNewPosition();
}
```

<div class="note">

Só um dos dois blocos corre.

</div>

</div>

##### Comparar

<div class="step">

Dá `true` ou `false`.

```js
if (player.x < 0) {
  player.x = 0;
}
```

<div class="note">

| Sinal | Quer dizer |
|---|---|
| `<` | menor |
| `>` | maior |
| `<=`, `>=` | menor ou igual, maior ou igual |
| `===` | igual (três `=`) |
| `!` | não |
| `&&` | e: as duas têm de ser `true` |
| `\|\|` | ou: basta uma ser `true` |

```js
if (player.x >= 0 && player.x <= 100) {
  // between 0 and 100
}
```

</div>

</div>

<div class="next">

[← Funções](functions.md)

[Sessão 1 →](../session-1/session.md)

[Documentação →](../reference/documentation.md)

</div>
