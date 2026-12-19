# Os pontos num texto

<div class="pair" data-default data-title="Os pontos num texto">

Mostra os pontos num texto teu: maior, de outra cor, noutro sítio do ecrã.

<div class="note">

Os pontos do canto continuam lá.

</div>

</div>

### Cria o texto

<div class="step">

No topo, uma variável.

```js
let label;
```

No `start()`, o texto:

```js
label = Draw.text("Pontos: 0", { x: 20, y: 60, size: 24, color: "yellow" });
```

</div>

### Atualiza-o

<div class="step">

No `run()`, muda as palavras do texto.

```js {3}
let run = function () {
  // ...
  label.text = "Pontos: " + player.score;
};
```

<div class="note">

O `+` junta texto e um número: `"Pontos: " + player.score` dá `"Pontos: 3"`.

Deixa um espaço antes da última aspa, para o número não ficar colado.

Mais em [Draw.text](../../reference/draw.md#texttexto-opções).

</div>

</div>

<details class="stuck">
<summary>Não funciona?</summary>

| Problema | Solução |
|---|---|
| O texto fica sempre em 0 | A linha do `label.text` está no `run()`? |
| O texto não aparece | Tem a cor do fundo? O `x` e o `y` ficam dentro do ecrã? |

</details>

<div class="next">

[← Extras](../extras.md)

</div>
