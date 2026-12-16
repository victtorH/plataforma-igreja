export interface ColorToken {
  id: string;
  name: string;
  role: string;
  hex: string;
  cssVar: string;
  proportion: string;
  usage: string;
  onTextHex: string;
}

export interface EssencePrinciple {
  number: string;
  churchValue: string;
  applePillar: string;
  headline: string;
  description: string;
  uiApplication: string;
}

export interface TypeSpec {
  id: string;
  label: string;
  fontName: 'Fraunces' | 'Plus Jakarta Sans';
  size: string;
  lineHeight: string;
  weight: string;
  sample: string;
  usage: string;
  className: string;
}

export interface SpacingRadiusToken {
  token: string;
  value: string;
  px: number;
  usage: string;
  kind: 'radius' | 'touch' | 'spacing';
}

export const COLOR_TOKENS: ColorToken[] = [
  {
    id: 'areia',
    name: 'Areia',
    role: 'Fundo Principal (60%)',
    hex: '#F8F5EE',
    cssVar: '--color-sand',
    proportion: '60%',
    usage: 'Canvas principal de todas as telas. Substitui o branco clínico por acolhimento caloroso e luz natural.',
    onTextHex: '#132E47',
  },
  {
    id: 'marfim',
    name: 'Marfim Elevado',
    role: 'Superfícies & Cards',
    hex: '#FFFDF9',
    cssVar: '--color-sand-elevated',
    proportion: 'Superfície',
    usage: 'Cartões de agenda, mini cards de perguntas e barra inferior translúcida com elevação sutil.',
    onTextHex: '#132E47',
  },
  {
    id: 'azul-profundo',
    name: 'Azul Profundo',
    role: 'Estrutura & Tipografia (30%)',
    hex: '#132E47',
    cssVar: '--color-deep-blue',
    proportion: '30%',
    usage: 'Títulos, leitura principal, dia selecionado na agenda, ícones estruturais e divisores suaves.',
    onTextHex: '#F8F5EE',
  },
  {
    id: 'azul-santuario',
    name: 'Azul Santuário',
    role: 'Ação & Convite (10%)',
    hex: '#3B86B8',
    cssVar: '--color-sanctuary-blue',
    proportion: '10%',
    usage: 'Botões primários (Maps, Quero Participar, Confirmar Presença), aba ativa no iOS e estados de foco.',
    onTextHex: '#FFFDF9',
  },
  {
    id: 'ardosia-serena',
    name: 'Ardósia Serena',
    role: 'Texto Secundário & Metadados',
    hex: '#465E75',
    cssVar: '--color-deep-blue-muted',
    proportion: 'Apoio',
    usage: 'Horários, subtítulos, legendas e explicações sem perder contraste mínimo WCAG AA sobre Areia.',
    onTextHex: '#FFFDF9',
  },
];

export const ESSENCE_PRINCIPLES: EssencePrinciple[] = [
  {
    number: '01',
    churchValue: 'Família com quem você pode contar',
    applePillar: 'Deferência (Apple HIG)',
    headline: 'A interface recua para que as pessoas ocupem o centro',
    description:
      'Não projetamos um boletim frio ou institucional. Assim como o Apple Design valoriza espaço em branco e fotos autênticas, nossa paleta Areia (#F8F5EE) cria atmosfera de sala de casa aberta.',
    uiApplication: 'Fotografia calorosa em tela cheia, respiros amplos e zero ruído visual sobre rostos e histórias.',
  },
  {
    number: '02',
    churchValue: 'Acrescentar, nunca julgar',
    applePillar: 'Clareza (Apple HIG)',
    headline: 'Linguagem humana, portas abertas e zero barreiras',
    description:
      'Quem visita pela primeira vez não precisa decifrar códigos internos. Cada rótulo, horário e pergunta frequente é direto, gentil e imediatamente compreensível com um único toque.',
    uiApplication: 'Mini cards de FAQ sem pressão, botões com verbos claros e contraste rigoroso em luz externa.',
  },
  {
    number: '03',
    churchValue: 'Adoração vivida na prática',
    applePillar: 'Profundidade (Apple HIG)',
    headline: 'Da contemplação da Palavra ao cuidado concreto',
    description:
      'Seguimos os caminhos de Jesus tanto na adoração quanto no serviço ao próximo. Camadas translúcidas, abas nativas e folhas deslizantes conectam Palavra do Dia, Agenda e Amor em Ação.',
    uiApplication: 'Navegação por 4 abas nativas no alcance do polegar e folhas de detalhe com física suave.',
  },
];

