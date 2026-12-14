import { Gift, Trash2, X } from 'lucide-react';
import { GIFT_WRAP_OPTIONS, GiftBoxData } from '../types';

interface SurpriseGiftModalProps {
  gift: GiftBoxData | null;
  onClose: () => void;
  onRemoveGift: (id: string) => void;
}

export function SurpriseGiftModal({
  gift,
  onClose,
  onRemoveGift,
}: SurpriseGiftModalProps) {
  if (!gift) return null;

  const wrapLabel =
    GIFT_WRAP_OPTIONS.find((w) => w.id === gift.wrapStyle)?.label ?? 'Embrulho Festivo';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#040a10]/78">
      <div className="w-full max-w-lg bg-[#0d1c29] border border-[#d8b36a]/45 rounded-2xl overflow-hidden shadow-2xl">
        {/* Top Ribbon Strip */}
        <div
          className="h-2 w-full"
          style={{ backgroundColor: gift.ribbonColor }}
          aria-hidden="true"
        />

        <div className="p-6 md:p-7">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-2 text-xs text-[#e2b959]">
              <Gift className="w-4 h-4 shrink-0" />
              <span>Cartão Surpresa</span>
              <span aria-hidden="true">·</span>
              <span className="text-[#9cb0c2]">{wrapLabel}</span>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar presente"
              className="p-1.5 text-[#9ab0c4] hover:text-[#f6f2ea] hover:bg-white/8 rounded-lg transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <h3 className="mt-4 font-display text-2xl font-semibold text-[#f6f2ea] text-balance">
            {gift.surpriseTitle}
          </h3>

          <div className="mt-2 flex items-center gap-2 text-xs text-[#a5b7c8]">
            <span>
              Para <strong className="text-[#f6f2ea] font-semibold">{gift.toName}</strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              De <strong className="text-[#e2b959] font-medium">{gift.fromName}</strong>
            </span>
          </div>

          <p className="mt-5 pt-4 border-t border-white/10 text-sm md:text-base text-[#e4ecf4] leading-relaxed">
            “{gift.surpriseMessage}”
          </p>

          <div className="mt-6 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => onRemoveGift(gift.id)}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#f2a0a8] hover:text-[#ffd6da] hover:bg-[#b9313d]/25 rounded-lg transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Remover presente</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-[#07111a] bg-[#d8b36a] hover:bg-[#e5c57f] rounded-lg transition-colors cursor-pointer"
            >
              Fechar caixa
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
