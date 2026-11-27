import { ShoppingBag } from 'lucide-react';

interface HeaderProps {
  cartCount: number;
  onOpenCart: () => void;
  onScrollTo: (sectionId: string) => void;
}

export function Header({ cartCount, onOpenCart, onScrollTo }: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 h-16 border-b border-slate-200/90 bg-white">
      <div className="mx-auto flex h-full max-w-[1380px] items-center justify-between gap-8 px-6">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            onScrollTo('top');
          }}
          className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-600"
        >
          Shifo Apteka
        </a>

        {/* Zone 2: 4 concise single-line text nav links */}
        <nav
          aria-label="Asosiy navigatsiya"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600"
        >
          <a
            href="#salon-3d"
            onClick={(e) => {
              e.preventDefault();
              onScrollTo('salon-3d');
            }}
            className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            3D Zal
          </a>
          <a
            href="#dorilar"
            onClick={(e) => {
              e.preventDefault();
              onScrollTo('dorilar');
            }}
            className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Dorilar
          </a>
          <a
            href="#maslahat"
            onClick={(e) => {
              e.preventDefault();
              onScrollTo('maslahat');
            }}
            className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Maslahat
          </a>
          <a
            href="#yetkazish"
            onClick={(e) => {
              e.preventDefault();
              onScrollTo('yetkazish');
            }}
            className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Yetkazish
          </a>
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onOpenCart}
            className="inline-flex items-center gap-2 rounded-lg bg-emerald-700 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-800 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 cursor-pointer"
          >
            <ShoppingBag className="h-4 w-4" aria-hidden="true" />
            <span className="tabular-nums">Savat · {cartCount}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
