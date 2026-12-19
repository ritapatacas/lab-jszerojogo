# Bibliotecas de reserva

Cópias locais das bibliotecas que o editor e a documentação vão buscar a um CDN.
A ordem é: jsDelivr → unpkg → esta pasta. Só são usadas se os dois CDNs falharem.

| Pasta | Pacote | Versão | Usado em |
| --- | --- | --- | --- |
| `marked/` | marked (`lib/marked.umd.js`) | 15.0.12 | `students/index.html` |
| `mermaid/` | mermaid (`dist/mermaid.min.js`) | 11.17.2 | `students/index.html` |
| `monaco/min/vs/` | monaco-editor (`min/vs`) | 0.52.2 | `tumo-monaco.js` |
| `silkscreen/` | @fontsource/silkscreen (`400.css` + `files/`) | 5.3.1 | `index.html`, `students/index.html` |

O Monaco está reduzido ao necessário para JavaScript: sem as traduções (`nls.messages.*`), sem as linguagens
`css`, `html` e `json`, e em `basic-languages/` só `javascript` e `typescript`.

Para mudar de versão: muda o número nos endereços dos CDNs e substitui a pasta correspondente pelo pacote novo
(`https://registry.npmjs.org/<pacote>/-/<pacote>-<versão>.tgz`).
