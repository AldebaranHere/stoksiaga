import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowDownLeft,
  ArrowUpRight,
  Flame,
  Minus,
  Moon,
  Package,
  Plus,
  Receipt,
  RotateCcw,
  Search,
  Settings,
  Sparkles,
  Sun,
  TrendingUp,
  User,
  X,
} from 'lucide-react';
import {
  BRAND_INFO,
  CATEGORIES,
  SEED_PRODUCTS,
  SEED_TRANSACTIONS,
  formatRp,
  type Product,
  type ProductCategory,
  type Transaction,
  type TxType,
} from './data';

type Tab = 'overview' | 'catalog' | 'pos' | 'ledger';

const STORAGE_KEY = 'stoksiaga_retail_v3';

interface StoreProfile {
  ownerName: string;
  name: string;
  outlet: string;
  tagline: string;
}

const DEFAULT_PROFILE: StoreProfile = {
  ownerName: 'Pemilik Toko',
  name: BRAND_INFO.name,
  outlet: BRAND_INFO.outlet,
  tagline: BRAND_INFO.tagline,
};

interface AppState {
  products: Product[];
  transactions: Transaction[];
  profile: StoreProfile;
}

function loadState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<AppState>;
      if (Array.isArray(parsed.products) && Array.isArray(parsed.transactions)) {
        return {
          products: parsed.products,
          transactions: parsed.transactions,
          profile: { ...DEFAULT_PROFILE, ...parsed.profile },
        };
      }
    }
  } catch {
    // fallback
  }
  return {
    products: SEED_PRODUCTS,
    transactions: SEED_TRANSACTIONS,
    profile: DEFAULT_PROFILE,
  };
}

