/* ==========================================================================
   Kamba Konecta — Dados de demonstração
   Equivalente a app/app.config.ts, shared/utils/catalog.ts e
   server/utils/mock-data.ts da versão Nuxt.
   Os dados estão embutidos em JS (e não num .json) para que o site funcione
   ao abrir os ficheiros directamente no navegador (file://), sem servidor.
   ========================================================================== */
window.KC_DATA = {
  // Informação da marca centralizada
  brand: {
    name: 'Kamba Konecta',
    tagline: 'Conectar pessoas, transformar comunidades.',
    description:
      'Acreditamos no poder das pessoas para construir comunidades mais solidárias e participativas. Estamos aqui para promover o voluntariado, incentivar a participação social e transformar boas intenções em acções concretas.',
    email: 'ola@kambakonecta.ao',
    location: 'Luanda, Angola',
    social: [
      { label: 'Instagram', href: '#' },
      { label: 'Facebook', href: '#' },
      { label: 'LinkedIn', href: '#' },
    ],
  },

  // Causas (categorias) — "tone" define a cor, sempre dentro da paleta da marca
  categories: [
    { slug: 'educacao', label: 'Educação', description: 'Explicações, alfabetização e mentoria.', icon: 'book', tone: 'secondary' },
    { slug: 'saude', label: 'Saúde', description: 'Campanhas de prevenção e apoio a centros de saúde.', icon: 'activity', tone: 'primary' },
    { slug: 'ambiente', label: 'Ambiente', description: 'Limpezas, reflorestação e reciclagem.', icon: 'leaf', tone: 'primary' },
    { slug: 'inclusao', label: 'Inclusão social', description: 'Apoio a idosos, crianças e pessoas com deficiência.', icon: 'smile', tone: 'accent' },
    { slug: 'cultura', label: 'Cultura e desporto', description: 'Oficinas, eventos culturais e desporto comunitário.', icon: 'music', tone: 'accent' },
    { slug: 'comunidade', label: 'Apoio comunitário', description: 'Recolha de bens, reabilitação e logística.', icon: 'home', tone: 'secondary' },
  ],

  provinces: ['Luanda', 'Benguela', 'Huambo', 'Huíla', 'Cabinda', 'Malanje', 'Namibe', 'Bié'],

  stats: {
    volunteers: 1240,
    organizations: 86,
    hours: 18350,
    communities: 42,
  },

  opportunities: [
    {
      id: 'limpeza-ilha-de-luanda',
      title: 'Limpeza da praia da Ilha de Luanda',
      summary: 'Junta-te a nós para recolher resíduos e sensibilizar os banhistas sobre a protecção do litoral.',
      description:
        'Uma manhã de acção ambiental na Ilha de Luanda. Vamos recolher e separar resíduos ao longo da praia, registar os tipos de lixo encontrados e conversar com os frequentadores sobre boas práticas. Luvas, sacos e água são fornecidos pela organização.',
      category: 'ambiente',
      organization: { name: 'Mar Limpo Angola', initials: 'ML' },
      province: 'Luanda',
      municipality: 'Ilha de Luanda',
      date: '2026-11-21',
      schedule: '07:30 – 11:30',
      commitment: 'pontual',
      spots: 60,
      spotsTaken: 41,
      requirements: ['Maior de 14 anos (menores acompanhados)', 'Roupa confortável e protector solar', 'Disponibilidade para toda a manhã'],
    },
    {
      id: 'explicacoes-cazenga',
      title: 'Explicações de Matemática no Cazenga',
      summary: 'Apoia alunos do ensino primário e I ciclo a preparar as provas do trimestre.',
      description:
        'Procuramos voluntários para sessões de explicação em pequenos grupos, aos sábados, num centro comunitário do Cazenga. O objectivo é reforçar as bases de Matemática e criar hábitos de estudo. Damos uma breve formação inicial e materiais de apoio.',
      category: 'educacao',
      organization: { name: 'Associação Saber Mais', initials: 'SM' },
      province: 'Luanda',
      municipality: 'Cazenga',
      date: '2026-11-15',
      schedule: '09:00 – 12:00 · aos sábados',
      commitment: 'recorrente',
      spots: 12,
      spotsTaken: 7,
      requirements: ['Ensino médio concluído', 'Compromisso mínimo de 2 meses', 'Paciência e gosto por ensinar'],
    },
    {
      id: 'rastreio-saude-viana',
      title: 'Campanha de rastreio de saúde em Viana',
      summary: 'Ajuda na recepção, organização de filas e registo de dados numa campanha de rastreio gratuito.',
      description:
        'Em parceria com profissionais de saúde, vamos realizar medições de tensão arterial e glicemia. Os voluntários sem formação na área apoiam a logística, a recepção e a sensibilização. Profissionais de saúde voluntários são especialmente bem-vindos.',
      category: 'saude',
      organization: { name: 'Saúde Para Todos', initials: 'ST' },
      province: 'Luanda',
      municipality: 'Viana',
      date: '2026-11-28',
      schedule: '08:00 – 14:00',
      commitment: 'pontual',
      spots: 25,
      spotsTaken: 25,
      requirements: ['Maior de 18 anos', 'Boa capacidade de comunicação'],
    },
    {
      id: 'lar-idosos-benguela',
      title: 'Tardes de convívio no lar de idosos',
      summary: 'Leitura, jogos e conversa com os residentes de um lar em Benguela.',
      description:
        'Muitos residentes recebem poucas visitas. Propomos tardes de convívio semanais com leitura em voz alta, jogos de tabuleiro e pequenas actividades manuais. Uma forma simples de fazer companhia e criar laços entre gerações.',
      category: 'inclusao',
      organization: { name: 'Lar Esperança', initials: 'LE' },
      province: 'Benguela',
      municipality: 'Benguela',
      date: '2026-11-18',
      schedule: '15:00 – 17:30 · às quartas',
      commitment: 'recorrente',
      spots: 10,
      spotsTaken: 3,
      requirements: ['Maior de 16 anos', 'Disponibilidade semanal'],
    },
    {
      id: 'torneio-futebol-huambo',
      title: 'Torneio de futebol juvenil no Huambo',
      summary: 'Organiza e arbitra jogos de um torneio que promove o desporto e o fair-play entre jovens.',
      description:
        'Precisamos de ajuda com a montagem dos campos, arbitragem, controlo de resultados e animação. O torneio junta equipas de vários bairros e termina com uma cerimónia de entrega de prémios.',
      category: 'cultura',
      organization: { name: 'Bola na Rede', initials: 'BR' },
      province: 'Huambo',
      municipality: 'Huambo',
      date: '2026-12-05',
      schedule: '08:00 – 17:00',
      commitment: 'pontual',
      spots: 20,
      spotsTaken: 9,
      requirements: ['Gosto por desporto', 'Experiência de arbitragem é uma vantagem'],
    },
    {
      id: 'cabazes-natal-lubango',
      title: 'Montagem de cabazes de Natal',
      summary: 'Recolha, triagem e montagem de cabazes alimentares para famílias carenciadas no Lubango.',
      description:
        'Durante dois dias vamos receber doações, separar os produtos e montar cabazes para distribuir a famílias identificadas pela paróquia local. Há tarefas para todos: logística, registo, carga e distribuição.',
      category: 'comunidade',
      organization: { name: 'Rede Solidária Huíla', initials: 'RS' },
      province: 'Huíla',
      municipality: 'Lubango',
      date: '2026-12-19',
      schedule: '09:00 – 16:00',
      commitment: 'pontual',
      spots: 40,
      spotsTaken: 18,
      requirements: ['Maior de 16 anos', 'Disponibilidade para pelo menos um dos dias'],
    },
    {
      id: 'reflorestacao-cabinda',
      title: 'Plantação de árvores nativas em Cabinda',
      summary: 'Participa numa acção de reflorestação e aprende sobre a importância do Maiombe.',
      description:
        'Uma jornada de plantação de mudas de espécies nativas numa área degradada, com uma breve sessão de educação ambiental conduzida por técnicos florestais. Transporte a partir do centro da cidade incluído.',
      category: 'ambiente',
      organization: { name: 'Verde Maiombe', initials: 'VM' },
      province: 'Cabinda',
      municipality: 'Cabinda',
      date: '2026-12-12',
      schedule: '07:00 – 13:00',
      commitment: 'pontual',
      spots: 35,
      spotsTaken: 12,
      requirements: ['Calçado fechado', 'Garrafa de água reutilizável'],
    },
    {
      id: 'alfabetizacao-adultos-malanje',
      title: 'Alfabetização de adultos em Malanje',
      summary: 'Ensina a ler e escrever a adultos que não tiveram oportunidade de frequentar a escola.',
      description:
        'Turmas pequenas, ao fim da tarde, com um método testado e materiais fornecidos. Cada voluntário acompanha uma turma durante o trimestre, sempre com o apoio de um coordenador pedagógico.',
      category: 'educacao',
      organization: { name: 'Letras de Esperança', initials: 'LH' },
      province: 'Malanje',
      municipality: 'Malanje',
      date: '2026-11-24',
      schedule: '17:30 – 19:00 · terças e quintas',
      commitment: 'recorrente',
      spots: 8,
      spotsTaken: 2,
      requirements: ['Ensino médio concluído', 'Compromisso de 3 meses'],
    },
  ],
};
