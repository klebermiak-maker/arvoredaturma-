export type OrnamentType = 'bauble' | 'star' | 'bell' | 'candycane' | 'snowflake' | 'gift';

export type OrnamentFinish = 'glossy' | 'matte' | 'metallic';

export type TopperType = 'classic-star' | 'bethlehem' | 'royal-bow';

export type LightPattern =
  | 'music-sync'
  | 'beat-strobe'
  | 'golden-cascade'
  | 'rainbow-chase'
  | 'warm-twinkle';

export type SongId = 'jingle-bells' | 'silent-night' | 'we-wish' | 'o-tannenbaum';

export type ActiveTab = 'decorate' | 'gifts' | 'music' | 'ai-message' | 'gallery';

export type ArMode = 'off' | 'webxr' | 'camera-ar' | 'desk-preview';

export type GiftWrapStyle = 'plaid' | 'stars' | 'emerald' | 'cream' | 'ruby' | 'gold';

export type GiftRibbonStyle = 'satin' | 'glitter' | 'striped' | 'gold-trim' | 'polka';

export type GiftBowStyle = 'classic' | 'pompom' | 'butterfly' | 'star-crown';

export type LedStripTheme = 'rainbow' | 'christmas' | 'aurora' | 'gold-ice' | 'candy' | 'custom';

export type LedStripPattern = 'wave' | 'pulse' | 'chase' | 'twinkle' | 'strobe';

export interface LedStripConfig {
  theme: LedStripTheme;
  customColor: string;
  brightness: number;
  speed: number;
  pattern: LedStripPattern;
}

export type MagicParticlePalette =
  | 'winter-gold'
  | 'aurora-frost'
  | 'ruby-starlight'
  | 'sapphire-ice'
  | 'enchanted-rainbow'
  | 'custom';

export interface MagicParticleColorConfig {
  preset: MagicParticlePalette;
  snowColor: string;
  stardustColor: string;
}

export interface GiftBoxData {
  id: string;
  fromName: string;
  toName: string;
  surpriseTitle: string;
  surpriseMessage: string;
  wrapStyle: GiftWrapStyle;
  ribbonColor: string;
  ribbonStyle?: GiftRibbonStyle;
  bowStyle?: GiftBowStyle;
  slotIndex: number;
}

export interface OrnamentData {
  id: string;
  type: OrnamentType;
  color: string;
  finish: OrnamentFinish;
  position: [number, number, number];
  scale: number;
  rotationY: number;
}

export interface HolidayMessage {
  title: string;
  message: string;
  wish: string;
  recipient: string;
  tone: string;
}

export interface TreeCreation {
  id: string;
  studentName: string;
  className: string;
  treeTitle: string;
  topper: TopperType;
  lightPattern: LightPattern;
  ledStripTheme?: LedStripTheme;
  ledStripCustomColor?: string;
  ledStripPattern?: LedStripPattern;
  ledStripSpeed?: number;
  snowColor?: string;
  stardustColor?: string;
  ornaments: OrnamentData[];
  gifts?: GiftBoxData[];
  holidayMessage: HolidayMessage | null;
  thumbnail: string;
  likes: number;
  createdAt: string;
}

export interface VisualEffectsState {
  snow: boolean;
  stardust: boolean;
  aurora: boolean;
  garland: boolean;
  cascadeLights: boolean;
  ledStrips: boolean;
  winterBreeze: boolean;
}

export interface AudioMetrics {
  bass: number;
  mid: number;
  treble: number;
  energy: number;
  beatPulse: number;
  fastBeatPulse: number;
  beatCounter: number;
  currentBpm: number;
  bands: number[];
}

