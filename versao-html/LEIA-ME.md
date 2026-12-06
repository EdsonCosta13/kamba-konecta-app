# Kamba Konecta — versão HTML, CSS e JavaScript puro

> Conectar pessoas, transformar comunidades.

Esta pasta é uma versão estática do site, feita só com **HTML, CSS e JavaScript puro**.
Não usa frameworks nem bibliotecas e não precisa de instalação, de servidor nem de `npm`.

## Como abrir

1. Abra esta pasta (`versao-html`).
2. Dê **duplo clique em `index.html`**. O site abre no navegador (Chrome, Edge, Firefox ou Safari).

Todas as páginas funcionam directamente a partir do disco (`file://`).
A ligação à internet só é usada para carregar as fontes (Poppins e Nunito Sans) do Google Fonts.
Sem internet, o site funciona na mesma, com as fontes do sistema.

## Experimentar

| O que testar                     | Como                                                                       |
| -------------------------------- | -------------------------------------------------------------------------- |
| Pesquisar e filtrar oportunidades | **Oportunidades**: pesquisa, província e causa (os filtros ficam no URL)  |
| Ver o detalhe de uma oportunidade | Clicar em qualquer cartão                                                 |
| Entrar (modo demonstração)        | **Entrar**: qualquer email válido e palavra-passe com 6 ou mais caracteres |
| Criar conta                       | **Criar conta**: escolher *Voluntário* ou *Organização*                   |
| Candidatar-se                     | No detalhe, **Quero participar** (pede sessão iniciada)                    |
| Painel do utilizador              | **O meu painel** (só com sessão iniciada)                                  |
| Terminar sessão                   | No painel, **Terminar sessão**                                            |

A sessão e as candidaturas ficam guardadas no `localStorage` do navegador.
Não há servidor, por isso nenhum dado sai do computador.

## Páginas

| Ficheiro               | Página                                            |
| ---------------------- | ------------------------------------------------- |
| `index.html`           | Início: hero, números, como funciona, causas, missão |
| `oportunidades.html`   | Lista com pesquisa e filtros                      |
| `oportunidade.html?id=…` | Detalhe da oportunidade e candidatura           |
| `sobre.html`           | Missão e valores                                  |
| `entrar.html`          | Iniciar sessão                                    |
| `registar.html`        | Criar conta (voluntário ou organização)           |
| `painel.html`          | Painel do utilizador (protegido)                  |
| `guia-de-estilo.html`  | Cores, tipografia e componentes                   |
| `404.html`             | Página não encontrada                             |

## Estrutura

```
versao-html/
  *.html                    uma página por ficheiro
  assets/
    css/
      main.css              tokens de design (cores, tipografia, espaçamento) e estilos base
      components.css        botões, etiquetas, cartões, campos, logótipo, cartão de oportunidade
      layout.css            cabeçalho, rodapé, layouts de autenticação e do painel, página 404
      pages.css             estilos específicos de cada página
    js/
      data.js               dados de demonstração (marca, causas, províncias, oportunidades)
      app.js                núcleo: ícones, formatação, sessão, cabeçalho/rodapé, componentes
      pages/*.js            lógica de cada página
    img/                    logótipos e ícones do site
```

Cada página HTML carrega `data.js`, `app.js` e o seu próprio script em `assets/js/pages/`.
O cabeçalho e o rodapé são gerados por `app.js`, para não estarem repetidos em todas as páginas.
