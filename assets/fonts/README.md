# Fontes

Arquivos `.woff2` servidos pelo próprio site, para o layout não depender do
CDN do Google Fonts (bloqueios, queda de rede ou lentidão deixariam a página
com a fonte de fallback).

Declarações `@font-face`: [`fonts.css`](../../fonts.css), na raiz do projeto.

| Família    | Pesos     | Uso no site            |
| ---------- | --------- | ---------------------- |
| Bebas Neue | 400       | rótulos e títulos      |
| Fira Sans  | 400, 600, 700 | texto corrido      |
| Roboto     | 500, 700  | botões e chips         |
| Vidaloka   | 400       | nome e títulos grandes |

Somente os subsets `latin` e `latin-ext` foram mantidos — são os que cobrem o
português. Os nomes seguem `familia-peso-subset.woff2`; a Roboto vem de um
único arquivo variável por subset, por isso não tem peso no nome.

Todas são distribuídas sob a SIL Open Font License 1.1:

- Bebas Neue — <https://fonts.google.com/specimen/Bebas+Neue>
- Fira Sans — <https://fonts.google.com/specimen/Fira+Sans>
- Roboto — <https://fonts.google.com/specimen/Roboto>
- Vidaloka — <https://fonts.google.com/specimen/Vidaloka>

Para atualizar, baixe o CSS em
`https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Fira+Sans:wght@400;600;700&family=Roboto:wght@500;700&family=Vidaloka&display=swap`
e substitua os arquivos e as regras de `fonts.css`.