export const ORNAMENT_COLORS = [
  { id: 'ruby', name: 'Rubi Natalino', hex: '#c82d3b' },
  { id: 'gold', name: 'Ouro Imperial', hex: '#e2b959' },
  { id: 'silver', name: 'Prata Nevado', hex: '#dce5f2' },
  { id: 'emerald', name: 'Esmeralda', hex: '#1e8a5c' },
  { id: 'midnight', name: 'Azul Meia-Noite', hex: '#285ca8' },
  { id: 'champagne', name: 'Rosa Champanhe', hex: '#d98c9a' },
] as const;

export const ORNAMENT_TYPES: { id: OrnamentType; label: string }[] = [
  { id: 'bauble', label: 'Bola' },
  { id: 'star', label: 'Estrela' },
  { id: 'bell', label: 'Sino' },
  { id: 'candycane', label: 'Bengala' },
  { id: 'snowflake', label: 'Floco' },
  { id: 'gift', label: 'Mini Presente' },
];

export const TOPPER_OPTIONS: { id: TopperType; label: string }[] = [
  { id: 'classic-star', label: 'Estrela Clássica' },
  { id: 'bethlehem', label: 'Estrela de Belém' },
  { id: 'royal-bow', label: 'Laço Real' },
];

export const LIGHT_PATTERNS: { id: LightPattern; label: string }[] = [
  { id: 'music-sync', label: 'Ritmo Musical' },
  { id: 'beat-strobe', label: 'Estrobo Batida' },
  { id: 'golden-cascade', label: 'Cascata Dourada' },
  { id: 'rainbow-chase', label: 'Arco-Íris Festivo' },
  { id: 'warm-twinkle', label: 'Brilho Sereno' },
];

export const SONGS: { id: SongId; title: string; subtitle: string; bpm: number }[] = [
  { id: 'jingle-bells', title: 'Bate o Sino', subtitle: 'Jingle Bells', bpm: 132 },
  { id: 'silent-night', title: 'Noite Feliz', subtitle: 'Silent Night', bpm: 84 },
  { id: 'we-wish', title: 'Feliz Natal', subtitle: 'We Wish You a Merry Christmas', bpm: 124 },
  { id: 'o-tannenbaum', title: 'Pinheirinho', subtitle: 'O Tannenbaum', bpm: 102 },
];

export const GIFT_WRAP_OPTIONS: { id: GiftWrapStyle; label: string; swatch: string }[] = [
  { id: 'plaid', label: 'Xadrez Natalino', swatch: '#9b222e' },
  { id: 'stars', label: 'Noite Estrelada', swatch: '#19355c' },
  { id: 'emerald', label: 'Pinho Esmeralda', swatch: '#1a6e4a' },
  { id: 'cream', label: 'Linho Dourado', swatch: '#d9c7a6' },
  { id: 'ruby', label: 'Veludo Rubi', swatch: '#b9313d' },
  { id: 'gold', label: 'Ouro Festivo', swatch: '#c99b42' },
];

export const GIFT_RIBBON_COLORS: { id: string; label: string; hex: string }[] = [
  { id: 'gold', label: 'Ouro', hex: '#e6be63' },
  { id: 'crimson', label: 'Carmim', hex: '#c92d3d' },
  { id: 'silver', label: 'Prata', hex: '#e4eef9' },
  { id: 'emerald', label: 'Verde', hex: '#1e8a5c' },
  { id: 'sapphire', label: 'Azul', hex: '#3b7dd8' },
  { id: 'rosegold', label: 'Rosa Ouro', hex: '#e69ab0' },
  { id: 'amethyst', label: 'Ametista', hex: '#9c66e6' },
  { id: 'ivory', label: 'Marfim', hex: '#f4efe6' },
];

export const GIFT_RIBBON_STYLES: { id: GiftRibbonStyle; label: string }[] = [
  { id: 'satin', label: 'Cetim' },
  { id: 'glitter', label: 'Glitter' },
  { id: 'striped', label: 'Listrada' },
  { id: 'gold-trim', label: 'Borda Ouro' },
  { id: 'polka', label: 'Poá Estelar' },
];

