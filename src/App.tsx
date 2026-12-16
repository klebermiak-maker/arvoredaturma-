import { useCallback, useEffect, useRef, useState } from 'react';
import { HolidayAudioEngine } from './audio/holidaySynth';
import { ActiveArHud, ArLauncherModal } from './components/ArOverlay';
import { BottomDock } from './components/BottomDock';
import { FestiveCountdown } from './components/FestiveCountdown';
import {
  AiGreetingCardModal,
  GalleryModal,
  SaveCreationModal,
} from './components/GalleryModal';
import { SurpriseGiftModal } from './components/SurpriseGiftModal';
import { TopBar } from './components/TopBar';
import { ChristmasSceneEngine } from './three/ChristmasSceneEngine';
import { generateAutoOrnaments } from './three/treeBuilder';
import {
  ActiveTab,
  ArMode,
  GIFT_RIBBON_COLORS,
  GiftBowStyle,
  GiftBoxData,
  GiftRibbonStyle,
  GiftWrapStyle,
  HolidayMessage,
  LedStripConfig,
  LedStripPattern,
  LedStripTheme,
  LightPattern,
  MAGIC_PARTICLE_PRESETS,
  MagicParticleColorConfig,
  ORNAMENT_COLORS,
  ORNAMENT_TYPES,
  OrnamentData,
  OrnamentFinish,
  OrnamentType,
  SongId,
  TopperType,
  TreeCreation,
  VisualEffectsState,
} from './types';

const GALLERY_STORAGE_KEY = 'arvore-da-turma-gallery-v1';

function readLocalGallery(): TreeCreation[] {
  try {
    const raw = window.localStorage.getItem(GALLERY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as TreeCreation[]) : [];
  } catch {
    return [];
  }
}

function writeLocalGallery(items: TreeCreation[]): void {
  try {
    window.localStorage.setItem(GALLERY_STORAGE_KEY, JSON.stringify(items.slice(0, 40)));
  } catch {
    // Ignore quota errors on large thumbnails
  }
}

