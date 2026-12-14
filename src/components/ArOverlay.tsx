import {
  Camera,
  Check,
  Download,
  Move,
  Pause,
  Play,
  RefreshCw,
  RotateCw,
  Scan,
  Smartphone,
  X,
} from 'lucide-react';
import { RefObject } from 'react';
import { ArMode } from '../types';

interface ArLauncherModalProps {
  open: boolean;
  webXrSupported: boolean;
  arError: string | null;
  onClose: () => void;
  onStartWebXR: () => void;
  onStartCameraAR: () => void;
  onStartDeskPreview: () => void;
}

export function ArLauncherModal({
  open,
  webXrSupported,
  arError,
  onClose,
  onStartWebXR,
  onStartCameraAR,
  onStartDeskPreview,
}: ArLauncherModalProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#040a10]/85">
      <div className="w-full max-w-2xl bg-[#0d1b27] border border-white/12 rounded-2xl p-6 md:p-7 shadow-2xl">
        <div className="flex items-start justify-between gap-4 mb-5">
          <div>
            <h2 className="font-display text-2xl font-semibold text-[#f6f2ea] text-balance">
              Projetar Árvore na Carteira Escolar
            </h2>
            <p className="mt-1.5 text-sm text-[#a6b8c9] leading-relaxed">
              Use a câmera do celular, tablet ou computador para projetar sua árvore 3D interativa diretamente sobre a mesa da sala de aula.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="p-2 text-[#9ab0c4] hover:text-[#f6f2ea] hover:bg-white/8 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {arError ? (
          <div className="mb-4 px-3.5 py-2.5 text-xs text-[#ffd2d6] bg-[#7f1d27]/45 border border-[#b9313d]/60 rounded-lg">
            {arError}
          </div>
        ) : null}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Mode 1: True WebXR Hit-Test AR */}
          <div className="flex flex-col justify-between p-5 bg-[#09141e] border border-white/10 rounded-xl">
            <div>
              <div className="flex items-center gap-2.5 text-[#e2b959] mb-2">
                <Scan className="w-5 h-5" />
                <span className="text-sm font-semibold text-[#f6f2ea]">
                  WebXR com Detecção de Mesa
                </span>
              </div>
              <p className="text-xs text-[#9cb0c2] leading-relaxed">
                Detecta superfícies físicas reais via WebXR Hit-Test para ancorar a árvore sobre a carteira escolar em escala real 3D.
              </p>
              <div className="mt-3 text-xs text-[#8ea2b5]">
                {webXrSupported ? (
                  <span className="text-[#6be0a6] inline-flex items-center gap-1">
                    <Check className="w-3.5 h-3.5" />
                    Compatível com este dispositivo
                  </span>
                ) : (
                  <span>Disponível em celulares Android com Chrome e ARCore</span>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={onStartWebXR}
              disabled={!webXrSupported}
              className="mt-5 w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-[#07111a] bg-[#d8b36a] hover:bg-[#e5c57f] disabled:bg-white/10 disabled:text-[#7c90a3] disabled:cursor-not-allowed rounded-lg transition-colors cursor-pointer"
            >
              <Smartphone className="w-4 h-4" />
              <span>{webXrSupported ? 'Iniciar WebXR AR' : 'WebXR Indisponível Aqui'}</span>
            </button>
          </div>

          {/* Mode 2: Universal Camera Passthrough AR */}
          <div className="flex flex-col justify-between p-5 bg-[#09141e] border border-[#d8b36a]/35 rounded-xl">
            <div>
              <div className="flex items-center gap-2.5 text-[#e2b959] mb-2">
                <Camera className="w-5 h-5" />
                <span className="text-sm font-semibold text-[#f6f2ea]">
                  AR Universal com Câmera
                </span>
              </div>
              <p className="text-xs text-[#9cb0c2] leading-relaxed">
                Funciona em iPhone, iPad, Android e notebooks. Abre a câmera ao vivo atrás da árvore 3D com controles de tamanho, giro e captura de foto.
              </p>
              <div className="mt-3 text-xs text-[#6be0a6] inline-flex items-center gap-1">
                <Check className="w-3.5 h-3.5" />
                <span>Recomendado para todos os dispositivos</span>
              </div>
            </div>

            <button
              type="button"
              onClick={onStartCameraAR}
              className="mt-5 w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-[#07111a] bg-[#d8b36a] hover:bg-[#e5c57f] rounded-lg transition-colors cursor-pointer"
            >
              <Camera className="w-4 h-4" />
              <span>Abrir Câmera AR</span>
            </button>
          </div>
        </div>

        {/* Fallback Simulated Desk Preview */}
        <div className="mt-4 pt-4 border-t border-white/8 flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs text-[#8ea0b2]">
            Sem câmera disponível no momento? Experimente a simulação sobre carteira escolar.
          </span>
          <button
            type="button"
            onClick={onStartDeskPreview}
            className="text-xs font-medium text-[#e2b959] hover:text-[#f2d289] underline underline-offset-4 cursor-pointer"
          >
            Testar na carteira simulada
          </button>
        </div>
      </div>
    </div>
  );
}

