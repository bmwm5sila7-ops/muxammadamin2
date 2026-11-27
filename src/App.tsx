import { useCallback, useEffect, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Eye,
  Layers,
  Plus,
  RotateCw,
  Sun,
} from 'lucide-react';
import { CartDrawer, type CartItem } from './components/CartDrawer';
import { CatalogSection } from './components/CatalogSection';
import { ConsultSection } from './components/ConsultSection';
import { Header } from './components/Header';
import { ProductModal } from './components/ProductModal';
import { MEDICINES, formatUZS, type Medicine, type ModelType } from './data/medicines';
import {
  PharmacyCanvas,
  type CameraViewMode,
  type LightingMode,
} from './three/PharmacyCanvas';

export default function App() {
  const [selectedMedicineId, setSelectedMedicineId] = useState<ModelType | null>(
    null
  );
  const [hoveredMedicineId, setHoveredMedicineId] = useState<ModelType | null>(
    null
  );
  const [cameraMode, setCameraMode] = useState<CameraViewMode>('hall');
  const [lightingMode, setLightingMode] = useState<LightingMode>('daylight');
  const [explodeAmount, setExplodeAmount] = useState<number>(0);
  const [autoRotate, setAutoRotate] = useState<boolean>(false);
  const [dockCollapsed, setDockCollapsed] = useState<boolean>(false);

  const [cart, setCart] = useState<CartItem[]>([
    { medicine: MEDICINES[0], quantity: 1 },
  ]);
  const [isCartOpen, setIsCartOpen] = useState<boolean>(false);
  const [detailMedicine, setDetailMedicine] = useState<Medicine | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const activeMedicine =
    MEDICINES.find((m) => m.id === (selectedMedicineId ?? hoveredMedicineId)) ??
    null;
  const focusedMedicine =
    MEDICINES.find((m) => m.id === selectedMedicineId) ?? null;

  // Keyboard shortcut 'H' to toggle HUD dock for pure 3D inspection
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.key === 'h' || e.key === 'H') {
        setDockCollapsed((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const handleSelectMedicineIn3D = useCallback((id: ModelType) => {
    setSelectedMedicineId(id);
    setCameraMode('focus');
  }, []);

  const handleResetToHall = useCallback(() => {
    setSelectedMedicineId(null);
    setExplodeAmount(0);
    setCameraMode('hall');
  }, []);

  const handleInspectFromCatalog = useCallback((id: ModelType) => {
    setSelectedMedicineId(id);
    setCameraMode('focus');
    setDockCollapsed(false);
    const el = document.getElementById('salon-3d');
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  const handleAddToCart = useCallback((medicine: Medicine, qty = 1) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.medicine.id === medicine.id);
      if (existing) {
        return prev.map((i) =>
          i.medicine.id === medicine.id
            ? { ...i, quantity: i.quantity + qty }
            : i
        );
      }
      return [...prev, { medicine, quantity: qty }];
    });
    setToastMessage(`${medicine.name} savatga qo'shildi`);
  }, []);

  const handleUpdateQty = useCallback((id: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.medicine.id === id
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  }, []);

  const handleRemoveItem = useCallback((id: string) => {
    setCart((prev) => prev.filter((item) => item.medicine.id !== id));
  }, []);

  const handleClearCart = useCallback(() => {
    setCart([]);
  }, []);

  const scrollToSection = useCallback((sectionId: string) => {
    if (sectionId === 'top') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const target = document.getElementById(sectionId);
    target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  const totalCartCount = cart.reduce((acc, item) => acc + item.quantity, 0);
  const isEvening = lightingMode === 'evening';

  return (
    <div id="top" className="min-h-screen bg-[#F5F7F8] text-slate-900">
      <Header
        cartCount={totalCartCount}
        onOpenCart={() => setIsCartOpen(true)}
        onScrollTo={scrollToSection}
      />

      {/* Full-Viewport 3D Pharmacy Showroom */}
      <main>
        <section
          id="salon-3d"
          aria-label="3D Dorixona zali"
          className="relative h-[calc(100vh-64px)] min-h-[580px] max-h-[880px] w-full overflow-hidden border-b border-slate-200"
        >
          {/* Isolated WebGL Canvas */}
          <PharmacyCanvas
            medicines={MEDICINES}
            selectedMedicineId={selectedMedicineId}
            cameraMode={cameraMode}
            lightingMode={lightingMode}
            explodeAmount={explodeAmount}
            autoRotate={autoRotate}
            onSelectMedicine={handleSelectMedicineIn3D}
            onHoverMedicine={setHoveredMedicineId}
          />

          {/* Top-Left Minimal Info Overlay (No backdrop-filter over WebGL, No Pills) */}
          <div
            className={`pointer-events-auto absolute left-5 top-5 z-10 max-w-md rounded-xl border px-5 py-4 shadow-sm transition-colors ${
              isEvening
                ? 'border-slate-700 bg-[#0F172A]/95 text-slate-100'
                : 'border-slate-200 bg-white/95 text-slate-900'
            }`}
          >
            {activeMedicine ? (
              <div>
                <div
                  className={`flex flex-wrap items-center gap-1.5 text-xs ${
                    isEvening ? 'text-slate-400' : 'text-slate-500'
                  }`}
                >
                  <span>{activeMedicine.category}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">
                    {activeMedicine.dosage}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono font-semibold text-emerald-600 tabular-nums">
                    {formatUZS(activeMedicine.price)}
                  </span>
                </div>

                <h1 className="mt-1 font-display text-2xl font-bold tracking-tight [text-wrap:balance]">
                  {activeMedicine.name}
                </h1>
                <p
                  className={`mt-1 text-xs leading-relaxed ${
                    isEvening ? 'text-slate-300' : 'text-slate-600'
                  }`}
                >
                  {activeMedicine.subtitle}
                </p>

                {focusedMedicine && (
                  <div className="mt-3.5 flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleAddToCart(focusedMedicine)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-800 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Savatga qo&apos;shish</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setDetailMedicine(focusedMedicine)}
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        isEvening
                          ? 'border-slate-700 bg-slate-800 text-slate-100 hover:bg-slate-700'
                          : 'border-slate-200 bg-slate-50 text-slate-800 hover:bg-slate-100'
                      }`}
                    >
                      <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Batafsil</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleResetToHall}
                      className={`px-2 py-2 text-xs font-medium underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer ${
                        isEvening
                          ? 'text-slate-300 hover:text-white'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      Zalga qaytish
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div>
                <p className="text-xs font-medium text-emerald-600">
                  Interaktiv 3D Dorixona
                </p>
                <h1 className="mt-1 font-display text-2xl font-bold tracking-tight md:text-[26px] [text-wrap:balance]">
                  3D Dorixona zali
                </h1>
                <p
                  className={`mt-1.5 text-xs leading-relaxed ${
                    isEvening ? 'text-slate-300' : 'text-slate-600'
                  }`}
                >
                  Aylantirish uchun sichqonchani suring. Har qanday dorini
                  bosib yaqindan va tarkibiy qismlariga ajratib ko&apos;ring.
                </p>
                <div className="mt-3 flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => scrollToSection('dorilar')}
                    className="rounded-lg bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-800 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Katalogni ochish
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSelectMedicineIn3D(MEDICINES[0].id)}
                    className={`text-xs font-semibold underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer ${
                      isEvening
                        ? 'text-slate-200 hover:text-white'
                        : 'text-slate-700 hover:text-slate-900'
                    }`}
                  >
                    Birinchi dorini ko&apos;rish
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Collapsible Bottom Control Dock (Zero Viewport Occlusion) */}
          <div
            className={`pointer-events-none fixed bottom-5 left-1/2 z-20 w-[min(940px,94vw)] -translate-x-1/2 transition-transform duration-300 ease-out md:absolute ${
              dockCollapsed ? 'translate-y-[calc(100%-36px)]' : 'translate-y-0'
            }`}
          >
            {/* Collapse / Expand Handle */}
            <div className="flex justify-center">
              <button
                type="button"
                onClick={() => setDockCollapsed((c) => !c)}
                className={`pointer-events-auto inline-flex items-center gap-1.5 rounded-t-lg border border-b-0 px-3.5 py-1.5 text-xs font-medium shadow-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isEvening
                    ? 'border-slate-700 bg-[#0F172A]/95 text-slate-200 hover:bg-slate-800'
                    : 'border-slate-200 bg-white/95 text-slate-700 hover:bg-slate-50'
                }`}
              >
                {dockCollapsed ? (
                  <>
                    <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Boshqaruvni ko&apos;rsatish</span>
                  </>
                ) : (
                  <>
                    <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Boshqaruvni yashirish</span>
                  </>
                )}
              </button>
            </div>

            {/* Dock Body */}
            <div
              className={`pointer-events-auto rounded-2xl border p-3.5 shadow-lg ${
                isEvening
                  ? 'border-slate-700 bg-[#0F172A]/95 text-slate-100'
                  : 'border-slate-200 bg-white/95 text-slate-900'
              }`}
            >
              {/* Row 1: 3D Medicine Selector + Hall Overview */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-2.5 border-b border-slate-200/70">
                <button
                  type="button"
                  onClick={handleResetToHall}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    cameraMode === 'hall' && !selectedMedicineId
                      ? 'bg-emerald-700 text-white'
                      : isEvening
                        ? 'text-slate-300 hover:bg-slate-800'
                        : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  3D Zal
                </button>
                {MEDICINES.map((med) => {
                  const isActive = selectedMedicineId === med.id;
                  return (
                    <button
                      key={med.id}
                      type="button"
                      onClick={() => handleSelectMedicineIn3D(med.id)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        isActive
                          ? 'bg-emerald-700 text-white font-semibold'
                          : isEvening
                            ? 'text-slate-300 hover:bg-slate-800'
                            : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                      }`}
                    >
                      {med.name}
                    </button>
                  );
                })}
              </div>

              {/* Row 2: Exploded View Slider, Camera Views, Lighting & Auto-Rotate */}
              <div className="mt-2.5 flex flex-wrap items-center justify-between gap-3">
                {/* Exploded View Slider (active when a medicine is selected) */}
                <div className="flex items-center gap-2.5">
                  <Layers
                    className="h-4 w-4 text-emerald-600 shrink-0"
                    aria-hidden="true"
                  />
                  <label
                    htmlFor="explode-slider"
                    className="text-xs font-medium whitespace-nowrap shrink-0"
                  >
                    Tarkibini ochish
                  </label>
                  <input
                    id="explode-slider"
                    type="range"
                    min={0}
                    max={1}
                    step={0.02}
                    disabled={!selectedMedicineId}
                    value={selectedMedicineId ? explodeAmount : 0}
                    onChange={(e) => setExplodeAmount(parseFloat(e.target.value))}
                    className="w-28 accent-emerald-700 disabled:opacity-40 cursor-pointer"
                  />
                  <span className="w-9 font-mono text-xs tabular-nums opacity-75">
                    {selectedMedicineId
                      ? `${Math.round(explodeAmount * 100)}%`
                      : '0%'}
                  </span>
                </div>

                {/* Camera Presets + Lighting + Auto-rotate */}
                <div className="flex flex-wrap items-center gap-2">
                  <div
                    className={`flex items-center rounded-lg p-0.5 ${
                      isEvening ? 'bg-slate-800' : 'bg-slate-100'
                    }`}
                  >
                    {(
                      [
                        ['hall', 'Zal'],
                        ['counter', 'Peshlaxta'],
                        ['shelves', 'Javonlar'],
                      ] as const
                    ).map(([mode, label]) => (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => {
                          setSelectedMedicineId(null);
                          setExplodeAmount(0);
                          setCameraMode(mode);
                        }}
                        className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          cameraMode === mode && !selectedMedicineId
                            ? isEvening
                              ? 'bg-slate-700 text-white'
                              : 'bg-white text-slate-900 shadow-xs'
                            : isEvening
                              ? 'text-slate-300 hover:text-white'
                              : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>

                  {/* Lighting Preset Switcher */}
                  <div
                    className={`flex items-center gap-1 rounded-lg p-0.5 ${
                      isEvening ? 'bg-slate-800' : 'bg-slate-100'
                    }`}
                  >
                    <Sun
                      className="ml-1.5 h-3.5 w-3.5 text-emerald-600 shrink-0"
                      aria-hidden="true"
                    />
                    {(
                      [
                        ['daylight', 'Kunduzgi'],
                        ['clinical', 'Klinik'],
                        ['evening', 'Kechki'],
                      ] as const
                    ).map(([mode, label]) => (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => setLightingMode(mode)}
                        className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          lightingMode === mode
                            ? isEvening
                              ? 'bg-slate-700 text-white'
                              : 'bg-white text-slate-900 shadow-xs'
                            : isEvening
                              ? 'text-slate-300 hover:text-white'
                              : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>

                  {/* Auto-rotate */}
                  <button
                    type="button"
                    onClick={() => setAutoRotate((r) => !r)}
                    aria-pressed={autoRotate}
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      autoRotate
                        ? 'border-emerald-700 bg-emerald-700 text-white'
                        : isEvening
                          ? 'border-slate-700 text-slate-300 hover:bg-slate-800'
                          : 'border-slate-200 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>360°</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Pharmacy Catalog Section */}
        <CatalogSection
          medicines={MEDICINES}
          onAddToCart={(med) => handleAddToCart(med, 1)}
          onInspectIn3D={handleInspectFromCatalog}
          onOpenDetail={setDetailMedicine}
        />

        {/* Pharmacist Consultation & Delivery Info */}
        <ConsultSection />
      </main>

      {/* Clean Editorial Footer */}
      <footer className="border-t border-slate-200 bg-[#F5F7F8] py-10">
        <div className="mx-auto flex max-w-[1380px] flex-col items-start justify-between gap-6 px-6 md:flex-row md:items-center">
          <div>
            <span className="font-display text-base font-bold text-slate-900">
              Shifo Apteka
            </span>
            <p className="mt-1 text-xs text-slate-500">
              Toshkent shahri, Amir Temur shoh ko&apos;chasi, 48 · Litsenziya №
              UZ-FAR-2026-014
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-6 text-xs font-medium text-slate-600">
            <a href="#salon-3d" className="hover:text-slate-900">
              3D Zal
            </a>
            <a href="#dorilar" className="hover:text-slate-900">
              Dorilar
            </a>
            <a href="#maslahat" className="hover:text-slate-900">
              Maslahat
            </a>
            <span className="text-slate-400">© 2026 Shifo Apteka</span>
          </div>
        </div>
      </footer>

      {/* Cart & Checkout Slide-over Drawer */}
      <CartDrawer
        isOpen={isCartOpen}
        items={cart}
        onClose={() => setIsCartOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onClearCart={handleClearCart}
      />

      {/* Clinical Product Detail Modal */}
      <ProductModal
        medicine={detailMedicine}
        onClose={() => setDetailMedicine(null)}
        onAddToCart={handleAddToCart}
        onInspectIn3D={handleInspectFromCatalog}
      />

      {/* Subtle Cart Confirmation Toast */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 right-6 z-40 rounded-lg border border-slate-200 bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white shadow-lg"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