function mergeGalleryItems(remote: TreeCreation[], local: TreeCreation[]): TreeCreation[] {
  const map = new Map<string, TreeCreation>();
  for (const item of remote) {
    map.set(item.id, item);
  }
  for (const item of local) {
    const existing = map.get(item.id);
    if (!existing) {
      map.set(item.id, item);
    } else if (item.likes > existing.likes) {
      map.set(item.id, { ...existing, likes: item.likes });
    }
  }
  return Array.from(map.values()).sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

const INITIAL_GIFTS: GiftBoxData[] = [
  {
    id: 'gift-init-1',
    fromName: 'Turma do 5º Ano',
    toName: 'Professora',
    surpriseTitle: 'Obrigado por Este Ano!',
    surpriseMessage:
      'Cada aula foi um presente especial. Desejamos um Natal repleto de descanso, carinho e alegria ao lado da sua família!',
    wrapStyle: 'plaid',
    ribbonColor: '#e6be63',
    ribbonStyle: 'gold-trim',
    bowStyle: 'pompom',
    slotIndex: 0,
  },
  {
    id: 'gift-init-2',
    fromName: 'Amigo Secreto',
    toName: 'Toda a Sala',
    surpriseTitle: 'Vale-Abraço de Natal',
    surpriseMessage:
      'Que a amizade que construímos neste ano continue brilhando em todas as aventuras e projetos do próximo ano letivo.',
    wrapStyle: 'stars',
    ribbonColor: '#e4eef9',
    ribbonStyle: 'glitter',
    bowStyle: 'star-crown',
    slotIndex: 1,
  },
  {
    id: 'gift-init-3',
    fromName: 'Pedro H.',
    toName: 'Colegas',
    surpriseTitle: 'Boas Férias Mágicas',
    surpriseMessage:
      'Que o espírito natalino encha nossas férias de histórias incríveis, brincadeiras e paz. Feliz Natal!',
    wrapStyle: 'emerald',
    ribbonColor: '#c92d3d',
    ribbonStyle: 'striped',
    bowStyle: 'butterfly',
    slotIndex: 2,
  },
  {
    id: 'gift-init-4',
    fromName: 'Clara S.',
    toName: 'Família Escolar',
    surpriseTitle: 'Estrela de Gratidão',
    surpriseMessage:
      'Um cartão surpresa escondido debaixo da árvore para lembrar que aprender juntos é o melhor presente de fim de ano.',
    wrapStyle: 'cream',
    ribbonColor: '#e69ab0',
    ribbonStyle: 'polka',
    bowStyle: 'classic',
    slotIndex: 3,
  },
];

const INITIAL_ORNAMENTS: OrnamentData[] = [
  { id: 'init-1', type: 'bauble', color: '#c82d3b', finish: 'glossy', position: [0.68, 1.48, 0.56], scale: 1.02, rotationY: 0.7 },
  { id: 'init-2', type: 'star', color: '#e2b959', finish: 'metallic', position: [-0.56, 2.02, 0.52], scale: 1.05, rotationY: -0.8 },
  { id: 'init-3', type: 'bell', color: '#e2b959', finish: 'metallic', position: [0.46, 2.48, 0.36], scale: 1.0, rotationY: 0.9 },
  { id: 'init-4', type: 'candycane', color: '#c82d3b', finish: 'glossy', position: [-0.74, 1.32, 0.44], scale: 1.05, rotationY: -1.0 },
  { id: 'init-5', type: 'snowflake', color: '#dce5f2', finish: 'metallic', position: [0.24, 2.98, 0.28], scale: 0.96, rotationY: 0.6 },
  { id: 'init-6', type: 'gift', color: '#1e8a5c', finish: 'matte', position: [0.05, 1.72, 0.82], scale: 1.0, rotationY: 0.1 },
  { id: 'init-7', type: 'bauble', color: '#285ca8', finish: 'glossy', position: [-0.36, 2.66, 0.34], scale: 0.98, rotationY: -0.7 },
  { id: 'init-8', type: 'bauble', color: '#e2b959', finish: 'metallic', position: [0.76, 1.18, -0.42], scale: 1.04, rotationY: 2.0 },
  { id: 'init-9', type: 'star', color: '#dce5f2', finish: 'glossy', position: [-0.52, 2.18, -0.46], scale: 1.0, rotationY: -2.2 },
  { id: 'init-10', type: 'bell', color: '#d98c9a', finish: 'glossy', position: [0.35, 1.92, -0.64], scale: 1.0, rotationY: 2.5 },
];

export default function App() {
  // Navigation & HUD state
  const [activeTab, setActiveTab] = useState<ActiveTab>('decorate');
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [celebrationTitle, setCelebrationTitle] = useState<string | null>(null);

  // Tree customization state
  const [ornaments, setOrnaments] = useState<OrnamentData[]>(INITIAL_ORNAMENTS);
  const [selectedOrnamentType, setSelectedOrnamentType] = useState<OrnamentType>('bauble');
  const [selectedColor, setSelectedColor] = useState<string>(ORNAMENT_COLORS[0].hex);
  const [selectedFinish, setSelectedFinish] = useState<OrnamentFinish>('glossy');
  const [topper, setTopper] = useState<TopperType>('classic-star');
  const [selectedPlacedId, setSelectedPlacedId] = useState<string | null>(null);

  // Virtual Gift Boxes & Surprise Cards state
  const [gifts, setGifts] = useState<GiftBoxData[]>(INITIAL_GIFTS);
  const [openGiftId, setOpenGiftId] = useState<string | null>(null);
  const [giftFrom, setGiftFrom] = useState('');
  const [giftTo, setGiftTo] = useState('');
  const [giftTitle, setGiftTitle] = useState('');
  const [giftMessage, setGiftMessage] = useState('');
  const [giftWrap, setGiftWrap] = useState<GiftWrapStyle>('ruby');
  const [giftRibbon, setGiftRibbon] = useState<string>(GIFT_RIBBON_COLORS[0].hex);
  const [giftRibbonStyle, setGiftRibbonStyle] = useState<GiftRibbonStyle>('glitter');
  const [giftBowStyle, setGiftBowStyle] = useState<GiftBowStyle>('pompom');
  const [isSuggestingGiftAi, setIsSuggestingGiftAi] = useState(false);

  // Music & lights state
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentSong, setCurrentSong] = useState<SongId>('jingle-bells');
  const [volume, setVolume] = useState(0.65);
  const [lightPattern, setLightPattern] = useState<LightPattern>('music-sync');
  const [effects, setEffects] = useState<VisualEffectsState>({
    snow: true,
    stardust: true,
    aurora: true,
    garland: true,
    cascadeLights: true,
    ledStrips: true,
    winterBreeze: true,
  });
  const [ledStripConfig, setLedStripConfig] = useState<LedStripConfig>({
    theme: 'rainbow',
    customColor: '#ff4d94',
    brightness: 1.0,
    speed: 1.0,
    pattern: 'wave',
  });
  const [particleColors, setParticleColors] = useState<MagicParticleColorConfig>({
    preset: 'winter-gold',
    snowColor: '#f4f9ff',
    stardustColor: '#ffdf85',
  });
  const [audioBands, setAudioBands] = useState<number[]>([0, 0, 0, 0, 0, 0, 0, 0]);

  // AI Message & Student Identity state
  const [studentName, setStudentName] = useState('');
  const [className, setClassName] = useState('5º Ano B');
  const [treeTitle, setTreeTitle] = useState('');
  const [recipient, setRecipient] = useState('Toda a Turma');
  const [tone, setTone] = useState('Carinhosa');
  const [customWish, setCustomWish] = useState('');
  const [isGeneratingAi, setIsGeneratingAi] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [generatedMessage, setGeneratedMessage] = useState<HolidayMessage | null>(null);
  const [showAiCardModal, setShowAiCardModal] = useState(false);

  // Gallery state
  const [galleryItems, setGalleryItems] = useState<TreeCreation[]>([]);
  const [galleryLoading, setGalleryLoading] = useState(true);
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [savingGallery, setSavingGallery] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  // WebXR & Camera AR state
  const [showArLauncher, setShowArLauncher] = useState(false);
  const [webXrSupported, setWebXrSupported] = useState(false);
  const [arMode, setArMode] = useState<ArMode>('off');
  const [arError, setArError] = useState<string | null>(null);
  const [xrPlaced, setXrPlaced] = useState(false);
  const [arScale, setArScale] = useState(0.28);
  const [arRotation, setArRotation] = useState(0);
  const [arOffset, setArOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [cameraFacing, setCameraFacing] = useState<'environment' | 'user'>('environment');

  // Refs for stable WebGL & audio lifecycle
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<ChristmasSceneEngine | null>(null);
  const audioRef = useRef<HolidayAudioEngine | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const arDomOverlayRef = useRef<HTMLDivElement | null>(null);

  // Mutable ref mirroring active brush settings so Three.js click handler never goes stale
  const brushRef = useRef({
    type: selectedOrnamentType,
    color: selectedColor,
    finish: selectedFinish,
  });
  useEffect(() => {
    brushRef.current = {
      type: selectedOrnamentType,
      color: selectedColor,
      finish: selectedFinish,
    };
  }, [selectedOrnamentType, selectedColor, selectedFinish]);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 3200);
  }, []);

  // Load Class Gallery from API merged with localStorage backup (Vercel-safe across cold starts)
  const fetchGallery = useCallback(async () => {
    const localItems = readLocalGallery();
    try {
      setGalleryLoading(true);
      const res = await fetch('/api/gallery');
      if (res.ok) {
        const data = await res.json();
        const remoteItems: TreeCreation[] = Array.isArray(data.items) ? data.items : [];
        const merged = mergeGalleryItems(remoteItems, localItems);
        setGalleryItems(merged);
      } else if (localItems.length > 0) {
        setGalleryItems(localItems);
      }
    } catch {
      if (localItems.length > 0) {
        setGalleryItems(localItems);
      }
    } finally {
      setGalleryLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchGallery();
  }, [fetchGallery]);

  // Mount Three.js WebGL Engine & Audio Synth once
  useEffect(() => {
    const container = canvasMountRef.current;
    if (!container) return;

    const audio = new HolidayAudioEngine();
    audioRef.current = audio;

    const engine = new ChristmasSceneEngine(container, audio, {
      onTreeBranchClick: (point, rotationY) => {
        const { type, color, finish } = brushRef.current;
        const newOrnament: OrnamentData = {
          id: `orn-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          type,
          color,
          finish,
          position: point,
          scale: 1.0,
          rotationY,
        };
        setOrnaments((prev) => {
          if (prev.length >= 65) {
            return [...prev.slice(1), newOrnament];
          }
          return [...prev, newOrnament];
        });
        setSelectedPlacedId(null);
      },
      onOrnamentSelect: (id) => {
        setSelectedPlacedId(id);
      },
      onGiftClick: (giftId) => {
        setOpenGiftId(giftId);
      },
      onWebXRStateChange: (active, placed, message) => {
        setXrPlaced(placed);
        if (!active) {
          setArMode((prev) => (prev === 'webxr' ? 'off' : prev));
        }
        if (message) {
          setArError(message);
        }
      },
      onAudioMetrics: (bands) => {
        setAudioBands(bands);
      },
    });
    engineRef.current = engine;

    engine.checkWebXRSupport().then((supported) => {
      setWebXrSupported(supported);
    });

    return () => {
      engine.dispose();
      engineRef.current = null;
      audio.dispose();
      audioRef.current = null;
    };
  }, []);

  // Sync reactive state into Three.js engine
  useEffect(() => {
    engineRef.current?.syncOrnaments(ornaments, selectedPlacedId);
  }, [ornaments, selectedPlacedId]);

  useEffect(() => {
    engineRef.current?.syncGifts(gifts, openGiftId);
  }, [gifts, openGiftId]);

  useEffect(() => {
    engineRef.current?.setTopper(topper);
  }, [topper]);

  useEffect(() => {
    engineRef.current?.setLightPattern(lightPattern);
  }, [lightPattern]);

  useEffect(() => {
    engineRef.current?.setEffects(effects);
  }, [effects]);

  useEffect(() => {
    engineRef.current?.setLedStripConfig(ledStripConfig);
  }, [ledStripConfig]);

  useEffect(() => {
    engineRef.current?.setMagicParticleColors(particleColors);
  }, [particleColors]);

  useEffect(() => {
    engineRef.current?.setDecorateInteractive(activeTab !== 'gallery' && arMode !== 'webxr');
  }, [activeTab, arMode]);

  useEffect(() => {
    engineRef.current?.setArTransform(arScale, arRotation, arOffset.x, arOffset.y);
  }, [arScale, arRotation, arOffset]);

  // Keyboard shortcuts: H toggles Cinema Mode dock, Delete removes selected ornament
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;

      if (e.key === 'h' || e.key === 'H') {
        setDockCollapsed((c) => !c);
      } else if ((e.key === 'Delete' || e.key === 'Backspace') && selectedPlacedId) {
        setOrnaments((prev) => prev.filter((o) => o.id !== selectedPlacedId));
        setSelectedPlacedId(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedPlacedId]);

  // --- Decorate Handlers ---
  const handleSelectColor = (hex: string) => {
    setSelectedColor(hex);
    if (selectedPlacedId) {
      setOrnaments((prev) =>
        prev.map((o) => (o.id === selectedPlacedId ? { ...o, color: hex } : o))
      );
    }
  };

  const handleSelectFinish = (finish: OrnamentFinish) => {
    setSelectedFinish(finish);
    if (selectedPlacedId) {
      setOrnaments((prev) =>
        prev.map((o) => (o.id === selectedPlacedId ? { ...o, finish } : o))
      );
    }
  };

  const handleAutoDecorate = () => {
    const autoList = generateAutoOrnaments(22);
    setOrnaments(autoList);
    setSelectedPlacedId(null);
    engineRef.current?.triggerSparkleBurst(0, 2.2, 0);
    audioRef.current?.playMagicBurst();
    showToast('Árvore decorada automaticamente com 22 enfeites.');
  };

  const handleUndoOrnament = () => {
    setOrnaments((prev) => prev.slice(0, -1));
    setSelectedPlacedId(null);
  };

  const handleClearOrnaments = () => {
    setOrnaments([]);
    setSelectedPlacedId(null);
  };

  const handleDeleteSelectedOrnament = () => {
    if (!selectedPlacedId) return;
    setOrnaments((prev) => prev.filter((o) => o.id !== selectedPlacedId));
    setSelectedPlacedId(null);
  };

  // --- Virtual Gift Boxes & Surprise Cards Handlers ---
  const handleSelectTab = (tab: ActiveTab) => {
    setActiveTab(tab);
    if (arMode === 'off') {
      if (tab === 'gifts') {
        engineRef.current?.setCameraPreset('gifts');
      } else if (activeTab === 'gifts' && tab !== 'gallery') {
        engineRef.current?.setCameraPreset('front');
      }
    }
  };

  const handleAttachGift = () => {
    if (gifts.length >= 12) {
      showToast('Limite de 12 presentes ao redor da árvore atingido.');
      return;
    }
    const cleanTo = giftTo.trim() || 'Toda a Turma';
    const cleanFrom = giftFrom.trim() || studentName.trim() || 'Amigo Secreto';
    const cleanTitle = giftTitle.trim() || `Surpresa para ${cleanTo}`;
    const cleanMessage =
      giftMessage.trim() ||
      `Um presente virtual cheio de carinho e boas energias para ${cleanTo}. Boas festas!`;

    const usedSlots = new Set(gifts.map((g) => g.slotIndex));
    let nextSlot = 0;
    for (let i = 0; i < 12; i++) {
      if (!usedSlots.has(i)) {
        nextSlot = i;
        break;
      }
    }

    const newGift: GiftBoxData = {
      id: `gift-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      fromName: cleanFrom,
      toName: cleanTo,
      surpriseTitle: cleanTitle,
      surpriseMessage: cleanMessage,
      wrapStyle: giftWrap,
      ribbonColor: giftRibbon,
      ribbonStyle: giftRibbonStyle,
      bowStyle: giftBowStyle,
      slotIndex: nextSlot,
    };

    setGifts((prev) => [...prev, newGift]);
    setGiftTo('');
    setGiftTitle('');
    setGiftMessage('');
    engineRef.current?.setCameraPreset('gifts');
    engineRef.current?.triggerGiftBurst(nextSlot);
    audioRef.current?.playMagicBurst();
    showToast(`Presente para ${cleanTo} colocado embaixo da árvore!`);
  };

  const handleSuggestGiftWithAi = async () => {
    setIsSuggestingGiftAi(true);
    try {
      const res = await fetch('/api/generate-message', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentName: giftFrom.trim() || studentName.trim() || 'Estudante',
          className: className.trim() || 'Turma',
          recipient: giftTo.trim() || 'Amigo Secreto',
          tone: 'Carinhosa',
          customWish: 'cartão surpresa dentro de uma caixa de presente debaixo da árvore',
          ornamentCount: ornaments.length,
        }),
      });
      const rawText = await res.text();
      let data: { title?: string; message?: string; error?: string } = {};
      try {
        data = rawText ? JSON.parse(rawText) : {};
      } catch {
        throw new Error(`Erro no servidor (${res.status}). Verifique a rota /api/generate-message e a chave GEMINI_API_KEY na Vercel.`);
      }
      if (!res.ok) {
        throw new Error(data.error || 'Erro ao sugerir cartão.');
      }
      setGiftTitle(String(data.title || 'Presente Surpresa').slice(0, 70));
      setGiftMessage(String(data.message || '').slice(0, 280));
      audioRef.current?.playPlaceChime();
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Não foi possível sugerir com IA.');
    } finally {
      setIsSuggestingGiftAi(false);
    }
  };

  const handleOpenGiftCard = (id: string) => {
    const found = gifts.find((g) => g.id === id);
    if (!found) return;
    setOpenGiftId(id);
    engineRef.current?.setCameraPreset('gifts');
    engineRef.current?.triggerGiftBurst(found.slotIndex);
    audioRef.current?.playMagicBurst();
  };

  const handleRemoveGift = (id: string) => {
    setGifts((prev) => prev.filter((g) => g.id !== id));
    setOpenGiftId(null);
    showToast('Presente removido debaixo da árvore.');
  };

  // --- Music & Lights Handlers ---
  const handleTogglePlay = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (isPlaying) {
      audio.stop();
      setIsPlaying(false);
    } else {
      audio.play(currentSong);
      setIsPlaying(true);
    }
  };

  const handleSelectSong = (song: SongId) => {
    setCurrentSong(song);
    const audio = audioRef.current;
    if (!audio) return;
    audio.setSong(song);
    if (!isPlaying) {
      audio.play(song);
      setIsPlaying(true);
    }
  };

  const handleChangeVolume = (v: number) => {
    setVolume(v);
    audioRef.current?.setVolume(v);
  };

  const handleToggleEffect = (key: keyof VisualEffectsState) => {
    setEffects((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  // --- Gemini AI Message Generation ---
  const handleGenerateAiMessage = async () => {
    setIsGeneratingAi(true);
    setAiError(null);
    try {
      const counts = ornaments.reduce<Record<string, number>>((acc, o) => {
        const label = ORNAMENT_TYPES.find((t) => t.id === o.type)?.label || o.type;
        acc[label] = (acc[label] || 0) + 1;
        return acc;
      }, {});
      const ornamentSummary = Object.entries(counts)
        .map(([k, v]) => `${v}x ${k}`)
        .join(', ');

      const res = await fetch('/api/generate-message', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentName: studentName.trim() || 'Estudante',
          className: className.trim() || 'Turma',
          recipient: recipient.trim() || 'Toda a Turma',
          tone,
          customWish: customWish.trim(),
          ornamentCount: ornaments.length,
          ornamentSummary,
        }),
      });

      const rawText = await res.text();
      let data: (HolidayMessage & { error?: string }) | null = null;
      try {
        data = rawText ? JSON.parse(rawText) : null;
      } catch {
        throw new Error(
          `Erro no servidor (${res.status}). Verifique a variável GEMINI_API_KEY na Vercel.`
        );
      }
      if (!res.ok || !data) {
        throw new Error(data?.error || 'Não foi possível gerar a mensagem.');
      }

      setGeneratedMessage(data);
      setShowAiCardModal(true);
      engineRef.current?.triggerSparkleBurst(0, 2.8, 0);
      audioRef.current?.playMagicBurst();
    } catch (err: unknown) {
      setAiError(err instanceof Error ? err.message : 'Erro ao conectar à IA.');
    } finally {
      setIsGeneratingAi(false);
    }
  };

  // --- Class Gallery Handlers ---
  const handleConfirmSaveGallery = async () => {
    const cleanStudent = studentName.trim() || 'Estudante';
    const cleanClass = className.trim() || 'Turma';

    setSavingGallery(true);
    setSaveError(null);

    try {
      const thumbnail = engineRef.current?.captureSnapshot(
        arMode === 'camera-ar' ? videoRef.current : null
      ) || '';

      let savedItem: TreeCreation | null = null;
      try {
        const res = await fetch('/api/gallery', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            studentName: cleanStudent,
            className: cleanClass,
            treeTitle: treeTitle.trim() || `Árvore de ${cleanStudent}`,
            topper,
            lightPattern,
            ledStripTheme: ledStripConfig.theme,
            ledStripCustomColor: ledStripConfig.customColor,
            ledStripPattern: ledStripConfig.pattern,
            ledStripSpeed: ledStripConfig.speed,
            snowColor: particleColors.snowColor,
            stardustColor: particleColors.stardustColor,
            ornaments,
            gifts,
            holidayMessage: generatedMessage,
            thumbnail,
          }),
        });
        const data = await res.json();
        if (res.ok && data.item) {
          savedItem = data.item as TreeCreation;
        }
      } catch {
        // Fallback to local gallery creation below
      }

      const finalItem: TreeCreation = savedItem ?? {
        id: `tree-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        studentName: cleanStudent,
        className: cleanClass,
        treeTitle: treeTitle.trim() || `Árvore de ${cleanStudent}`,
        topper,
        lightPattern,
        ledStripTheme: ledStripConfig.theme,
        ledStripCustomColor: ledStripConfig.customColor,
        ledStripPattern: ledStripConfig.pattern,
        ledStripSpeed: ledStripConfig.speed,
        snowColor: particleColors.snowColor,
        stardustColor: particleColors.stardustColor,
        ornaments,
        gifts,
        holidayMessage: generatedMessage,
        thumbnail,
        likes: 1,
        createdAt: new Date().toISOString(),
      };

      setGalleryItems((prev) => {
        const next = [finalItem, ...prev.filter((i) => i.id !== finalItem.id)];
        writeLocalGallery(next);
        return next;
      });
      setShowSaveModal(false);
      // Keep the 3D scene open so the class watches the celebratory fireworks show around their tree
      setActiveTab('decorate');
      engineRef.current?.setCameraPreset('front');
      engineRef.current?.triggerFireworksShow();
      const savedTitle = finalItem.treeTitle;
      setCelebrationTitle(savedTitle);
      window.setTimeout(() => {
        setCelebrationTitle((prev) => (prev === savedTitle ? null : prev));
      }, 7500);
    } catch (err: unknown) {
      setSaveError(err instanceof Error ? err.message : 'Erro ao salvar na galeria.');
    } finally {
      setSavingGallery(false);
    }
  };

  const handleLoadCreation = (item: TreeCreation) => {
    setOrnaments(item.ornaments);
    if (Array.isArray(item.gifts) && item.gifts.length > 0) {
      setGifts(item.gifts);
    }
    setOpenGiftId(null);
    setTopper(item.topper);
    setLightPattern(item.lightPattern);
    if (item.ledStripTheme || item.ledStripPattern || typeof item.ledStripSpeed === 'number') {
      setLedStripConfig((prev) => ({
        ...prev,
        theme: (item.ledStripTheme as LedStripTheme) || prev.theme,
        customColor: item.ledStripCustomColor || prev.customColor,
        pattern: (item.ledStripPattern as LedStripPattern) || prev.pattern,
        speed: typeof item.ledStripSpeed === 'number' ? item.ledStripSpeed : prev.speed,
      }));
    }
    if (item.snowColor || item.stardustColor) {
      setParticleColors((prev) => ({
        preset: 'custom',
        snowColor: item.snowColor || prev.snowColor,
        stardustColor: item.stardustColor || prev.stardustColor,
      }));
    }
    setGeneratedMessage(item.holidayMessage);
    setStudentName(item.studentName);
    setClassName(item.className);
    setTreeTitle(item.treeTitle);
    setSelectedPlacedId(null);
    setActiveTab('decorate');
    engineRef.current?.triggerSparkleBurst(0, 2.2, 0);
    audioRef.current?.playMagicBurst();
    showToast(`Visualizando "${item.treeTitle}" de ${item.studentName}`);
  };

  const handleLikeCreation = async (id: string) => {
    setGalleryItems((prev) => {
      const next = prev.map((item) =>
        item.id === id ? { ...item, likes: item.likes + 1 } : item
      );
      writeLocalGallery(next);
      return next;
    });
    try {
      await fetch(`/api/gallery/${encodeURIComponent(id)}/like`, { method: 'POST' });
    } catch {
      // Optimistic update already reflected and saved locally
    }
  };

  // --- Augmented Reality (WebXR + Camera Passthrough + Simulated Desk) ---
  const stopCameraStream = useCallback(() => {
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((t) => t.stop());
      mediaStreamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, []);

  const startCameraStream = useCallback(
    async (facing: 'environment' | 'user') => {
      stopCameraStream();
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error('Seu navegador não disponibiliza acesso à câmera.');
      }
      let stream: MediaStream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: facing }, width: { ideal: 1280 }, height: { ideal: 720 } },
          audio: false,
        });
      } catch {
        // Fallback to any available camera
        stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      }
      mediaStreamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play().catch(() => {});
      }
    },
    [stopCameraStream]
  );

  const handleStartWebXR = async () => {
    setArError(null);
    stopCameraStream();
    const ok = await engineRef.current?.startWebXR(arDomOverlayRef.current);
    if (ok) {
      setArMode('webxr');
      setShowArLauncher(false);
    }
  };

  const handleStartCameraAR = async () => {
    setArError(null);
    try {
      await startCameraStream(cameraFacing);
      setArMode('camera-ar');
      setArOffset({ x: 0, y: 0 });
      setArScale(0.28);
      setArRotation(0);
      engineRef.current?.setCameraArMode('camera-ar');
      setShowArLauncher(false);
      audioRef.current?.playMagicBurst();
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Permissão de câmera negada. Você pode testar na prévia de carteira simulada abaixo.';
      setArError(msg);
    }
  };

  const handleStartDeskPreview = () => {
    setArError(null);
    stopCameraStream();
    setArMode('desk-preview');
    setArOffset({ x: 0, y: 0 });
    setArScale(0.28);
    setArRotation(0);
    engineRef.current?.setCameraArMode('desk-preview');
    setShowArLauncher(false);
    audioRef.current?.playMagicBurst();
  };

  const handleFlipCamera = async () => {
    const next = cameraFacing === 'environment' ? 'user' : 'environment';
    setCameraFacing(next);
    try {
      await startCameraStream(next);
    } catch {
      showToast('Não foi possível alternar a câmera.');
    }
  };

  const handleExitAr = async () => {
    if (arMode === 'webxr') {
      await engineRef.current?.stopWebXR();
    }
    stopCameraStream();
    setArMode('off');
    engineRef.current?.setCameraArMode('off');
  };

  const handleCaptureArPhoto = () => {
    const dataUrl = engineRef.current?.captureSnapshot(
      arMode === 'camera-ar' ? videoRef.current : null
    );
    if (!dataUrl) return;
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = `arvore-natal-ar-${Date.now()}.jpg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Foto em Realidade Aumentada salva!');
  };

  useEffect(() => {
    return () => {
      stopCameraStream();
    };
  }, [stopCameraStream]);

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#07111a] select-none">
      {/* Live Camera Feed Behind Transparent WebGL Canvas (Camera AR Mode) */}
      <video
        ref={videoRef}
        playsInline
        muted
        className={`fixed inset-0 w-full h-full object-cover z-0 ${
          arMode === 'camera-ar' ? 'block' : 'hidden'
        }`}
      />

      {/* Simulated Classroom Desk Backdrop (Fallback AR Preview when no camera available) */}
      {arMode === 'desk-preview' && (
        <div
          aria-hidden="true"
          className="fixed inset-0 z-0"
          style={{
            background:
              'linear-gradient(180deg, #1b2836 0%, #263748 48%, #8f6846 49%, #755031 74%, #57381f 100%)',
          }}
        >
          {/* Subtle wood desk horizon & notebook corner */}
          <div className="absolute inset-x-0 top-[49%] h-[2px] bg-black/25" />
          <div className="absolute left-8 bottom-12 w-44 h-28 rounded-sm bg-[#f0eadf]/85 border border-black/15 -rotate-6 shadow-lg hidden md:block" />
          <div className="absolute right-12 bottom-16 w-36 h-3 rounded-full bg-[#c89e4c]/80 rotate-12 shadow hidden md:block" />
        </div>
      )}

      {/* Isolated Three.js WebGL + WebXR Viewport (100% Unobstructed Center) */}
      <div
        ref={canvasMountRef}
        className="fixed inset-0 z-10 w-full h-full cursor-grab active:cursor-grabbing"
      />

      {/* Top Navigation Bar (Hidden during active AR mode) */}
      {arMode === 'off' && (
        <TopBar
          activeTab={activeTab}
          giftCount={gifts.length}
          galleryCount={galleryItems.length}
          onSelectTab={handleSelectTab}
          onOpenArLauncher={() => {
            setArError(null);
            setShowArLauncher(true);
          }}
        />
      )}

      {/* Festive Christmas & New Year Countdown Clock */}
      {arMode === 'off' && activeTab !== 'gallery' && (
        <FestiveCountdown
          onHolidayCelebrationClick={() => {
            engineRef.current?.spawnMagicSnowfall(0, 4.45, 0, 56);
            engineRef.current?.triggerSparkleBurst(0, 3.6, 0);
          }}
        />
      )}

      {/* Unified Collapsible Bottom Control Dock (Hidden during active AR mode or Gallery) */}
      {arMode === 'off' && (
        <BottomDock
          activeTab={activeTab}
          collapsed={dockCollapsed}
          onToggleCollapse={() => setDockCollapsed((c) => !c)}
          selectedOrnamentType={selectedOrnamentType}
          selectedColor={selectedColor}
          selectedFinish={selectedFinish}
          topper={topper}
          ornamentCount={ornaments.length}
          selectedPlacedOrnamentId={selectedPlacedId}
          onSelectOrnamentType={setSelectedOrnamentType}
          onSelectColor={handleSelectColor}
          onSelectFinish={handleSelectFinish}
          onSelectTopper={setTopper}
          onAutoDecorate={handleAutoDecorate}
          onUndoOrnament={handleUndoOrnament}
          onClearOrnaments={handleClearOrnaments}
          onDeleteSelectedOrnament={handleDeleteSelectedOrnament}
          onCameraPreset={(p) => engineRef.current?.setCameraPreset(p)}
          onOpenSaveModal={() => {
            setSaveError(null);
            setShowSaveModal(true);
          }}
          isPlaying={isPlaying}
          currentSong={currentSong}
          volume={volume}
          lightPattern={lightPattern}
          effects={effects}
          ledStripConfig={ledStripConfig}
          particleColors={particleColors}
          audioBands={audioBands}
          onTogglePlay={handleTogglePlay}
          onSelectSong={handleSelectSong}
          onChangeVolume={handleChangeVolume}
          onSelectLightPattern={setLightPattern}
          onToggleEffect={handleToggleEffect}
          onChangeLedStripTheme={(theme) =>
            setLedStripConfig((prev) => ({ ...prev, theme }))
          }
          onChangeLedStripCustomColor={(customColor) =>
            setLedStripConfig((prev) => ({ ...prev, theme: 'custom', customColor }))
          }
          onChangeLedStripBrightness={(brightness) =>
            setLedStripConfig((prev) => ({ ...prev, brightness }))
          }
          onChangeLedStripPattern={(pattern) =>
            setLedStripConfig((prev) => ({ ...prev, pattern }))
          }
          onChangeLedStripSpeed={(speed) =>
            setLedStripConfig((prev) => ({ ...prev, speed }))
          }
          onSelectParticlePreset={(presetId) => {
            const found = MAGIC_PARTICLE_PRESETS.find((p) => p.id === presetId);
            if (!found) return;
            setParticleColors({
              preset: found.id,
              snowColor: found.snowColor,
              stardustColor: found.stardustColor,
            });
            engineRef.current?.spawnMagicSnowfall(0, 4.35, 0, 40);
          }}
          onChangeSnowColor={(snowColor) =>
            setParticleColors((prev) => ({ ...prev, preset: 'custom', snowColor }))
          }
          onChangeStardustColor={(stardustColor) =>
            setParticleColors((prev) => ({ ...prev, preset: 'custom', stardustColor }))
          }
          onSpawnMagicSnow={() => {
            engineRef.current?.spawnMagicSnowfall(0, 4.45, 0, 64);
          }}
          onTriggerFireworks={() => {
            engineRef.current?.setCameraPreset('front');
            engineRef.current?.triggerFireworksShow();
            showToast('Show de fogos festivos lançado ao redor da árvore!');
          }}
          studentName={studentName}
          className={className}
          recipient={recipient}
          tone={tone}
          customWish={customWish}
          isGeneratingAi={isGeneratingAi}
          aiError={aiError}
          generatedMessage={generatedMessage}
          onChangeStudentName={setStudentName}
          onChangeClassName={setClassName}
          onChangeRecipient={setRecipient}
          onChangeTone={setTone}
          onChangeCustomWish={setCustomWish}
          onGenerateAiMessage={handleGenerateAiMessage}
          onShowGeneratedCard={() => setShowAiCardModal(true)}
          gifts={gifts}
          giftFrom={giftFrom}
          giftTo={giftTo}
          giftTitle={giftTitle}
          giftMessage={giftMessage}
          giftWrap={giftWrap}
          giftRibbon={giftRibbon}
          giftRibbonStyle={giftRibbonStyle}
          giftBowStyle={giftBowStyle}
          isSuggestingGiftAi={isSuggestingGiftAi}
          onChangeGiftFrom={setGiftFrom}
          onChangeGiftTo={setGiftTo}
          onChangeGiftTitle={setGiftTitle}
          onChangeGiftMessage={setGiftMessage}
          onChangeGiftWrap={setGiftWrap}
          onChangeGiftRibbon={setGiftRibbon}
          onChangeGiftRibbonStyle={setGiftRibbonStyle}
          onChangeGiftBowStyle={setGiftBowStyle}
          onAttachGift={handleAttachGift}
          onSuggestGiftWithAi={handleSuggestGiftWithAi}
          onOpenGiftCard={handleOpenGiftCard}
        />
      )}

      {/* Active WebXR & Camera AR HUD */}
      <ActiveArHud
        arMode={arMode}
        xrPlaced={xrPlaced}
        arScale={arScale}
        arRotation={arRotation}
        arOffsetX={arOffset.x}
        arOffsetY={arOffset.y}
        isPlaying={isPlaying}
        arDomOverlayRef={arDomOverlayRef}
        onChangeScale={setArScale}
        onChangeRotation={setArRotation}
        onChangeOffset={(x, y) => setArOffset({ x, y })}
        onResetXrPlacement={() => engineRef.current?.resetWebXRPlacement()}
        onFlipCamera={handleFlipCamera}
        onCaptureArPhoto={handleCaptureArPhoto}
        onTogglePlay={handleTogglePlay}
        onExitAr={handleExitAr}
      />

      {/* AR Mode Selection Modal */}
      <ArLauncherModal
        open={showArLauncher}
        webXrSupported={webXrSupported}
        arError={arError}
        onClose={() => setShowArLauncher(false)}
        onStartWebXR={handleStartWebXR}
        onStartCameraAR={handleStartCameraAR}
        onStartDeskPreview={handleStartDeskPreview}
      />

      {/* Class Gallery Showcase Modal */}
      <GalleryModal
        open={activeTab === 'gallery' && arMode === 'off'}
        items={galleryItems}
        loading={galleryLoading}
        onClose={() => setActiveTab('decorate')}
        onLoadCreation={handleLoadCreation}
        onLikeCreation={handleLikeCreation}
        onOpenSaveModal={() => {
          setSaveError(null);
          setShowSaveModal(true);
        }}
      />

      {/* Save Creation to Class Gallery Modal */}
      <SaveCreationModal
        open={showSaveModal}
        studentName={studentName}
        className={className}
        treeTitle={treeTitle}
        ornamentCount={ornaments.length}
        holidayMessage={generatedMessage}
        saving={savingGallery}
        error={saveError}
        onChangeStudentName={setStudentName}
        onChangeClassName={setClassName}
        onChangeTreeTitle={setTreeTitle}
        onConfirmSave={handleConfirmSaveGallery}
        onClose={() => setShowSaveModal(false)}
      />

      {/* Generated Gemini AI Holiday Card Modal */}
      <AiGreetingCardModal
        open={showAiCardModal}
        message={generatedMessage}
        studentName={studentName}
        className={className}
        onClose={() => setShowAiCardModal(false)}
        onSaveToGallery={() => {
          setShowAiCardModal(false);
          setSaveError(null);
          setShowSaveModal(true);
        }}
      />

      {/* Opened Virtual Gift Box Surprise Card Modal */}
      <SurpriseGiftModal
        gift={gifts.find((g) => g.id === openGiftId) ?? null}
        onClose={() => setOpenGiftId(null)}
        onRemoveGift={handleRemoveGift}
      />

      {/* Celebratory Fireworks Banner after saving to Class Gallery */}
      {celebrationTitle && arMode === 'off' ? (
        <div
          role="status"
          className="fixed top-32 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 px-4 py-2.5 bg-[#0e202e] border border-[#d8b36a]/65 rounded-xl shadow-2xl"
        >
          <span className="text-xs md:text-sm text-[#f6f2ea]">
            <strong className="text-[#e2b959] font-semibold">{celebrationTitle}</strong> salva na Galeria da Turma!
          </span>
          <button
            type="button"
            onClick={() => {
              setCelebrationTitle(null);
              setActiveTab('gallery');
            }}
            className="px-3 py-1 text-xs font-semibold text-[#07111a] bg-[#d8b36a] hover:bg-[#e5c57f] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Abrir Galeria
          </button>
        </div>
      ) : null}

      {/* Subtle Non-Blocking Toast Feedback */}
      {toast && !celebrationTitle ? (
        <div
          role="status"
          className="fixed top-32 left-1/2 -translate-x-1/2 z-50 px-4 py-2 text-xs font-medium text-[#f6f2ea] bg-[#0e202e] border border-[#d8b36a]/45 rounded-lg shadow-xl"
        >
          {toast}
        </div>
      ) : null}
    </div>
  );
}