interface ActiveArHudProps {
  arMode: ArMode;
  xrPlaced: boolean;
  arScale: number;
  arRotation: number;
  arOffsetX: number;
  arOffsetY: number;
  isPlaying: boolean;
  arDomOverlayRef: RefObject<HTMLDivElement | null>;
  onChangeScale: (s: number) => void;
  onChangeRotation: (r: number) => void;
  onChangeOffset: (x: number, y: number) => void;
  onResetXrPlacement: () => void;
  onFlipCamera: () => void;
  onCaptureArPhoto: () => void;
  onTogglePlay: () => void;
  onExitAr: () => void;
}

export function ActiveArHud({
  arMode,
  xrPlaced,
  arScale,
  arRotation,
  arOffsetX,
  arOffsetY,
  isPlaying,
  arDomOverlayRef,
  onChangeScale,
  onChangeRotation,
  onChangeOffset,
  onResetXrPlacement,
  onFlipCamera,
  onCaptureArPhoto,
  onTogglePlay,
  onExitAr,
}: ActiveArHudProps) {
  const isActive = arMode !== 'off';

  return (
    <div
      ref={arDomOverlayRef}
      className={`fixed inset-0 z-40 pointer-events-none ${isActive ? 'block' : 'hidden'}`}
    >
      {/* Top Instruction Strip */}
      <div className="flex items-center justify-between px-4 py-3">
        <div className="pointer-events-auto px-3.5 py-2 bg-[#07111a]/88 border border-white/15 rounded-lg text-xs text-[#f6f2ea]">
          {arMode === 'webxr'
            ? xrPlaced
              ? 'Árvore ancorada na carteira · Ajuste o tamanho abaixo'
              : 'Aponte para a carteira escolar e toque na tela para posicionar'
            : arMode === 'camera-ar'
              ? 'Modo Câmera AR · Enquadre sua carteira e ajuste a árvore'
              : 'Prévia em Carteira Escolar · Gire e ajuste o tamanho da árvore'}
        </div>

        <button
          type="button"
          onClick={onExitAr}
          className="pointer-events-auto inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#f6f2ea] bg-[#07111a]/90 hover:bg-[#b9313d] border border-white/15 rounded-lg transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
          <span>Sair do AR</span>
        </button>
      </div>

      {/* Bottom Compact AR Control Bar */}
      <div className="pointer-events-auto fixed bottom-4 left-1/2 -translate-x-1/2 w-[94vw] max-w-[780px] bg-[#0b1721]/92 border border-white/15 rounded-xl px-4 py-3 shadow-2xl">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Scale slider */}
          <label className="flex items-center gap-2 text-xs text-[#c7d5e2]">
            <span className="whitespace-nowrap">Tamanho</span>
            <input
              type="range"
              min={0.14}
              max={0.65}
              step={0.01}
              value={arScale}
              onChange={(e) => onChangeScale(Number(e.target.value))}
              className="festive-slider w-24"
            />
            <span className="font-mono-tabular text-[11px] text-[#d8b36a] w-9">
              {Math.round((arScale / 0.28) * 100)}%
            </span>
          </label>

          {/* Rotation slider */}
          <label className="flex items-center gap-2 text-xs text-[#c7d5e2]">
            <RotateCw className="w-3.5 h-3.5 text-[#d8b36a]" />
            <input
              type="range"
              min={-Math.PI}
              max={Math.PI}
              step={0.05}
              value={arRotation}
              onChange={(e) => onChangeRotation(Number(e.target.value))}
              className="festive-slider w-24"
            />
          </label>

          {/* Desk Position nudges for Camera AR */}
          {arMode !== 'webxr' && (
            <div className="flex items-center gap-1.5">
              <Move className="w-3.5 h-3.5 text-[#9cb0c2]" />
              <button
                type="button"
                onClick={() => onChangeOffset(arOffsetX - 0.18, arOffsetY)}
                className="px-2 py-1 text-xs bg-white/8 hover:bg-white/15 text-[#f6f2ea] rounded cursor-pointer"
                aria-label="Mover para esquerda"
              >
                ←
              </button>
              <button
                type="button"
                onClick={() => onChangeOffset(arOffsetX + 0.18, arOffsetY)}
                className="px-2 py-1 text-xs bg-white/8 hover:bg-white/15 text-[#f6f2ea] rounded cursor-pointer"
                aria-label="Mover para direita"
              >
                →
              </button>
              <button
                type="button"
                onClick={() => onChangeOffset(0, 0)}
                className="px-2 py-1 text-[11px] bg-white/8 hover:bg-white/15 text-[#d8b36a] rounded cursor-pointer"
              >
                Centro
              </button>
            </div>
          )}

          {/* Action buttons */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onTogglePlay}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#f6f2ea] bg-white/10 hover:bg-white/18 rounded-lg cursor-pointer"
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span>{isPlaying ? 'Pausar' : 'Música'}</span>
            </button>

            {arMode === 'webxr' && xrPlaced && (
              <button
                type="button"
                onClick={onResetXrPlacement}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#f6f2ea] bg-white/10 hover:bg-white/18 rounded-lg cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Reposicionar</span>
              </button>
            )}

            {arMode === 'camera-ar' && (
              <button
                type="button"
                onClick={onFlipCamera}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#f6f2ea] bg-white/10 hover:bg-white/18 rounded-lg cursor-pointer"
                title="Alternar câmera frontal/traseira"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Câmera</span>
              </button>
            )}

            {arMode !== 'webxr' && (
              <button
                type="button"
                onClick={onCaptureArPhoto}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-[#07111a] bg-[#d8b36a] hover:bg-[#e5c57f] rounded-lg cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Foto AR</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
