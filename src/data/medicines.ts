export type MedicineCategory =
  | 'Barchasi'
  | 'Vitaminlar'
  | 'Yurak va Qon'
  | 'Shamollash'
  | "Og'riq qoldiruvchi"
  | 'Teri parvarishi';

export type ModelType =
  | 'vitamin-d3'
  | 'cardio-forte'
  | 'imuno-c'
  | 'bronxo-balm'
  | 'nurofen-blister'
  | 'derma-gel';

export interface Medicine {
  id: ModelType;
  name: string;
  subtitle: string;
  category: Exclude<MedicineCategory, 'Barchasi'>;
  dosage: string;
  form: string;
  packageCount: string;
  price: number;
  inStock: boolean;
  prescriptionRequired: boolean;
  manufacturer: string;
  activeIngredient: string;
  description: string;
  usage: string;
  contraindications: string;
  image: string;
  accentHex: string;
  labelCode: string;
}

export const MEDICINES: Medicine[] = [
  {
    id: 'vitamin-d3',
    name: 'Vitamix D3+K2',
    subtitle: 'Xolekalsiferol · Suyak va immunitet uchun',
    category: 'Vitaminlar',
    dosage: '2000 IU',
    form: 'Yumshoq kapsulalar',
    packageCount: '60 kapsula',
    price: 94000,
    inStock: true,
    prescriptionRequired: false,
    manufacturer: 'Nordic Pharma · Shveytsariya',
    activeIngredient: 'Xolekalsiferol 50 mkg (2000 XB) + Menaxinon-7',
    description:
      "Kalsiy so'rilishini yaxshilovchi va immun tizimini mavsumiy quvvatlovchi D3 hamda K2 vitaminlari majmuasi.",
    usage: 'Kuniga 1 kapsuladan ovqat bilan birga suv ichib qabul qilinadi.',
    contraindications:
      "Giperkalsemiya, D vitaminiga yuqori sezuvchanlik va og'ir buyrak yetishmovchiligida tavsiya etilmaydi.",
    image: '/src/assets/images/product_vitamin_d3_1795779979080.jpg',
    accentHex: '#B45309',
    labelCode: 'VIT-D3',
  },
  {
    id: 'cardio-forte',
    name: 'Kardiomag Forte',
    subtitle: 'Magniy + B6 · Yurak ritmi va tomirlar himoyasi',
    category: 'Yurak va Qon',
    dosage: '500 mg',
    form: 'Qobiqli tabletkalar',
    packageCount: '30 tabletka',
    price: 78000,
    inStock: true,
    prescriptionRequired: false,
    manufacturer: 'Elementa Labs · Germaniya',
    activeIngredient: 'Magniy sitrat 450 mg + Piridoksin gidroxlorid 5 mg',
    description:
      "Yurak mushaklari faoliyatini barqarorlashtiradi, asab tarangligini kamaytiradi va qon tomir devorlarini mustahkamlaydi.",
    usage: 'Kattalar uchun kuniga 1–2 tabletkadan kechki ovqatdan keyin.',
    contraindications:
      "Og'ir bradikardiya, gipermagniyemiya va 12 yoshgacha bo'lgan bolalarga qo'llanilmaydi.",
    image: '/src/assets/images/product_cardio_bottle_1795779979614.jpg',
    accentHex: '#059669',
    labelCode: 'CRD-500',
  },
  {
    id: 'imuno-c',
    name: 'Imuno-C Boost',
    subtitle: 'Eruvchan Vitamin C · Tezkor tiklanish',
    category: 'Vitaminlar',
    dosage: '1000 mg',
    form: 'Eruvchan tabletkalar',
    packageCount: '20 tabletka',
    price: 56000,
    inStock: true,
    prescriptionRequired: false,
    manufacturer: 'BioVit · Polsha',
    activeIngredient: 'Askorbin kislotasi 1000 mg + Rux 10 mg',
    description:
      "Suvda tez eruvchi apelsin ta'mli vitamin C va rux kompleksi shamollash alomatlarini kamaytirishga yordam beradi.",
    usage: '1 tabletka 200 ml toza iliq suvda eritib, kuniga 1 marta ichiladi.',
    contraindications:
      "Oshqozon yarasi zo'rayishi, oksalatli buyrak tosh kasalligi va fenilketonuriya.",
    image: '/src/assets/images/product_effervescent_tube_1795779980152.jpg',
    accentHex: '#047857',
    labelCode: 'IMC-1000',
  },
  {
    id: 'bronxo-balm',
    name: 'Bronxo-Balm Sirop',
    subtitle: "O'simlik ekstrakti · Yo'tal va nafas yo'llari",
    category: 'Shamollash',
    dosage: '200 ml',
    form: 'Ichish uchun sirop',
    packageCount: '200 ml shisha',
    price: 68000,
    inStock: true,
    prescriptionRequired: false,
    manufacturer: 'Alpin Herb · Avstriya',
    activeIngredient: "Pecha bargi ekstrakti + Kekik + Tabiiy asal",
    description:
      "Quruq va nam yo'talni yumshatuvchi, bronxlarni tozalovchi spirtsiz tabiiy o'simlik siropi.",
    usage: "O'lchov qopqog'i yordamida kuniga 3 mahal 5 ml dan qabul qilinadi.",
    contraindications:
      "Asal mahsulotlariga allergiya va 2 yoshgacha bo'lgan bolalar uchun shifokor maslahati zarur.",
    image: '/src/assets/images/product_syrup_bottle_1795779980410.jpg',
    accentHex: '#78350F',
    labelCode: 'BRX-200',
  },
  {
    id: 'nurofen-blister',
    name: 'Emerald-Gel Plus',
    subtitle: "Suyuq gel kapsula · Bosh va mushak og'rig'i",
    category: "Og'riq qoldiruvchi",
    dosage: '400 mg',
    form: 'Blister gel kapsula',
    packageCount: '10 kapsula',
    price: 42000,
    inStock: true,
    prescriptionRequired: false,
    manufacturer: 'Pharmaceutica · Belgiya',
    activeIngredient: 'Ibuprofen 400 mg (suyuq dispersiya shakli)',
    description:
      "Tez so'riladigan ikki qavatli jelatin kapsula bosh, tish, bel va harorat ko'tarilishida 15 daqiqada ta'sir ko'rsatadi.",
    usage: "Zaruratga ko'ra 1 kapsuladan, sutkasiga 3 kapsuladan oshmasin.",
    contraindications:
      "Oshqozon-ichakdan qon ketish, homiladorlikning 3-trimestri, aspirinli astma.",
    image: '/src/assets/images/product_pain_blister_1795779981209.jpg',
    accentHex: '#059669',
    labelCode: 'EMG-400',
  },
  {
    id: 'derma-gel',
    name: 'Aequo DermaGel',
    subtitle: 'Pantenol + Seramidlar · Terini tiklovchi krem',
    category: 'Teri parvarishi',
    dosage: '100 ml',
    form: 'Tashqi qo‘llash kremi',
    packageCount: '100 ml tuba',
    price: 112000,
    inStock: true,
    prescriptionRequired: false,
    manufacturer: 'Aequo Derm · Fransiya',
    activeIngredient: 'Dekspantenol 5% + Madecassoside + Seramid NP',
    description:
      "Ta'sirlangan, quruq va quyoshdan keyingi terini chuqur namlaydi, himoya to'sig'ini tiklaydi.",
    usage: 'Toza va quruq teriga kuniga 2 marta yupqa qilib surtiladi.',
    contraindications: 'Tarkibiy qismlarga shaxsiy sezuvchanlik.',
    image: '/src/assets/images/product_derma_tube_1795779981518.jpg',
    accentHex: '#0F172A',
    labelCode: 'DRM-100',
  },
];

export const CATEGORIES: MedicineCategory[] = [
  'Barchasi',
  'Vitaminlar',
  'Yurak va Qon',
  'Shamollash',
  "Og'riq qoldiruvchi",
  'Teri parvarishi',
];

export function formatUZS(amount: number): string {
  return `${amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} so'm`;
}
