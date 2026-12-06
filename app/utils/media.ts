import type { CategorySlug } from '#shared/types'

/**
 * Fotografias e vídeos do portal.
 *
 * Fotografias: Wikimedia Commons, todas com licença livre (CC BY, CC BY-SA, CC0 ou domínio
 * público). Foram redimensionadas e convertidas para WebP em public/images/voluntariado/
 * (`<slug>-<largura>.webp`). As licenças CC BY e CC BY-SA obrigam a indicar autor, licença e
 * origem: a página /historias tem a lista completa de créditos.
 * Não são fotografias de acções da Kamba Konecta: mostram voluntariado em vários países de África.
 *
 * Vídeos: YouTube, de canais identificados. Só são carregados quando a pessoa carrega no play
 * (ver components/media/Video.vue), a partir do domínio youtube-nocookie.com.
 */

export interface MediaPhoto {
  slug: string
  /** Texto alternativo: descreve o que se vê */
  alt: string
  /** Legenda: o que está a acontecer */
  caption: string
  place: string
  year?: number
  author: string
  license: string
  licenseUrl?: string
  /** Página da fotografia no Wikimedia Commons */
  source: string
  /** Larguras disponíveis, da menor para a maior */
  widths: number[]
  /** Largura / altura */
  ratio: number
  /** object-position quando a imagem é recortada */
  focus?: string
  category?: CategorySlug
}

export interface MediaVideo {
  id: string
  title: string
  description: string
  channel: string
  channelUrl: string
  duration: string
  place: string
  /** object-position da miniatura quando é recortada na vertical (cartões de histórias) */
  focus?: string
}

