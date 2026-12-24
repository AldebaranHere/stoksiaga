export type ProductCategory =
  | 'Lattes & Kopi'
  | 'Matcha & Teh'
  | 'Cakes & Cookies'
  | 'Bahan Baku';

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
  name: 'andbrew coffee',
  outlet: 'Flagship · Dramaga, Bogor',
  tagline: 'Small-batch coffee, matcha & basque bakes.',
  logo: '/andbrew-logo.png',
};

export const CATEGORIES: ProductCategory[] = [
  'Lattes & Kopi',
  'Matcha & Teh',
  'Cakes & Cookies',
  'Bahan Baku',
];

export const SEED_PRODUCTS: Product[] = [
  // Lattes & Kopi
  {
    id: 'm-kopsu',
    sku: 'AND-LAT-01',
    name: 'Es Kopi Susu andbrew',
    category: 'Lattes & Kopi',
    unit: 'cup',
    hpp: 11500,
    price: 28000,
    stock: 24,
    minStock: 12,
    avgDailySales: 20,
    image: '/menus/andbrew-Milky-Coffee.png',
  },
  {
    id: 'm-oat-latte',
    sku: 'AND-LAT-02',
    name: 'Oat Latte',
    category: 'Lattes & Kopi',
    unit: 'cup',
    hpp: 15500,
    price: 34000,
    stock: 11,
    minStock: 12,
    avgDailySales: 14,
    image: '/menus/Oat Latte.png',
  },
  {
    id: 'm-vanilla-latte',
    sku: 'AND-LAT-03',
    name: 'Vanilla Bean Latte',
    category: 'Lattes & Kopi',
    unit: 'cup',
    hpp: 13500,
    price: 32000,
    stock: 16,
    minStock: 10,
    avgDailySales: 11,
    image: '/menus/Vanilla Bean Latte.png',
  },
  {
    id: 'm-caramel-blend',
    sku: 'AND-BLD-01',
    name: 'Salted Caramel Ice Blend',
    category: 'Lattes & Kopi',
    unit: 'cup',
    hpp: 15000,
    price: 36000,
    stock: 14,
    minStock: 8,
    avgDailySales: 9,
    image: '/menus/Salted Caramel Ice Blend.png',
  },
  {
    id: 'm-mocha-blend',
    sku: 'AND-BLD-02',
    name: 'Dark Mocha Crunch Blend',
    category: 'Lattes & Kopi',
    unit: 'cup',
    hpp: 16500,
    price: 38000,
    stock: 13,
    minStock: 8,
    avgDailySales: 8,
    image: '/menus/Dark Mocha Crunch Blend.png',
  },

  // Matcha & Teh
  {
    id: 'm-dirty-matcha',
    sku: 'AND-MTC-01',
    name: 'Dirty Matcha Oat Latte',
    category: 'Matcha & Teh',
    unit: 'cup',
    hpp: 17500,
    price: 39000,
    stock: 15,
    minStock: 10,
    avgDailySales: 12,
    image: '/menus/Dirty Matcha Latte.png',
  },
  {
    id: 'm-matcha-cloud',
    sku: 'AND-MTC-02',
    name: 'Iced Matcha Cloud',
    category: 'Matcha & Teh',
    unit: 'cup',
    hpp: 15000,
    price: 35000,
    stock: 10,
    minStock: 10,
    avgDailySales: 10,
    image: '/menus/Iced Matcha Cloud.png',
  },
  {
    id: 'm-peach-tea',
    sku: 'AND-TEA-01',
    name: 'Peach Earl Grey Tea',
    category: 'Matcha & Teh',
    unit: 'cup',
    hpp: 9500,
    price: 25000,
    stock: 22,
    minStock: 10,
    avgDailySales: 11,
    image: '/menus/Peach Earl Grey Tea.png',
  },
  {
    id: 'm-yuzu-tea',
    sku: 'AND-TEA-02',
    name: 'Yuzu Honey Chamomile',
    category: 'Matcha & Teh',
    unit: 'cup',
    hpp: 10500,
    price: 27000,
    stock: 19,
    minStock: 10,
    avgDailySales: 9,
    image: '/menus/Yuzu Honey Chamomile.png',
  },

  // Cakes & Cookies
  {
    id: 'm-basque-classic',
    sku: 'AND-CAK-01',
    name: 'Classic Basque Burnt Cheesecake',
    category: 'Cakes & Cookies',
    unit: 'slice',
    hpp: 19500,
    price: 42000,
    stock: 8,
    minStock: 10,
    avgDailySales: 11,
    image: '/menus/Basque Burnt Cheesecake.png',
  },
  {
    id: 'm-basque-matcha',
    sku: 'AND-CAK-02',
    name: 'Matcha Basque Cheesecake',
    category: 'Cakes & Cookies',
    unit: 'slice',
    hpp: 22000,
    price: 46000,
    stock: 7,
    minStock: 8,
    avgDailySales: 8,
    image: '/menus/Matcha Basque Cheesecake.png',
  },
  {
    id: 'm-tiramisu',
    sku: 'AND-CAK-03',
    name: 'Espresso Tiramisu Slice',
    category: 'Cakes & Cookies',
    unit: 'slice',
    hpp: 21000,
    price: 44000,
    stock: 9,
    minStock: 6,
    avgDailySales: 7,
    image: '/menus/Espresso Tiramisu Slice.png',
  },
  {
    id: 'm-seasalt-cookie',
    sku: 'AND-COK-01',
    name: 'Sea Salt Choc Chip Cookie',
    category: 'Cakes & Cookies',
    unit: 'pcs',
    hpp: 9500,
    price: 24000,
    stock: 18,
    minStock: 10,
    avgDailySales: 13,
    image: '/menus/Sea Salt Choco Chip Cookie.png',
  },
  {
    id: 'm-walnut-cookie',
    sku: 'AND-COK-02',
    name: 'Brown Butter Walnut Cookie',
    category: 'Cakes & Cookies',
    unit: 'pcs',
    hpp: 11000,
    price: 26000,
    stock: 12,
    minStock: 8,
    avgDailySales: 9,
    image: '/menus/Brown Butter Walnut Cookie.png',
  },

  // Bahan Baku (dengan aset PNG resmi)
  {
    id: 's-rich-milk',
    sku: 'BHN-DRY-01',
    name: 'Diamond Rich Milk 1L',
    category: 'Bahan Baku',
    unit: 'karton',
    hpp: 21500,
    price: 29000,
    stock: 4,
    minStock: 8,
    avgDailySales: 5,
    image: '/stocks/diamond rich-milk.png',
  },
  {
    id: 's-oatside',
    sku: 'BHN-DRY-02',
    name: 'Oatside Oat Milk 1L',
    category: 'Bahan Baku',
    unit: 'karton',
    hpp: 34000,
    price: 45000,
    stock: 14,
    minStock: 8,
    avgDailySales: 5,
    image: '/stocks/oatside oat-milk.png',
  },
  {
    id: 's-hayati-timeless',
    sku: 'BHN-COF-01',
    name: 'Hayati Timeless Beans',
    category: 'Bahan Baku',
    unit: 'bag',
    hpp: 135000,
    price: 185000,
    stock: 6,
    minStock: 3,
    avgDailySales: 1.5,
    image: '/stocks/hayati timeless.png',
  },
  {
    id: 's-hayati-watermelon',
    sku: 'BHN-COF-02',
    name: 'Hayati Watermelon Candy',
    category: 'Bahan Baku',
    unit: 'bag',
    hpp: 165000,
    price: 225000,
    stock: 2,
    minStock: 3,
    avgDailySales: 1,
    image: '/stocks/hayati watermelon-candy.png',
  },
  {
    id: 's-segitiga-biru',
    sku: 'BHN-BAK-01',
    name: 'Bogasari Segitiga Biru 1kg',
    category: 'Bahan Baku',
    unit: 'pack',
    hpp: 13500,
    price: 18000,
    stock: 10,
    minStock: 4,
    avgDailySales: 2,
    image: '/stocks/bogasari segitiga-biru.png',
  },
  {
    id: 's-cakra-kembar',
    sku: 'BHN-BAK-02',
    name: 'Bogasari Cakra Kembar 1kg',
    category: 'Bahan Baku',
    unit: 'pack',
    hpp: 14500,
    price: 19500,
    stock: 12,
    minStock: 4,
    avgDailySales: 2,
    image: '/stocks/bogasari cakra-kembar.png',
  },
  {
    id: 's-kunci-biru',
    sku: 'BHN-BAK-03',
    name: 'Bogasari Kunci Biru 1kg',
    category: 'Bahan Baku',
    unit: 'pack',
    hpp: 14000,
    price: 19000,
    stock: 9,
    minStock: 4,
    avgDailySales: 1.5,
    image: '/stocks/bogasari kunci-biru.png',
  },
];