export function App() {
  const [state, setState] = useState<AppState>(() => loadState());
  const [tab, setTab] = useState<Tab>('overview');
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [toast, setToast] = useState<string | null>(null);

  // Stress-test simulator state
  const [demandMultiplier, setDemandMultiplier] = useState<number>(1.8);
  const [promoDiscount, setPromoDiscount] = useState<number>(10);

  // Catalog filters
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState<'ALL' | ProductCategory>('ALL');

  // POS / Transaction builder state
  const [txType, setTxType] = useState<TxType>('PENJUALAN');
  const [cart, setCart] = useState<Record<string, number>>({});
  const [counterparty, setCounterparty] = useState('');
  const [txNote, setTxNote] = useState('');

  // Ledger filter
  const [ledgerFilter, setLedgerFilter] = useState<'ALL' | TxType>('ALL');

  // Dialogs & topbar popovers
  const addDialogRef = useRef<HTMLDialogElement>(null);
  const [openMenu, setOpenMenu] = useState<'settings' | 'profile' | null>(null);
  const [editingProfile, setEditingProfile] = useState(false);
  const [draftProfile, setDraftProfile] = useState<StoreProfile>(state.profile);
  const menuContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!openMenu) {
      setEditingProfile(false);
      return;
    }
    const onPointerDown = (e: PointerEvent) => {
      if (
        menuContainerRef.current &&
        !menuContainerRef.current.contains(e.target as Node)
      ) {
        setOpenMenu(null);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenMenu(null);
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [openMenu]);
  const [newProd, setNewProd] = useState({
    sku: '',
    name: '',
    category: 'Susu & Minuman' as ProductCategory,
    unit: 'pack',
    hpp: 15000,
    price: 19500,
    stock: 20,
    minStock: 10,
    avgDailySales: 8,
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore
    }
  }, [state]);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 3200);
  };

  // KPI metrics
  const metrics = useMemo(() => {
    const salesTxs = state.transactions.filter((t) => t.type === 'PENJUALAN');
    const revenue = salesTxs.reduce((s, t) => s + t.totalAmount, 0);
    const profit = salesTxs.reduce((s, t) => s + t.grossProfit, 0);
    const marginPct = revenue > 0 ? Math.round((profit / revenue) * 100) : 0;
    const stockValue = state.products.reduce(
      (s, p) => s + p.stock * p.hpp,
      0,
    );
    const lowStock = state.products.filter((p) => p.stock <= p.minStock);
    return { revenue, profit, marginPct, stockValue, lowStock };
  }, [state]);

  // Stress-Test Simulator calculation
  const stressSim = useMemo(() => {
    const rows = state.products.map((p) => {
      const projectedDaily = Math.max(
        0.5,
        Number((p.avgDailySales * demandMultiplier).toFixed(1)),
      );
      const daysLeft = Number((p.stock / projectedDaily).toFixed(1));
      const effectivePrice = p.price * (1 - promoDiscount / 100);
      const dailyRev = projectedDaily * effectivePrice;
      const dailyProfit = projectedDaily * (effectivePrice - p.hpp);
      const unitMarginPct =
        effectivePrice > 0
          ? Math.round(((effectivePrice - p.hpp) / effectivePrice) * 100)
          : 0;
      return {
        product: p,
        projectedDaily,
        daysLeft,
        dailyRev,
        dailyProfit,
        unitMarginPct,
      };
    });

    const totalDailyRev = rows.reduce((s, r) => s + r.dailyRev, 0);
    const totalDailyProfit = rows.reduce((s, r) => s + r.dailyProfit, 0);
    const critical = [...rows]
      .sort((a, b) => a.daysLeft - b.daysLeft)
      .slice(0, 4);
    const thinMarginCount = rows.filter((r) => r.unitMarginPct < 25).length;

    return { totalDailyRev, totalDailyProfit, critical, thinMarginCount };
  }, [state.products, demandMultiplier, promoDiscount]);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.products.filter((p) => {
      if (catFilter !== 'ALL' && p.category !== catFilter) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
      );
    });
  }, [state.products, search, catFilter]);

  const filteredLedger = useMemo(() => {
    if (ledgerFilter === 'ALL') return state.transactions;
    return state.transactions.filter((t) => t.type === ledgerFilter);
  }, [state.transactions, ledgerFilter]);

  const quickAdjustStock = (productId: string, delta: number) => {
    const target = state.products.find((p) => p.id === productId);
    if (!target) return;
    const nextStock = Math.max(0, target.stock + delta);
    const actualDelta = nextStock - target.stock;
    if (actualDelta === 0) return;

    const now = new Date();
    const ts = `24 Des 2026, ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

    const newTx: Transaction = {
      id: `TRX-${Date.now().toString().slice(-5)}`,
      type: actualDelta > 0 ? 'PEMBELIAN' : 'PENJUALAN',
      timestamp: ts,
      counterparty:
        actualDelta > 0 ? 'Restok Cepat Supplier' : 'Penjualan Cepat Kasir',
      note: actualDelta > 0 ? 'Penyesuaian stok masuk' : 'Penjualan langsung',
      lines: [
        {
          productId: target.id,
          productName: target.name,
          qty: Math.abs(actualDelta),
          unitPrice: actualDelta > 0 ? target.hpp : target.price,
          hpp: target.hpp,
        },
      ],
      totalAmount:
        Math.abs(actualDelta) * (actualDelta > 0 ? target.hpp : target.price),
      grossProfit:
        actualDelta > 0 ? 0 : Math.abs(actualDelta) * (target.price - target.hpp),
    };

    setState((prev) => ({
      ...prev,
      products: prev.products.map((p) =>
        p.id === productId ? { ...p, stock: nextStock } : p,
      ),
      transactions: [newTx, ...prev.transactions],
    }));
    showToast(
      `${target.name}: stok ${actualDelta > 0 ? `+${actualDelta}` : actualDelta} → ${nextStock} ${target.unit}`,
    );
  };

  const cartEntries = useMemo(() => {
    return Object.entries(cart)
      .filter(([, qty]) => qty > 0)
      .map(([id, qty]) => {
        const product = state.products.find((p) => p.id === id);
        return product ? { product, qty } : null;
      })
      .filter((x): x is { product: Product; qty: number } => x !== null);
  }, [cart, state.products]);

  const cartTotal = useMemo(
    () =>
      cartEntries.reduce(
        (sum, { product, qty }) =>
          sum + qty * (txType === 'PENJUALAN' ? product.price : product.hpp),
        0,
      ),
    [cartEntries, txType],
  );

  const cartProfit = useMemo(
    () =>
      txType === 'PENJUALAN'
        ? cartEntries.reduce(
            (sum, { product, qty }) =>
              sum + qty * (product.price - product.hpp),
            0,
          )
        : 0,
    [cartEntries, txType],
  );

  const submitTransaction = () => {
    if (cartEntries.length === 0) return;

    // Validate stock on PENJUALAN
    if (txType === 'PENJUALAN') {
      const insufficient = cartEntries.find(
        ({ product, qty }) => qty > product.stock,
      );
      if (insufficient) {
        showToast(
          `Stok ${insufficient.product.name} tidak cukup (tersedia ${insufficient.product.stock})`,
        );
        return;
      }
    }

    const now = new Date();
    const ts = `24 Des 2026, ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

    const tx: Transaction = {
      id: `TRX-2412-${String(state.transactions.length + 1).padStart(3, '0')}`,
      type: txType,
      timestamp: ts,
      counterparty:
        counterparty.trim() ||
        (txType === 'PENJUALAN' ? 'Pelanggan Walk-in' : 'Supplier Utama'),
      note: txNote.trim() || (txType === 'PENJUALAN' ? 'QRIS' : 'Restok stok'),
      lines: cartEntries.map(({ product, qty }) => ({
        productId: product.id,
        productName: product.name,
        qty,
        unitPrice: txType === 'PENJUALAN' ? product.price : product.hpp,
        hpp: product.hpp,
      })),
      totalAmount: cartTotal,
      grossProfit: cartProfit,
    };

    setState((prev) => ({
      ...prev,
      products: prev.products.map((p) => {
        const qty = cart[p.id] ?? 0;
        if (!qty) return p;
        return {
          ...p,
          stock:
            txType === 'PENJUALAN'
              ? Math.max(0, p.stock - qty)
              : p.stock + qty,
        };
      }),
      transactions: [tx, ...prev.transactions],
    }));

    setCart({});
    setCounterparty('');
    setTxNote('');
    showToast(
      `${txType === 'PENJUALAN' ? 'Penjualan' : 'Pembelian'} ${tx.id} tersimpan (${formatRp(tx.totalAmount)})`,
    );
  };

  const handleCreateProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProd.name.trim()) return;
    const prod: Product = {
      id: `p-${Date.now()}`,
      sku:
        newProd.sku.trim().toUpperCase() ||
        `SKU-${String(state.products.length + 1).padStart(3, '0')}`,
      name: newProd.name.trim(),
      category: newProd.category,
      unit: newProd.unit.trim() || 'pcs',
      hpp: Math.max(0, Number(newProd.hpp) || 0),
      price: Math.max(0, Number(newProd.price) || 0),
      stock: Math.max(0, Number(newProd.stock) || 0),
      minStock: Math.max(1, Number(newProd.minStock) || 5),
      avgDailySales: Math.max(1, Number(newProd.avgDailySales) || 5),
    };
    setState((prev) => ({ ...prev, products: [prod, ...prev.products] }));
    addDialogRef.current?.close();
    setNewProd({
      sku: '',
      name: '',
      category: 'Susu & Minuman',
      unit: 'pack',
      hpp: 15000,
      price: 19500,
      stock: 20,
      minStock: 10,
      avgDailySales: 8,
    });
    showToast(`Produk "${prod.name}" ditambahkan ke katalog.`);
  };

  const handleReset = () => {
    setState({
      products: SEED_PRODUCTS,
      transactions: SEED_TRANSACTIONS,
      profile: DEFAULT_PROFILE,
    });
    setCart({});
    setDemandMultiplier(1.8);
    setPromoDiscount(10);
    showToast('Data demo StokSiaga dikembalikan ke awal.');
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned: StoreProfile = {
      ownerName: draftProfile.ownerName.trim() || DEFAULT_PROFILE.ownerName,
      name: draftProfile.name.trim() || DEFAULT_PROFILE.name,
      outlet: draftProfile.outlet.trim() || DEFAULT_PROFILE.outlet,
      tagline: draftProfile.tagline.trim() || DEFAULT_PROFILE.tagline,
    };
    setState((prev) => ({ ...prev, profile: cleaned }));
    setEditingProfile(false);
    showToast('Profil usaha & pemilik berhasil disimpan.');
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 card-glass border-x-0 border-t-0">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-6 min-w-0">
            <button
              type="button"
              onClick={() => setTab('overview')}
              className="text-lg font-extrabold tracking-tight text-(--ink-primary) whitespace-nowrap"
            >
              Stok<span className="text-(--accent)">Siaga</span>
            </button>

            <nav className="hidden md:flex items-center gap-1" aria-label="Navigasi">
              {(
                [
                  ['overview', 'Dashboard'],
                  ['catalog', 'Katalog & Stok'],
                  ['pos', 'Catat Transaksi'],
                  ['ledger', 'Riwayat'],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setTab(id)}
                  className={`min-h-10 px-3.5 py-1.5 rounded-xl text-sm font-semibold transition-colors ${
                    tab === id
                      ? 'bg-(--accent-soft) text-(--accent)'
                      : 'text-(--ink-secondary) hover:text-(--ink-primary) hover:bg-(--bg-subtle)'
                  }`}
                >
                  {label}
                </button>
              ))}
            </nav>
          </div>

          <div ref={menuContainerRef} className="relative flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                setOpenMenu((prev) => (prev === 'settings' ? null : 'settings'))
              }
              aria-label="Pengaturan"
              aria-expanded={openMenu === 'settings'}
              title="Pengaturan"
              className={`inline-flex items-center justify-center min-h-10 min-w-10 rounded-xl border transition-colors ${
                openMenu === 'settings'
                  ? 'border-(--accent) bg-(--accent-soft) text-(--accent)'
                  : 'border-(--border-subtle) bg-(--bg-surface) text-(--ink-secondary) hover:text-(--ink-primary) hover:bg-(--bg-subtle)'
              }`}
            >
              <Settings className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() =>
                setOpenMenu((prev) => (prev === 'profile' ? null : 'profile'))
              }
              aria-label="Profil Toko"
              aria-expanded={openMenu === 'profile'}
              title="Profil Toko"
              className={`inline-flex items-center justify-center min-h-10 min-w-10 rounded-xl border transition-colors ${
                openMenu === 'profile'
                  ? 'border-(--accent) bg-(--accent) text-white'
                  : 'border-(--border-subtle) bg-(--accent-soft) text-(--accent) hover:border-(--accent)'
              }`}
            >
              <User className="h-4 w-4" />
            </button>

            {/* Settings Anchored Popover */}
            {openMenu === 'settings' && (
              <div
                role="menu"
                aria-label="Pengaturan"
                className="absolute right-0 top-[calc(100%+8px)] z-50 w-64 rounded-2xl border border-(--border-subtle) bg-(--bg-surface) p-4 space-y-4 shadow-[0_18px_40px_-12px_rgba(0,0,0,0.22)]"
              >
                <div className="space-y-2">
                  <p className="text-[11px] font-bold uppercase tracking-wide text-(--ink-secondary)">
                    Tampilan
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setTheme('light')}
                      aria-pressed={theme === 'light'}
                      className={`flex items-center justify-center gap-1.5 min-h-9 rounded-xl border text-xs font-semibold transition-colors ${
                        theme === 'light'
                          ? 'bg-(--accent-soft) border-(--accent-border) text-(--accent)'
                          : 'border-(--border-subtle) bg-(--bg-ground) text-(--ink-secondary)'
                      }`}
                    >
                      <Sun className="h-3.5 w-3.5" />
                      <span>Terang</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setTheme('dark')}
                      aria-pressed={theme === 'dark'}
                      className={`flex items-center justify-center gap-1.5 min-h-9 rounded-xl border text-xs font-semibold transition-colors ${
                        theme === 'dark'
                          ? 'bg-(--accent-soft) border-(--accent-border) text-(--accent)'
                          : 'border-(--border-subtle) bg-(--bg-ground) text-(--ink-secondary)'
                      }`}
                    >
                      <Moon className="h-3.5 w-3.5" />
                      <span>Gelap</span>
                    </button>
                  </div>
                </div>

                <div className="pt-3 border-t border-(--border-subtle)">
                  <button
                    type="button"
                    onClick={() => {
                      setOpenMenu(null);
                      handleReset();
                    }}
                    className="flex items-center justify-center gap-2 w-full min-h-9 rounded-xl border border-(--border-subtle) bg-(--rose-soft) text-(--rose) text-xs font-bold hover:opacity-90"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Reset Data Demo</span>
                  </button>
                </div>
              </div>
            )}

            {/* Profile Anchored Popover */}
            {openMenu === 'profile' && (
              <div
                role="dialog"
                aria-label="Profil Usaha"
                className="absolute right-0 top-[calc(100%+8px)] z-50 w-80 rounded-2xl border border-(--border-subtle) bg-(--bg-surface) p-4 shadow-[0_18px_40px_-12px_rgba(0,0,0,0.22)]"
              >
                {!editingProfile ? (
                  <div className="space-y-3.5">
                    <div className="flex items-start gap-3">
                      <div className="h-10 w-10 rounded-xl bg-(--accent-soft) text-(--accent) flex items-center justify-center shrink-0">
                        <User className="h-5 w-5" />
                      </div>
                      <div className="min-w-0 space-y-0.5">
                        <p className="text-sm font-extrabold truncate">
                          {state.profile.name}
                        </p>
                        <p className="text-xs font-semibold text-(--accent)">
                          {state.profile.outlet}
                        </p>
                        <p className="text-[11px] font-medium text-(--ink-secondary)">
                          Pemilik: {state.profile.ownerName}
                        </p>
                        <p className="text-xs text-(--ink-secondary) leading-relaxed pt-1">
                          {state.profile.tagline}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setDraftProfile(state.profile);
                        setEditingProfile(true);
                      }}
                      className="w-full min-h-9 rounded-xl border border-(--border-subtle) bg-(--bg-ground) hover:border-(--accent) hover:text-(--accent) text-xs font-bold transition-colors"
                    >
                      Edit Profil &amp; Info Toko
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSaveProfile} className="space-y-2.5 text-xs">
                    <p className="text-[11px] font-bold uppercase tracking-wide text-(--ink-secondary)">
                      Edit Profil &amp; Info Toko
                    </p>
                    <label className="block space-y-1">
                      <span className="font-semibold">Nama Pemilik / User</span>
                      <input
                        value={draftProfile.ownerName}
                        onChange={(e) =>
                          setDraftProfile((p) => ({
                            ...p,
                            ownerName: e.target.value,
                          }))
                        }
                        className="w-full min-h-9 px-2.5 rounded-lg border border-(--border-subtle) bg-(--bg-ground) text-xs"
                      />
                    </label>
                    <label className="block space-y-1">
                      <span className="font-semibold">Nama Usaha / Toko</span>
                      <input
                        value={draftProfile.name}
                        onChange={(e) =>
                          setDraftProfile((p) => ({
                            ...p,
                            name: e.target.value,
                          }))
                        }
                        className="w-full min-h-9 px-2.5 rounded-lg border border-(--border-subtle) bg-(--bg-ground) text-xs"
                      />
                    </label>
                    <label className="block space-y-1">
                      <span className="font-semibold">Lokasi / Cabang</span>
                      <input
                        value={draftProfile.outlet}
                        onChange={(e) =>
                          setDraftProfile((p) => ({
                            ...p,
                            outlet: e.target.value,
                          }))
                        }
                        className="w-full min-h-9 px-2.5 rounded-lg border border-(--border-subtle) bg-(--bg-ground) text-xs"
                      />
                    </label>
                    <label className="block space-y-1">
                      <span className="font-semibold">Deskripsi Singkat</span>
                      <textarea
                        rows={2}
                        value={draftProfile.tagline}
                        onChange={(e) =>
                          setDraftProfile((p) => ({
                            ...p,
                            tagline: e.target.value,
                          }))
                        }
                        className="w-full px-2.5 py-1.5 rounded-lg border border-(--border-subtle) bg-(--bg-ground) text-xs"
                      />
                    </label>
                    <div className="flex justify-end gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setEditingProfile(false)}
                        className="min-h-8 px-3 rounded-lg border border-(--border-subtle) font-semibold"
                      >
                        Batal
                      </button>
                      <button
                        type="submit"
                        className="min-h-8 px-3 rounded-lg bg-(--accent) text-white font-bold"
                      >
                        Simpan
                      </button>
                    </div>
                  </form>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Mobile quick nav */}
        <div className="md:hidden border-t border-(--border-subtle) px-4 py-2 flex items-center gap-1.5 overflow-x-auto">
          {(
            [
              ['overview', 'Dashboard'],
              ['catalog', 'Stok'],
              ['pos', 'Transaksi'],
              ['ledger', 'Riwayat'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`min-h-9 px-3 py-1 rounded-lg text-xs font-semibold whitespace-nowrap ${
                tab === id
                  ? 'bg-(--accent) text-white'
                  : 'bg-(--bg-subtle) text-(--ink-secondary)'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </header>

      <main className="flex-1 mx-auto w-full max-w-7xl px-4 sm:px-6 py-6 space-y-6">
        {/* VIEW 1: DASHBOARD & STRESS-TEST */}
        {tab === 'overview' && (
          <>
            {/* 4 Bento KPI Cards */}
            <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="card-glass rounded-2xl p-5">
                <div className="flex items-center justify-between text-xs font-semibold text-(--ink-secondary)">
                  <span>OMZET HARI INI</span>
                  <TrendingUp className="h-4 w-4 text-(--accent)" />
                </div>
                <p className="mt-2.5 text-2xl font-extrabold mono">
                  {formatRp(metrics.revenue)}
                </p>
                <p className="mt-1 text-xs text-(--ink-secondary)">
                  {
                    state.transactions.filter((t) => t.type === 'PENJUALAN')
                      .length
                  }{' '}
                  transaksi penjualan tercatat
                </p>
              </div>

              <div className="card-glass rounded-2xl p-5">
                <div className="flex items-center justify-between text-xs font-semibold text-(--ink-secondary)">
                  <span>LABA KOTOR</span>
                  <Sparkles className="h-4 w-4 text-(--emerald)" />
                </div>
                <p className="mt-2.5 text-2xl font-extrabold mono text-(--emerald)">
                  {formatRp(metrics.profit)}
                </p>
                <p className="mt-1 text-xs text-(--ink-secondary)">
                  Rata-rata margin{' '}
                  <strong className="mono text-(--ink-primary)">
                    {metrics.marginPct}%
                  </strong>
                </p>
              </div>

              <div className="card-glass rounded-2xl p-5">
                <div className="flex items-center justify-between text-xs font-semibold text-(--ink-secondary)">
                  <span>NILAI ASET STOK</span>
                  <Package className="h-4 w-4 text-(--ink-secondary)" />
                </div>
                <p className="mt-2.5 text-2xl font-extrabold mono">
                  {formatRp(metrics.stockValue)}
                </p>
                <p className="mt-1 text-xs text-(--ink-secondary)">
                  {state.products.length} SKU aktif di gudang
                </p>
              </div>

              <button
                type="button"
                onClick={() => setTab('catalog')}
                className="card-glass rounded-2xl p-5 text-left hover:border-(--rose) transition-colors"
              >
                <div className="flex items-center justify-between text-xs font-semibold text-(--ink-secondary)">
                  <span>STOK MENIPIS</span>
                  <AlertTriangle className="h-4 w-4 text-(--rose)" />
                </div>
                <p className="mt-2.5 text-2xl font-extrabold mono text-(--rose)">
                  {metrics.lowStock.length} SKU
                </p>
                <p className="mt-1 text-xs text-(--ink-secondary)">
                  {metrics.lowStock.length > 0
                    ? 'Perlu restok segera →'
                    : 'Semua stok dalam batas aman'}
                </p>
              </button>
            </section>

            {/* Signature Feature: Hari Sepi vs Payday Stress-Test + Low Stock Action */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              <section className="lg:col-span-7 card-glass rounded-2xl p-5 sm:p-6 space-y-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="inline-flex items-center gap-1.5 text-xs font-bold text-(--accent)">
                      <Flame className="h-4 w-4" />
                      <span>SIMULASI HARI SEPI vs. PAYDAY / PROMO</span>
                    </div>
                    <h2 className="mt-1 text-lg font-extrabold">
                      Uji Ketahanan Stok &amp; Margin Otomatis
                    </h2>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      { label: 'Sepi 0.6×', val: 0.6 },
                      { label: 'Normal 1×', val: 1.0 },
                      { label: 'Weekend 1.8×', val: 1.8 },
                      { label: 'Payday 2.5×', val: 2.5 },
                    ].map((preset) => (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => setDemandMultiplier(preset.val)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors ${
                          demandMultiplier === preset.val
                            ? 'bg-(--accent) text-white'
                            : 'bg-(--bg-subtle) text-(--ink-secondary) hover:text-(--ink-primary)'
                        }`}
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-(--bg-subtle) rounded-xl p-4">
                  <label className="space-y-1.5">
                    <div className="flex justify-between text-xs font-semibold">
                      <span>Lonjakan Permintaan</span>
                      <span className="mono text-(--accent)">
                        {demandMultiplier.toFixed(1)}× harian
                      </span>
                    </div>
                    <input
                      type="range"
                      min="0.5"
                      max="3"
                      step="0.1"
                      value={demandMultiplier}
                      onChange={(e) =>
                        setDemandMultiplier(Number(e.target.value))
                      }
                      className="w-full accent-orange-600"
                    />
                  </label>

                  <label className="space-y-1.5">
                    <div className="flex justify-between text-xs font-semibold">
                      <span>Diskon Promo</span>
                      <span className="mono text-(--accent)">
                        {promoDiscount}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="30"
                      step="5"
                      value={promoDiscount}
                      onChange={(e) => setPromoDiscount(Number(e.target.value))}
                      className="w-full accent-orange-600"
                    />
                  </label>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div className="rounded-xl border border-(--border-subtle) bg-(--bg-surface) p-3.5">
                    <p className="text-[11px] font-semibold text-(--ink-secondary)">
                      Proyeksi Omzet/Hari
                    </p>
                    <p className="mt-1 text-base sm:text-lg font-extrabold mono">
                      {formatRp(stressSim.totalDailyRev)}
                    </p>
                  </div>
                  <div className="rounded-xl border border-(--border-subtle) bg-(--bg-surface) p-3.5">
                    <p className="text-[11px] font-semibold text-(--ink-secondary)">
                      Proyeksi Laba/Hari
                    </p>
                    <p className="mt-1 text-base sm:text-lg font-extrabold mono text-(--emerald)">
                      {formatRp(stressSim.totalDailyProfit)}
                    </p>
                  </div>
                  <div className="rounded-xl border border-(--border-subtle) bg-(--bg-surface) p-3.5">
                    <p className="text-[11px] font-semibold text-(--ink-secondary)">
                      Margin Tipis (&lt;25%)
                    </p>
                    <p
                      className="mt-1 text-base sm:text-lg font-extrabold mono"
                      style={{
                        color:
                          stressSim.thinMarginCount > 0
                            ? 'var(--rose)'
                            : 'var(--emerald)',
                      }}
                    >
                      {stressSim.thinMarginCount} SKU
                    </p>
                  </div>
                </div>

                <div className="space-y-2.5">
                  <p className="text-xs font-bold uppercase tracking-wide text-(--ink-secondary)">
                    Estimasi Stok Paling Cepat Habis (pada skenario ini)
                  </p>
                  {stressSim.critical.map(({ product, daysLeft, projectedDaily }) => {
                    const urgent = daysLeft <= 1.2;
                    return (
                      <div
                        key={product.id}
                        className="flex items-center justify-between gap-3 rounded-xl border border-(--border-subtle) bg-(--bg-surface) px-3.5 py-2.5"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          {product.image && (
                            <img
                              src={product.image}
                              alt={product.name}
                              className="h-10 w-10 rounded-xl object-contain bg-(--bg-subtle) p-1 shrink-0"
                            />
                          )}
                          <div className="min-w-0">
                            <p className="text-sm font-bold truncate">
                              {product.name}
                            </p>
                            <p className="text-xs text-(--ink-secondary) mono">
                              Sisa {product.stock} {product.unit} · keluar ~
                              {projectedDaily}/hari
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span
                            className="mono text-xs font-bold px-2.5 py-1 rounded-full"
                            style={{
                              backgroundColor: urgent
                                ? 'var(--rose-soft)'
                                : 'var(--amber-soft)',
                              color: urgent ? 'var(--rose)' : 'var(--amber)',
                            }}
                          >
                            Habis {daysLeft} hari
                          </span>
                          <button
                            type="button"
                            onClick={() => quickAdjustStock(product.id, 15)}
                            className="min-h-9 px-2.5 rounded-lg border border-(--border-subtle) hover:border-(--accent) hover:text-(--accent) text-xs font-semibold transition-colors"
                          >
                            +15
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>

              {/* Right Column: Low Stock Alert + Recent Ledger */}
              <div className="lg:col-span-5 space-y-5">
                <section className="card-glass rounded-2xl p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <h2 className="text-base font-bold">Peringatan Restok</h2>
                    <span className="mono text-xs font-bold text-(--rose)">
                      {metrics.lowStock.length} SKU
                    </span>
                  </div>
                  {metrics.lowStock.length === 0 ? (
                    <p className="text-xs text-(--ink-secondary) py-4 text-center">
                      Semua produk berada di atas batas minimum stok.
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {metrics.lowStock.map((p) => (
                        <div
                          key={p.id}
                          className="flex items-center justify-between gap-2 rounded-xl bg-(--bg-subtle) px-3.5 py-2.5"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            {p.image && (
                              <img
                                src={p.image}
                                alt={p.name}
                                className="h-9 w-9 rounded-lg object-contain bg-(--bg-surface) p-0.5 shrink-0"
                              />
                            )}
                            <div className="min-w-0">
                              <p className="text-xs font-bold truncate">
                                {p.name}
                              </p>
                              <p className="text-[11px] text-(--ink-secondary) mono">
                                Sisa {p.stock} / min {p.minStock} {p.unit}
                              </p>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => quickAdjustStock(p.id, 10)}
                            className="min-h-9 px-3 rounded-lg bg-(--accent) hover:bg-(--accent-hover) text-white text-xs font-bold shrink-0"
                          >
                            Restok +10
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </section>

                <section className="card-glass rounded-2xl p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <h2 className="text-base font-bold">Transaksi Terbaru</h2>
                    <button
                      type="button"
                      onClick={() => setTab('ledger')}
                      className="text-xs font-semibold text-(--accent) hover:underline"
                    >
                      Lihat semua →
                    </button>
                  </div>
                  <div className="space-y-2">
                    {state.transactions.slice(0, 4).map((tx) => (
                      <div
                        key={tx.id}
                        className="flex items-center justify-between gap-2 rounded-xl border border-(--border-subtle) bg-(--bg-surface) px-3.5 py-2.5"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-bold truncate">
                            {tx.counterparty}
                          </p>
                          <p className="text-[11px] text-(--ink-secondary)">
                            {tx.timestamp} · {tx.lines.length} item
                          </p>
                        </div>
                        <span
                          className="mono text-xs font-bold shrink-0"
                          style={{
                            color:
                              tx.type === 'PENJUALAN'
                                ? 'var(--emerald)'
                                : 'var(--accent)',
                          }}
                        >
                          {tx.type === 'PENJUALAN' ? '+' : '-'}
                          {formatRp(tx.totalAmount)}
                        </span>
                      </div>
                    ))}
                  </div>
                </section>
              </div>
            </div>
          </>
        )}

        {/* VIEW 2: KATALOG & STOK */}
        {tab === 'catalog' && (
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="text-2xl font-extrabold tracking-tight">
                  Katalog Produk &amp; Persediaan
                </h1>
                <p className="text-xs text-(--ink-secondary)">
                  Pantau HPP, margin keuntungan, dan ubah stok secara instan.
                </p>
              </div>
              <button
                type="button"
                onClick={() => addDialogRef.current?.showModal()}
                className="inline-flex items-center gap-1.5 min-h-11 px-4 rounded-xl bg-(--accent) hover:bg-(--accent-hover) text-white text-xs font-bold"
              >
                <Plus className="h-4 w-4" />
                <span>Tambah Produk</span>
              </button>
            </div>

            <div className="card-glass rounded-2xl overflow-hidden">
              <div className="p-4 border-b border-(--border-subtle) flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap gap-1.5">
                  {(['ALL', ...CATEGORIES] as const).map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCatFilter(cat)}
                      className={`min-h-9 px-3 rounded-lg text-xs font-semibold ${
                        catFilter === cat
                          ? 'bg-(--accent) text-white'
                          : 'bg-(--bg-subtle) text-(--ink-secondary) hover:text-(--ink-primary)'
                      }`}
                    >
                      {cat === 'ALL' ? 'Semua' : cat}
                    </button>
                  ))}
                </div>

                <div className="relative w-full sm:w-64">
                  <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-(--ink-secondary)" />
                  <input
                    type="search"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Cari nama atau SKU..."
                    className="w-full min-h-10 pl-9 pr-3 rounded-xl border border-(--border-subtle) bg-(--bg-ground) text-sm"
                  />
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-(--bg-subtle) text-[11px] font-bold uppercase tracking-wider text-(--ink-secondary)">
                    <tr>
                      <th className="py-3 px-4">Produk &amp; SKU</th>
                      <th className="py-3 px-3 text-right">HPP</th>
                      <th className="py-3 px-3 text-right">Harga Jual</th>
                      <th className="py-3 px-3 text-right">Margin</th>
                      <th className="py-3 px-3">Stok</th>
                      <th className="py-3 px-4 text-right">Aksi Cepat</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-(--border-subtle)">
                    {filteredProducts.map((p) => {
                      const margin =
                        p.price > 0
                          ? Math.round(((p.price - p.hpp) / p.price) * 100)
                          : 0;
                      const low = p.stock <= p.minStock;
                      const pct = Math.min(
                        100,
                        Math.round((p.stock / (p.minStock * 2.5)) * 100),
                      );
                      return (
                        <tr key={p.id} className="hover:bg-(--bg-subtle)/50">
                          <td className="py-3.5 px-4">
                            <div className="flex items-center gap-3">
                              {p.image ? (
                                <img
                                  src={p.image}
                                  alt={p.name}
                                  className="h-11 w-11 rounded-xl object-contain bg-(--bg-subtle) p-1 border border-(--border-subtle) shrink-0"
                                />
                              ) : (
                                <div className="h-11 w-11 rounded-xl bg-(--bg-subtle) flex items-center justify-center shrink-0">
                                  <Package className="h-5 w-5 text-(--ink-secondary)" />
                                </div>
                              )}
                              <div>
                                <p className="font-bold">{p.name}</p>
                                <p className="text-xs text-(--ink-secondary) mono">
                                  {p.sku} · {p.category}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="py-3.5 px-3 text-right mono text-xs text-(--ink-secondary)">
                            {formatRp(p.hpp)}
                          </td>
                          <td className="py-3.5 px-3 text-right mono text-xs font-bold">
                            {formatRp(p.price)}
                          </td>
                          <td className="py-3.5 px-3 text-right">
                            <span
                              className="mono text-xs font-bold px-2 py-0.5 rounded-full"
                              style={{
                                backgroundColor: 'var(--emerald-soft)',
                                color: 'var(--emerald)',
                              }}
                            >
                              {margin}%
                            </span>
                          </td>
                          <td className="py-3.5 px-3 min-w-36">
                            <div className="flex items-center justify-between text-xs mono mb-1">
                              <span
                                className="font-bold"
                                style={{
                                  color: low
                                    ? 'var(--rose)'
                                    : 'var(--ink-primary)',
                                }}
                              >
                                {p.stock} {p.unit}
                              </span>
                              <span className="text-[11px] text-(--ink-secondary)">
                                min {p.minStock}
                              </span>
                            </div>
                            <div className="h-1.5 w-full rounded-full bg-(--bg-subtle) overflow-hidden">
                              <div
                                className="h-full rounded-full"
                                style={{
                                  width: `${pct}%`,
                                  backgroundColor: low
                                    ? 'var(--rose)'
                                    : 'var(--emerald)',
                                }}
                              />
                            </div>
                          </td>
                          <td className="py-3.5 px-4 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => quickAdjustStock(p.id, -1)}
                                disabled={p.stock <= 0}
                                className="min-h-9 min-w-9 inline-flex items-center justify-center rounded-lg border border-(--border-subtle) hover:bg-(--bg-subtle) disabled:opacity-40"
                                title="Jual 1"
                              >
                                <Minus className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => quickAdjustStock(p.id, 10)}
                                className="min-h-9 px-2.5 rounded-lg border border-(--border-subtle) hover:border-(--accent) hover:text-(--accent) text-xs font-bold"
                              >
                                +10
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        )}

        {/* VIEW 3: POS / CATAT TRANSAKSI */}
        {tab === 'pos' && (
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-8 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h1 className="text-2xl font-extrabold tracking-tight">
                  Catat Transaksi
                </h1>
                <div className="inline-flex p-1 rounded-xl bg-(--bg-subtle) border border-(--border-subtle)">
                  <button
                    type="button"
                    onClick={() => setTxType('PENJUALAN')}
                    className={`inline-flex items-center gap-1.5 min-h-9 px-3.5 rounded-lg text-xs font-bold transition-colors ${
                      txType === 'PENJUALAN'
                        ? 'bg-(--emerald) text-white'
                        : 'text-(--ink-secondary)'
                    }`}
                  >
                    <ArrowUpRight className="h-3.5 w-3.5" />
                    <span>Penjualan (Keluar)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setTxType('PEMBELIAN')}
                    className={`inline-flex items-center gap-1.5 min-h-9 px-3.5 rounded-lg text-xs font-bold transition-colors ${
                      txType === 'PEMBELIAN'
                        ? 'bg-(--accent) text-white'
                        : 'text-(--ink-secondary)'
                    }`}
                  >
                    <ArrowDownLeft className="h-3.5 w-3.5" />
                    <span>Pembelian / Restok</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {state.products.map((p) => {
                  const qty = cart[p.id] ?? 0;
                  const displayPrice =
                    txType === 'PENJUALAN' ? p.price : p.hpp;
                  return (
                    <div
                      key={p.id}
                      className="card-glass rounded-2xl p-4 flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        {p.image ? (
                          <img
                            src={p.image}
                            alt={p.name}
                            className="h-12 w-12 rounded-xl object-contain bg-(--bg-subtle) p-1 border border-(--border-subtle) shrink-0"
                          />
                        ) : (
                          <div className="h-12 w-12 rounded-xl bg-(--bg-subtle) flex items-center justify-center shrink-0">
                            <Package className="h-5 w-5 text-(--ink-secondary)" />
                          </div>
                        )}
                        <div className="min-w-0">
                          <p className="text-sm font-bold truncate">{p.name}</p>
                          <p className="text-xs text-(--ink-secondary) mono mt-0.5">
                            {formatRp(displayPrice)} · stok {p.stock} {p.unit}
                          </p>
                        </div>
                      </div>
                      <div className="inline-flex items-center gap-1.5 shrink-0">
                        {qty > 0 && (
                          <button
                            type="button"
                            onClick={() =>
                              setCart((prev) => ({
                                ...prev,
                                [p.id]: Math.max(0, (prev[p.id] ?? 0) - 1),
                              }))
                            }
                            className="h-9 w-9 inline-flex items-center justify-center rounded-lg border border-(--border-subtle) bg-(--bg-surface)"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                        )}
                        {qty > 0 && (
                          <span className="mono text-sm font-extrabold w-6 text-center">
                            {qty}
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() =>
                            setCart((prev) => ({
                              ...prev,
                              [p.id]: (prev[p.id] ?? 0) + 1,
                            }))
                          }
                          className="h-9 w-9 inline-flex items-center justify-center rounded-lg bg-(--accent) hover:bg-(--accent-hover) text-white"
                        >
                          <Plus className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Basket Summary */}
            <aside className="lg:col-span-4 card-glass rounded-2xl p-5 space-y-4 sticky top-20">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold flex items-center gap-2">
                  <Receipt className="h-4 w-4 text-(--accent)" />
                  <span>Ringkasan Keranjang</span>
                </h2>
                {cartEntries.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setCart({})}
                    className="text-xs font-semibold text-(--rose)"
                  >
                    Kosongkan
                  </button>
                )}
              </div>

              {cartEntries.length === 0 ? (
                <p className="text-xs text-(--ink-secondary) py-8 text-center">
                  Pilih produk di sebelah kiri untuk mulai mencatat transaksi.
                </p>
              ) : (
                <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                  {cartEntries.map(({ product, qty }) => (
                    <div
                      key={product.id}
                      className="flex items-center justify-between gap-2 text-xs py-1.5 border-b border-(--border-subtle) last:border-0"
                    >
                      <div className="min-w-0">
                        <p className="font-semibold truncate">{product.name}</p>
                        <p className="text-(--ink-secondary) mono">
                          {qty} ×{' '}
                          {formatRp(
                            txType === 'PENJUALAN'
                              ? product.price
                              : product.hpp,
                          )}
                        </p>
                      </div>
                      <span className="mono font-bold shrink-0">
                        {formatRp(
                          qty *
                            (txType === 'PENJUALAN'
                              ? product.price
                              : product.hpp),
                        )}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              <div className="space-y-2.5 pt-3 border-t border-(--border-subtle)">
                <input
                  type="text"
                  value={counterparty}
                  onChange={(e) => setCounterparty(e.target.value)}
                  placeholder={
                    txType === 'PENJUALAN'
                      ? 'Nama pelanggan (opsional)'
                      : 'Nama supplier (opsional)'
                  }
                  className="w-full min-h-10 px-3 rounded-xl border border-(--border-subtle) bg-(--bg-ground) text-sm"
                />
                <input
                  type="text"
                  value={txNote}
                  onChange={(e) => setTxNote(e.target.value)}
                  placeholder="Catatan (cth: QRIS / Tunai)"
                  className="w-full min-h-10 px-3 rounded-xl border border-(--border-subtle) bg-(--bg-ground) text-sm"
                />
              </div>

              <div className="rounded-xl bg-(--bg-subtle) p-3.5 space-y-1">
                <div className="flex justify-between text-sm font-extrabold">
                  <span>Total</span>
                  <span className="mono">{formatRp(cartTotal)}</span>
                </div>
                {txType === 'PENJUALAN' && cartProfit > 0 && (
                  <div className="flex justify-between text-xs text-(--emerald) font-semibold">
                    <span>Estimasi Laba Kotor</span>
                    <span className="mono">+{formatRp(cartProfit)}</span>
                  </div>
                )}
              </div>

              <button
                type="button"
                disabled={cartEntries.length === 0}
                onClick={submitTransaction}
                className="w-full min-h-11 rounded-xl bg-(--accent) hover:bg-(--accent-hover) text-white text-sm font-bold disabled:opacity-45 transition-colors"
              >
                Simpan &amp; Perbarui Stok Otomatis
              </button>
            </aside>
          </section>
        )}

        {/* VIEW 4: RIWAYAT TRANSAKSI */}
        {tab === 'ledger' && (
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h1 className="text-2xl font-extrabold tracking-tight">
                Riwayat Transaksi &amp; Mutasi Stok
              </h1>
              <div className="flex gap-1.5">
                {(['ALL', 'PENJUALAN', 'PEMBELIAN'] as const).map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setLedgerFilter(f)}
                    className={`min-h-9 px-3 rounded-lg text-xs font-semibold ${
                      ledgerFilter === f
                        ? 'bg-(--accent) text-white'
                        : 'bg-(--bg-subtle) text-(--ink-secondary)'
                    }`}
                  >
                    {f === 'ALL'
                      ? 'Semua'
                      : f === 'PENJUALAN'
                        ? 'Penjualan'
                        : 'Pembelian'}
                  </button>
                ))}
              </div>
            </div>

            <div className="card-glass rounded-2xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-(--bg-subtle) text-[11px] font-bold uppercase tracking-wider text-(--ink-secondary)">
                    <tr>
                      <th className="py-3 px-4">Kode &amp; Waktu</th>
                      <th className="py-3 px-3">Jenis</th>
                      <th className="py-3 px-3">Pihak / Catatan</th>
                      <th className="py-3 px-3">Mutasi Item</th>
                      <th className="py-3 px-4 text-right">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-(--border-subtle)">
                    {filteredLedger.map((tx) => (
                      <tr key={tx.id} className="hover:bg-(--bg-subtle)/40">
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <p className="mono text-xs font-bold">{tx.id}</p>
                          <p className="text-[11px] text-(--ink-secondary)">
                            {tx.timestamp}
                          </p>
                        </td>
                        <td className="py-3.5 px-3">
                          <span
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold"
                            style={{
                              backgroundColor:
                                tx.type === 'PENJUALAN'
                                  ? 'var(--emerald-soft)'
                                  : 'var(--accent-soft)',
                              color:
                                tx.type === 'PENJUALAN'
                                  ? 'var(--emerald)'
                                  : 'var(--accent)',
                            }}
                          >
                            {tx.type === 'PENJUALAN'
                              ? 'Penjualan'
                              : 'Pembelian'}
                          </span>
                        </td>
                        <td className="py-3.5 px-3">
                          <p className="text-xs font-bold">{tx.counterparty}</p>
                          <p className="text-[11px] text-(--ink-secondary)">
                            {tx.note}
                          </p>
                        </td>
                        <td className="py-3.5 px-3 text-xs">
                          {tx.lines.map((l) => (
                            <div key={l.productId} className="mono text-[11px]">
                              {tx.type === 'PENJUALAN' ? '-' : '+'}
                              {l.qty} {l.productName}
                            </div>
                          ))}
                        </td>
                        <td className="py-3.5 px-4 text-right mono text-xs font-extrabold whitespace-nowrap">
                          {formatRp(tx.totalAmount)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        )}
      </main>

      {/* Add Product Native Dialog */}
      <dialog
        ref={addDialogRef}
        onClick={(e) => {
          if (e.target === addDialogRef.current) addDialogRef.current?.close();
        }}
        className="m-auto w-[min(460px,calc(100vw-2rem))] rounded-2xl border border-(--border-subtle) bg-(--bg-surface) text-(--ink-primary) p-0 shadow-2xl"
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-(--border-subtle)">
          <h2 className="text-base font-bold">Tambah Produk Baru</h2>
          <button
            type="button"
            onClick={() => addDialogRef.current?.close()}
            className="h-9 w-9 inline-flex items-center justify-center rounded-lg hover:bg-(--bg-subtle)"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <form onSubmit={handleCreateProduct} className="p-5 space-y-3.5 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <label className="space-y-1 col-span-2">
              <span className="font-semibold">Nama Produk *</span>
              <input
                required
                value={newProd.name}
                onChange={(e) =>
                  setNewProd((p) => ({ ...p, name: e.target.value }))
                }
                placeholder="Contoh: Es Americano Arabika"
                className="w-full min-h-10 px-3 rounded-xl border border-(--border-subtle) bg-(--bg-ground) text-sm"
              />
            </label>
            <label className="space-y-1">
              <span className="font-semibold">Kategori</span>
              <select
                value={newProd.category}
                onChange={(e) =>
                  setNewProd((p) => ({
                    ...p,
                    category: e.target.value as ProductCategory,
                  }))
                }
                className="w-full min-h-10 px-3 rounded-xl border border-(--border-subtle) bg-(--bg-ground) text-sm"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </label>
            <label className="space-y-1">
              <span className="font-semibold">Satuan</span>
              <input
                value={newProd.unit}
                onChange={(e) =>
                  setNewProd((p) => ({ ...p, unit: e.target.value }))
                }
                className="w-full min-h-10 px-3 rounded-xl border border-(--border-subtle) bg-(--bg-ground) text-sm"
              />
            </label>
            <label className="space-y-1">
              <span className="font-semibold">HPP (Modal)</span>
              <input
                type="number"
                min="0"
                value={newProd.hpp}
                onChange={(e) =>
                  setNewProd((p) => ({ ...p, hpp: Number(e.target.value) }))
                }
                className="w-full min-h-10 px-3 rounded-xl border border-(--border-subtle) bg-(--bg-ground) text-sm mono"
              />
            </label>
            <label className="space-y-1">
              <span className="font-semibold">Harga Jual</span>
              <input
                type="number"
                min="0"
                value={newProd.price}
                onChange={(e) =>
                  setNewProd((p) => ({ ...p, price: Number(e.target.value) }))
                }
                className="w-full min-h-10 px-3 rounded-xl border border-(--border-subtle) bg-(--bg-ground) text-sm mono"
              />
            </label>
            <label className="space-y-1">
              <span className="font-semibold">Stok Awal</span>
              <input
                type="number"
                min="0"
                value={newProd.stock}
                onChange={(e) =>
                  setNewProd((p) => ({ ...p, stock: Number(e.target.value) }))
                }
                className="w-full min-h-10 px-3 rounded-xl border border-(--border-subtle) bg-(--bg-ground) text-sm mono"
              />
            </label>
            <label className="space-y-1">
              <span className="font-semibold">Batas Min. Stok</span>
              <input
                type="number"
                min="1"
                value={newProd.minStock}
                onChange={(e) =>
                  setNewProd((p) => ({
                    ...p,
                    minStock: Number(e.target.value),
                  }))
                }
                className="w-full min-h-10 px-3 rounded-xl border border-(--border-subtle) bg-(--bg-ground) text-sm mono"
              />
            </label>
          </div>
          <div className="pt-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => addDialogRef.current?.close()}
              className="min-h-10 px-4 rounded-xl border border-(--border-subtle) font-semibold"
            >
              Batal
            </button>
            <button
              type="submit"
              className="min-h-10 px-5 rounded-xl bg-(--accent) text-white font-bold"
            >
              Simpan Produk
            </button>
          </div>
        </form>
      </dialog>

      {/* Toast */}
      {toast && (
        <div
          role="status"
          className="fixed right-4 bottom-4 z-50 card-glass rounded-xl px-4 py-3 text-xs font-semibold border-(--accent-border) max-w-sm"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
