export type ProductCategory =
  | 'Susu & Minuman'
  | 'Mie & Sembako'
  | 'Tepung & Baking'
  | 'Kopi & Bubuk';

export interface Product {
  id: string;
  sku: string;
  name: string;
  category: ProductCategory;
  unit: string;
  hpp: number;
  price: number;
  stock: number;
  minStock: number;
  avgDailySales: number;
  image?: string;
}

export type TxType = 'PENJUALAN' | 'PEMBELIAN';

export interface TxLine {
  productId: string;
  productName: string;
  qty: number;
  unitPrice: number;
  hpp: number;
}

export interface Transaction {
  id: string;
  type: TxType;
  timestamp: string;
  counterparty: string;
  note: string;
  lines: TxLine[];
  totalAmount: number;
  grossProfit: number;
}

export const BRAND_INFO = {
  name: 'UD Sumber Pangan',
  outlet: 'Gudang & Grosir · Semarang',
  tagline: 'Distribusi bahan baku, sembako & produk ritel komersial.',
  logo: '',
};

export const CATEGORIES: ProductCategory[] = [
  'Susu & Minuman',
  'Mie & Sembako',
  'Tepung & Baking',
  'Kopi & Bubuk',
];

export const SEED_PRODUCTS: Product[] = [
  // Susu & Minuman (Commercial Brand)
  {
    id: 's-rich-milk',
    sku: 'DRY-001',
    name: 'Diamond Rich Milk 1L',
    category: 'Susu & Minuman',
    unit: 'karton',
    hpp: 21500,
    price: 26500,
    stock: 14,
    minStock: 18,
    avgDailySales: 12,
    image: '/stocks/diamond rich-milk.png',
  },
  {
    id: 's-oatside',
    sku: 'DRY-002',
    name: 'Oatside Oat Milk 1L',
    category: 'Susu & Minuman',
    unit: 'karton',
    hpp: 34000,
    price: 42000,
    stock: 28,
    minStock: 12,
    avgDailySales: 10,
    image: '/stocks/oatside oat-milk.png',
  },
  {
    id: 's-ultra-uht',
    sku: 'DRY-003',
    name: 'Ultra Milk UHT Full Cream 1L',
    category: 'Susu & Minuman',
    unit: 'karton',
    hpp: 18500,
    price: 22500,
    stock: 46,
    minStock: 20,
    avgDailySales: 16,
  },
  {
    id: 's-frisian-skm',
    sku: 'DRY-004',
    name: 'Frisian Flag SKM Kaleng 370g',
    category: 'Susu & Minuman',
    unit: 'kaleng',
    hpp: 12000,
    price: 15500,
    stock: 35,
    minStock: 15,
    avgDailySales: 11,
  },

  // Mie & Sembako
  {
    id: 's-indomie-goreng',
    sku: 'SMB-001',
    name: 'Indomie Goreng Original (Dus 40)',
    category: 'Mie & Sembako',
    unit: 'dus',
    hpp: 112000,
    price: 128000,
    stock: 18,
    minStock: 20,
    avgDailySales: 9,
  },
  {
    id: 's-gulaku',
    sku: 'SMB-002',
    name: 'Gulaku Gula Pasir 1kg',
    category: 'Mie & Sembako',
    unit: 'pack',
    hpp: 16000,
    price: 19000,
    stock: 64,
    minStock: 24,
    avgDailySales: 15,
  },
  {
    id: 's-bimoli',
    sku: 'SMB-003',
    name: 'Bimoli Minyak Goreng 2L',
    category: 'Mie & Sembako',
    unit: 'pouch',
    hpp: 34500,
    price: 40000,
    stock: 22,
    minStock: 16,
    avgDailySales: 8,
  },
  {
    id: 's-beras-pandan',
    sku: 'SMB-004',
    name: 'Beras Pandan Wangi 5kg',
    category: 'Mie & Sembako',
    unit: 'sak',
    hpp: 72000,
    price: 84000,
    stock: 15,
    minStock: 10,
    avgDailySales: 6,
  },

  // Tepung & Baking (Commercial Brand)
  {
    id: 's-segitiga-biru',
    sku: 'BAK-001',
    name: 'Bogasari Segitiga Biru 1kg',
    category: 'Tepung & Baking',
    unit: 'pack',
    hpp: 13500,
    price: 17000,
    stock: 42,
    minStock: 15,
    avgDailySales: 10,
    image: '/stocks/bogasari segitiga-biru.png',
  },
  {
    id: 's-cakra-kembar',
    sku: 'BAK-002',
    name: 'Bogasari Cakra Kembar 1kg',
    category: 'Tepung & Baking',
    unit: 'pack',
    hpp: 14500,
    price: 18500,
    stock: 36,
    minStock: 15,
    avgDailySales: 8,
    image: '/stocks/bogasari cakra-kembar.png',
  },
  {
    id: 's-kunci-biru',
    sku: 'BAK-003',
    name: 'Bogasari Kunci Biru 1kg',
    category: 'Tepung & Baking',
    unit: 'pack',
    hpp: 14000,
    price: 18000,
    stock: 29,
    minStock: 12,
    avgDailySales: 7,
    image: '/stocks/bogasari kunci-biru.png',
  },
  {
    id: 's-anchor-butter',
    sku: 'BAK-004',
    name: 'Anchor Unsalted Butter 227g',
    category: 'Tepung & Baking',
    unit: 'block',
    hpp: 46000,
    price: 58000,
    stock: 9,
    minStock: 12,
    avgDailySales: 5,
  },

  // Kopi & Bubuk
  {
    id: 's-hayati-timeless',
    sku: 'COF-001',
    name: 'Hayati Timeless Beans',
    category: 'Kopi & Bubuk',
    unit: 'bag',
    hpp: 135000,
    price: 175000,
    stock: 16,
    minStock: 8,
    avgDailySales: 4,
    image: '/stocks/hayati timeless.png',
  },
  {
    id: 's-hayati-watermelon',
    sku: 'COF-002',
    name: 'Hayati Watermelon Candy',
    category: 'Kopi & Bubuk',
    unit: 'bag',
    hpp: 165000,
    price: 215000,
    stock: 5,
    minStock: 6,
    avgDailySales: 3,
    image: '/stocks/hayati watermelon-candy.png',
  },
  {
    id: 's-milo-800g',
    sku: 'COF-003',
    name: 'Milo Activ-Go Powder 800g',
    category: 'Kopi & Bubuk',
    unit: 'pouch',
    hpp: 74000,
    price: 89000,
    stock: 24,
    minStock: 10,
    avgDailySales: 7,
  },
  {
    id: 's-vanhouten',
    sku: 'COF-004',
    name: 'Van Houten Cocoa Powder 180g',
    category: 'Kopi & Bubuk',
    unit: 'box',
    hpp: 31000,
    price: 41000,
    stock: 19,
    minStock: 8,
    avgDailySales: 4,
  },
];

