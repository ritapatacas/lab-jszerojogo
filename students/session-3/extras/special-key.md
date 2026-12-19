# Uma tecla especial

<div class="pair" data-default data-title="Uma tecla especial">

Enquanto carregas no espaço, o player anda mais depressa.

<div class="note">

As tuas setas usam a variável `speed`. Basta mudá-la.

</div>

</div>

### Faz a função

<div class="step">

**Se** o espaço estiver carregado, a velocidade é maior. **Se não**, volta ao normal.

```js
let useSpecialKey = function () {
  if (Keyboard.isPressed("space")) {
    speed = 10;
  } else {
    speed = 5;
  }
};
```

<div class="note">

No `else`, põe a velocidade que tens no topo.

Os nomes das outras teclas estão em [Keyboard](../../reference/keyboard.md#nomes-das-teclas).

</div>

</div>

### Chama-a no `run()`

<div class="step">

Assim, pergunta pela tecla a toda a hora.

```js
useSpecialKey();
```

<div class="note">

E se a tecla fizesse outra coisa? Com `player.size = 15;` e `player.size = 30;`, o player encolhe para escapar ao inimigo.

</div>

</div>

<details class="stuck">
<summary>Não funciona?</summary>

| Problema | Solução |
|---|---|
| Nada acontece | Chamaste `useSpecialKey()` no `run()`? Clica no jogo antes de carregares na tecla |
| O player fica sempre rápido | Falta o `else`, com a velocidade normal |
| A velocidade não muda | As setas usam `speed`, e não um número? |

</details>

<div class="next">

[← Extras](../extras.md)

</div>
