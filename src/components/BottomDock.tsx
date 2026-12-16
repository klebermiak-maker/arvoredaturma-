import {
  ChevronDown,
  ChevronUp,
  Eye,
  Gift,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Save,
  Snowflake,
  Sparkles,
  Trash2,
  Volume2,
  Wand2,
} from 'lucide-react';
import {
  ActiveTab,
  GIFT_BOW_STYLES,
  GIFT_RIBBON_COLORS,
  GIFT_RIBBON_STYLES,
  GIFT_WRAP_OPTIONS,
  GiftBowStyle,
  GiftBoxData,
  GiftRibbonStyle,
  GiftWrapStyle,
  HolidayMessage,
  LED_SPEED_PRESETS,
  LED_STRIP_PATTERNS,
  LED_STRIP_THEMES,
  LedStripConfig,
  LedStripPattern,
  LedStripTheme,
  LIGHT_PATTERNS,
  LightPattern,
  MAGIC_PARTICLE_PRESETS,
  MagicParticleColorConfig,
  MagicParticlePalette,
  ORNAMENT_COLORS,
  ORNAMENT_TYPES,
  OrnamentFinish,
  OrnamentType,
  SONGS,
  SongId,
  TOPPER_OPTIONS,
  TopperType,
  VisualEffectsState,
} from '../types';

interface BottomDockProps {
  activeTab: ActiveTab;
  collapsed: boolean;
  onToggleCollapse: () => void;

  // Decorate state
  selectedOrnamentType: OrnamentType;
  selectedColor: string;
  selectedFinish: OrnamentFinish;
  topper: TopperType;
  ornamentCount: number;
  selectedPlacedOrnamentId: string | null;
  onSelectOrnamentType: (t: OrnamentType) => void;
  onSelectColor: (hex: string) => void;
  onSelectFinish: (f: OrnamentFinish) => void;
  onSelectTopper: (t: TopperType) => void;
  onAutoDecorate: () => void;
  onUndoOrnament: () => void;
  onClearOrnaments: () => void;
  onDeleteSelectedOrnament: () => void;
  onCameraPreset: (p: 'front' | 'closeup' | 'topper' | 'gifts') => void;
  onOpenSaveModal: () => void;

  // Music & lights state
  isPlaying: boolean;
  currentSong: SongId;
  volume: number;
  lightPattern: LightPattern;
  effects: VisualEffectsState;
  ledStripConfig: LedStripConfig;
  particleColors: MagicParticleColorConfig;
  audioBands: number[];
  onTogglePlay: () => void;
  onSelectSong: (song: SongId) => void;
  onChangeVolume: (v: number) => void;
  onSelectLightPattern: (p: LightPattern) => void;
  onToggleEffect: (key: keyof VisualEffectsState) => void;
  onChangeLedStripTheme: (theme: LedStripTheme) => void;
  onChangeLedStripCustomColor: (hex: string) => void;
  onChangeLedStripBrightness: (v: number) => void;
  onChangeLedStripPattern: (pattern: LedStripPattern) => void;
  onChangeLedStripSpeed: (speed: number) => void;
  onSelectParticlePreset: (preset: Exclude<MagicParticlePalette, 'custom'>) => void;
  onChangeSnowColor: (hex: string) => void;
  onChangeStardustColor: (hex: string) => void;
  onSpawnMagicSnow: () => void;
  onTriggerFireworks: () => void;

  // AI Message state
  studentName: string;
  className: string;
  recipient: string;
  tone: string;
  customWish: string;
  isGeneratingAi: boolean;
  aiError: string | null;
  generatedMessage: HolidayMessage | null;
  onChangeStudentName: (v: string) => void;
  onChangeClassName: (v: string) => void;
  onChangeRecipient: (v: string) => void;
  onChangeTone: (v: string) => void;
  onChangeCustomWish: (v: string) => void;
  onGenerateAiMessage: () => void;
  onShowGeneratedCard: () => void;

