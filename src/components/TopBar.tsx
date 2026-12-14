import { Box } from 'lucide-react';
import { ActiveTab } from '../types';

interface TopBarProps {
  activeTab: ActiveTab;
  giftCount: number;
  galleryCount: number;
  onSelectTab: (tab: ActiveTab) => void;
  onOpenArLauncher: () => void;
}

const NAV_ITEMS: { id: ActiveTab; label: string }[] = [
  { id: 'decorate', label: 'Decorar' },
  { id: 'gifts', label: 'Presentes' },
  { id: 'music', label: 'Música e Luzes' },
  { id: 'ai-message', label: 'Mensagem IA' },
  { id: 'gallery', label: 'Galeria da Turma' },
];

export function TopBar({
  activeTab,
  giftCount,
  galleryCount,
  onSelectTab,
  onOpenArLauncher,
}: TopBarProps) {
  return (
    <header className="fixed top-0 left-0 right-0 z-30 flex items-center justify-between gap-4 md:gap-8 px-4 md:px-7 h-15 bg-[#07111a]/92 border-b border-white/10">
      {/* Zone 1: Single-line brand wordmark */}
      <button
        type="button"
        onClick={() => onSelectTab('decorate')}
        className="font-display text-lg md:text-xl font-semibold tracking-tight text-[#f6f2ea] whitespace-nowrap shrink-0 hover:text-[#e2b959] transition-colors cursor-pointer"
      >
        Árvore da Turma
      </button>

      {/* Zone 2: Clean single-line text navigation links */}
      <nav
        aria-label="Navegação principal"
        className="flex items-center gap-4 md:gap-7 overflow-x-auto no-scrollbar"
      >
        {NAV_ITEMS.map((item) => {
          const isActive = activeTab === item.id;
          const badgeCount =
            item.id === 'gallery'
              ? galleryCount
              : item.id === 'gifts'
                ? giftCount
                : 0;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              className={`relative py-2 text-xs md:text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                isActive
                  ? 'text-[#f6f2ea]'
                  : 'text-[#a3b3c2] hover:text-[#f6f2ea]'
              }`}
            >
              {item.label}
              {badgeCount > 0 ? (
                <span className="ml-1.5 font-mono-tabular text-[11px] text-[#d8b36a]">
                  ({badgeCount})
                </span>
              ) : null}
              {isActive ? (
                <span
                  aria-hidden="true"
                  className="absolute left-0 right-0 bottom-0 h-[2px] bg-[#d8b36a]"
                />
              ) : null}
            </button>
          );
        })}
      </nav>

      {/* Zone 3: Single primary action button */}
      <div className="shrink-0">
        <button
          type="button"
          onClick={onOpenArLauncher}
          className="inline-flex items-center gap-2 px-3.5 md:px-4 py-2 text-xs md:text-sm font-semibold text-[#07111a] bg-[#d8b36a] hover:bg-[#e5c57f] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e2b959]"
        >
          <Box className="w-4 h-4 shrink-0" />
          <span>Projetar em AR</span>
        </button>
      </div>
    </header>
  );
}
