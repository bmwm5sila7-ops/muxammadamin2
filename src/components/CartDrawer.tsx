import { useState, type FormEvent } from 'react';
import { Check, Minus, Plus, Trash2, X } from 'lucide-react';
import { formatUZS, type Medicine } from '../data/medicines';

export interface CartItem {
  medicine: Medicine;
  quantity: number;
}

interface CartDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  onClose: () => void;
  onUpdateQty: (id: string, delta: number) => void;
  onRemoveItem: (id: string) => void;
  onClearCart: () => void;
}

const FREE_DELIVERY_THRESHOLD = 150000;
const DELIVERY_FEE = 18000;

export function CartDrawer({
  isOpen,
  items,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
}: CartDrawerProps) {
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'card'>('cash');
  const [orderConfirmedId, setOrderConfirmedId] = useState<string | null>(null);

  if (!isOpen) return null;

  const subtotal = items.reduce(
    (sum, item) => sum + item.medicine.price * item.quantity,
    0
  );
  const deliveryCost =
    subtotal === 0 || subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_FEE;
  const total = subtotal + deliveryCost;

  const handleCheckout = (e: FormEvent) => {
    e.preventDefault();
    if (items.length === 0 || !customerName.trim() || !phone.trim() || !address.trim()) {
      return;
    }
    const orderNum = `SH-${Math.floor(1000 + Math.random() * 8999)}`;
    setOrderConfirmedId(orderNum);
    onClearCart();
  };

  const handleClose = () => {
    setOrderConfirmedId(null);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Savat va buyurtma"
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/45"
      onClick={handleClose}
    >
      <div
        className="flex h-full w-full max-w-md flex-col border-l border-slate-200 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <h2 className="font-display text-lg font-bold text-slate-900">
            Savat
          </h2>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Savatni yopish"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {orderConfirmedId ? (
            <div className="py-10 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                <Check className="h-6 w-6" />
              </div>
              <h3 className="mt-4 font-display text-xl font-bold text-slate-900">
                Buyurtma #{orderConfirmedId} tasdiqlandi
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Buyurtmangiz yig&apos;ilmoqda. Kuryer{' '}
                <span className="font-medium text-slate-900">{address}</span>{' '}
                manziliga 30–45 daqiqada yetkazib beradi.
              </p>
              <button
                type="button"
                onClick={handleClose}
                className="mt-6 rounded-lg bg-slate-900 px-5 py-2.5 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer"
              >
                Xaridni davom ettirish
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="py-16 text-center">
              <p className="text-base font-semibold text-slate-900">
                Savatingiz hozircha bo&apos;sh
              </p>
              <p className="mt-1.5 text-sm text-slate-500">
                3D zaldan yoki katalogdan kerakli dorilarni qo&apos;shing.
              </p>
            </div>
          ) : (
            <>
              {/* Itemized List */}
              <ul className="divide-y divide-slate-100">
                {items.map(({ medicine, quantity }) => (
                  <li key={medicine.id} className="flex gap-4 py-4">
                    <img
                      src={medicine.image}
                      alt={medicine.name}
                      referrerPolicy="no-referrer"
                      className="h-16 w-20 shrink-0 rounded-lg bg-slate-100 object-cover"
                    />
                    <div className="flex flex-1 flex-col justify-between min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <h4 className="truncate text-sm font-semibold text-slate-900">
                            {medicine.name}
                          </h4>
                          <p className="text-xs text-slate-500">
                            {medicine.dosage} · {medicine.packageCount}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(medicine.id)}
                          aria-label={`${medicine.name} o'chirish`}
                          className="text-slate-400 hover:text-rose-600 cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      <div className="mt-3 flex items-center justify-between">
                        <div className="flex items-center rounded-md border border-slate-200">
                          <button
                            type="button"
                            aria-label="Kamaytirish"
                            onClick={() => onUpdateQty(medicine.id, -1)}
                            className="flex h-7 w-7 items-center justify-center text-slate-600 hover:bg-slate-50 cursor-pointer"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="w-7 text-center font-mono text-xs font-semibold tabular-nums">
                            {quantity}
                          </span>
                          <button
                            type="button"
                            aria-label="Oshirish"
                            onClick={() => onUpdateQty(medicine.id, 1)}
                            className="flex h-7 w-7 items-center justify-center text-slate-600 hover:bg-slate-50 cursor-pointer"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                        <span className="font-mono text-sm font-semibold text-slate-900 tabular-nums">
                          {formatUZS(medicine.price * quantity)}
                        </span>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>

              {/* Free Delivery Notice */}
              <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-600">
                {subtotal >= FREE_DELIVERY_THRESHOLD ? (
                  <span className="font-medium text-emerald-700">
                    Tabriklaymiz, bepul yetkazib berish faollashtirildi.
                  </span>
                ) : (
                  <span>
                    Bepul yetkazish uchun yana{' '}
                    <strong className="font-mono text-slate-900 tabular-nums">
                      {formatUZS(FREE_DELIVERY_THRESHOLD - subtotal)}
                    </strong>{' '}
                    lik dori qo&apos;shing.
                  </span>
                )}
              </div>

              {/* Checkout Form */}
              <form
                id="checkout-form"
                onSubmit={handleCheckout}
                className="mt-6 space-y-3.5 border-t border-slate-200 pt-5"
              >
                <h3 className="text-sm font-bold text-slate-900">
                  Yetkazib berish ma&apos;lumotlari
                </h3>
                <div>
                  <label
                    htmlFor="order-name"
                    className="block text-xs font-medium text-slate-700"
                  >
                    F.I.O.
                  </label>
                  <input
                    id="order-name"
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Ism familiyangiz"
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="order-phone"
                    className="block text-xs font-medium text-slate-700"
                  >
                    Telefon
                  </label>
                  <input
                    id="order-phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+998 90 000 00 00"
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm focus:border-emerald-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="order-address"
                    className="block text-xs font-medium text-slate-700"
                  >
                    Manzil
                  </label>
                  <input
                    id="order-address"
                    type="text"
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Tuman, ko'cha, uy va xonadon"
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
                  />
                </div>

                <div className="pt-1">
                  <span className="block text-xs font-medium text-slate-700">
                    To&apos;lov turi
                  </span>
                  <div className="mt-1.5 grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setPaymentMethod('cash')}
                      className={`rounded-lg border py-2 text-xs font-semibold transition-colors cursor-pointer ${
                        paymentMethod === 'cash'
                          ? 'border-emerald-700 bg-emerald-50 text-emerald-800'
                          : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      Naqd (Qabulda)
                    </button>
                    <button
                      type="button"
                      onClick={() => setPaymentMethod('card')}
                      className={`rounded-lg border py-2 text-xs font-semibold transition-colors cursor-pointer ${
                        paymentMethod === 'card'
                          ? 'border-emerald-700 bg-emerald-50 text-emerald-800'
                          : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      Karta / Uzcard / Humo
                    </button>
                  </div>
                </div>
              </form>
            </>
          )}
        </div>

        {/* Footer Totals */}
        {!orderConfirmedId && items.length > 0 && (
          <div className="border-t border-slate-200 bg-slate-50 px-6 py-4">
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Dorilar narxi</span>
                <span className="font-mono tabular-nums">
                  {formatUZS(subtotal)}
                </span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Yetkazib berish</span>
                <span className="font-mono tabular-nums">
                  {deliveryCost === 0 ? 'Bepul' : formatUZS(deliveryCost)}
                </span>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-2 text-sm font-bold text-slate-900">
                <span>Jami to&apos;lov</span>
                <span className="font-mono tabular-nums">
                  {formatUZS(total)}
                </span>
              </div>
            </div>

            <button
              type="submit"
              form="checkout-form"
              className="mt-4 w-full rounded-lg bg-emerald-700 py-3 text-sm font-semibold text-white transition-colors hover:bg-emerald-800 cursor-pointer"
            >
              Buyurtmani tasdiqlash
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
