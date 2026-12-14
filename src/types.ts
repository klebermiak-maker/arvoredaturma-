export type OrnamentType = 'bauble' | 'star' | 'bell' | 'candycane' | 'snowflake' | 'gift';

export type OrnamentFinish = 'glossy' | 'matte' | 'metallic';

export type TopperType = 'classic-star' | 'bethlehem' | 'royal-bow';

export type LightPattern = 'music-sync' | 'golden-cascade' | 'rainbow-chase' | 'warm-twinkle';

export type SongId = 'jingle-bells' | 'silent-night' | 'we-wish' | 'o-tannenbaum';

export type ActiveTab = 'decorate' | 'gifts' | 'music' | 'ai-message' | 'gallery';

export type ArMode = 'off' | 'webxr' | 'camera-ar' | 'desk-preview';

export type GiftWrapStyle = 'plaid' | 'stars' | 'emerald' | 'cream' | 'ruby' | 'gold';

export interface GiftBoxData {
  id: string;
  fromName: string;
  toName: string;
  surpriseTitle: string;
  surpriseMessage: string;
  wrapStyle: GiftWrapStyle;
  ribbonColor: string;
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
}

export interface AudioMetrics {
  bass: number;
  mid: number;
  treble: number;
  energy: number;
  beatPulse: number;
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
  { id: 'ivory', label: 'Marfim', hex: '#f4efe6' },
  { id: 'emerald', label: 'Verde', hex: '#1e8a5c' },
  { id: 'sapphire', label: 'Azul', hex: '#3b7dd8' },
];
