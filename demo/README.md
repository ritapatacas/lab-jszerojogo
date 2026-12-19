# Demos do jogo

Versões públicas: [https://jszerojogo.vercel.app/demo/](https://jszerojogo.vercel.app/demo/)

## Correr a demo localmente

Na raiz do repositório, inicia um servidor HTTP:

```sh
python3 -m http.server 8000
```

Abre [http://localhost:8000/site/demo/](http://localhost:8000/site/demo/). A página inicial escolhe automaticamente a versão desktop ou mobile. Também podes abrir diretamente `/site/demo/1/`, `/site/demo/2/`, `/site/demo/3/`, `/site/demo/2px1/` ou `/site/demo/1px1p/`. Para o site/app principal, abre [http://localhost:8000/site/](http://localhost:8000/site/); as instruções estão no README da raiz.

## Versões

- [`/demo`](https://jszerojogo.vercel.app/demo/) — demonstração completa; deteta automaticamente se o dispositivo é desktop ou mobile e encaminha para a versão adequada.
- [`/demo/1`](https://jszerojogo.vercel.app/demo/1/) — sessão 1: jogador e inimigo representados por quadrados; moedas circulares amarelas.
- [`/demo/2`](https://jszerojogo.vercel.app/demo/2/) — sessão 2: sprites animados, moedas e colisão com o inimigo.
- [`/demo/3`](https://jszerojogo.vercel.app/demo/3/) — sessão 3: jogo com sprites, várias moedas, vidas e fundo sky.
- [`/demo/2px1`](https://jszerojogo.vercel.app/demo/2px1/) — dois jogadores contra um jogador, com sprites e controlos para cada lado.
- [`/demo/1px1p`](https://jszerojogo.vercel.app/demo/1px1p/) — um jogador contra um jogador, com sprites e controlos para cada lado.

## Ficheiros

As demos estão em `site/demo/` e vão para o ar com o site (`./publish.sh site`): no GitHub Pages e no Vercel (projeto `jszerojogo`, ligado ao repositório público). `lib/` tem a biblioteca, as imagens e a janela das versões; `full/` tem o jogo da demonstração completa.

## Desktop e mobile

As rotas `/demo/desktop/` e `/demo/mobile/` permitem abrir diretamente cada apresentação. A rota principal escolhe automaticamente a versão apropriada ao dispositivo.
