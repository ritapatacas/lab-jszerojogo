# JS: do Zero ao Jogo

<div class="panel notInEditor">

### Links

- [**Editor online**](../index.html): onde escreves e corres o teu jogo.
- [**Criar conta no GitHub**](https://github.com/signup): o site onde se guarda código (para o StackBlitz e o Codespaces).
- [**Stream**](config:stream): o ecrã do formador, em direto.

</div>
<h4 align="center">
Em três sessões vais construir um jogo teu, de raiz!</h4>

**O jogo pode ser personalizado à tua maneira, mas não vai fugir muito desta estrutura:**

<div class="carousel stack">
<div class="embed view" style="--cx: 551.5; --cy: 186.5; --w: 522;">
<iframe title="O jogo, em esquema (1 de 4)" loading="lazy" src="https://miro.com/app/live-embed/uXjVEDZyo7E=/?focusWidget=3458764693557651445&embedMode=view_only_without_ui&embedId=452467324053" scrolling="no" allow="fullscreen; clipboard-read; clipboard-write" allowfullscreen></iframe>
</div>
<div class="embed view" style="--cx: 575; --cy: 478; --w: 502;">
<iframe title="O jogo, em esquema (2 de 4)" loading="lazy" src="https://miro.com/app/live-embed/uXjVEDZyo7E=/?focusWidget=3458764693557651644&embedMode=view_only_without_ui&embedId=452467324053" scrolling="no" allow="fullscreen; clipboard-read; clipboard-write" allowfullscreen></iframe>
</div>
<div class="embed view" style="--cx: 575; --cy: 478; --w: 502;">
<iframe title="O jogo, em esquema (3 de 4)" loading="lazy" src="https://miro.com/app/live-embed/uXjVEDZyo7E=/?focusWidget=3458764693557651718&embedMode=view_only_without_ui&embedId=452467324053" scrolling="no" allow="fullscreen; clipboard-read; clipboard-write" allowfullscreen></iframe>
</div>
<div class="embed view" style="--cx: 709.5; --cy: 549.5; --w: 413;">
<iframe title="O jogo, em esquema (4 de 4)" loading="lazy" src="https://miro.com/app/live-embed/uXjVEDZyo7E=/?focusWidget=3458764693557651735&embedMode=view_only_without_ui&embedId=452467324053" scrolling="no" allow="fullscreen; clipboard-read; clipboard-write" allowfullscreen></iframe>
</div>
</div>


<div class="note">
<svg class="pixelHeart" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 7 6" width="14" height="12" fill="currentColor" shape-rendering="crispEdges"><path d="M1 0h1v1h-1zM2 0h1v1h-1zM4 0h1v1h-1zM5 0h1v1h-1zM0 1h1v1h-1zM2 1h1v1h-1zM3 1h1v1h-1zM4 1h1v1h-1zM5 1h1v1h-1zM6 1h1v1h-1zM0 2h1v1h-1zM1 2h1v1h-1zM2 2h1v1h-1zM3 2h1v1h-1zM4 2h1v1h-1zM5 2h1v1h-1zM6 2h1v1h-1zM1 3h1v1h-1zM2 3h1v1h-1zM3 3h1v1h-1zM4 3h1v1h-1zM5 3h1v1h-1zM2 4h1v1h-1zM3 4h1v1h-1zM4 4h1v1h-1zM3 5h1v1h-1z"/></svg> Curioso para jogar?

Joga [aqui](https://jszerojogo.vercel.app/demo/) um exemplo do jogo que vais programar!
</div>

Não te assustes! Não precisas de saber nada de programação: vamos aprender tudo pelo caminho! Em cada sessão tens um guia com tudo o que precisas.


#### Como vais trabalhar

<div class="step">

1. Segue o **guia** de cada sessão.
2. Muda o teu código no ficheiro `game.js` no [editor](../index.html).
3. No canto do jogo há dois botões: a taça tem os **objetivos**, para te guiar, e a lâmpada as **dicas**.
4. Quando vires mensagens a **vermelho**, verifica os erros no teu código e corrige-os logo, antes de continuares.

</div>

<details id="duvidas">
<summary>Dúvidas</summary>

Como trabalhar no editor:

1. Abre o [editor](../index.html). O código do ponto de partida já lá está.
2. Depois de cada alteração, carrega em **▶ Correr** (ou `Ctrl` + `R`). O jogo recomeça com o teu código.
3. Se algo correr mal, aparece uma caixa **vermelha** por baixo do jogo, com a mensagem, e a linha do problema fica marcada no teu código. Para ver o que o teu código escreve com `console.log`, abre a **Consola**, a tab por baixo do código.
4. Podes mudar as tabs **Jogo**, **Documentação** e **Ecrã** de sítio: arrasta uma para o painel do editor, para baixo do código, ou para a barra de cima, que a abre numa janela à parte (para a trazeres de volta, fecha essa janela). Se tirares todas do painel direito, ficas com um só painel. Também podes escolher o sítio com o botão direito do rato em cima da tab.
5. O código fica guardado neste browser. No menu **Ficheiro** (o botão azul), carrega em **Guardar** para o guardares também no teu computador: no Chrome e no Edge, escolhes uma pasta uma vez e, a partir daí, o editor também guarda sozinho lá de 10 em 10 minutos. Na próxima sessão podes estar noutro computador: no fim de cada sessão, põe o teu `game.js` no **Google Drive** ou no **Classroom**, e na sessão seguinte descarrega-o e abre-o no editor com **Ficheiro → Abrir**.


<details>
<summary>Editores alternativos</summary>

#### 1. StackBlitz

Um editor que corre todo no browser: não precisas de instalar nada. O código fica à esquerda e o jogo à direita.

1. **Abre o jogo no [StackBlitz](https://stackblitz.com/github/ritapatacas/lab-jszerojogo-start?startScript=dev&file=game.js)**. Espera um pouco: o jogo arranca sozinho, com o `game.js` aberto.
2. **Vê o jogo:** depois de cada alteração, **grava** (`Ctrl` + `S`) e o jogo recomeça.
3. **Guarda o teu jogo:** entra com a tua conta (podes usar a do GitHub) e carrega em **Fork**, em cima à esquerda. Fica uma cópia tua, que podes voltar a abrir noutro dia.

> Se ficar parado em "Cloning repo from GitHub", recarrega a página.


#### 2. Codespaces

Este é um editor do **GitHub**, um site onde se guarda código. Cada projeto é um **repositório**: uma pasta online, com o histórico de todas as alterações. 

O Codespaces liga-se ao teu repositório.

1. Abre o template no [GitHub](https://github.com/ritapatacas/lab-jszerojogo-start) e **cria o teu repositório** (só uma vez): carrega no botão verde **Use this template** → **Create a new repository**, dá-lhe o nome `melhor-jogo-de-sempre` e carrega em **Create repository**.
2. **Abre-o no Codespaces:** no teu repositório, carrega em **Code** → **Codespaces** → **Create codespace on main**. Espera um pouco: abre-se o VS Code, com o `game.js` aberto.
3. **Vê o jogo:** na lista de ficheiros, à esquerda, clica com o botão direito em `index.html` e escolhe **Show Preview**. O jogo abre num separador novo do browser. Depois de cada alteração, **grava** (`Ctrl` + `S`) e o jogo recomeça nesse separador.
4. **Guarda no GitHub:** carrega no ícone **Source Control** (o terceiro, à esquerda) e depois em **Commit**.


> Na próxima sessão, em qualquer computador, entra em <https://github.com/codespaces> e abre o codespace do teu repositório.

</details>

</details>

<div class="note">

**Lembra-te!**

- O teu código fica guardado no ficheiro **`game.js`**.
- **No fim de cada sessão**, faz upload do ficheiro no **Google Drive**!

</div>

<div class="next right">

[JavaScript →](javascript/javascript.md)

</div>
