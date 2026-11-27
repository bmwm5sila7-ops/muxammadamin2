import { useState, type FormEvent } from 'react';
import { Check, Clock, PhoneCall, ShieldCheck, Truck } from 'lucide-react';

export function ConsultSection() {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [question, setQuestion] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) return;
    setSubmitted(true);
  };

  return (
    <section
      id="maslahat"
      className="border-t border-slate-200 bg-white py-16 md:py-20"
    >
      <div className="mx-auto max-w-[1380px] px-6">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-start">
          {/* Left Column: Delivery & Clinical Guarantee */}
          <div id="yetkazish" className="lg:col-span-6">
            <p className="text-xs font-semibold tracking-wide text-emerald-700">
              Farmatsevt ko&apos;magi va tezkor yetkazib berish
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-900 [text-wrap:balance]">
              24/7 litsenziyalangan farmatsevt maslahati va termokonteynerda
              yetkazish
            </h2>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-600">
              Har bir dori vositasi harorat nazorati ostidagi omborda
              saqlanadi. Buyurtmalar Toshkent shahri bo&apos;ylab 30–45 daqiqada
              yetkazib beriladi.
            </p>

            <div className="mt-8 grid grid-cols-1 gap-6 border-t border-slate-200 pt-8 sm:grid-cols-3">
              <div>
                <Truck
                  className="h-5 w-5 text-emerald-700"
                  aria-hidden="true"
                />
                <h3 className="mt-3 text-sm font-semibold text-slate-900">
                  30–45 daqiqada
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  150 000 so&apos;mdan yuqori buyurtmalarga bepul kuryerlik
                  xizmati.
                </p>
              </div>
              <div>
                <ShieldCheck
                  className="h-5 w-5 text-emerald-700"
                  aria-hidden="true"
                />
                <h3 className="mt-3 text-sm font-semibold text-slate-900">
                  Asl sertifikat
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  Barcha dorilar rasmiy distribyutorlardan seriya kodi bilan
                  olinadi.
                </p>
              </div>
              <div>
                <Clock
                  className="h-5 w-5 text-emerald-700"
                  aria-hidden="true"
                />
                <h3 className="mt-3 text-sm font-semibold text-slate-900">
                  Tun-u kun xizmat
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  Navbatchi farmatsevtlar doza va o&apos;zaro ta&apos;sir
                  bo&apos;yicha javob beradi.
                </p>
              </div>
            </div>
          </div>

          {/* Right Column: Pharmacist Consultation Form */}
          <div className="lg:col-span-6">
            <div className="rounded-2xl border border-slate-200 bg-[#F5F7F8] p-6 md:p-8">
              {submitted ? (
                <div className="py-8 text-center">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                    <Check className="h-6 w-6" />
                  </div>
                  <h3 className="mt-4 font-display text-xl font-bold text-slate-900">
                    Murojaatingiz qabul qilindi
                  </h3>
                  <p className="mt-2 text-sm text-slate-600">
                    Navbatchi farmatsevt <span className="font-mono">{phone}</span>{' '}
                    raqamiga 5 daqiqa ichida qo&apos;ng&apos;iroq qiladi.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmitted(false);
                      setName('');
                      setPhone('');
                      setQuestion('');
                    }}
                    className="mt-6 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 cursor-pointer"
                  >
                    Yangi savol yuborish
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="flex items-center justify-between gap-4">
                    <h3 className="font-display text-lg font-bold text-slate-900">
                      Farmatsevtdan bepul so&apos;rang
                    </h3>
                    <span className="inline-flex items-center gap-1.5 font-mono text-xs font-medium text-slate-600">
                      <PhoneCall className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                      +998 71 200 03 03
                    </span>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="consult-name"
                        className="block text-xs font-medium text-slate-700"
                      >
                        Ismingiz
                      </label>
                      <input
                        id="consult-name"
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Masalan: Sardor"
                        className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="consult-phone"
                        className="block text-xs font-medium text-slate-700"
                      >
                        Telefon raqami
                      </label>
                      <input
                        id="consult-phone"
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+998 90 123 45 67"
                        className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 font-mono text-sm text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="consult-question"
                      className="block text-xs font-medium text-slate-700"
                    >
                      Dori yoki alomat haqida qisqacha
                    </label>
                    <textarea
                      id="consult-question"
                      rows={3}
                      value={question}
                      onChange={(e) => setQuestion(e.target.value)}
                      placeholder="Qaysi preparat yoki doza bo'yicha maslahat kerak?"
                      className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full rounded-lg bg-slate-900 py-3 text-sm font-semibold text-white transition-colors hover:bg-emerald-700 cursor-pointer"
                  >
                    Maslahat so&apos;rash
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
