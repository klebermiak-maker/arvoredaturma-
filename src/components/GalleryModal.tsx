import { Eye, Heart, Save, Sparkles, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { HolidayMessage, TreeCreation } from '../types';

interface GalleryModalProps {
  open: boolean;
  items: TreeCreation[];
  loading: boolean;
  onClose: () => void;
  onLoadCreation: (item: TreeCreation) => void;
  onLikeCreation: (id: string) => void;
  onOpenSaveModal: () => void;
}

function FestiveTreeFallbackSvg({ ornamentsCount }: { ornamentsCount: number }) {
  return (
    <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-b from-[#0b1f31] via-[#0a1824] to-[#08121b] p-4">
      <svg
        viewBox="0 0 120 140"
        className="w-24 h-28"
        fill="none"
        aria-hidden="true"
      >
        <polygon points="60,12 64,22 75,22 66,28 69,38 60,32 51,38 54,28 45,22 56,22" fill="#e2b959" />
        <polygon points="60,28 32,68 88,68" fill="#175c3f" />
        <polygon points="60,50 24,96 96,96" fill="#114b33" />
        <polygon points="60,72 16,120 104,120" fill="#0d3d29" />
        <rect x="52" y="120" width="16" height="14" rx="2" fill="#5b3a22" />
        <circle cx="52" cy="58" r="3.5" fill="#d83a47" />
        <circle cx="70" cy="64" r="3.5" fill="#e2b959" />
        <circle cx="44" cy="84" r="4" fill="#dce5f2" />
        <circle cx="64" cy="88" r="4" fill="#d83a47" />
        <circle cx="78" cy="108" r="4" fill="#e2b959" />
        <circle cx="42" cy="108" r="4" fill="#2f74c0" />
      </svg>
      <span className="mt-1 font-mono-tabular text-[11px] text-[#9cb0c2]">
        {ornamentsCount} enfeites em 3D
      </span>
    </div>
  );
}

export function GalleryModal({
  open,
  items,
  loading,
  onClose,
  onLoadCreation,
  onLikeCreation,
  onOpenSaveModal,
}: GalleryModalProps) {
  const [selectedClass, setSelectedClass] = useState<string>('Todas');

  const classes = useMemo(() => {
    const unique = Array.from(new Set(items.map((i) => i.className).filter(Boolean)));
    return ['Todas', ...unique];
  }, [items]);

  const filtered = useMemo(() => {
    if (selectedClass === 'Todas') return items;
    return items.filter((i) => i.className === selectedClass);
  }, [items, selectedClass]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-40 pt-15 bg-[#07111a]/96 flex flex-col">
      <div className="max-w-6xl w-full mx-auto px-5 md:px-8 pt-6 pb-4 flex flex-wrap items-end justify-between gap-4 border-b border-white/10">
        <div>
          <h2 className="font-display text-2xl md:text-3xl font-semibold text-[#f6f2ea]">
            Galeria da Turma
          </h2>
          <p className="mt-1 text-sm text-[#9cb0c2]">
            Explore as árvores personalizadas pelos colegas, leia os cartões criados com IA e abra qualquer criação em 3D.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onOpenSaveModal}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#07111a] bg-[#d8b36a] hover:bg-[#e5c57f] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Salvar Minha Árvore</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#c5d4e2] hover:text-[#f6f2ea] bg-white/8 hover:bg-white/14 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" />
            <span>Voltar ao 3D</span>
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="max-w-6xl w-full mx-auto px-5 md:px-8 py-4 flex items-center gap-2 overflow-x-auto">
        {classes.map((cls) => (
          <button
            key={cls}
            type="button"
            onClick={() => setSelectedClass(cls)}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-lg whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              selectedClass === cls
                ? 'bg-[#d8b36a] text-[#07111a] font-semibold'
                : 'bg-white/6 text-[#a8bacb] hover:text-[#f6f2ea] hover:bg-white/10'
            }`}
          >
            {cls}
          </button>
        ))}
      </div>

      {/* Grid of Student Creations */}
      <div className="flex-1 overflow-y-auto custom-scroll px-5 md:px-8 pb-10">
        <div className="max-w-6xl mx-auto">
          {loading ? (
            <div className="py-20 text-center text-sm text-[#9cb0c2]">
              Carregando criações da turma...
            </div>
          ) : filtered.length === 0 ? (
            <div className="py-20 text-center">
              <p className="text-base text-[#d2deea]">Nenhuma árvore salva nesta turma ainda.</p>
              <button
                type="button"
                onClick={onOpenSaveModal}
                className="mt-4 px-4 py-2 text-xs font-semibold text-[#07111a] bg-[#d8b36a] rounded-lg cursor-pointer"
              >
                Seja o primeiro a salvar
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map((item) => (
                <article
                  key={item.id}
                  className="flex flex-col bg-[#0d1c28] border border-white/10 rounded-xl overflow-hidden"
                >
                  {/* Thumbnail or Fallback SVG */}
                  <div className="aspect-[16/10] w-full bg-[#08131d] overflow-hidden border-b border-white/8">
                    {item.thumbnail ? (
                      <img
                        src={item.thumbnail}
                        alt={`Árvore natalina de ${item.studentName}`}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <FestiveTreeFallbackSvg ornamentsCount={item.ornaments.length} />
                    )}
                  </div>

                  {/* Card Body — Zero-Pill Clean Typography */}
                  <div className="flex-1 flex flex-col justify-between p-5 gap-4">
                    <div>
                      <h3 className="font-display text-lg font-semibold text-[#f6f2ea] leading-snug">
                        {item.treeTitle}
                      </h3>
                      <div className="mt-1 flex items-center gap-1.5 text-xs text-[#9cb0c2]">
                        <span className="text-[#e2b959] font-medium">{item.studentName}</span>
                        <span aria-hidden="true">·</span>
                        <span>{item.className}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-tabular">{item.ornaments.length} enfeites</span>
                      </div>

                      {item.holidayMessage ? (
                        <div className="mt-3.5 pt-3.5 border-t border-white/8">
                          <p className="text-xs font-semibold text-[#e6edf5]">
                            {item.holidayMessage.title}
                          </p>
                          <p className="mt-1 text-xs text-[#a9bac9] leading-relaxed line-clamp-3">
                            “{item.holidayMessage.message}”
                          </p>
                        </div>
                      ) : (
                        <p className="mt-3.5 text-xs text-[#7e93a6]">
                          Árvore decorada para a celebração de fim de ano da escola.
                        </p>
                      )}
                    </div>

                    {/* Footer Actions */}
                    <div className="flex items-center justify-between pt-3 border-t border-white/8">
                      <button
                        type="button"
                        onClick={() => onLikeCreation(item.id)}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-[#d4e0ec] hover:text-[#ff9aa3] bg-white/5 hover:bg-white/10 rounded-lg transition-colors cursor-pointer"
                      >
                        <Heart className="w-3.5 h-3.5 text-[#d84c59]" />
                        <span className="font-mono-tabular">{item.likes}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onLoadCreation(item)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-[#07111a] bg-[#d8b36a] hover:bg-[#e5c57f] rounded-lg transition-colors cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Abrir em 3D</span>
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

interface SaveCreationModalProps {
  open: boolean;
  studentName: string;
  className: string;
  treeTitle: string;
  ornamentCount: number;
  holidayMessage: HolidayMessage | null;
  saving: boolean;
  error: string | null;
  onChangeStudentName: (v: string) => void;
  onChangeClassName: (v: string) => void;
  onChangeTreeTitle: (v: string) => void;
  onConfirmSave: () => void;
  onClose: () => void;
}

export function SaveCreationModal({
  open,
  studentName,
  className,
  treeTitle,
  ornamentCount,
  holidayMessage,
  saving,
  error,
  onChangeStudentName,
  onChangeClassName,
  onChangeTreeTitle,
  onConfirmSave,
  onClose,
}: SaveCreationModalProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#040a10]/85">
      <div className="w-full max-w-md bg-[#0d1b27] border border-white/12 rounded-2xl p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-3 mb-4">
          <div>
            <h2 className="font-display text-xl font-semibold text-[#f6f2ea]">
              Salvar na Galeria da Turma
            </h2>
            <p className="mt-1 text-xs text-[#9cb0c2]">
              Sua árvore com <span className="font-mono-tabular text-[#d8b36a]">{ornamentCount}</span> enfeites será fotografada em 3D e compartilhada com a turma.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="p-1.5 text-[#9ab0c4] hover:text-[#f6f2ea] rounded-lg cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex flex-col gap-3">
          <label className="flex flex-col gap-1 text-xs text-[#c2d0de]">
            <span>Nome do aluno</span>
            <input
              type="text"
              value={studentName}
              onChange={(e) => onChangeStudentName(e.target.value)}
              placeholder="Ex: Maria Clara"
              maxLength={50}
              className="bg-white/6 border border-white/12 rounded-lg px-3 py-2.5 text-sm text-[#f6f2ea] placeholder:text-[#7a8fa3] focus:outline-none focus:border-[#d8b36a]"
            />
          </label>

          <label className="flex flex-col gap-1 text-xs text-[#c2d0de]">
            <span>Turma</span>
            <input
              type="text"
              value={className}
              onChange={(e) => onChangeClassName(e.target.value)}
              placeholder="Ex: 5º Ano B"
              maxLength={35}
              className="bg-white/6 border border-white/12 rounded-lg px-3 py-2.5 text-sm text-[#f6f2ea] placeholder:text-[#7a8fa3] focus:outline-none focus:border-[#d8b36a]"
            />
          </label>

          <label className="flex flex-col gap-1 text-xs text-[#c2d0de]">
            <span>Nome da árvore</span>
            <input
              type="text"
              value={treeTitle}
              onChange={(e) => onChangeTreeTitle(e.target.value)}
              placeholder="Ex: Árvore da Alegria"
              maxLength={65}
              className="bg-white/6 border border-white/12 rounded-lg px-3 py-2.5 text-sm text-[#f6f2ea] placeholder:text-[#7a8fa3] focus:outline-none focus:border-[#d8b36a]"
            />
          </label>

          {holidayMessage ? (
            <div className="p-3 bg-[#09141e] border border-[#d8b36a]/30 rounded-lg text-xs text-[#c7d5e2]">
              <div className="font-semibold text-[#e2b959]">Cartão IA anexado:</div>
              <div className="mt-0.5 text-[#f6f2ea]">{holidayMessage.title}</div>
            </div>
          ) : null}

          {error ? (
            <p className="text-xs text-[#ff9da5]">{error}</p>
          ) : null}

          <div className="mt-2 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-[#b4c4d3] hover:text-[#f6f2ea] rounded-lg cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={onConfirmSave}
              disabled={saving}
              className="inline-flex items-center gap-2 px-5 py-2 text-xs font-semibold text-[#07111a] bg-[#d8b36a] hover:bg-[#e5c57f] disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{saving ? 'Salvando...' : 'Publicar na Galeria'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

interface AiGreetingCardModalProps {
  open: boolean;
  message: HolidayMessage | null;
  studentName: string;
  className: string;
  onClose: () => void;
  onSaveToGallery: () => void;
}

export function AiGreetingCardModal({
  open,
  message,
  studentName,
  className,
  onClose,
  onSaveToGallery,
}: AiGreetingCardModalProps) {
  if (!open || !message) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#040a10]/80">
      <div className="w-full max-w-lg bg-[#0d1c29] border border-[#d8b36a]/45 rounded-2xl p-7 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-2 text-xs text-[#e2b959]">
            <Sparkles className="w-4 h-4" />
            <span>Cartão Personalizado com IA · Para {message.recipient}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar cartão"
            className="p-1.5 text-[#9ab0c4] hover:text-[#f6f2ea] rounded-lg cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <h3 className="mt-4 font-display text-2xl font-semibold text-[#f6f2ea] text-balance">
          {message.title}
        </h3>

        <p className="mt-4 text-sm md:text-base text-[#dde6ef] leading-relaxed">
          {message.message}
        </p>

        <p className="mt-4 pt-4 border-t border-white/10 font-display italic text-sm text-[#e8ca82]">
          “{message.wish}”
        </p>

        <div className="mt-5 flex items-center justify-between gap-3">
          <div className="text-xs text-[#95a9bc]">
            Assinado por <span className="text-[#f6f2ea] font-medium">{studentName || 'Estudante'}</span>
            {className ? ` · ${className}` : ''}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-2 text-xs font-medium text-[#b9c8d7] hover:text-[#f6f2ea] rounded-lg cursor-pointer"
            >
              Fechar
            </button>
            <button
              type="button"
              onClick={onSaveToGallery}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#07111a] bg-[#d8b36a] hover:bg-[#e5c57f] rounded-lg cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Salvar na Galeria</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
