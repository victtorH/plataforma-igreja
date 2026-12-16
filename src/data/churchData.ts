export interface FeaturedBanner {
  id: string;
  title: string;
  mobileImage: string;
  desktopImage: string;
  imageAlt: string;
  positionClass?: string;
  mobileContainWithAmbient?: boolean;
}

export interface AmorEmAcaoItem {
  id: string;
  title: string;
  shortTag: string;
  cardSummary: string;
  reachLabel: string;
  frequency: string;
  image: string;
  imageAlt: string;
  story: string;
  impactPoints: string[];
  howToHelp: string[];
  volunteerInitials: string[];
}

export type MinistryIconKey = 'music' | 'kids' | 'youth' | 'family' | 'social' | 'coffee';

export interface EssencePillar {
  id: string;
  indexLabel: string;
  title: string;
  description: string;
}

export interface MinistryItem {
  id: string;
  chipLabel: string;
  name: string;
  shortInvite: string;
  scheduleBadge: string;
  meetingCadence: string;
  fullDescription: string;
  welcomeNote: string;
  leader: string;
  iconKey: MinistryIconKey;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export type BlogCardTone = 'ivory' | 'deep-blue' | 'warm-sand';

export interface BlogPreviewPost {
  id: string;
  orderLabel: string;
  category: string;
  readTime: string;
  title: string;
  excerpt: string;
  scriptureHint: string;
  tone: BlogCardTone;
}

export type BlogPresentationVariant =
  | 'hero-carousel'
  | 'editorial-portrait'
  | 'compact-row'
  | 'cinematic-wide';

export interface BlogArticleSection {
  heading?: string;
  paragraphs: string[];
}

export interface BlogArticle extends BlogPreviewPost {
  publishedLabel: string;
  coverImage: string;
  coverAlt: string;
  presentationVariant: BlogPresentationVariant;
  scriptureQuote: string;
  leadParagraph: string;
  sections: BlogArticleSection[];
  closingReflection: string;
}

export interface ChurchLocationInfo {
  name: string;
  addressLine1: string;
  addressLine2: string;
  serviceHours: string;
  welcomeMessage: string;
  image: string;
  imageAlt: string;
  mapsUrl: string;
}

export const ASSET_PATHS = {
  bannerProximoCulto: '/src/assets/images/banner_proximo_culto_1797280552672.jpg',
  amorCestasFamilia: '/src/assets/images/amor_cestas_familia_1797280553515.jpg',
  amorMesaFraterna: '/src/assets/images/amor_mesa_fraterna_1797280557211.jpg',
  amorCasaCriancas: '/src/assets/images/amor_casa_criancas_1797280553366.jpg',
  fachadaSantuario: '/src/assets/images/fachada_santuario_1797280553446.jpg',
  blogGracaLares: '/src/assets/images/blog_graca_lares_1797372727354.jpg',
  blogPromessaInabalavel: '/src/assets/images/blog_promessa_inabalavel_1797372728416.jpg',
  blogGraoMostarda: '/src/assets/images/blog_grao_mostarda_1797372730838.jpg',
  blogSilencioAlma: '/src/assets/images/blog_silencio_alma_1797372730017.jpg',
  blogServirAlegria: '/src/assets/images/blog_servir_alegria_1797372731685.jpg',
  blogCaminhandoJuntos: '/src/assets/images/blog_caminhando_juntos_1797372731686.jpg',
} as const;

export const UPCOMING_BANNERS: FeaturedBanner[] = [
  {
    id: 'reuniao-de-obreiros',
    title: 'Reunião de Obreiros — 2/10 às 20h30, On-line',
    mobileImage: '/assets/aistudio/reuniao_de_obreiros_afacb91a.png',
    desktopImage: '/assets/aistudio/Design_sem_nome__1__fd0aad04.png',
    imageAlt: 'Banner Reunião de Obreiros — 2/10 às 20h30, On-line',
    positionClass: 'object-center md:object-top',
    mobileContainWithAmbient: true,
  },
  {
    id: 'muro-de-fogo',
    title: 'Eu Serei um Muro de Fogo ao Seu Redor — Outubro 7, 14, 21 e 28 às 20h',
    mobileImage: '/assets/aistudio/Eu_serei_um_muro_de_fogo_ao_seu_redor__1__0df15145.png',
    desktopImage: '/assets/aistudio/Gemini_Generated_Image_hzsv2yhzsv2yhzsv_eb2d047a.jpeg',
    imageAlt: 'Banner Eu serei um muro de fogo ao seu redor — Outubro 7, 14, 21 e 28 às 20h',
    positionClass: 'object-center',
  },
  {
    id: 'tempo-de-buscar',
    title: 'Tempo de Buscar a Presença de Deus — Domingos 4, 11, 18 e 25 às 9h30',
    mobileImage: '/assets/aistudio/Tempo_de_buscar_5d3ae1d9.png',
    desktopImage: '/assets/aistudio/Gemini_Generated_Image_bj9csebj9csebj9c_3c0a1384.jpeg',
    imageAlt: 'Banner Tempo de Buscar a Presença de Deus — Domingos 4, 11, 18 e 25 às 9h30',
    positionClass: 'object-center',
  },
];

export const AMOR_EM_ACAO_ITEMS: AmorEmAcaoItem[] = [
  {
    id: 'cestas-familia',
    title: 'Cestas de Cuidado Familiar',
    shortTag: 'Todo 1º e 3º sábado',
    cardSummary: 'Alimentos frescos, pão quentinho e visita fraterna para 85 famílias do bairro todos os meses.',
    reachLabel: '85 famílias acompanhadas',
    frequency: 'Quinzenal · Sábados às 08:30',
    image: ASSET_PATHS.amorCestasFamilia,
    imageAlt: 'Voluntários organizando frutas, pães e mantimentos em cestas comunitárias',
    story:
      'Mais do que entregar mantimentos, escolhemos conhecer cada família pelo nome. Nossa equipe monta cestas com hortifrúti fresco, pães artesanais e itens básicos, entregando com escuta, carinho e dignidade.',
    impactPoints: [
      '85 famílias recebem cestas completas com alimentos frescos todo mês.',
      '42 voluntários da igreja participam da montagem e das visitas nos lares.',
      'Acompanhamento contínuo para encaminhamento profissional e escolar.',
    ],
    howToHelp: [
      'Doe alimentos não perecíveis ou hortifrúti aos domingos na recepção.',
      'Participe da montagem no sábado de manhã — não precisa de experiência.',
      'Ofereça carona solidária para entregas nas ruas vizinhas.',
    ],
    volunteerInitials: ['AM', 'RC', 'JP', 'LS'],
  },
  {
    id: 'mesa-fraterna',
    title: 'Mesa Fraterna na Praça',
    shortTag: 'Quintas à noite',
    cardSummary: 'Jantar caseiro quente servido à mesa com conversa, respeito e amizade para quem mais precisa.',
    reachLabel: '140 refeições por semana',
    frequency: 'Semanal · Quintas às 19:00',
    image: ASSET_PATHS.amorMesaFraterna,
    imageAlt: 'Voluntários servindo jantar caseiro e conversando com vizinhos ao redor de uma mesa',
    story:
      'Acreditamos que o pão partido à mesa restaura a dignidade. Toda quinta-feira preparamos uma refeição caseira completa, colocamos cadeiras e sentamos juntos para ouvir histórias e compartilhar esperança.',
    impactPoints: [
      '140 refeições quentes preparadas na cozinha da igreja toda semana.',
      'Espaço de conversa, doação de agasalhos e apoio para documentação.',
      'Laços reais de amizade que já ajudaram vizinhos a reconstruir suas rotinas.',
    ],
    howToHelp: [
      'Venha cozinhar conosco a partir das 16h30 na quinta-feira.',
      'Sente-se à mesa para conversar e acolher com um sorriso sincero.',
      'Contribua com ingredientes frescos ou kits de higiene pessoal.',
    ],
    volunteerInitials: ['CL', 'MF', 'DR', 'TB'],
  },
  {
    id: 'casa-leitura-criancas',
    title: 'Tarde de Leitura & Reforço',
    shortTag: 'Terças e quintas',
    cardSummary: 'Apoio escolar gratuito, leitura de histórias e lanche saudável para crianças da região.',
    reachLabel: '38 crianças acompanhadas',
    frequency: 'Terças e Quintas · 14:30',
    image: ASSET_PATHS.amorCasaCriancas,
    imageAlt: 'Mentores lendo livros e desenhando com crianças em uma sala clara e acolhedora',
    story:
      'Cuidar das crianças é semear futuro com amor. Professores e voluntários voluntariamente dedicam duas tardes por semana para ajudar nas tarefas escolares, incentivar a leitura e brincar em um ambiente seguro.',
    impactPoints: [
      '38 crianças entre 6 e 12 anos atendidas gratuitamente no contraturno.',
      'Lanche nutritivo preparado com carinho em todos os encontros.',
      'Biblioteca comunitária aberta para empréstimo de livros às famílias.',
    ],
    howToHelp: [
      'Seja mentor de leitura ou reforço escolar por 2 horas na semana.',
      'Doe livros infantis, cadernos, lápis de cor ou materiais escolares.',
      'Ajude na preparação do lanche da tarde com a equipe de cozinha.',
    ],
    volunteerInitials: ['PB', 'GA', 'VN', 'EC'],
  },
];

export const ESSENCE_PILLARS: EssencePillar[] = [
  {
    id: 'comunidade',
    indexLabel: '01. Comunidade',
    title: 'Presença que caminha junto',
    description:
      'Celebramos juntos aos domingos e cuidamos uns dos outros durante a semana — na alegria, na dúvida e nos recomeços.',
  },
  {
    id: 'acolhimento',
    indexLabel: '02. Acolhimento',
    title: 'Acrescentar e nunca julgar',
    description:
      'Você não precisa estar pronto para chegar. Nossas portas estão abertas com respeito, escuta sincera e zero julgamento.',
  },
  {
    id: 'adoracao',
    indexLabel: '03. Adoração na prática',
    title: 'Seguir os caminhos do Senhor',
    description:
      'Tudo o que fazemos é para adorar a Deus — vivendo a Palavra com humildade e amor real no cotidiano.',
  },
];

export const MINISTRIES: MinistryItem[] = [
  {
    id: 'louvor',
    chipLabel: 'Louvor & Adoração',
    name: 'Louvor & Adoração',
    shortInvite: 'Música sincera que conduz a igreja à presença de Deus',
    scheduleBadge: 'Quintas · 20:00',
    meetingCadence: 'Ensaios às quintas · 20:00',
    fullDescription:
      'Mais do que performance, buscamos um coração rendido ao Senhor. Se você canta, toca algum instrumento ou ama cuidar do som e da projeção, há um lugar aberto para caminhar conosco.',
    welcomeNote: 'Você pode assistir a um ensaio sem compromisso e conhecer a equipe.',
    leader: 'Rafael & Sofia',
    iconKey: 'music',
  },
  {
    id: 'criancas',
    chipLabel: 'Casa de Crianças',
    name: 'Casa de Crianças',
    shortInvite: 'Um espaço seguro, criativo e alegre durante todos os cultos',
    scheduleBadge: 'Domingos · 09:00',
    meetingCadence: 'Domingos · 09:00 e 18:30',
    fullDescription:
      'Ensinamos sobre o amor de Jesus na linguagem de cada idade, com histórias bíblicas, arte e brincadeiras, para que os pequenos amem estar na igreja e os pais cultuem tranquilos.',
    welcomeNote: 'Pais podem acompanhar a adaptação da criança sempre que quiserem.',
    leader: 'Camila & Eduardo',
    iconKey: 'kids',
  },
  {
    id: 'jovens',
    chipLabel: 'Jovens & Conexão',
    name: 'Jovens & Conexão',
    shortInvite: 'Amizades verdadeiras, perguntas sinceras e fé vivida no dia a dia',
    scheduleBadge: 'Sextas · 19:30',
    meetingCadence: 'Sextas · 19:30',
    fullDescription:
      'Um ambiente leve para estudantes e jovens adultos conversarem sobre propósito, relacionamentos, trabalho e caminhar com Jesus sem máscaras.',
    welcomeNote: 'Traga um amigo ou venha sozinho — você será recebido na porta.',
    leader: 'Thiago & Bia',
    iconKey: 'youth',
  },
  {
    id: 'familias',
    chipLabel: 'Casais & Famílias',
    name: 'Casais & Famílias',
    shortInvite: 'Cuidado mútuo para fortalecer lares com graça e diálogo',
    scheduleBadge: 'Sábados · Mensal',
    meetingCadence: 'Encontros mensais aos sábados',
    fullDescription:
      'Acreditamos em lares saudáveis e reais, não perfeitos. Compartilhamos experiências, cafés e estudos práticos para abençoar casais, pais e filhos.',
    welcomeNote: 'Aberto para namorados, noivos, casais e famílias em todas as fases.',
    leader: 'Pr. Lucas & Marina',
    iconKey: 'family',
  },
  {
    id: 'acao-social',
    chipLabel: 'Amor em Ação',
    name: 'Amor em Ação (Social)',
    shortInvite: 'Mãos estendidas para servir nossa cidade com compaixão',
    scheduleBadge: 'Sábados · 08:30',
    meetingCadence: 'Sábados quinzenais · 08:30',
    fullDescription:
      'Colocamos o evangelho em movimento por meio de cestas familiares, refeições comunitárias, reforço escolar e visitas a quem está passando por momentos delicados.',
    welcomeNote: 'Participe de uma ação pontual sempre que puder somar.',
    leader: 'Marta & Henrique',
    iconKey: 'social',
  },
  {
    id: 'acolhimento',
    chipLabel: 'Acolhimento & Café',
    name: 'Acolhimento & Café',
    shortInvite: 'O primeiro sorriso que faz cada visitante se sentir em casa',
    scheduleBadge: 'Domingos · 08:30',
    meetingCadence: 'Domingos · 30 min antes dos cultos',
    fullDescription:
      'Cuidamos da recepção, do café pós-culto e do acompanhamento gentil de quem chegou há pouco tempo, garantindo que ninguém saia sem se sentir visto e valorizado.',
    welcomeNote: 'Se você gosta de receber bem e servir um bom café, esse time é a sua cara.',
    leader: 'Helena & Paulo',
    iconKey: 'coffee',
  },
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'faq-roupa',
    question: 'Preciso vestir alguma roupa específica?',
    answer:
      'De forma alguma. Venha com a roupa em que você se sentir mais confortável — jeans, tênis, vestido ou camisa. Deus olha o coração, e aqui celebramos a sua presença, não a aparência.',
  },
  {
    id: 'faq-sozinho',
    question: 'Posso visitar mesmo sem conhecer ninguém?',
    answer:
      'Sim, será uma alegria enorme receber você! Nossa equipe de acolhimento fica na entrada pronta para ajudar no que precisar, mas respeitando totalmente o seu espaço e ritmo.',
  },
  {
    id: 'faq-criancas',
    question: 'E se eu levar meus filhos pequenos?',
    answer:
      'Crianças são muito bem-vindas! Elas podem ficar com você no culto ou participar da Casa de Crianças, um ambiente preparado e seguro com educadores treinados durante toda a celebração.',
  },
  {
    id: 'faq-primeira-vez',
    question: 'Vou ser exposto ou chamado na frente?',
    answer:
      'Nunca. Respeitamos a sua privacidade e queremos que você aproveite o culto em paz. Se desejar conversar ou tomar um café depois, estaremos no pátio de braços abertos.',
  },
  {
    id: 'faq-crenca',
    question: 'Preciso já saber tudo sobre a Bíblia?',
    answer:
      'Não! Nossa igreja é um lugar seguro para fazer perguntas, aprender passo a passo e caminhar junto. Estamos aqui para acrescentar na sua vida e nunca para julgar.',
  },
  {
    id: 'faq-duracao',
    question: 'Quanto tempo dura o culto de domingo?',
    answer:
      'Nossos cultos duram cerca de 1h30, com momentos de louvor sereno, oração e uma mensagem bíblica clara e prática para a semana, seguidos de um café aberto no pátio.',
  },
];