  // Virtual Gift Boxes & Surprise Cards state
  gifts: GiftBoxData[];
  giftFrom: string;
  giftTo: string;
  giftTitle: string;
  giftMessage: string;
  giftWrap: GiftWrapStyle;
  giftRibbon: string;
  giftRibbonStyle: GiftRibbonStyle;
  giftBowStyle: GiftBowStyle;
  isSuggestingGiftAi: boolean;
  onChangeGiftFrom: (v: string) => void;
  onChangeGiftTo: (v: string) => void;
  onChangeGiftTitle: (v: string) => void;
  onChangeGiftMessage: (v: string) => void;
  onChangeGiftWrap: (w: GiftWrapStyle) => void;
  onChangeGiftRibbon: (hex: string) => void;
  onChangeGiftRibbonStyle: (s: GiftRibbonStyle) => void;
  onChangeGiftBowStyle: (b: GiftBowStyle) => void;
  onAttachGift: () => void;
  onSuggestGiftWithAi: () => void;
  onOpenGiftCard: (id: string) => void;
}

const FINISH_OPTIONS: { id: OrnamentFinish; label: string }[] = [
  { id: 'glossy', label: 'Brilhante' },
  { id: 'metallic', label: 'Metálico' },
  { id: 'matte', label: 'Fosco' },
];

const TONES = ['Carinhosa', 'Poética', 'Divertida', 'Inspiradora'];

