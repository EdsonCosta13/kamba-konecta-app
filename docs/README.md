# Kamba Konecta — Fase 2: Conceção e Design (Design de Conteúdo e Interface)

> Conectar pessoas, transformar comunidades.

Este documento descreve a arquitectura da informação, o design visual e a especificação de média e interactividade da plataforma **Kamba Konecta**. O conteúdo baseia-se no que está implementado no projecto; os elementos ainda não implementados estão marcados como *(previsto)*.

**Índice**

- [2.1. Arquitectura da Informação e Estrutura de Navegação](#21-arquitectura-da-informação-e-estrutura-de-navegação)
- [2.2. Design Visual, UI/UX e Storyboarding](#22-design-visual-uiux-e-storyboarding)
- [2.3. Especificação de Média e Interactividade](#23-especificação-de-média-e-interactividade)

---

## 2.1. Arquitectura da Informação e Estrutura de Navegação

### Organização dos conteúdos

A Kamba Konecta organiza a informação à volta de um elemento central, a **oportunidade de voluntariado**, e de dois perfis de utilizador: o **voluntário**, que procura e se candidata, e a **organização**, que publica e acompanha. Cada oportunidade é classificada segundo três eixos:

- **Causa:** Educação, Saúde, Ambiente, Inclusão social, Cultura e desporto, Apoio comunitário.
- **Localização:** província e município.
- **Compromisso:** pontual ou recorrente.

São os mesmos eixos que o utilizador usa para pesquisar e filtrar. Por isso a classificação mantém-se igual na página inicial, na listagem e no detalhe.

### Mapa do site

```
Kamba Konecta
├── Início (/)                                   [público]
│   ├── Hero: fotografias de fundo + pesquisa    → Oportunidades filtradas
│   │   Onde (província) · Quando (mês) · O quê (causa) + atalhos por província
│   ├── Os teus benefícios (4)
│   ├── Confiança: a comunidade em números + fontes dos dados e vídeos
│   ├── Histórias reais (4 vídeos em cartões)    → vídeo por cima da página; Histórias
│   ├── Mosaico: 6 causas + 6 províncias         → Oportunidades filtradas
│   ├── Como funciona (3 passos)                 → âncora /#como-funciona
│   ├── Oportunidades em destaque (carrossel, 6) → Detalhe
│   ├── O voluntariado em números (3 destaques)  → Impacto
│   ├── Missão e valores
│   └── Chamada final para registo
├── Oportunidades (/oportunidades)               [público]
│   ├── Pesquisa · Província · Mês · Causa  (?q=&provincia=&mes=&categoria=)
│   └── Detalhe (/oportunidades/:id)
│       └── "Quero participar" → candidatura
├── Impacto (/impacto)                         [público]
│   ├── Número-herói + mundo: 3 gráficos (região, tipo, sexo)
│   ├── Angola: indicadores, 4 gráficos, resposta à cólera
│   ├── Lei do voluntariado (linha do tempo + vídeo)
│   └── Sobre os dados e fontes
├── Histórias (/historias)                       [público]
│   ├── Vídeos (#videos)
│   ├── Galeria com vista ampliada (#galeria)
│   └── Créditos das imagens
├── Sobre nós (/sobre)                           [público]
├── Entrar (/entrar)                             [só visitantes sem sessão]
├── Criar conta (/registar)                      [só visitantes sem sessão]
│   └── Voluntário | Organização (?tipo=organizacao)
├── O meu painel (/painel)                       [exige sessão]
│   ├── Indicadores pessoais
│   ├── Próximas actividades
│   └── Recomendadas para ti
├── Guia de estilo (/guia-de-estilo)             [interno, não indexado]
└── Páginas de erro 404 / 500                    [sistema]
```

### Hierarquia das secções

A estrutura tem três níveis:

1. **Nível global:** Início, Oportunidades, Impacto, Histórias, Sobre nós e as acções de conta (Entrar / Quero ser voluntário ou, com sessão iniciada, O meu painel).
2. **Nível de listagem / área pessoal:** lista de oportunidades e painel.
3. **Nível de conteúdo:** detalhe da oportunidade, que é o destino final de quase todos os percursos.

A partir da página inicial, qualquer candidatura fica a **no máximo três cliques**.

### Sistemas de navegação

| Sistema | Onde aparece | Função |
|---|---|---|
| Cabeçalho fixo | Páginas públicas | Cinco secções principais e botões de conta. Abaixo de 960 px passa a menu "hambúrguer". Na página inicial fica transparente por cima da fotografia do hero, com o logótipo em branco. |
| Pesquisa rápida | Hero da página inicial | Onde, Quando e O quê, como num site de viagens. Leva à lista já filtrada; é um formulário normal, por isso funciona mesmo sem JavaScript. |
| Rodapé | Páginas públicas | Atalhos secundários: como funciona, impacto, histórias, registar organização, criar conta, guia de estilo, contactos e redes sociais. |
| Barra lateral do painel | Área autenticada | Visão geral, Oportunidades, Sobre nós e o convite "Registar organização". Em telemóvel passa a barra horizontal. |
| Navegação contextual | Dentro do conteúdo | Cartão → detalhe; causa ou província do mosaico → lista filtrada; "← Todas as oportunidades". |
| Pesquisa e filtros | /oportunidades | O estado fica no URL: a pesquisa pode ser partilhada e o botão "voltar" do navegador funciona. |

### Modelos de página (layouts)

- **Padrão:** cabeçalho, conteúdo e rodapé.
- **Autenticação:** painel de marca e formulário, sem menu, para reduzir distracções.
- **Painel:** barra lateral e barra superior com o nome do utilizador e "Terminar sessão".

### Regras de acesso

- Quem abre /painel sem sessão é enviado para /entrar.
- Depois de entrar, o utilizador volta à página onde estava, pelo parâmetro `?redirect=`. Só são aceites caminhos internos.
- Quem já tem sessão e abre /entrar ou /registar é levado para o painel.

### Fluxo principal: voluntário

```
[Início]
   │  pesquisa do hero · cartão em destaque · causa ou província do mosaico
   ▼
[Oportunidades] ◄── pesquisa / província / causa (lista actualiza sem recarregar)
   │  toca num cartão
   ▼
[Detalhe da oportunidade]
   │  "Quero participar"
   ▼
Tem sessão? ── não ──► [Entrar] ── sessão válida ──┐
   │ sim                                            │ regressa ao detalhe
   ▼                                                │
"Candidatura enviada!" ◄────────────────────────────┘
   │
   ▼
[O meu painel] ── "Explorar oportunidades" ──► [Oportunidades]  (novo ciclo)
```

### Fluxo secundário: organização

```
[Início] "Registar organização"  ─┐
[Rodapé] "Registar organização"  ─┼─► [Criar conta] (perfil Organização já seleccionado)
[Painel] "Tens uma organização?" ─┘          │
                                             ▼
                      [Painel da organização]: oportunidades publicadas,
                       voluntários inscritos, horas doadas
                                             │
                                             ▼
                      Publicar nova oportunidade (previsto)
```

---

## 2.2. Design Visual, UI/UX e Storyboarding

### Conceito visual

"Kamba" quer dizer amigo. A interface quer transmitir proximidade, confiança e acção:

- **Verdes:** crescimento e esperança.
- **Âmbar:** calor humano e apelo à acção.
- **Fundo creme em vez de branco puro:** um ambiente mais acolhedor.
- **Arcos concêntricos âmbar e verde-azulado:** vêm do logótipo e repetem-se como elemento gráfico no ecrã de autenticação e no rodapé.

### Paleta de cores

| Cor | Hex | Papel | Utilização | Contraste |
|---|---|---|---|---|
| Verde floresta | `#205B43` | Principal | Marca, títulos, botão primário, rodapé | Branco sobre verde: 7,96:1 (AAA) |
| Verde-azulado | `#348477` | Secundária | Ligações, etiquetas, botão secundário | — |
| Âmbar | `#E6A23C` | Destaque | Botões de acção ("Quero participar"), foco do teclado | Carvão sobre âmbar: 6,02:1 (AA) |
| Verde muito claro | `#E7EFE8` | Fundo de apoio | Secções alternadas, realce de menus | — |
| Branco quente | `#F7F5EF` | Fundo principal | Fundo geral | Carvão sobre creme: 12,07:1 (AAA) |
| Carvão | `#26332E` | Texto | Texto corrido, texto sobre âmbar | — |

Regras de aplicação:

- Nunca se põe texto branco sobre âmbar, porque o contraste é só 2,19:1.
- Os componentes não usam as cores directamente. Usam **tokens semânticos** (`--color-primary`, `--color-accent`, `--color-on-accent`…) definidos num único ficheiro, `main.css`.
- Cada causa recebe um dos três tons da marca, para não acrescentar cores novas:
  - Saúde e Ambiente: verde floresta.
  - Educação e Apoio comunitário: verde-azulado.
  - Inclusão e Cultura: âmbar.

### Tipografia

| Fonte | Pesos | Uso | Porquê |
|---|---|---|---|
| Poppins | 500, 600, 700 | Títulos, botões, menus | Geométrica e amigável, com forte presença |
| Nunito Sans | 400, 600, 700 | Texto corrido, formulários | Formas arredondadas, muito legível em ecrãs pequenos |

- **Escala:** de 13 px a cerca de 54 px. Os títulos H1 e H2 são fluidos (`clamp()`) e adaptam-se à largura do ecrã.
- **Texto corrido:** 16 px, entrelinha 1,6.
- **Sem internet:** usam-se as fontes do sistema.

### Grelha, espaçamento e forma

- Contentor com largura máxima de 1180 px.
- Escala de espaçamento de 4 a 96 px.
- Cantos arredondados de 8 a 28 px; botões em forma de "pílula".
- Sombras suaves com tom esverdeado.
- Os cartões organizam-se numa grelha automática: 1 coluna no telemóvel, 2 no tablet, 3 no computador.
- Pontos de quebra: 768 px e 960 px.

### Biblioteca de componentes

Todos estão documentados na página viva `/guia-de-estilo`:

- **Botão:** 6 variantes (primário, secundário, destaque, contorno, discreto, claro), 3 tamanhos, estados "a carregar" e "desactivado".
- **Etiqueta:** 4 tons.
- **Cartão.**
- **Campo de texto:** com rótulo, dica e mensagem de erro.
- **Lista de selecção.**
- **Cartão de oportunidade.**
- **Cartão de indicador.**
- **Ícones:** cerca de 30, em SVG de traço.

### Layout dos ecrãs principais (wireframes)

**Início**

```
┌──────────────────────────────────────────────────────┐
│╭────────────────────────────────────────────────────╮│
││ LOGO  Início Oportunidades ...  [Entrar] [Quero..] ││ <- cabeçalho transparente
││       (fotografias de fundo que se sucedem)        ││
││    VOLUNTARIADO EM ANGOLA EM QUE PODES CONFIAR     ││
││  Conectar pessoas... Acções verificadas, perto.    ││
││ ( Onde        | Quando       | O quê         (Q) ) ││ <- pesquisa
││  (Luanda) (Benguela) (Huambo) ... (Todas)     [||] ││
│╰────────────────────────────────────────────────────╯│
├──────────────────────────────────────────────────────┤
│ Os teus benefícios  (v) verificadas  (i) apoio  ...  │
│ [AM JK NS 1 240 voluntários]  DADOS DE: ONU, CAF ... │
├──────────────────────────────────────────────────────┤
│ HISTÓRIAS REAIS   ┌────┐ ┌────┐ ┌────┐ ┌────┐        │
│                   │ >  │ │ >  │ │ >  │ │ >  │ vídeos │
│                   └────┘ └────┘ └────┘ └────┘        │
│ CAUSAS E PROVÍNCIAS (mosaico)                        │
│   ┌────────┐┌────┐┌────┐┌────────┐                   │
│   │Educação││LDA ││Saú.││Ambiente│ ...               │
│   └────────┘└────┘└────┘└────────┘                   │
├──────────────────────────────────────────────────────┤
│ COMO FUNCIONA   (1) Perfil  (2) Causa  (3) Impacto   │
│ EM DESTAQUE  [cartão] [cartão] [cartão]   (<) (>)    │
│ NÚMEROS  |  MISSÃO E VALORES  |  CHAMADA FINAL       │
├──────────────────────────────────────────────────────┤
│ RODAPÉ: marca, contactos, ligações, redes sociais    │
└──────────────────────────────────────────────────────┘
```

**Oportunidades**

```
┌──────────────────────────────────────────────────────┐
│ CABEÇALHO                                            │
├──────────────────────────────────────────────────────┤
│ Encontra onde o teu tempo faz falta                  │
│ [ Pesquisar por título, organização... ] [Província] │
│ (Todas) (Educação) (Saúde) (Ambiente) (Inclusão) ... │
├──────────────────────────────────────────────────────┤
│ 8 oportunidades encontradas      [x Limpar filtros]  │
│ ┌──────────────┐ ┌──────────────┐ ┌──────────────┐   │
│ │ faixa causa  │ │              │ │              │   │
│ │ [tag] [tag]  │ │    cartão    │ │    cartão    │   │
│ │ Título       │ │              │ │              │   │
│ │ data · local │ │              │ │              │   │
│ │ org · vagas  │ │              │ │              │   │
│ │ ######----   │ │              │ │              │   │
│ └──────────────┘ └──────────────┘ └──────────────┘   │
└──────────────────────────────────────────────────────┘
```

**Detalhe da oportunidade** (no telemóvel, o cartão lateral passa para baixo do texto)

```
┌──────────────────────────────────────────────────────┐
│ <- Todas as oportunidades       (faixa na cor causa) │
│ [Ambiente] [Pontual]                                 │
│ Limpeza da praia da Ilha de Luanda                   │
│ Organizado por ...                                   │
├────────────────────────────────┬─────────────────────┤
│ Sobre a oportunidade           │ Data                │
│ Resumo e descrição...          │ Horário             │
│                                │ Local               │
│ O que precisas                 │ Vagas: 12 de 30     │
│  v requisito 1                 │ ########------      │
│  v requisito 2                 │                     │
│                                │ [Quero participar]  │
│ [cartão da organização]        │                     │
└────────────────────────────────┴─────────────────────┘
```

**Criar conta / Entrar** (no telemóvel, o painel verde fica no topo)

```
┌───────────────────┬──────────────────────────────────┐
│ (fundo verde)     │ Cria a tua conta                 │
│ LOGO              │ [Voluntário] [Organização]       │
│                   │ Nome completo  [______________]  │
│ Conectar pessoas, │ Email          [______________]  │
│ transformar       │ Palavra-passe  [______________]  │
│ comunidades.      │ [ ] Aceito os termos             │
│ v benefícios      │ [         Criar conta        ]   │
│        (arcos)    │ Já tens conta? Entrar            │
└───────────────────┴──────────────────────────────────┘
```

**O meu painel**

```
┌──────────────┬───────────────────────────────────────┐
│ LOGO         │ (AM) Ana - Voluntário  [Terminar ses.]│
│              ├───────────────────────────────────────┤
│ Visão geral  │ Olá, Ana      [Explorar oportunidades]│
│ Oportunidades│ [24 horas] [5 acções] [2 candidaturas]│
│ Sobre nós    │                                       │
│              │ PRÓXIMAS ACTIVIDADES                  │
│ ┌──────────┐ │  21 NOV  Limpeza da praia [Confirmado]│
│ │Tens uma  │ │                                       │
│ │organiz.? │ │ RECOMENDADAS PARA TI                  │
│ │[Registar]│ │  [cartão]  [cartão]  [cartão]         │
│ └──────────┘ │                                       │
└──────────────┴───────────────────────────────────────┘
```

### Storyboard: "A primeira candidatura da Ana"

Persona: Ana, 21 anos, estudante em Luanda, quer ajudar ao fim-de-semana.

| Quadro | Ecrã | Acção da Ana | Resposta da interface |
|---|---|---|---|
| 1 | Início | Na pesquisa do hero escolhe "Onde: Luanda" e "O quê: Ambiente" e toca em Pesquisar | Transição entre páginas: a página actual desvanece a subir (0,2 s) e a nova entra de baixo (0,45 s); o cabeçalho fica parado |
| 2 | Oportunidades | Escolhe a causa "Ambiente" e a província "Luanda" | A lista actualiza sem recarregar, o contador muda e o URL guarda os filtros |
| 3 | Detalhe | Abre o cartão: a fotografia do cartão expande-se até ao cabeçalho do detalhe. Lê os requisitos, vê "12 de 30 vagas" e toca em "Quero participar" | Como não tem sessão, vai para Entrar com o aviso "Vais precisar de iniciar sessão" |
| 4 | Entrar | Escreve o email e a palavra-passe | Erros aparecem junto ao campo; com dados válidos, regressa ao detalhe |
| 5 | Detalhe | Toca outra vez em "Quero participar" | O botão mostra um indicador de carregamento e fica bloqueado. Depois aparece "Candidatura enviada! A organização vai contactar-te em breve." |
| 6 | Painel | Abre "O meu painel" | Vê horas, acções e candidaturas activas e a acção em "Próximas actividades" |

### Sequência temporal da candidatura (quadro 5)

```
t = 0 ms      toque     → botão desce 1 px (resposta táctil)
t = 0–600 ms  envio     → indicador a rodar, botão bloqueado (evita duplo envio)
t = 600 ms    sucesso   → botão substituído pela mensagem verde de confirmação
```

---

## 2.3. Especificação de Média e Interactividade

### Inventário de média

| Tipo | Elemento | Formato / origem | Onde | Regras |
|---|---|---|---|---|
| Texto | Missão, valores, slogan | Configuração central da marca | Início, Sobre, autenticação, rodapé | Trata o utilizador por "tu", em tom próximo e em português de Angola |
| Texto | Conteúdo das oportunidades: título, resumo, descrição, requisitos | API em JSON | Cartões, detalhe, painel | Datas e números no formato pt-AO, por exemplo "sáb., 21 de nov." e "18 350" |
| Texto | Microtexto: botões, erros, estados vazios | Componentes | Toda a aplicação | Verbos de acção, por exemplo "Quero participar" e "Limpar filtros" |
| Imagem | Logótipo em 3 variantes: completo, em selo para fundos escuros, só o símbolo "K" | WebP com transparência (cerca de 20–26 KB), feito a partir do JPEG original | Cabeçalho, rodapé, autenticação, página de erro | Tem texto alternativo; é decorativo quando repete informação |
| Imagem | Ícones da aplicação | ICO 32 px, PNG 180 e 192 px | Separador do navegador, ecrã inicial do telemóvel | Gerados a partir do símbolo "K" |
| Imagem | Ícones de interface (cerca de 30) | SVG embutido no código | Causas, menus, metadados, botões | Herdam a cor do texto e não fazem pedidos extra; os decorativos ficam escondidos dos leitores de ecrã |
| Imagem | 12 fotografias de voluntariado em países africanos (Wikimedia Commons, CC BY, CC BY-SA, CC0, domínio público) | WebP em 640 e 1280 px, escolhido pelo navegador (`srcset`); cerca de 20–90 KB na versão pequena | Hero da página inicial, cartões e detalhe (uma por causa), Histórias, Impacto | Texto alternativo descritivo; carregamento diferido fora do ecrã; créditos completos em /historias. São ilustrativas: não mostram acções da Kamba Konecta |
| Tipografia | Poppins, Nunito Sans | Google Fonts com `display=swap` | Toda a aplicação | Fontes do sistema como alternativa |
| Gráficos | Barras de vagas preenchidas, indicadores numéricos, arcos decorativos | HTML e CSS | Cartões, detalhe, painel, autenticação, rodapé | Barras com `role="progressbar"` e percentagem descrita |
| Gráficos de dados | Barras horizontais, barras agrupadas, halteres (mulheres/homens), barra segmentada (idades) | HTML e CSS, dados em `utils/impact.ts` | Impacto | Cada gráfico tem fonte, ano e uma tabela equivalente ("Ver tabela"); cores validadas para daltonismo e contraste |
| Animação | Transições e micro-animações | CSS | Ver tabela seguinte | Desligadas quando o sistema pede movimento reduzido |
| Vídeo | 5 vídeos: Cruz Vermelha de Angola (2), TEDxLuanda, ANGOP (Lei do Voluntariado), UN Volunteers (Moçambique) | YouTube, incorporado a partir de youtube-nocookie.com | Início, Histórias, Impacto | Só a miniatura é carregada; o leitor só carrega ao carregar no play, sem reprodução automática. Poupa dados móveis |
| Áudio, 3D | Não utilizados | — | — | Opção deliberada: muitos acessos são por telemóvel com dados móveis caros, e o conteúdo principal é informação para consultar |

### Regras de interactividade

| Elemento | Acção do utilizador | Resposta da interface |
|---|---|---|
| Botões | Clique, toque ou Enter | Escurecem, sobem 1 px e ganham sombra ao passar o rato; encolhem ligeiramente ao premir. Setas "→" avançam 3 px. "A carregar": indicador a rodar e botão bloqueado. "Desactivado": 55 % de opacidade. |
| Cartão de oportunidade | Passar o rato ou focar com o teclado; tocar em qualquer ponto | Sobe 4 px e ganha sombra; a fotografia aproxima-se devagar. O cartão inteiro abre o detalhe, mas há uma só ligação para os leitores de ecrã. |
| Campo de pesquisa | Escrever | Resultados actualizados 0,3 s depois de parar de escrever; a lista fica semi-transparente enquanto carrega |
| Botões de causa | Tocar | Seleccionam ou desmarcam a causa; "Todas" remove o filtro |
| Província | Escolher da lista | Filtra de imediato |
| "Limpar filtros" | Tocar | Só aparece quando há filtros activos e repõe a lista completa |
| Contador de resultados | — | Anunciado automaticamente pelos leitores de ecrã |
| Estado vazio | — | Mensagem com sugestão e botão "Ver todas as oportunidades" |
| Menu "hambúrguer" (abaixo de 960 px) | Tocar ou Esc | O menu desliza e as ligações entram em cascata; os três traços do ícone transformam-se num ✕; fecha sozinho ao mudar de página |
| Cabeçalho | Deslocar a página | Fica fixo no topo, com fundo translúcido e desfocado; ganha borda e sombra depois de 8 px de deslocamento |
| Pesquisa do hero (Onde / Quando / O quê) | Escolher nas listas e tocar na lupa | Abre a lista de oportunidades já filtrada (só com os campos escolhidos). Cada opção mostra quantas oportunidades há, ex.: "Luanda (3)". No telemóvel os campos ficam empilhados e o botão diz "Pesquisar". |
| Atalhos por província (hero) | Tocar | Abre a lista filtrada por essa província |
| Mosaico de causas e províncias | Passar o rato ou tocar | A fotografia aproxima-se e a barra da legenda fica verde; abre a lista filtrada por essa causa ou província |
| Cartões de histórias | Tocar em qualquer ponto do cartão | O vídeo abre por cima da página, num diálogo (Esc, ✕ ou clique fora fecha e pára o som). No telemóvel os cartões deslizam na horizontal. |
| Carrossel de destaques | Setas ‹ › ou deslizar | Avança três cartões de cada vez (um no telemóvel); as setas ficam esbatidas nas pontas |
| Escolha do perfil no registo | Tocar em Voluntário ou Organização | O cartão escolhido fica realçado e o rótulo muda para "Nome completo" ou "Nome da organização" |
| Formulários | Submeter | Validação: email válido, palavra-passe com pelo menos 6 caracteres, nome com pelo menos 2, termos aceites. Cada erro aparece junto ao campo e é associado a ele para leitores de ecrã. |
| "Quero participar" | Tocar | Sem sessão: vai para Entrar e regressa depois. Com sessão: indicador de carregamento e depois confirmação. Sem vagas: botão desactivado com o texto "Vagas esgotadas". |
| "Terminar sessão" | Tocar | Termina a sessão e volta à página inicial |
| Fotografias de fundo do hero | Botão ❚❚ / ▶ | Quatro fotografias sucedem-se a cada 7 s, com uma aproximação lenta; o botão pausa e retoma. Com movimento reduzido fica só a primeira. São decorativas e ficam escondidas dos leitores de ecrã |
| Mudança de página | — | View Transitions: a página sai a desvanecer e a nova entra a subir; o cabeçalho fica parado; barra de progresso no topo se a página demorar mais de 0,2 s; o leitor de ecrã anuncia a nova página |
| Secções abaixo do ecrã | Deslocar a página | Aparecem a subir quando entram no ecrã, em cascata nas listas |
| Números (indicadores) | — | Contam de 0 até ao valor quando aparecem; o leitor de ecrã lê sempre o valor final |
| Vídeo | Clicar no play | O leitor do YouTube substitui a miniatura e começa a tocar |
| Galeria | Clicar numa fotografia; setas, botões, deslizar ou Esc | Vista ampliada com legenda e créditos; passa à fotografia seguinte ou anterior |
| Gráficos | Passar o rato ou focar com o teclado; "Ver tabela" | Tooltip com o valor; as barras crescem ao aparecer; o botão alterna entre gráfico e tabela |

### Gestos em ecrã táctil

Só se usam toque e deslocamento vertical. No telemóvel, o menu do painel desliza na horizontal e, na vista ampliada da galeria, deslizar para o lado muda de fotografia. Não há gestos complexos (deslizar para apagar, pinçar), porque o público é diverso e nem todos têm experiência digital.

### Acessibilidade transversal

- Ligação "Saltar para o conteúdo".
- Foco do teclado bem visível, com contorno âmbar de 3 px.
- Áreas de toque generosas.
- Animações desligadas quando o sistema pede movimento reduzido.
- Página declarada em português de Angola (`lang="pt-AO"`).
- A versão em HTML puro guarda a sessão e as candidaturas no próprio navegador, mas ainda não inclui as páginas Impacto e Histórias nem as novas animações.