const BY_SA_4 = { license: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/deed.pt' }
const BY_2 = { license: 'CC BY 2.0', licenseUrl: 'https://creativecommons.org/licenses/by/2.0/deed.pt' }

export const MEDIA_PHOTOS: MediaPhoto[] = [
  {
    slug: 'jovens-celebram',
    alt: 'Grupo de jovens com becas de formatura a sorrir e a atirar certificados ao ar, em frente a uma escola.',
    caption: 'Jovens celebram a formação concluída numa organização comunitária de educação.',
    place: 'Dzaleka, Malawi',
    year: 2026,
    author: 'Luanda Bauma Primo',
    ...BY_SA_4,
    source: 'https://commons.wikimedia.org/wiki/File:Umoja_Ni_Nguvu.jpg',
    widths: [640, 1280],
    ratio: 1280 / 853,
    focus: '50% 40%',
  },
  {
    slug: 'educacao-professora',
    alt: 'Professora mostra um globo terrestre a duas alunas, numa sala de aula com outros alunos sentados.',
    caption: 'Uma professora explica geografia com um globo: aprender começa pela curiosidade.',
    place: 'Quénia',
    year: 2017,
    author: 'Nduati.githae',
    ...BY_SA_4,
    source: 'https://commons.wikimedia.org/wiki/File:Teacher_points_out_a_country_on_a_map.jpg',
    widths: [640, 1280],
    ratio: 1280 / 719,
    focus: '60% 50%',
    category: 'educacao',
  },
  {
    slug: 'saude-cruz-vermelha',
    alt: 'Voluntária da Cruz Vermelha conversa com uma família à porta de casa, com crianças à volta.',
    caption: 'Voluntários da Cruz Vermelha vão de porta em porta partilhar informação de saúde.',
    place: 'Guiné',
    author: 'CDC Global',
    ...BY_2,
    source: 'https://commons.wikimedia.org/wiki/File:Guinea_Red_Cross_volunteers.jpg',
    widths: [640, 1280],
    ratio: 1280 / 960,
    focus: '55% 45%',
    category: 'saude',
  },
  {
    slug: 'ambiente-plantacao',
    alt: 'Membros de um grupo comunitário plantam vegetação na margem de um ribeiro, num campo verde.',
    caption: 'Um grupo comunitário planta capim-vetiver para proteger o solo e a água.',
    place: 'Quénia',
    year: 2010,
    author: 'treesftf',
    ...BY_2,
    source: 'https://commons.wikimedia.org/wiki/File:Kenya_2010_Planting_Vetiver_Grass.jpg',
    widths: [640, 960],
    ratio: 960 / 720,
    category: 'ambiente',
  },
  {
    slug: 'inclusao-cuidado-idosos',
    alt: 'Profissional de saúde de bata branca segura a mão de uma senhora idosa sorridente durante um teste rápido.',
    caption: 'Uma unidade de saúde móvel leva cuidados a pessoas idosas, em casa.',
    place: 'Gâmbia',
    author: 'Haddy Sowe',
    ...BY_SA_4,
    source: 'https://commons.wikimedia.org/wiki/File:Point_of_Care_Testing.jpg',
    widths: [640, 1280],
    ratio: 1280 / 853,
    focus: '60% 40%',
    category: 'inclusao',
  },
  {
    slug: 'desporto-futebol',
    alt: 'Jovens jogam futebol num campo de terra e relva, entre casas.',
    caption: 'Futebol de bairro: o desporto junta jovens e dá vida à comunidade.',
    place: 'Nigéria',
    year: 2021,
    author: 'HarunaSylvester',
    ...BY_SA_4,
    source: 'https://commons.wikimedia.org/wiki/File:Engaging_energy_on_the_field_of_play_by_youths.jpg',
    widths: [640, 1280],
    ratio: 1280 / 720,
    category: 'cultura',
  },
  {
    slug: 'comunidade-voluntarias',
    alt: 'Duas voluntárias sorridentes com t-shirts de um programa de educação, num terreno junto a uma escola.',
    caption: 'Voluntárias apoiam o ensino em comunidades com poucos recursos.',
    place: 'Walewale, Gana',
    year: 2020,
    author: 'Agoni Abraham',
    ...BY_SA_4,
    source: 'https://commons.wikimedia.org/wiki/File:Volunteers_in_Africa.jpg',
    widths: [640, 1280],
    ratio: 1280 / 960,
    focus: '45% 40%',
    category: 'comunidade',
  },
  {
    slug: 'saude-porta-a-porta',
    alt: 'Quatro voluntários, dois com coletes da Cruz Vermelha, caminham por um bairro de casas de chapa.',
    caption: 'Equipas de voluntários percorrem o bairro para chegar a todas as famílias.',
    place: 'Guiné',
    author: 'CDC Global',
    ...BY_2,
    source: 'https://commons.wikimedia.org/wiki/File:Guinea_Red_Cross_volunteers_(3).jpg',
    widths: [640, 1280],
    ratio: 1280 / 960,
  },
  {
    slug: 'jovens-voluntarios',
    alt: 'Jovens sorridentes num miradouro fazem sinais com as mãos; ao fundo vê-se a cidade.',
    caption: 'Estudantes voluntários numa visita de campo sobre biodiversidade.',
    place: 'Ilorin, Nigéria',
    year: 2024,
    author: 'Akintundedaniel',
    license: 'CC0',
    licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/deed.pt',
    source:
      'https://commons.wikimedia.org/wiki/File:Wiki_Loves_Africa_2024_Unilorin_(Youth_Creativity_in_Biodiversity)_001.jpg',
    widths: [640, 1280],
    ratio: 1280 / 853,
    focus: '60% 50%',
  },
  {
    slug: 'saude-agentes-comunitarias',
    alt: 'Duas agentes de saúde comunitárias, de bata branca e boné, sorriem à porta de um posto de saúde.',
    caption: 'Agentes de saúde comunitárias levam cuidados a quem vive longe dos hospitais.',
    place: 'Etiópia',
    author: 'USAID Africa Bureau',
    license: 'Domínio público',
    source: 'https://commons.wikimedia.org/wiki/File:Community_Health_Workers_(5762479865).jpg',
    widths: [640, 1280],
    ratio: 1280 / 852,
  },
  {
    slug: 'inclusao-familia',
    alt: 'Mulher sorridente abraça um menino pequeno que ri, numa sala ampla.',
    caption: 'Uma avó e o neto: a inclusão de crianças com deficiência começa em família.',
    place: 'África do Sul',
    year: 2021,
    author: 'AnikaMeyer',
    ...BY_SA_4,
    source: 'https://commons.wikimedia.org/wiki/File:A_woman_and_her_grandson_with_a_developmental_disability.jpg',
    widths: [640, 1280],
    ratio: 1280 / 854,
  },
  {
    slug: 'ambiente-arvores',
    alt: 'Mulher sorridente com botas de borracha carrega uma menina ao colo num trilho de floresta.',
    caption: 'Rachel planta árvores há anos nas colinas de Cherangany.',
    place: 'Quénia',
    year: 2007,
    author: 'Caroletravis',
    ...BY_SA_4,
    source:
      'https://commons.wikimedia.org/wiki/File:Rachel_the_tireless_tree_planter_and_eco_enterprenuer,_Kenya_photo_1.jpg',
    widths: [640, 1280],
    ratio: 1280 / 960,
    focus: '45% 50%',
  },
]

// Cada causa usa a fotografia que melhor a representa (cartões e cabeçalho do detalhe).
const CATEGORY_PHOTO: Record<CategorySlug, string> = {
  educacao: 'educacao-professora',
  saude: 'saude-cruz-vermelha',
  ambiente: 'ambiente-plantacao',
  inclusao: 'inclusao-cuidado-idosos',
  cultura: 'desporto-futebol',
  comunidade: 'comunidade-voluntarias',
}

export function getPhoto(slug: string): MediaPhoto {
  return MEDIA_PHOTOS.find((p) => p.slug === slug) ?? MEDIA_PHOTOS[0]!
}

export function categoryPhoto(category: CategorySlug): MediaPhoto {
  return getPhoto(CATEGORY_PHOTO[category])
}

export function photoUrl(photo: MediaPhoto, width?: number) {
  const w = width ?? photo.widths[photo.widths.length - 1]
  return `/images/voluntariado/${photo.slug}-${w}.webp`
}

/** srcset com todas as larguras: o navegador escolhe a mais leve que chega para o ecrã. */
export function photoSrcset(photo: MediaPhoto) {
  return photo.widths.map((w) => `${photoUrl(photo, w)} ${w}w`).join(', ')
}

export const MEDIA_VIDEOS: MediaVideo[] = [
  {
    id: 'UYVZID0cUv8',
    title: 'Histórias de sucesso das acções da Cruz Vermelha de Angola',
    description: 'Voluntários e comunidades contam o que mudou com as acções da Cruz Vermelha no terreno.',
    channel: 'Cruz Vermelha de Angola',
    channelUrl: 'https://www.youtube.com/@CruzVermeladeAngolaCVA',
    duration: '2:07',
    place: 'Angola',
    focus: '28% 50%',
  },
  {
    id: 'CF1TtLkMFT4',
    title: 'Simão Hossi, fundador da ONG Voluntários de Luanda',
    description: 'Na TEDxLuanda, Simão Hossi conta como nasceu um movimento de voluntários na capital.',
    channel: 'TEDx Talks',
    channelUrl: 'https://www.youtube.com/@TEDx',
    duration: '15:20',
    place: 'Luanda, Angola',
    focus: '57% 50%',
  },
  {
    id: '8yT0HSE-KAY',
    title: 'Cruz Vermelha de Angola forma 150 voluntários sobre a cólera',
    description: 'Formação de voluntários para prevenir a cólera e responder a surtos nas comunidades.',
    channel: 'Cruz Vermelha de Angola',
    channelUrl: 'https://www.youtube.com/@CruzVermeladeAngolaCVA',
    duration: '4:39',
    place: 'Luanda, Angola',
    focus: '44% 50%',
  },
  {
    id: 'csvNGKPUlQw',
    title: 'Para além do dever: voluntários da ONU em Moçambique',
    description: 'Histórias de voluntários das Nações Unidas que trabalham com comunidades moçambicanas.',
    channel: 'UN Volunteers East and Southern Africa',
    channelUrl: 'https://www.youtube.com/@unvesaro',
    duration: '7:37',
    place: 'Moçambique',
    focus: '76% 50%',
  },
  {
    id: 'VALEzoqP1So',
    title: 'Lei do Voluntariado promove coesão social',
    description: 'Peça da ANGOP sobre a aprovação da Lei do Voluntariado na Assembleia Nacional.',
    channel: 'Angola Press (ANGOP)',
    channelUrl: 'https://www.youtube.com/@portalangop',
    duration: '1:26',
    place: 'Luanda, Angola',
  },
]

/** Miniatura do vídeo em 1280×720, sem as faixas pretas da versão hqdefault (4:3). */
export function videoThumb(video: MediaVideo) {
  return `https://i.ytimg.com/vi/${video.id}/hq720.jpg`
}

export function getVideo(id: string): MediaVideo {
  return MEDIA_VIDEOS.find((v) => v.id === id) ?? MEDIA_VIDEOS[0]!
}