export function BottomDock(props: BottomDockProps) {
  const { activeTab, collapsed, onToggleCollapse } = props;

  if (activeTab === 'gallery') {
    return null;
  }

  return (
    <div
      className={`fixed left-1/2 -translate-x-1/2 bottom-4 z-20 w-[94vw] max-w-[960px] transition-transform duration-200 ease-out ${
        collapsed ? 'translate-y-[calc(100%-30px)]' : 'translate-y-0'
      }`}
    >
      {/* Collapse / Expand Cinema Mode Handle */}
      <div className="flex justify-center">
        <button
          type="button"
          onClick={onToggleCollapse}
          aria-expanded={!collapsed}
          className="inline-flex items-center gap-1.5 px-4 py-1 text-xs font-medium text-[#d6e0ea] bg-[#0b1721]/95 border border-b-0 border-white/12 rounded-t-lg hover:text-[#f6f2ea] transition-colors cursor-pointer"
        >
          {collapsed ? (
            <>
              <ChevronUp className="w-3.5 h-3.5 text-[#d8b36a]" />
              <span>Mostrar controles</span>
            </>
          ) : (
            <>
              <ChevronDown className="w-3.5 h-3.5 text-[#d8b36a]" />
              <span>Ocultar controles</span>
            </>
          )}
        </button>
      </div>

      {/* Main Dock Surface (Solid/Semi-opaque — NO backdrop-blur over WebGL) */}
      <div className="bg-[#0b1721]/95 border border-white/12 rounded-xl px-4 py-3.5 shadow-2xl">
        {activeTab === 'decorate' && (
          <div className="flex flex-col gap-3">
            {/* Top Row: Ornament Types + Quick Actions */}
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex items-center gap-1 bg-white/5 p-1 rounded-lg overflow-x-auto">
                {ORNAMENT_TYPES.map((item) => {
                  const active = props.selectedOrnamentType === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => props.onSelectOrnamentType(item.id)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#d8b36a] text-[#07111a] font-semibold'
                          : 'text-[#c2d0de] hover:text-[#f6f2ea] hover:bg-white/6'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={props.onAutoDecorate}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#f6f2ea] bg-white/8 hover:bg-white/14 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  title="Decorar árvore automaticamente"
                >
                  <Wand2 className="w-3.5 h-3.5 text-[#d8b36a]" />
                  <span>Auto-decorar</span>
                </button>
                <button
                  type="button"
                  onClick={props.onUndoOrnament}
                  disabled={props.ornamentCount === 0}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#c2d0de] hover:text-[#f6f2ea] bg-white/5 hover:bg-white/10 disabled:opacity-40 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  title="Desfazer último enfeite"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Desfazer</span>
                </button>
                <button
                  type="button"
                  onClick={props.onClearOrnaments}
                  disabled={props.ornamentCount === 0}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#c2d0de] hover:text-[#f28b94] bg-white/5 hover:bg-white/10 disabled:opacity-40 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  title="Remover todos os enfeites"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Limpar</span>
                </button>
                <button
                  type="button"
                  onClick={props.onOpenSaveModal}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-[#f6f2ea] bg-[#b9313d] hover:bg-[#cc3b48] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Salvar na Galeria</span>
                </button>
              </div>
            </div>

            {/* Bottom Row: Colors, Finish, Topper, Camera Presets & Contextual Hint */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2.5 border-t border-white/8">
              {/* Color Swatches */}
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5" role="group" aria-label="Cor do enfeite">
                  {ORNAMENT_COLORS.map((c) => {
                    const selected = props.selectedColor === c.hex;
                    return (
                      <button
                        key={c.id}
                        type="button"
                        title={c.name}
                        aria-label={c.name}
                        onClick={() => props.onSelectColor(c.hex)}
                        className={`w-6 h-6 rounded-full transition-transform cursor-pointer ${
                          selected
                            ? 'ring-2 ring-[#f6f2ea] ring-offset-2 ring-offset-[#0b1721] scale-110'
                            : 'hover:scale-105 opacity-90'
                        }`}
                        style={{ backgroundColor: c.hex }}
                      />
                    );
                  })}
                </div>

                {/* Finish Selector */}
                <div className="flex items-center gap-1 bg-white/5 p-0.5 rounded-md">
                  {FINISH_OPTIONS.map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => props.onSelectFinish(f.id)}
                      className={`px-2 py-1 text-[11px] font-medium rounded whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                        props.selectedFinish === f.id
                          ? 'bg-white/15 text-[#f6f2ea]'
                          : 'text-[#96a8ba] hover:text-[#f6f2ea]'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>

                {/* Topper Selector */}
                <div className="hidden lg:flex items-center gap-1.5">
                  <span className="text-[11px] text-[#8ea0b2]">Topo:</span>
                  <select
                    aria-label="Enfeite do topo da árvore"
                    value={props.topper}
                    onChange={(e) => props.onSelectTopper(e.target.value as TopperType)}
                    className="bg-white/6 text-[#f6f2ea] text-xs rounded-md px-2 py-1 border border-white/10 focus:outline-none focus:border-[#d8b36a] cursor-pointer"
                  >
                    {TOPPER_OPTIONS.map((t) => (
                      <option key={t.id} value={t.id} className="bg-[#0b1721] text-[#f6f2ea]">
                        {t.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Right: Selected ornament removal or Camera Presets & Counter */}
              <div className="flex items-center gap-3">
                {props.selectedPlacedOrnamentId ? (
                  <button
                    type="button"
                    onClick={props.onDeleteSelectedOrnament}
                    className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-medium text-[#ffccd0] bg-[#b9313d]/40 hover:bg-[#b9313d]/65 border border-[#b9313d]/60 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Remover enfeite selecionado</span>
                  </button>
                ) : (
                  <div className="flex items-center gap-1.5 text-xs text-[#9cb0c2]">
                    <span className="font-mono-tabular text-[#d8b36a]">{props.ornamentCount}</span>
                    <span>enfeites</span>
                    <span aria-hidden="true">·</span>
                    <span className="hidden sm:inline">Clique nos galhos para pendurar · No céu para nevar</span>
                  </div>
                )}

                <div className="hidden md:flex items-center gap-1 bg-white/5 p-0.5 rounded-md">
                  {(
                    [
                      ['front', 'Frente'],
                      ['closeup', 'Detalhe'],
                      ['topper', 'Topo'],
                      ['gifts', 'Presentes'],
                    ] as const
                  ).map(([id, label]) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => props.onCameraPreset(id)}
                      className="px-2 py-1 text-[11px] font-medium text-[#96a8ba] hover:text-[#f6f2ea] hover:bg-white/8 rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'gifts' && (
          <div className="flex flex-col gap-3">
            {/* Row 1: Gift Sender, Recipient, Surprise Card Title & Message + Attach Button */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-2">
              <input
                type="text"
                value={props.giftFrom}
                onChange={(e) => props.onChangeGiftFrom(e.target.value)}
                placeholder="De (seu nome)"
                maxLength={45}
                className="lg:col-span-2 bg-white/6 border border-white/12 rounded-lg px-3 py-2 text-xs text-[#f6f2ea] placeholder:text-[#7e92a5] focus:outline-none focus:border-[#d8b36a]"
              />
              <input
                type="text"
                value={props.giftTo}
                onChange={(e) => props.onChangeGiftTo(e.target.value)}
                placeholder="Para (colega/turma)"
                maxLength={45}
                className="lg:col-span-2 bg-white/6 border border-white/12 rounded-lg px-3 py-2 text-xs text-[#f6f2ea] placeholder:text-[#7e92a5] focus:outline-none focus:border-[#d8b36a]"
              />
              <input
                type="text"
                value={props.giftTitle}
                onChange={(e) => props.onChangeGiftTitle(e.target.value)}
                placeholder="Título do cartão surpresa"
                maxLength={70}
                className="lg:col-span-2 bg-white/6 border border-white/12 rounded-lg px-3 py-2 text-xs text-[#f6f2ea] placeholder:text-[#7e92a5] focus:outline-none focus:border-[#d8b36a]"
              />
              <input
                type="text"
                value={props.giftMessage}
                onChange={(e) => props.onChangeGiftMessage(e.target.value)}
                placeholder="Escreva a surpresa escondida dentro da caixa..."
                maxLength={280}
                className="lg:col-span-3 bg-white/6 border border-white/12 rounded-lg px-3 py-2 text-xs text-[#f6f2ea] placeholder:text-[#7e92a5] focus:outline-none focus:border-[#d8b36a]"
              />
              <div className="lg:col-span-3 flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={props.onSuggestGiftWithAi}
                  disabled={props.isSuggestingGiftAi}
                  title="Sugerir cartão surpresa com IA"
                  className="inline-flex items-center justify-center gap-1 px-2.5 py-2 text-xs font-medium text-[#e2b959] bg-white/7 hover:bg-white/14 disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{props.isSuggestingGiftAi ? '...' : 'IA'}</span>
                </button>
                <button
                  type="button"
                  onClick={props.onAttachGift}
                  disabled={props.gifts.length >= 12}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#07111a] bg-[#d8b36a] hover:bg-[#e5c57f] disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Anexar Presente</span>
                </button>
              </div>
            </div>

            {/* Row 2: Wrap Paper & Ribbon Colors + Attached Gifts Quick Opener */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2.5 border-t border-white/8">
              <div className="flex flex-wrap items-center gap-4">
                {/* Wrapping paper swatches */}
                <div className="flex items-center gap-1.5">
                  <span className="text-[11px] text-[#8ea0b2] mr-0.5">Papel:</span>
                  {GIFT_WRAP_OPTIONS.map((w) => {
                    const selected = props.giftWrap === w.id;
                    return (
                      <button
                        key={w.id}
                        type="button"
                        title={w.label}
                        aria-label={`Papel ${w.label}`}
                        onClick={() => props.onChangeGiftWrap(w.id)}
                        className={`w-5 h-5 rounded-md transition-transform cursor-pointer ${
                          selected
                            ? 'ring-2 ring-[#f6f2ea] ring-offset-2 ring-offset-[#0b1721] scale-110'
                            : 'hover:scale-105 opacity-90'
                        }`}
                        style={{ backgroundColor: w.swatch }}
                      />
                    );
                  })}
                </div>

                {/* Ribbon color swatches */}
                <div className="flex items-center gap-1.5">
                  <span className="text-[11px] text-[#8ea0b2] mr-0.5">Cor da Fita:</span>
                  {GIFT_RIBBON_COLORS.map((r) => {
                    const selected = props.giftRibbon === r.hex;
                    return (
                      <button
                        key={r.id}
                        type="button"
                        title={r.label}
                        aria-label={`Cor da fita ${r.label}`}
                        onClick={() => props.onChangeGiftRibbon(r.hex)}
                        className={`w-5 h-5 rounded-full transition-transform cursor-pointer ${
                          selected
                            ? 'ring-2 ring-[#f6f2ea] ring-offset-2 ring-offset-[#0b1721] scale-110'
                            : 'hover:scale-105 opacity-90'
                        }`}
                        style={{ backgroundColor: r.hex }}
                      />
                    );
                  })}
                </div>
              </div>

              {/* Quick-open buttons for gifts under the tree */}
              <div className="flex items-center gap-1.5 overflow-x-auto max-w-full">
                <span className="font-mono-tabular text-[11px] text-[#9cb0c2] shrink-0 mr-1">
                  {props.gifts.length}/12
                </span>
                {props.gifts.slice(0, 4).map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => props.onOpenGiftCard(g.id)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-medium text-[#e5edf5] bg-white/6 hover:bg-white/14 border border-white/10 rounded-md whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                  >
                    <Gift className="w-3 h-3 text-[#d8b36a]" />
                    <span className="max-w-[90px] truncate">Para {g.toName}</span>
                  </button>
                ))}
                {props.gifts.length > 4 ? (
                  <span className="text-[11px] text-[#8ea0b2] whitespace-nowrap">
                    +{props.gifts.length - 4} sob a árvore
                  </span>
                ) : null}
              </div>
            </div>

            {/* Row 3: Decorative Ribbon Finish & Shimmering 3D Bow Style */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-white/8">
              <div className="flex items-center gap-2 overflow-x-auto">
                <span className="text-[11px] text-[#8ea0b2] shrink-0">Fita Decorativa:</span>
                <div className="flex items-center gap-1 bg-white/5 p-0.5 rounded-lg">
                  {GIFT_RIBBON_STYLES.map((st) => {
                    const active = props.giftRibbonStyle === st.id;
                    return (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() => props.onChangeGiftRibbonStyle(st.id)}
                        className={`px-2.5 py-1 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                          active
                            ? 'bg-white/16 text-[#f6f2ea] font-semibold'
                            : 'text-[#a8bacb] hover:text-[#f6f2ea]'
                        }`}
                      >
                        {st.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center gap-2 overflow-x-auto">
                <span className="text-[11px] text-[#8ea0b2] shrink-0">Laço Brilhante:</span>
                <div className="flex items-center gap-1 bg-white/5 p-0.5 rounded-lg">
                  {GIFT_BOW_STYLES.map((bow) => {
                    const active = props.giftBowStyle === bow.id;
                    return (
                      <button
                        key={bow.id}
                        type="button"
                        onClick={() => props.onChangeGiftBowStyle(bow.id)}
                        className={`px-2.5 py-1 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#d8b36a] text-[#07111a] font-semibold'
                            : 'text-[#a8bacb] hover:text-[#f6f2ea]'
                        }`}
                      >
                        {bow.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'music' && (
          <div className="flex flex-col gap-3">
            {/* Row 1: Play/Pause, 4 Festive Melodies, Equalizer & Volume */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 overflow-x-auto">
                <button
                  type="button"
                  onClick={props.onTogglePlay}
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#07111a] bg-[#d8b36a] hover:bg-[#e5c57f] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {props.isPlaying ? (
                    <>
                      <Pause className="w-3.5 h-3.5" />
                      <span>Pausar</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5" />
                      <span>Tocar Música</span>
                    </>
                  )}
                </button>

                <div className="flex items-center gap-1 bg-white/5 p-1 rounded-lg">
                  {SONGS.map((song) => {
                    const active = props.currentSong === song.id;
                    return (
                      <button
                        key={song.id}
                        type="button"
                        onClick={() => props.onSelectSong(song.id)}
                        className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                          active
                            ? 'bg-white/14 text-[#f6f2ea]'
                            : 'text-[#9db0c2] hover:text-[#f6f2ea]'
                        }`}
                      >
                        {song.title}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Equalizer Bars + Volume */}
              <div className="flex items-center gap-4 shrink-0">
                <div
                  className="flex items-end gap-[3px] h-6 w-16"
                  aria-hidden="true"
                >
                  {props.audioBands.map((val, i) => (
                    <div
                      key={i}
                      className="flex-1 bg-[#d8b36a] rounded-t-xs transition-transform duration-75"
                      style={{
                        height: `${Math.max(14, Math.round(val * 100))}%`,
                        opacity: props.isPlaying ? 0.5 + val * 0.5 : 0.22,
                      }}
                    />
                  ))}
                </div>

                <label className="flex items-center gap-2 text-xs text-[#9cb0c2]">
                  <Volume2 className="w-4 h-4 text-[#d8b36a]" />
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.02}
                    value={props.volume}
                    onChange={(e) => props.onChangeVolume(Number(e.target.value))}
                    className="festive-slider w-20"
                    aria-label="Volume da música"
                  />
                </label>
              </div>
            </div>

            {/* Row 2: Light Choreography Modes & Magical Effects */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2.5 border-t border-white/8">
              <div className="flex items-center gap-2 overflow-x-auto">
                <span className="text-xs text-[#8ea0b2] shrink-0">Luzes:</span>
                <div className="flex items-center gap-1 bg-white/5 p-0.5 rounded-lg">
                  {LIGHT_PATTERNS.map((pat) => (
                    <button
                      key={pat.id}
                      type="button"
                      onClick={() => props.onSelectLightPattern(pat.id)}
                      className={`px-2.5 py-1 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                        props.lightPattern === pat.id
                          ? 'bg-[#d8b36a] text-[#07111a] font-semibold'
                          : 'text-[#a8bacb] hover:text-[#f6f2ea]'
                      }`}
                    >
                      {pat.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-xs text-[#8ea0b2] mr-1">Efeitos:</span>
                {(
                  [
                    ['winterBreeze', 'Brisa'],
                    ['ledStrips', 'Fita LED'],
                    ['cascadeLights', 'Cascata'],
                    ['snow', 'Neve'],
                    ['stardust', 'Poeira Estelar'],
                    ['aurora', 'Aurora'],
                    ['garland', 'Guirlanda'],
                  ] as [keyof VisualEffectsState, string][]
                ).map(([key, label]) => {
                  const on = props.effects[key];
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => props.onToggleEffect(key)}
                      className={`px-2.5 py-1 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        on
                          ? 'bg-white/12 border-[#d8b36a]/60 text-[#f6f2ea]'
                          : 'bg-transparent border-white/10 text-[#8699ab] hover:text-[#f6f2ea]'
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={props.onSpawnMagicSnow}
                  className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-md bg-[#1a4b6e] hover:bg-[#23608b] border border-[#7ec8f2]/40 text-[#e8f6ff] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  title="Clique aqui ou no céu 3D para fazer cair flocos de neve mágicos"
                >
                  <Snowflake className="w-3 h-3 text-[#8ad8ff]" />
                  <span>Neve Mágica</span>
                </button>
                <button
                  type="button"
                  onClick={props.onTriggerFireworks}
                  className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-md bg-[#b9313d] hover:bg-[#cc3b48] text-[#f6f2ea] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Sparkles className="w-3 h-3" />
                  <span>Fogos</span>
                </button>
              </div>
            </div>

            {/* Row 3: Customizable Contour LED Strip Palette, Blink Pattern & Transition Speed */}
            {props.effects.ledStrips ? (
              <div className="flex flex-col gap-2 pt-2.5 border-t border-white/8">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2 overflow-x-auto">
                    <span className="text-xs text-[#8ea0b2] shrink-0">Fita LED:</span>
                    <div className="flex items-center gap-1 bg-white/5 p-0.5 rounded-lg">
                      {LED_STRIP_THEMES.map((theme) => {
                        const active = props.ledStripConfig.theme === theme.id;
                        return (
                          <button
                            key={theme.id}
                            type="button"
                            onClick={() => props.onChangeLedStripTheme(theme.id)}
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                              active
                                ? 'bg-white/16 text-[#f6f2ea] font-semibold'
                                : 'text-[#a8bacb] hover:text-[#f6f2ea]'
                            }`}
                          >
                            <span
                              aria-hidden="true"
                              className="w-3.5 h-2 rounded-xs shrink-0"
                              style={{ background: theme.gradient }}
                            />
                            <span>{theme.label}</span>
                          </button>
                        );
                      })}
                      <label
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                          props.ledStripConfig.theme === 'custom'
                            ? 'bg-white/16 text-[#f6f2ea] font-semibold'
                            : 'text-[#a8bacb] hover:text-[#f6f2ea]'
                        }`}
                        title="Escolher cor personalizada para a fita de LED"
                      >
                        <input
                          type="color"
                          value={props.ledStripConfig.customColor}
                          onChange={(e) => props.onChangeLedStripCustomColor(e.target.value)}
                          onClick={() => props.onChangeLedStripTheme('custom')}
                          aria-label="Cor personalizada da fita de LED"
                          className="w-3.5 h-3.5 rounded-xs border-0 bg-transparent p-0 cursor-pointer"
                        />
                        <span>Cor livre</span>
                      </label>
                    </div>
                  </div>

                  <label className="flex items-center gap-2 text-xs text-[#9cb0c2] shrink-0">
                    <span>Brilho LED</span>
                    <input
                      type="range"
                      min={0.4}
                      max={1.45}
                      step={0.05}
                      value={props.ledStripConfig.brightness}
                      onChange={(e) => props.onChangeLedStripBrightness(Number(e.target.value))}
                      className="festive-slider w-20"
                      aria-label="Brilho das fitas de LED"
                    />
                  </label>
                </div>

                {/* LED Blink Pattern & Transition Speed Controls */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2 overflow-x-auto">
                    <span className="text-xs text-[#8ea0b2] shrink-0">Padrão LED:</span>
                    <div className="flex items-center gap-1 bg-white/5 p-0.5 rounded-lg">
                      {LED_STRIP_PATTERNS.map((pat) => {
                        const active = props.ledStripConfig.pattern === pat.id;
                        return (
                          <button
                            key={pat.id}
                            type="button"
                            onClick={() => props.onChangeLedStripPattern(pat.id)}
                            className={`px-2.5 py-1 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                              active
                                ? 'bg-[#d8b36a] text-[#07111a] font-semibold'
                                : 'text-[#a8bacb] hover:text-[#f6f2ea]'
                            }`}
                          >
                            {pat.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5 flex-wrap">
                    <span className="text-xs text-[#8ea0b2] shrink-0">Velocidade:</span>
                    <div className="flex items-center gap-1 bg-white/5 p-0.5 rounded-lg">
                      {LED_SPEED_PRESETS.map((preset) => {
                        const active = Math.abs(props.ledStripConfig.speed - preset.value) < 0.12;
                        return (
                          <button
                            key={preset.label}
                            type="button"
                            onClick={() => props.onChangeLedStripSpeed(preset.value)}
                            className={`px-2 py-0.5 text-[11px] font-medium rounded whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                              active
                                ? 'bg-white/16 text-[#f6f2ea] font-semibold'
                                : 'text-[#96a8ba] hover:text-[#f6f2ea]'
                            }`}
                          >
                            {preset.label}
                          </button>
                        );
                      })}
                    </div>
                    <label className="flex items-center gap-2 text-xs text-[#9cb0c2] shrink-0">
                      <input
                        type="range"
                        min={0.25}
                        max={3.0}
                        step={0.05}
                        value={props.ledStripConfig.speed}
                        onChange={(e) => props.onChangeLedStripSpeed(Number(e.target.value))}
                        className="festive-slider w-20"
                        aria-label="Velocidade de transição das fitas de LED"
                      />
                      <span className="font-mono-tabular text-[11px] text-[#d8b36a] w-8 text-right">
                        {props.ledStripConfig.speed.toFixed(1)}x
                      </span>
                    </label>
                  </div>
                </div>
              </div>
            ) : null}

            {/* Row 4: Magical Color Selector for Snowflakes & Stardust */}
            {props.effects.snow || props.effects.stardust ? (
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2.5 border-t border-white/8">
                <div className="flex items-center gap-2 overflow-x-auto">
                  <span className="text-xs text-[#8ea0b2] shrink-0">Neve &amp; Poeira:</span>
                  <div className="flex items-center gap-1 bg-white/5 p-0.5 rounded-lg">
                    {MAGIC_PARTICLE_PRESETS.map((preset) => {
                      const active = props.particleColors.preset === preset.id;
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() => props.onSelectParticlePreset(preset.id)}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                            active
                              ? 'bg-white/16 text-[#f6f2ea] font-semibold'
                              : 'text-[#a8bacb] hover:text-[#f6f2ea]'
                          }`}
                        >
                          <span
                            aria-hidden="true"
                            className="w-3 h-3 rounded-full shrink-0 border border-white/20"
                            style={{ background: preset.gradient }}
                          />
                          <span>{preset.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="flex items-center gap-2.5 shrink-0">
                  <label
                    className="inline-flex items-center gap-1.5 px-2 py-1 text-xs text-[#c2d0de] bg-white/5 hover:bg-white/10 rounded-md transition-colors cursor-pointer whitespace-nowrap"
                    title="Personalizar cor dos flocos de neve"
                  >
                    <input
                      type="color"
                      value={props.particleColors.snowColor}
                      onChange={(e) => props.onChangeSnowColor(e.target.value)}
                      aria-label="Cor dos flocos de neve"
                      className="w-3.5 h-3.5 rounded-xs border-0 bg-transparent p-0 cursor-pointer"
                    />
                    <span>Neve</span>
                  </label>
                  <label
                    className="inline-flex items-center gap-1.5 px-2 py-1 text-xs text-[#c2d0de] bg-white/5 hover:bg-white/10 rounded-md transition-colors cursor-pointer whitespace-nowrap"
                    title="Personalizar cor da poeira estelar"
                  >
                    <input
                      type="color"
                      value={props.particleColors.stardustColor}
                      onChange={(e) => props.onChangeStardustColor(e.target.value)}
                      aria-label="Cor da poeira estelar"
                      className="w-3.5 h-3.5 rounded-xs border-0 bg-transparent p-0 cursor-pointer"
                    />
                    <span>Poeira</span>
                  </label>
                </div>
              </div>
            ) : null}
          </div>
        )}

        {activeTab === 'ai-message' && (
          <div className="flex flex-col gap-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
              <input
                type="text"
                value={props.studentName}
                onChange={(e) => props.onChangeStudentName(e.target.value)}
                placeholder="Nome do aluno"
                maxLength={50}
                className="bg-white/6 border border-white/12 rounded-lg px-3 py-2 text-xs text-[#f6f2ea] placeholder:text-[#7e92a5] focus:outline-none focus:border-[#d8b36a]"
              />
              <input
                type="text"
                value={props.className}
                onChange={(e) => props.onChangeClassName(e.target.value)}
                placeholder="Turma (ex: 5º Ano B)"
                maxLength={35}
                className="bg-white/6 border border-white/12 rounded-lg px-3 py-2 text-xs text-[#f6f2ea] placeholder:text-[#7e92a5] focus:outline-none focus:border-[#d8b36a]"
              />
              <input
                type="text"
                value={props.recipient}
                onChange={(e) => props.onChangeRecipient(e.target.value)}
                placeholder="Para quem? (ex: Toda a Turma)"
                maxLength={50}
                className="bg-white/6 border border-white/12 rounded-lg px-3 py-2 text-xs text-[#f6f2ea] placeholder:text-[#7e92a5] focus:outline-none focus:border-[#d8b36a]"
              />
              <input
                type="text"
                value={props.customWish}
                onChange={(e) => props.onChangeCustomWish(e.target.value)}
                placeholder="Tema/desejo (ex: amizade, paz)"
                maxLength={100}
                className="bg-white/6 border border-white/12 rounded-lg px-3 py-2 text-xs text-[#f6f2ea] placeholder:text-[#7e92a5] focus:outline-none focus:border-[#d8b36a]"
              />
              <button
                type="button"
                onClick={props.onGenerateAiMessage}
                disabled={props.isGeneratingAi}
                className="inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold text-[#07111a] bg-[#d8b36a] hover:bg-[#e5c57f] disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{props.isGeneratingAi ? 'Criando cartão...' : 'Gerar com IA'}</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-white/8">
              <div className="flex items-center gap-2">
                <span className="text-xs text-[#8ea0b2]">Estilo:</span>
                <div className="flex items-center gap-1 bg-white/5 p-0.5 rounded-lg">
                  {TONES.map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => props.onChangeTone(t)}
                      className={`px-2.5 py-1 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                        props.tone === t
                          ? 'bg-white/15 text-[#f6f2ea]'
                          : 'text-[#96a8ba] hover:text-[#f6f2ea]'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-3">
                {props.aiError ? (
                  <span className="text-xs text-[#f59ba2]">{props.aiError}</span>
                ) : props.generatedMessage ? (
                  <button
                    type="button"
                    onClick={props.onShowGeneratedCard}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#e2b959] hover:text-[#f5d588] transition-colors cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Ver cartão: {props.generatedMessage.title}</span>
                  </button>
                ) : (
                  <span className="text-xs text-[#8ea0b2]">
                    A IA personaliza o cartão com os enfeites da sua árvore
                  </span>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
