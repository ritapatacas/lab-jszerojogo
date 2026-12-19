# Muda o aspeto

<div class="pair" data-default data-title="Muda o aspeto">

Outras cores, outros tamanhos, outras formas: o jogo funciona da mesma maneira, mas fica com a tua cara.

<div class="note">

Se preferires imagens, vai a [Adiciona imagens](../picture.md).

</div>

</div>

### Cores e tamanhos

<div class="step">

No `start()`, muda as opções de cada coisa que crias.

```js
enemy = Draw.square({ x: Game.width - 80, y: 50, size: 50, color: "#ff8800" });
```

<div class="note">

As cores podem ser nomes, como `"pink"`, ou códigos, como `"#ff8800"`.

O quadrado usa `size`. O círculo usa `radius`.

As opções todas estão em [Draw](../../reference/draw.md#opções).

</div>

</div>

### Outra forma

<div class="step">

Troca a função que desenha. O nome da variável fica igual.

```js
enemy = Draw.triangle({ x: Game.width - 80, y: 50, width: 40, height: 40, color: "red" });
```

<div class="note">

O triângulo e o retângulo usam `width` e `height`.

Como a variável continua a chamar-se `enemy`, as tuas funções não mudam.

</div>

</div>

### O tamanho do ecrã

<div class="step">

O jogo ocupa o espaço todo. Se quiseres, dá-lhe um tamanho teu, na primeira linha.

```js
Game.createGame({ width: 800, height: 500 });
```

<div class="note">

É a mesma linha que já tens: não faças um segundo `Game.createGame`.

</div>

</div>

<details class="stuck">
<summary>Não funciona?</summary>

| Problema | Solução |
|---|---|
| A forma não muda de tamanho | O círculo usa `radius`, o quadrado `size`, o triângulo e o retângulo `width` e `height` |
| Apaguei as velocidades sem querer | `enemy.speedX` e `enemy.speedY` ficam a seguir à linha que cria o inimigo |

</details>

<div class="next">

[← Extras](../extras.md)

</div>
