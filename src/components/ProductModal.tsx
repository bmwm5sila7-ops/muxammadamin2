import { useState } from 'react';
import { Box, Minus, Plus, X } from 'lucide-react';
import { formatUZS, type Medicine, type ModelType } from '../data/medicines';

interface ProductModalProps {
  medicine: Medicine | null;
  onClose: () => void;
  onAddToCart: (medicine: Medicine, qty: number) => void;
  onInspectIn3D: (id: ModelType) => void;
}

export function ProductModal({
  medicine,
  onClose,
  onAddToCart,
  onInspectIn3D,
}: ProductModalProps) {
  const [qty, setQty] = useState(1);

  if (!medicine) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-med-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4"
      onClick={onClose}
    >
      <div
        className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Yopish"
          className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2">
          {/* Left Studio Image */}
          <div className="bg-[#EAECEF] p-6 flex flex-col justify-between">
            <div className="overflow-hidden rounded-xl bg-white">
              <img
                src={medicine.image}
                alt={medicine.name}
                referrerPolicy="no-referrer"
                className="aspect-[4/3] w-full object-cover"
              />
            </div>

            <button
              type="button"
              onClick={() => {
                onInspectIn3D(medicine.id);
                onClose();
              }}
              className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-slate-900 transition-colors hover:bg-slate-50 cursor-pointer"
            >
              <Box className="h-4 w-4 text-emerald-700" aria-hidden="true" />
              <span>3D modelni yaqindan ko&apos;rish</span>
            </button>
          </div>

          {/* Right Clinical Details */}
          <div className="flex flex-col justify-between p-6 md:p-7">
            <div>
              <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
                <span>{medicine.category}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono">{medicine.dosage}</span>
                <span aria-hidden="true">·</span>
                <span>{medicine.packageCount}</span>
              </div>

              <h2
                id="modal-med-title"
                className="mt-2 font-display text-2xl font-bold text-slate-900"
              >
                {medicine.name}
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                {medicine.description}
              </p>

              <dl className="mt-5 space-y-3 border-t border-slate-100 pt-4 text-xs">
                <div>
                  <dt className="font-semibold text-slate-900">Faol modda</dt>
                  <dd className="mt-0.5 text-slate-600">
                    {medicine.activeIngredient}
                  </dd>
                </div>
                <div>
                  <dt className="font-semibold text-slate-900">
                    Qo&apos;llash usuli
                  </dt>
                  <dd className="mt-0.5 text-slate-600">{medicine.usage}</dd>
                </div>
                <div>
                  <dt className="font-semibold text-slate-900">
                    Qarshi ko&apos;rsatmalar
                  </dt>
                  <dd className="mt-0.5 text-slate-600">
                    {medicine.contraindications}
                  </dd>
                </div>
                <div>
                  <dt className="font-semibold text-slate-900">
                    Ishlab chiqaruvchi
                  </dt>
                  <dd className="mt-0.5 text-slate-600">
                    {medicine.manufacturer}
                  </dd>
                </div>
              </dl>
            </div>

            {/* Purchase Module */}
            <div className="mt-6 border-t border-slate-200 pt-5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xl font-bold text-slate-900 tabular-nums">
                  {formatUZS(medicine.price * qty)}
                </span>
                <div className="flex items-center rounded-lg border border-slate-200">
                  <button
                    type="button"
                    aria-label="Kamaytirish"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    className="flex h-9 w-9 items-center justify-center text-slate-600 hover:bg-slate-50 cursor-pointer"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="w-8 text-center font-mono text-sm font-semibold tabular-nums">
                    {qty}
                  </span>
                  <button
                    type="button"
                    aria-label="Oshirish"
                    onClick={() => setQty((q) => q + 1)}
                    className="flex h-9 w-9 items-center justify-center text-slate-600 hover:bg-slate-50 cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  onAddToCart(medicine, qty);
                  setQty(1);
                  onClose();
                }}
                className="mt-4 w-full rounded-lg bg-emerald-700 py-3 text-sm font-semibold text-white transition-colors hover:bg-emerald-800 cursor-pointer"
              >
                Savatga qo&apos;shish
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