export const SEED_TRANSACTIONS: Transaction[] = [
  {
    id: 'TRX-2412-004',
    type: 'PENJUALAN',
    timestamp: '24 Des 2026, 14:15',
    counterparty: 'Toko Kelontong Berkah Jaya',
    note: 'Pengiriman grosir sore',
    lines: [
      {
        productId: 's-indomie-goreng',
        productName: 'Indomie Goreng Original (Dus 40)',
        qty: 5,
        unitPrice: 128000,
        hpp: 112000,
      },
      {
        productId: 's-ultra-uht',
        productName: 'Ultra Milk UHT Full Cream 1L',
        qty: 6,
        unitPrice: 22500,
        hpp: 18500,
      },
    ],
    totalAmount: 775000,
    grossProfit: 104000,
  },
  {
    id: 'TRX-2412-003',
    type: 'PENJUALAN',
    timestamp: '24 Des 2026, 11:40',
    counterparty: 'Kafe & Bakery Tembalang',
    note: 'Transfer BCA · Invoice #INV-208',
    lines: [
      {
        productId: 's-oatside',
        productName: 'Oatside Oat Milk 1L',
        qty: 8,
        unitPrice: 42000,
        hpp: 34000,
      },
      {
        productId: 's-hayati-timeless',
        productName: 'Hayati Timeless Beans',
        qty: 2,
        unitPrice: 175000,
        hpp: 135000,
      },
    ],
    totalAmount: 686000,
    grossProfit: 144000,
  },
  {
    id: 'TRX-2412-002',
    type: 'PEMBELIAN',
    timestamp: '24 Des 2026, 08:20',
    counterparty: 'Distributor Bogasari & Indofood',
    note: 'Restok gudang mingguan',
    lines: [
      {
        productId: 's-segitiga-biru',
        productName: 'Bogasari Segitiga Biru 1kg',
        qty: 20,
        unitPrice: 13500,
        hpp: 13500,
      },
      {
        productId: 's-milo-800g',
        productName: 'Milo Activ-Go Powder 800g',
        qty: 10,
        unitPrice: 74000,
        hpp: 74000,
      },
    ],
    totalAmount: 1010000,
    grossProfit: 0,
  },
  {
    id: 'TRX-2412-001',
    type: 'PENJUALAN',
    timestamp: '24 Des 2026, 09:10',
    counterparty: 'Warung Kopi Sudut Kampus',
    note: 'Tunai',
    lines: [
      {
        productId: 's-rich-milk',
        productName: 'Diamond Rich Milk 1L',
        qty: 4,
        unitPrice: 26500,
        hpp: 21500,
      },
      {
        productId: 's-gulaku',
        productName: 'Gulaku Gula Pasir 1kg',
        qty: 10,
        unitPrice: 19000,
        hpp: 16000,
      },
    ],
    totalAmount: 296000,
    grossProfit: 50000,
  },
];

export function formatRp(n: number): string {
  const sign = n < 0 ? '-' : '';
  return `${sign}Rp ${Math.abs(Math.round(n)).toLocaleString('id-ID')}`;
}