export const SEED_TRANSACTIONS: Transaction[] = [
  {
    id: 'AND-2412-004',
    type: 'PENJUALAN',
    timestamp: '24 Des 2026, 14:15',
    counterparty: 'GoFood · Order #GF-8821',
    note: 'GoBiz · Takeaway',
    lines: [
      {
        productId: 'm-kopsu',
        productName: 'Es Kopi Susu andbrew',
        qty: 3,
        unitPrice: 28000,
        hpp: 11500,
      },
      {
        productId: 'm-basque-classic',
        productName: 'Classic Basque Burnt Cheesecake',
        qty: 2,
        unitPrice: 42000,
        hpp: 19500,
      },
    ],
    totalAmount: 168000,
    grossProfit: 94500,
  },
  {
    id: 'AND-2412-003',
    type: 'PENJUALAN',
    timestamp: '24 Des 2026, 11:40',
    counterparty: 'Dine-in Meja 04 (Mahasiswa IPB)',
    note: 'QRIS',
    lines: [
      {
        productId: 'm-dirty-matcha',
        productName: 'Dirty Matcha Oat Latte',
        qty: 2,
        unitPrice: 39000,
        hpp: 17500,
      },
      {
        productId: 'm-seasalt-cookie',
        productName: 'Sea Salt Choc Chip Cookie',
        qty: 3,
        unitPrice: 24000,
        hpp: 9500,
      },
    ],
    totalAmount: 150000,
    grossProfit: 86500,
  },
  {
    id: 'AND-2412-002',
    type: 'PEMBELIAN',
    timestamp: '24 Des 2026, 08:20',
    counterparty: 'PT Oatside Distribusi & Hayati Coffee',
    note: 'Restok pagi bahan baku bar',
    lines: [
      {
        productId: 's-oatside',
        productName: 'Oatside Oat Milk 1L',
        qty: 8,
        unitPrice: 34000,
        hpp: 34000,
      },
      {
        productId: 's-hayati-timeless',
        productName: 'Hayati Timeless Beans',
        qty: 2,
        unitPrice: 135000,
        hpp: 135000,
      },
    ],
    totalAmount: 542000,
    grossProfit: 0,
  },
  {
    id: 'AND-2412-001',
    type: 'PENJUALAN',
    timestamp: '24 Des 2026, 09:10',
    counterparty: 'Walk-in Morning Coffee',
    note: 'Tunai',
    lines: [
      {
        productId: 'm-oat-latte',
        productName: 'Oat Latte',
        qty: 4,
        unitPrice: 34000,
        hpp: 15500,
      },
      {
        productId: 'm-tiramisu',
        productName: 'Espresso Tiramisu Slice',
        qty: 2,
        unitPrice: 44000,
        hpp: 21000,
      },
    ],
    totalAmount: 224000,
    grossProfit: 120000,
  },
];

export function formatRp(n: number): string {
  const sign = n < 0 ? '-' : '';
  return `${sign}Rp ${Math.abs(Math.round(n)).toLocaleString('id-ID')}`;
}
