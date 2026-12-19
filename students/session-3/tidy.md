# Arruma o teu jogo

<div class="pair" data-default data-title="Arruma o teu jogo">

Antes de publicares o teu jogo, confirma que ele recomeça bem. Joga, perde de propósito e carrega no **Enter**: tem de voltar tudo ao início.

<div class="note">

Abre também as **dicas** (a lâmpada, no canto do jogo) e os **objetivos** (a taça): dizem-te o que falta e em que linha.

Se a lâmpada não aparece, não há dicas.

Se há uma caixa **vermelha**, começa por ela: com as setas `‹` `›` vês os erros todos, pela ordem em que os deves corrigir.

</div>

</div>

### Cria tudo dentro do `start()`

<div class="step">

O player, as moedas e o inimigo são criados **dentro** do `start()`. No topo fica só o `let` de cada um, e a lista vazia das moedas.

```js
let player;
let enemy;
let coins = newList();

let start = function () {
  player = Draw.image("img/sprites/pacman/2.png", { position: "center" });
  player.lives = 3;
  // ...
  enemy = Draw.square({ x: Game.width - 80, y: 50, color: "red" });
  enemy.speedX = 2;
  enemy.speedY = 2;

  loop(5, function () {
    coins.add(Draw.circle({ radius: 10, position: "random", color: "yellow" }));
  });
};
```

<div class="note">

`Game.restart()` apaga tudo e corre outra vez o `start()`. O que foi criado cá fora desaparece e não volta.

Tens mais do que um inimigo? Cada um precisa do seu `let` no topo.

</div>

</div>

### Recomeça com uma tecla

<div class="step">

Confirma que tens a tecla que recomeça, no mesmo `Keyboard.onHold` das setas.

```js {3-7}
Keyboard.onHold({
  // ... up, down, left, right ...
  enter: function () {
    if (Game.isGameOver) {
      Game.restart();
    }
  }
});
```

<div class="note">

O `Game.restart()` fica **entre** as `{ }` do `if`: assim, o Enter só recomeça depois do game over.

Deves ter um só `Keyboard.onHold` com as setas. Com dois, correm os dois, e o player anda ao dobro da velocidade.

</div>

</div>

### Repõe o que mudou

<div class="step">

Há alguma variável do topo que muda durante o jogo? Dá-lhe outra vez o valor do início, no `start()`.

```js {4}
let speed = 5;

let start = function () {
  speed = 5;
  // ...
};
```

<div class="note">

Por exemplo: se pões `speed = 0` quando o player perde, depois do Enter ele continua sem se mexer.

Sem `let` dentro do `start()`: a variável já existe, só lhe mudas o valor.

Se nenhuma variável muda, não precisas deste passo.

</div>

</div>

<details class="stuck">
<summary>Não funciona?</summary>

| Problema | Solução |
|---|---|
| O jogo abre já em GAME OVER | Há um `Game.gameOver(...)` fora das funções? Apaga-o |
| O inimigo desaparece depois do Enter | É criado **dentro** do `start()`? |
| O player não se mexe depois do Enter | Uma variável ficou com outro valor: repõe-na no `start()` |
| O player sai do ecrã | A linha que o move está **entre** as `{ }` do `if`? Vê [Limites do ecrã](../session-2/walls.md) |
| Uma função "não existe" | Está escrita dentro de outra? Põe-na ao lado das outras |
| Falta-te alguma parte da sessão 2 | [Limites do ecrã](../session-2/walls.md) · [Inimigo](../session-2/bounce.md) · [Game over](../session-2/game-over.md) |

</details>

<div class="next">

[← Uma imagem para o player](picture.md)

[Publicar o jogo →](publish.md)

</div>