export const GIFT_BOW_STYLES: { id: GiftBowStyle; label: string }[] = [
  { id: 'classic', label: 'Clássico' },
  { id: 'pompom', label: 'Pompom' },
  { id: 'butterfly', label: 'Borboleta' },
  { id: 'star-crown', label: 'Estrela' },
];

export const LED_STRIP_THEMES: {
  id: Exclude<LedStripTheme, 'custom'>;
  label: string;
  colors: [string, string, string];
  gradient: string;
}[] = [
  {
    id: 'rainbow',
    label: 'Arco-Íris',
    colors: ['#ff3b6b', '#ffd84d', '#33e0ff'],
    gradient: 'linear-gradient(90deg, #ff3b6b, #ffd84d, #2ee59d, #33c4ff, #b46cff)',
  },
  {
    id: 'christmas',
    label: 'Natal',
    colors: ['#ff334b', '#22d67a', '#ffcf54'],
    gradient: 'linear-gradient(90deg, #ff334b, #ffcf54, #22d67a)',
  },
  {
    id: 'aurora',
    label: 'Aurora',
    colors: ['#2be8b8', '#4cb8ff', '#a86bff'],
    gradient: 'linear-gradient(90deg, #2be8b8, #4cb8ff, #a86bff)',
  },
  {
    id: 'gold-ice',
    label: 'Ouro & Gelo',
    colors: ['#ffd970', '#eef8ff', '#5ec8ff'],
    gradient: 'linear-gradient(90deg, #ffd970, #eef8ff, #5ec8ff)',
  },
  {
    id: 'candy',
    label: 'Doce',
    colors: ['#ff5fa2', '#52f0c8', '#ffd966'],
    gradient: 'linear-gradient(90deg, #ff5fa2, #ffd966, #52f0c8)',
  },
];

export const LED_STRIP_PATTERNS: { id: LedStripPattern; label: string }[] = [
  { id: 'wave', label: 'Onda' },
  { id: 'pulse', label: 'Pulso' },
  { id: 'chase', label: 'Corrida' },
  { id: 'twinkle', label: 'Cintilar' },
  { id: 'strobe', label: 'Pisca' },
];

export const LED_SPEED_PRESETS: { label: string; value: number }[] = [
  { label: 'Lento', value: 0.45 },
  { label: 'Médio', value: 1.0 },
  { label: 'Rápido', value: 2.0 },
];

export const MAGIC_PARTICLE_PRESETS: {
  id: Exclude<MagicParticlePalette, 'custom'>;
  label: string;
  snowColor: string;
  stardustColor: string;
  gradient: string;
}[] = [
  {
    id: 'winter-gold',
    label: 'Neve & Ouro',
    snowColor: '#f4f9ff',
    stardustColor: '#ffdf85',
    gradient: 'linear-gradient(135deg, #f4f9ff 48%, #ffdf85 52%)',
  },
  {
    id: 'aurora-frost',
    label: 'Aurora',
    snowColor: '#8ef6e4',
    stardustColor: '#b084ff',
    gradient: 'linear-gradient(135deg, #8ef6e4 48%, #b084ff 52%)',
  },
  {
    id: 'ruby-starlight',
    label: 'Rubi Estelar',
    snowColor: '#ffd4e2',
    stardustColor: '#ff6b8b',
    gradient: 'linear-gradient(135deg, #ffd4e2 48%, #ff6b8b 52%)',
  },
  {
    id: 'sapphire-ice',
    label: 'Cristal Azul',
    snowColor: '#7fd4ff',
    stardustColor: '#d9f4ff',
    gradient: 'linear-gradient(135deg, #7fd4ff 48%, #d9f4ff 52%)',
  },
  {
    id: 'enchanted-rainbow',
    label: 'Prisma',
    snowColor: '#ffe794',
    stardustColor: '#66f7e5',
    gradient: 'linear-gradient(90deg, #ff6b9d, #ffd866, #66f7e5, #80bfff, #c084ff)',
  },
];