export const TYPE_SPECS: TypeSpec[] = [
  {
    id: 'hero',
    label: 'Display Editorial',
    fontName: 'Fraunces',
    size: '34px / 2.125rem',
    lineHeight: '1.12',
    weight: '600',
    sample: 'Uma família para caminhar junto',
    usage: 'Banner de Próximo Culto, aberturas de tela e destaques da essência.',
    className: 'font-display text-[32px] leading-[1.12] font-semibold tracking-[-0.02em]',
  },
  {
    id: 'section',
    label: 'Título de Tela iOS (Large Title)',
    fontName: 'Fraunces',
    size: '26px / 1.625rem',
    lineHeight: '1.2',
    weight: '600',
    sample: 'Agenda da semana',
    usage: 'Cabeçalhos das abas Agenda, Amor em Ação e Igreja no padrão iOS.',
    className: 'font-display text-[26px] leading-[1.2] font-semibold tracking-[-0.015em]',
  },
  {
    id: 'verse',
    label: 'Palavra do Dia (Leitura Contemplativa)',
    fontName: 'Fraunces',
    size: '20px / 1.25rem',
    lineHeight: '1.5',
    weight: '400 Italic',
    sample: '“Onde estiverem dois ou três reunidos em meu nome, ali estou no meio deles.”',
    usage: 'Citação bíblica diária com ritmo calmo e alta legibilidade.',
    className: 'font-display italic text-[20px] leading-[1.5] font-normal',
  },
  {
    id: 'body',
    label: 'Corpo de Interface (Apple Body)',
    fontName: 'Plus Jakarta Sans',
    size: '15px / 0.9375rem',
    lineHeight: '1.6',
    weight: '400',
    sample: 'Venha como você está. Estamos aqui para somar na sua caminhada, ouvir e servir com amor.',
    usage: 'Respostas do FAQ, histórias de Amor em Ação e descrições de ministérios.',
    className: 'font-sans-ui text-[15px] leading-[1.6] font-normal',
  },
  {
    id: 'meta',
    label: 'Horários & Metadados Tabulares',
    fontName: 'Plus Jakarta Sans',
    size: '13px / 0.8125rem',
    lineHeight: '1.4',
    weight: '500',
    sample: 'Domingo · 09:00 · 1h30 · Salão Principal',
    usage: 'Linha do tempo da agenda e metadados sem caixas ou pílulas decorativas.',
    className: 'font-sans-ui text-[13px] leading-[1.4] font-medium tabular-nums',
  },
];

export const SPACING_RADIUS_TOKENS: SpacingRadiusToken[] = [
  {
    token: 'Alvo de Toque Mínimo',
    value: '44 × 44 pt',
    px: 44,
    usage: 'Padrão Apple HIG em todos os botões, dias do calendário, abas e cards tocáveis.',
    kind: 'touch',
  },
  {
    token: 'Raio de Folha & Banner',
    value: '28 px',
    px: 28,
    usage: 'Folha de detalhe do Amor em Ação, foto da fachada e contêineres de destaque.',
    kind: 'radius',
  },
  {
    token: 'Raio de Card Padrão',
    value: '20 px',
    px: 20,
    usage: 'Cards de culto na agenda, Palavra do Dia e mini cards expansíveis de FAQ.',
    kind: 'radius',
  },
  {
    token: 'Raio Interno (Aninhado)',
    value: '14 px',
    px: 14,
    usage: 'Botões internos e dia selecionado no calendário (r_interno = r_externo - padding).',
    kind: 'radius',
  },
  {
    token: 'Teto de Áreas Fixas Mobile',
    value: '≤ 15% altura',
    px: 64,
    usage: 'Barra inferior translúcida compacta (64px) deixando mais de 85% livres para o conteúdo.',
    kind: 'spacing',
  },
];

/**
 * Parses a 6-digit hex color string into linear RGB channels for WCAG luminance math.
 */
export function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const clean = hex.replace('#', '').trim();
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  const parsed = parseInt(full, 16);
  return {
    r: (parsed >> 16) & 255,
    g: (parsed >> 8) & 255,
    b: parsed & 255,
  };
}

export function relativeLuminance(hex: string): number {
  const { r, g, b } = hexToRgb(hex);
  const toLinear = (channel: number) => {
    const s = channel / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

/**
 * Calculates WCAG 2.1 contrast ratio between two hex colors (1.0 to 21.0).
 */
export function calculateContrastRatio(hexA: string, hexB: string): number {
  const lumA = relativeLuminance(hexA);
  const lumB = relativeLuminance(hexB);
  const lighter = Math.max(lumA, lumB);
  const darker = Math.min(lumA, lumB);
  return Number(((lighter + 0.05) / (darker + 0.05)).toFixed(2));
}

export function getWcagRating(ratio: number): 'AAA' | 'AA' | 'AA Grande' | 'Baixo' {
  if (ratio >= 7) return 'AAA';
  if (ratio >= 4.5) return 'AA';
  if (ratio >= 3) return 'AA Grande';
  return 'Baixo';
}
