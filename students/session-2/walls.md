# Limites do ecrã

<div class="pair" data-default data-title="Limites do ecrã">

Para que o player não consiga sair da área de jogo, precisamos de verificar se ele fica dentro do ecrã **antes** de o mover.

Antes de cada passo, calculamos onde o player vai estar, `player.x + xSpeed`, e perguntamos se esse sítio fica dentro do ecrã. Se fica (`true`), mexe. Se não fica (`false`), fica onde está.

![Antes de cada passo, o player calcula onde vai estar (player.x + xSpeed) e pergunta se fica dentro do ecrã: dá true duas vezes e mexe; junto à parede da direita dá false e fica onde está](../../img/guides/player-walls.gif)

```js
// esta linha não pode correr se isso fizer o player sair para os lados do ecrã
player.x = player.x + xSpeed;
```

<div class="note">

As perguntas já vêm prontas em cada objeto: `player.staysOnScreenX` e `player.staysOnScreenY`.

</div>

</div>

### Coordenada pretendida

<div class="step">

`player.x + xSpeed` **calcula** onde o player vai estar. Ainda **não o move**.

```js
player.x + xSpeed
```

<div class="note">

Repara na diferença:

- `player.x + xSpeed`: uma conta. O player não sai do sítio
- `player.x = player.x + xSpeed`: com `=`, guarda o resultado no `x`. Agora sim, o player mexe

Primeiro calculamos e perguntamos; só depois mexemos.

</div>

</div>

### Condição

<div class="step" data-title="Condição (if)">

As instruções `if` permitem que linhas de código corram apenas em determinadas condições.

```js
if (someConditionIsTrue) {
  doSomething();
}
```

<div class="note">

- entre `( )`: a condição, que dá `true` ou `false`
- entre `{ }`: o que corre, só se der `true`

Mais sobre o [`if`](../javascript/if.md).

</div>

</div>

<div class="step" data-title="Verifica a nova coordenada">

**Verifica a nova coordenada.** As funções `staysOnScreenX` e `staysOnScreenY` verificam se uma coordenada fica dentro da área de jogo. Como respondem `true` ou `false`, vão na condição, entre os `( )` do `if`.

```js
if («player.staysOnScreenX(player.x + xSpeed)») {
  doSomething();
}
```

<div class="note">

Assim calculas e verificas se a nova coordenada fica dentro da área de jogo **antes** de mover o player.

- `staysOnScreenX`: a coordenada X, para os lados
- `staysOnScreenY`: a coordenada Y, para cima e para baixo
- a função é do player, como o `player.isTouching`. Cada objeto tem a sua

A nova coordenada é onde o player **vai** estar: `player.x + xSpeed`.

As funções contam com a largura e a altura do player: não precisas de contas com as paredes.

Mais em [staysOnScreenX e staysOnScreenY](../reference/objects.md#staysonscreen).

</div>

</div>

### O que tens de fazer

<div class="step">

Uma condição para o X e outra para o Y.

```js {2,4-5,7}
player.move = function (xSpeed, ySpeed) {
  if (player.staysOnScreenX(player.x + xSpeed)) {
    player.x = player.x + xSpeed;
  }
  if (player.staysOnScreenY(player.y + ySpeed)) {
    player.y = player.y + ySpeed;
  }
};
```

<div class="note">

As duas linhas que já tinhas passam cada uma para dentro do seu `if`.

Assim, o player nunca chega a sair.

</div>

</div>

##### Experimenta

<div class="tryRow">

<div class="pixelHand" aria-hidden="true"></div>

<div class="live side" data-engine data-before="let speed = 6; let player;" data-after="Keyboard.onHold({ up: function () { player.move(0, -speed); }, down: function () { player.move(0, speed); }, left: function () { player.move(-speed, 0); }, right: function () { player.move(speed, 0); } });">

```js
let start = function () {
  player = Draw.square({ position: "center" });
  player.move = function (xSpeed, ySpeed) {
    if (player.staysOnScreenX(player.x + xSpeed)) {
      player.x = player.x + xSpeed;
    }
    player.y = player.y + ySpeed;
  };
};
```

</div>

</div>

<div class="tryText">

Carrega em ▶, clica no jogo e anda até às paredes: o player pára dos lados, mas sai por cima e por baixo.\
Escreve a condição que falta, com `staysOnScreenY`. Depois aplica a mesma lógica no teu código.

</div>

<details class="stuck">
<summary>Não funciona?</summary>

| Problema | Solução |
|---|---|
| O player não se mexe nada | O player começa dentro do ecrã? Usaste `+ xSpeed` e `+ ySpeed`? |
| O player sai na mesma | As linhas com `=` estão **dentro** do `if`? |
| Só pára nos lados, mas não em cima e em baixo | Falta o `if` com `player.staysOnScreenY` |

</details>

<div class="next">

[← Sessão 2](session.md)

[Inimigo →](bounce.md)

</div>
