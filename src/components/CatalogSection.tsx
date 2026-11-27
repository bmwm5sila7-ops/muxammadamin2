import { useMemo, useState } from 'react';
import { Box, Pill, Plus, Search } from 'lucide-react';
import {
  CATEGORIES,
  formatUZS,
  type Medicine,
  type MedicineCategory,
  type ModelType,
} from '../data/medicines';

interface CatalogSectionProps {
  medicines: Medicine[];
  onAddToCart: (medicine: Medicine) => void;
  onInspectIn3D: (id: ModelType) => void;
  onOpenDetail: (medicine: Medicine) => void;
}

export function CatalogSection({
  medicines,
  onAddToCart,
  onInspectIn3D,
  onOpenDetail,
}: CatalogSectionProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] =
    useState<MedicineCategory>('Barchasi');
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const filteredMedicines = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return medicines.filter((item) => {
      const matchesCategory =
        activeCategory === 'Barchasi' || item.category === activeCategory;
      const matchesQuery =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.activeIngredient.toLowerCase().includes(q);
      return matchesCategory && matchesQuery;
    });
  }, [medicines, activeCategory, searchQuery]);

  return (
    <section
      id="dorilar"
      className="mx-auto max-w-[1380px] px-6 py-16 md:py-20"
    >
      {/* Editorial Section Header */}
      <div className="flex flex-col gap-6 border-b border-slate-200 pb-8 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-wide text-emerald-700">
            Sertifikatlangan dorilar katalogi
          </p>
          <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-900 md:text-4xl [text-wrap:balance]">
            Har bir preparatni 3D ko&apos;rinishda tekshiring va buyurtma bering
          </h2>
        </div>

        {/* Search Input */}
        <div className="relative w-full lg:w-80">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Dori nomi yoki moddani qidiring..."
            aria-label="Dorilarni qidirish"
            className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
          />
        </div>
      </div>

      {/* Category Filter Tabs */}
      <div
        role="tablist"
        aria-label="Dori toifalari"
        className="mt-6 flex flex-wrap items-center gap-1.5 rounded-xl bg-slate-200/70 p-1.5 w-fit max-w-full"
      >
        {CATEGORIES.map((category) => {
          const isActive = activeCategory === category;
          return (
            <button
              key={category}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveCategory(category)}
              className={`rounded-lg px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-emerald-700 ${
                isActive
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {category}
            </button>
          );
        })}
      </div>

      {/* Product Grid */}
      {filteredMedicines.length === 0 ? (
        <div className="mt-12 rounded-xl border border-slate-200 bg-white px-6 py-14 text-center">
          <p className="text-base font-semibold text-slate-900">
            So&apos;rovingiz bo&apos;yicha dori topilmadi
          </p>
          <p className="mt-1.5 text-sm text-slate-500">
            Qidiruv so&apos;zini o&apos;zgartiring yoki barcha toifalarni tanlang.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setActiveCategory('Barchasi');
            }}
            className="mt-5 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer"
          >
            Filtrlarni tozalash
          </button>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredMedicines.map((med) => {
            const imgFailed = failedImages[med.id];
            return (
              <article
                key={med.id}
                className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-md"
              >
                {/* 4:3 Studio Image Slot with Resilient Fallback */}
                <button
                  type="button"
                  onClick={() => onOpenDetail(med)}
                  className="relative aspect-[4/3] w-full overflow-hidden bg-[#EAECEF] text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-emerald-700"
                >
                  {!imgFailed ? (
                    <img
                      src={med.image}
                      alt={`${med.name} — ${med.dosage}`}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedImages((prev) => ({ ...prev, [med.id]: true }))
                      }
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200 p-6 text-slate-500">
                      <Pill className="h-10 w-10 text-emerald-700" />
                      <span className="mt-3 text-sm font-semibold text-slate-800">
                        {med.name}
                      </span>
                    </div>
                  )}
                </button>

                {/* Card Content */}
                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    {/* Zero-Pill Unboxed Metadata */}
                    <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
                      <span>{med.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">
                        {med.dosage}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="text-emerald-700 font-medium">
                        {med.inStock ? 'Sotuvda mavjud' : 'Tugagan'}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => onOpenDetail(med)}
                      className="mt-2 block text-left cursor-pointer"
                    >
                      <h3 className="font-display text-lg font-bold text-slate-900 group-hover:text-emerald-700 transition-colors">
                        {med.name}
                      </h3>
                    </button>
                    <p className="mt-1 text-sm text-slate-600 line-clamp-2">
                      {med.subtitle}
                    </p>
                  </div>

                  {/* Price & Actions Footer */}
                  <div className="mt-6 flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
                    <div>
                      <span className="block font-mono text-base font-semibold text-slate-900 tabular-nums">
                        {formatUZS(med.price)}
                      </span>
                      <span className="text-xs text-slate-500">
                        {med.packageCount}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => onInspectIn3D(med.id)}
                        title="3D ko'rinishda ochish"
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-100 whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <Box className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                        <span>3D</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onAddToCart(med)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-700 whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Savatga</span>
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