export const BLOG_ARTICLES: BlogArticle[] = [
  {
    id: 'graca-transforma-lares',
    orderLabel: '01',
    category: 'Família & Graça',
    publishedLabel: '12 de dezembro',
    readTime: '5 min de leitura',
    title: 'A Graça que Transforma Lares e Relacionamentos',
    excerpt:
      'Como o perdão diário, a escuta paciente e o amor que vem de Deus renovam a rotina dentro de casa e restauram vínculos verdadeiros.',
    scriptureHint: 'Colossenses 3:13–14',
    scriptureQuote:
      'Suportem-se uns aos outros e perdoem as queixas que tiverem uns contra os outros. Perdoem como o Senhor lhes perdoou. Acima de tudo, porém, revistam-se do amor, que é o elo perfeito.',
    tone: 'ivory',
    coverImage: ASSET_PATHS.blogGracaLares,
    coverAlt:
      'Mesa de madeira iluminada pelo sol da manhã com café fresco, pão artesanal e ramos de oliveira perto de uma janela aberta',
    presentationVariant: 'hero-carousel',
    leadParagraph:
      'Nenhum lar nasce pronto. Por trás das mesas postas e dos sorrisos de domingo existem conversas difíceis, cansaços acumulados e pequenas feridas cotidianas — e é exatamente nesse chão comum que a graça de Deus gosta de agir.',
    sections: [
      {
        heading: 'Quando a graça entra pela porta da cozinha',
        paragraphs: [
          'Muitas vezes imaginamos a ação de Deus apenas em momentos solenes, mas a Escritura nos lembra que o evangelho se prova no tom de voz dentro de casa. A graça não exige que todos acertem o tempo todo; ela cria espaço seguro para reconhecer falhas sem medo de rejeição.',
          'Em vez de cobrar perfeição de quem caminha ao nosso lado, aprendemos a oferecer a mesma paciência que recebemos de Cristo todas as manhãs. Uma palavra mansa no fim de um dia exaustivo pode desarmar meses de distância.',
        ],
      },
      {
        heading: 'O hábito silencioso do perdão diário',
        paragraphs: [
          'Perdoar dentro de família raramente é um gesto único e grandioso. Quase sempre acontece em pequenos recomeços: escolher ouvir até o fim antes de responder, pedir desculpas sem justificativas escondidas e lembrar que o outro não é nosso adversário.',
          'Quando o perdão deixa de ser exceção e se torna clima da casa, os filhos crescem entendendo o caráter de Deus não apenas por discursos, mas pelo que testemunham à mesa.',
        ],
      },
    ],
    closingReflection:
      'Hoje, antes de encerrar o dia, escolha um gesto concreto de ternura com alguém da sua casa — uma escuta sem pressa, uma oração simples ou um agradecimento sincero.',
  },
  {
    id: 'permanecendo-inabalavel',
    orderLabel: '02',
    category: 'Fé & Esperança',
    publishedLabel: '08 de dezembro',
    readTime: '4 min de leitura',
    title: 'Permanecendo Inabalável na Promessa de Deus',
    excerpt:
      'Quando os dias parecem incertos, lembrar quem fez a promessa ancora o coração em paz firme e esperança viva.',
    scriptureHint: 'Hebreus 10:23',
    scriptureQuote:
      'Apeguemo-nos com firmeza à esperança que professamos, pois aquele que prometeu é fiel.',
    tone: 'deep-blue',
    coverImage: ASSET_PATHS.blogPromessaInabalavel,
    coverAlt:
      'Mar azul profundo e calmo encontrando falésias iluminadas pelo amanhecer dourado em um horizonte sereno',
    presentationVariant: 'hero-carousel',
    leadParagraph:
      'Há estações em que o cenário muda mais rápido do que conseguimos planejar. Permanecer inabalável não significa fingir que o vento não sopra, mas descobrir onde a nossa âncora está lançada.',
    sections: [
      {
        heading: 'A firmeza nasce do caráter de quem prometeu',
        paragraphs: [
          'O autor de Hebreus não nos convida a confiar na força do nosso próprio ânimo. Ele aponta para fora de nós: “aquele que prometeu é fiel”. Mesmo quando nossa coragem oscila, a fidelidade do Senhor permanece a mesma.',
          'Relembrar respostas antigas de oração e abrir os Salmos em momentos de incerteza ajuda a alinhar o olhar. A memória da fidelidade de Deus no passado sustenta os passos no presente.',
        ],
      },
      {
        heading: 'Esperança ativa em tempos de espera',
        paragraphs: [
          'Esperar em Deus nunca é passividade vazia. É continuar fazendo o bem, mantendo a oração honesta e caminhando perto da comunidade enquanto Deus trabalha no que ainda não vemos.',
          'Assim como a rocha na costa permanece firme enquanto as marés sobem e descem, a alma firmada na Palavra atravessa mudanças sem perder a paz.',
        ],
      },
    ],
    closingReflection:
      'Anote hoje uma promessa bíblica que fale ao seu momento atual e volte a ela sempre que a ansiedade tentar apressar o seu coração.',
  },
  {
    id: 'parabola-grao-de-mostarda',
    orderLabel: '03',
    category: 'Estudo Bíblico',
    publishedLabel: '04 de dezembro',
    readTime: '6 min de leitura',
    title: 'A Parábola do Grão de Mostarda: O Poder dos Pequenos Começos',
    excerpt:
      'Um olhar sereno sobre como passos discretos de fé, oração e fidelidade florescem nas mãos do Senhor além do que imaginamos.',
    scriptureHint: 'Mateus 13:31–32',
    scriptureQuote:
      'O Reino dos céus é como um grão de mostarda que um homem plantou em seu campo. Embora seja a menor dentre todas as sementes, quando cresce torna-se a maior das hortaliças.',
    tone: 'warm-sand',
    coverImage: ASSET_PATHS.blogGraoMostarda,
    coverAlt:
      'Broto verde delicado nascendo da terra fértil sob um raio suave de sol matinal',
    presentationVariant: 'editorial-portrait',
    leadParagraph:
      'Vivemos cercados pela pressa por resultados imediatos e visíveis. Jesus, porém, comparou o Reino de Deus a uma semente quase invisível na palma da mão — lembrando que o pequeno, quando entregue a Ele, carrega vida imensa.',
    sections: [
      {
        heading: 'Não despreze o que ainda está sob a terra',
        paragraphs: [
          'Quem olha para um terreno recém-semeado pode achar que nada aconteceu. O mesmo vale para uma oração silenciosa de cinco minutos antes do trabalho, um capítulo lido com atenção ou um gesto discreto de bondade que ninguém aplaudiu.',
          'No ritmo do Reino, raízes crescem no escondido antes que os ramos apareçam. Fidelidade no pouco não é um ensaio para a vida real; ela já é o solo onde Deus constrói frutos duradouros.',
        ],
      },
      {
        heading: 'Quando o crescimento vira abrigo para outros',
        paragraphs: [
          'Na parábola, a árvore não cresce apenas para chamar atenção para si mesma: “as aves do céu vêm fazer ninhos em seus ramos”. Tudo o que Deus faz florescer em nós tem vocação de acolhimento.',
          'Aquilo que hoje parece um recomeço modesto na sua fé pode se tornar, no tempo de Deus, sombra e descanso para amigos, vizinhos e familiares.',
        ],
      },
    ],
    closingReflection:
      'Qual pequeno passo fiel você pode plantar nesta semana sem esperar aplausos imediatos? Confie o crescimento às mãos do Senhor.',
  },
  {
    id: 'silencio-que-restaura-alma',
    orderLabel: '04',
    category: 'Oração & Paz',
    publishedLabel: '29 de novembro',
    readTime: '5 min de leitura',
    title: 'O Silêncio que Restaura a Alma em Dias Agitados',
    excerpt:
      'Reservar poucos minutos de quietude diante de Deus devolve clareza ao pensamento e descanso real ao coração.',
    scriptureHint: 'Salmos 46:10',
    scriptureQuote:
      'Parem de lutar! Saibam que eu sou Deus! Serei exaltado entre as nações, serei exaltado na terra.',
    tone: 'ivory',
    coverImage: ASSET_PATHS.blogSilencioAlma,
    coverAlt:
      'Bíblia aberta ao lado de uma xícara de chá de cerâmica sobre mesa clara com luz suave de janela',
    presentationVariant: 'compact-row',
    leadParagraph:
      'Entre notificações, compromissos e preocupações que não desligam, o silêncio pode parecer estranho no começo. Ainda assim, Jesus frequentemente se retirava para lugares tranquilos para orar — não para fugir da vida, mas para viver a partir da presença do Pai.',
    sections: [
      {
        heading: 'Quietude não é vazio, é companhia',
        paragraphs: [
          'Ficar em silêncio diante de Deus não exige frases elaboradas. Significa baixar a guarda, respirar fundo e reconhecer que o mundo continua seguro nas mãos dEle mesmo quando descansamos por alguns instantes.',
          'Dez minutos sem telas no início da manhã, com uma xícara de café e um salmo aberto, reordenam prioridades que horas de pressa só embaralham.',
        ],
      },
      {
        heading: 'Trazendo a calma do quarto para o meio do dia',
        paragraphs: [
          'Aos poucos, essa pausa matinal transborda para o restante da rotina. Antes de responder uma mensagem tensa ou tomar uma decisão difícil, lembramos que podemos inclinar o coração em uma oração silenciosa de segundos.',
        ],
      },
    ],
    closingReflection:
      'Experimente separar hoje dez minutos sem distrações apenas para ler um salmo devagar e agradecer a Deus pela companhia dEle.',
  },
  {
    id: 'servir-com-alegria-bairro',
    orderLabel: '05',
    category: 'Comunidade',
    publishedLabel: '23 de novembro',
    readTime: '4 min de leitura',
    title: 'Servir com Alegria: Como Pequenos Gestos Mudam o Bairro',
    excerpt:
      'Quando o evangelho ganha mãos, mesa posta e sorriso aberto, a fé deixa de ser teoria e se torna abraço visível.',
    scriptureHint: 'Gálatas 5:13',
    scriptureQuote:
      'Pelo amor, sirvam uns aos outros.',
    tone: 'warm-sand',
    coverImage: ASSET_PATHS.blogServirAlegria,
    coverAlt:
      'Mãos acolhedoras acomodando pão artesanal e frutas frescas em uma cesta trançada sobre mesa de madeira iluminada',
    presentationVariant: 'compact-row',
    leadParagraph:
      'Nem todo mundo pode resolver todos os problemas da cidade, mas cada um pode iluminar a calçada onde pisa. Servir o próximo é uma das formas mais bonitas de dizer que Deus se importa com gente de verdade.',
    sections: [
      {
        heading: 'A beleza do cuidado pelo nome',
        paragraphs: [
          'Quando montamos uma cesta de alimentos ou preparamos um jantar fraterno na igreja, o mais transformador não é apenas o que vai dentro da sacola, mas o olhar atento de quem pergunta: “como foi a sua semana?”.',
          'Servir com alegria cura tanto quem recebe quanto quem doa. Ao sair do centro das próprias preocupações, descobrimos uma leveza que só a generosidade oferece.',
        ],
      },
      {
        heading: 'Comece onde você já está',
        paragraphs: [
          'Você não precisa esperar um grande projeto para praticar o amor. Uma visita a um vizinho idoso, uma carona solidária ou algumas horas no sábado com a equipe de ação social já espalham o aroma do evangelho.',
        ],
      },
    ],
    closingReflection:
      'Olhe ao redor nesta semana: quem poderia receber de você um gesto simples de cuidado, companhia ou encorajamento?',
  },
  {
    id: 'caminhando-juntos-na-fe',
    orderLabel: '06',
    category: 'Vida em Comunidade',
    publishedLabel: '18 de novembro',
    readTime: '5 min de leitura',
    title: 'Caminhando Juntos na Fé: Por Que Ninguém Nasceu para Caminhar Só',
    excerpt:
      'A vida cristã floresce em mesas compartilhadas, orações mútuas e amizades que sustentam nossa caminhada em todas as estações.',
    scriptureHint: 'Eclesiastes 4:9–10',
    scriptureQuote:
      'É melhor ter companhia do que estar sozinho, porque maior é a recompensa do trabalho de duas pessoas. Se um cair, o amigo pode ajudá-lo a levantar-se.',
    tone: 'deep-blue',
    coverImage: ASSET_PATHS.blogCaminhandoJuntos,
    coverAlt:
      'Pátio acolhedor da igreja ao entardecer dourado com bancos de madeira, oliveiras e pessoas conversando com serenidade',
    presentationVariant: 'cinematic-wide',
    leadParagraph:
      'É possível assistir a uma mensagem sozinho na tela, mas não é possível viver o abraço da família de Deus isolado. Desde as primeiras páginas da Bíblia, descobrimos que fomos desenhados para pertencer.',
    sections: [
      {
        heading: 'Uma casa onde não precisamos usar máscaras',
        paragraphs: [
          'Igreja saudável não é vitrine de pessoas que já têm todas as respostas; é uma mesa larga onde celebramos vitórias e carregamos juntos os pesos da caminhada.',
          'Quando dividimos nossas dúvidas e orações com irmãos de confiança, percebemos que não estamos sozinhos nas batalhas e que a fé de um fortalece a do outro nos dias mais cansativos.',
        ],
      },
      {
        heading: 'Construindo laços um domingo por vez',
        paragraphs: [
          'Criar comunidade verdadeira leva tempo — começa ficando mais dez minutos para o café depois do culto, lembrando o nome de quem sentou ao lado ou aceitando o convite para um encontro durante a semana.',
          'Cada conversa sincera no pátio é um tijolo invisível construindo uma família espiritual para toda a vida.',
        ],
      },
    ],
    closingReflection:
      'No próximo culto, permita-se ficar alguns minutos a mais no café, cumprimentar um rosto novo e caminhar mais perto da nossa família.',
  },
];

export const BLOG_PREVIEW_POSTS: BlogPreviewPost[] = BLOG_ARTICLES.slice(0, 3);

export const CHURCH_LOCATION: ChurchLocationInfo = {
  name: 'Santuário da Fé',
  addressLine1: 'Rua das Oliveiras, 420 — Jardim Primavera',
  addressLine2: 'Estacionamento gratuito no local · Acesso facilitado',
  serviceHours: 'Domingos às 09:00 e 18:30 · Quartas às 20:00',
  welcomeMessage: 'As portas estão sempre abertas e o café já está passado esperando por você.',
  image: ASSET_PATHS.fachadaSantuario,
  imageAlt: 'Fachada acolhedora do Santuário da Fé em pedra clara, madeira natural e portas de vidro abertas',
  mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Igreja+Santuario+da+Fe+Rua+das+Oliveiras+420',
};
