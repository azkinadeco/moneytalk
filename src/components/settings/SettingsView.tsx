import React, { useState, useRef } from 'react';
import { useFinance } from '../../context/FinanceContext';
import { Category, Wallet, FinancialGoal } from '../../types';
import { DynamicIcon } from '../common/DynamicIcon';
import { formatIDR } from '../../utils/format';
import {
  User,
  Tags,
  Wallet as WalletIcon,
  Target,
  Lock,
  Edit2,
  Trash2,
  Plus,
  Shield,
  Palette,
  Volume2,
  Download,
  Upload,
  FileText,
  RefreshCw,
  Calculator,
  FileCheck,
  Calendar,
  Users,
  Coins,
  Trophy,
  Bot,
  UserCircle2,
  ShoppingBag,
  TrendingUp,
  Database,
  Sliders,
  Check,
  HandCoins,
  Repeat,
  Cloud,
  Copy,
  X,
  Link2,
  Smartphone,
  LogOut,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { sounds } from '../../utils/audio';

interface SettingsViewProps {
  onOpenReport?: () => void;
  onOpenPersonas?: () => void;
  onOpenCurrencyConverter?: () => void;
  onOpenBadges?: () => void;
  onNavigate?: (tab: any) => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  onOpenReport,
  onOpenPersonas,
  onOpenCurrencyConverter,
  onOpenBadges,
  onNavigate,
}) => {
  const {
    userProfile,
    updateUserProfile,
    transactions,
    categories,
    updateCategory,
    addCategory,
    deleteCategory,
    addSubCategory,
    deleteSubCategory,
    wallets,
    updateWallet,
    goals,
    updateGoal,
    pinLockEnabled,
    togglePinLock,
    appPin,
    setAppPin,
    appTheme,
    setAppTheme,
    soundEnabled,
    toggleSound,
    syncId,
    syncStatus,
    lastSyncedAt,
    connectSyncId,
    createNewSyncId,
    syncNow,
    disconnectSyncId,
    exportCSV,
    exportJSON,
    importJSON,
    resetData,
    clearAllData,
    showToast,
  } = useFinance();

  const [activeSection, setActiveSection] = useState<
    'categories' | 'wallets' | 'data' | 'extra' | 'profile' | 'security' | 'sync'
  >('profile');
  const [categoryTypeFilter, setCategoryTypeFilter] = useState<'income' | 'expense'>('expense');

  // Sub-category inline state
  const [addingSubForCatId, setAddingSubForCatId] = useState<string | null>(null);
  const [newSubInput, setNewSubInput] = useState('');

  // Sync ID ("Add ID") state
  const [syncIdInput, setSyncIdInput] = useState('');
  const [syncFeedback, setSyncFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [isSyncBusy, setIsSyncBusy] = useState(false);
  const [copiedSyncId, setCopiedSyncId] = useState(false);

  // Edit Category State
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [isAddingCategory, setIsAddingCategory] = useState(false);
  const [catName, setCatName] = useState('');
  const [catColor, setCatColor] = useState('#10B981');
  const [catIcon, setCatIcon] = useState('Coins');

  // Edit Wallet State
  const [editingWallet, setEditingWallet] = useState<Wallet | null>(null);
  const [walName, setWalName] = useState('');
  const [walNumber, setWalNumber] = useState('');

  // Edit Goal State
  const [editingGoal, setEditingGoal] = useState<FinancialGoal | null>(null);
  const [goalTitle, setGoalTitle] = useState('');
  const [goalTarget, setGoalTarget] = useState('');

  // Edit Profile State
  const [profileName, setProfileName] = useState(userProfile.name);
  const [profileTitle, setProfileTitle] = useState(userProfile.title);

  // Edit PIN State
  const [newPin, setNewPin] = useState('');

  // Restore file input ref (F-07)
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [importStatus, setImportStatus] = useState<string | null>(null);

  const colorPalette = [
    '#10B981',
    '#3B82F6',
    '#8B5CF6',
    '#F59E0B',
    '#EF4444',
    '#EC4899',
    '#06B6D4',
    '#F97316',
    '#64748B',
  ];
  const iconPalette = [
    'Briefcase',
    'Laptop',
    'TrendingUp',
    'Gift',
    'Coins',
    'Store',
    'Building',
    'Landmark',
    'Utensils',
    'Car',
    'ShoppingBag',
    'Zap',
    'Gamepad2',
    'HeartPulse',
    'Package',
  ];

  // Handle Edit Category Save
  const handleSaveCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCategory || !catName.trim()) return;

    updateCategory(editingCategory.id, {
      name: catName.trim(),
      color: catColor || editingCategory.color,
      icon: catIcon || editingCategory.icon,
    });

    setEditingCategory(null);
  };

  // Handle Add New Category Open Modal (Batch 65)
  const handleAddNewCategory = () => {
    sounds.playPop();
    sounds.vibrate(10);
    setCatName('');
    setCatColor(categoryTypeFilter === 'income' ? '#10B981' : '#F97316');
    setCatIcon(categoryTypeFilter === 'income' ? 'Coins' : 'ShoppingBag');
    setIsAddingCategory(true);
  };

  const handleCreateCategorySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!catName.trim()) return;
    addCategory({
      name: catName.trim(),
      color: catColor || '#10B981',
      icon: catIcon || 'Coins',
      type: categoryTypeFilter,
    });
    confetti({ particleCount: 35, spread: 55 });
    setIsAddingCategory(false);
    setCatName('');
  };

  // Handle Edit Wallet Save
  const handleSaveWallet = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingWallet || !walName.trim()) return;

    updateWallet(editingWallet.id, {
      name: walName.trim(),
      accountNumber: walNumber.trim() || undefined,
    });

    setEditingWallet(null);
  };

  // Handle Edit Goal Save
  const handleSaveGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingGoal || !goalTitle.trim()) return;

    const val = parseInt(goalTarget, 10);
    if (isNaN(val) || val <= 0) return;

    updateGoal(editingGoal.id, {
      title: goalTitle.trim(),
      targetAmount: val,
    });

    setEditingGoal(null);
  };

  // Handle Profile Save
  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!profileName.trim()) return;

    updateUserProfile({
      name: profileName.trim(),
      title: profileTitle.trim() || 'Pengelola Keuangan Bijak',
    });

    showToast('Profil diperbarui');
  };

  // Handle PIN Save
  const handleSavePin = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPin.length !== 4) {
      showToast('PIN harus 4 digit angka', 'error');
      return;
    }
    setAppPin(newPin);
    setNewPin('');
    showToast('PIN keamanan diperbarui');
  };

  // Handle File Import (F-07)
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = event => {
      const content = event.target?.result as string;
      if (content) {
        const success = importJSON(content);
        if (success) {
          setImportStatus('✅ Data backup berhasil dipulihkan!');
          confetti({ particleCount: 50, spread: 70 });
        } else {
          setImportStatus('❌ File backup tidak valid atau rusak');
        }
        setTimeout(() => setImportStatus(null), 4000);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  // Handle Sync ID connect / login
  const handleConnectSyncId = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!syncIdInput.trim() || isSyncBusy) return;
    setIsSyncBusy(true);
    setSyncFeedback(null);
    const res = await connectSyncId(syncIdInput, 'auto');
    setSyncFeedback({ ok: res.ok, text: res.message });
    if (res.ok) {
      setSyncIdInput('');
      confetti({ particleCount: 35, spread: 60 });
    }
    setIsSyncBusy(false);
  };

  const handleCreateAutoSyncId = async () => {
    if (isSyncBusy) return;
    setIsSyncBusy(true);
    setSyncFeedback(null);
    const res = await createNewSyncId();
    setSyncFeedback({ ok: res.ok, text: res.message });
    if (res.ok) confetti({ particleCount: 40, spread: 65 });
    setIsSyncBusy(false);
  };

  const handleCopySyncId = () => {
    if (!syncId) return;
    navigator.clipboard?.writeText(syncId);
    setCopiedSyncId(true);
    showToast(`ID "${syncId}" disalin`);
    setTimeout(() => setCopiedSyncId(false), 2000);
  };

  return (
    <div className="space-y-4">
      {/* Segmented Section Bar (Apple HIG 44px min touch target) */}
      <div className="flex gap-1.5 overflow-x-auto no-scrollbar -mx-4 px-4">
        {[
          { id: 'profile', label: 'Profil', icon: User },
          { id: 'sync', label: 'Add ID', icon: Link2 },
          { id: 'categories', label: 'Kategori', icon: Tags },
          { id: 'wallets', label: 'Dompet', icon: WalletIcon },
          { id: 'data', label: 'Data', icon: Database },
          { id: 'security', label: 'Keamanan', icon: Lock },
          { id: 'extra', label: 'Lainnya', icon: Sliders },
        ].map(s => {
          const Icon = s.icon;
          const isActive = activeSection === s.id;
          return (
            <button
              key={s.id}
              onClick={() => {
                sounds.playPop();
                sounds.vibrate(10);
                setActiveSection(s.id as any);
              }}
              className={`chip min-h-[38px] ${isActive ? 'chip-active' : ''}`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{s.label}</span>
              {s.id === 'sync' && syncId && (
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              )}
            </button>
          );
        })}
      </div>

      {/* SECTION SYNC ID: ADD ID & AKSES LINTAS HP */}
      {activeSection === 'sync' && (
        <div className="space-y-3">
          {/* Device Local Storage Status */}
          <div className="p-4 rounded-3xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 text-emerald-500 flex items-center justify-center shrink-0">
                <Smartphone className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h4 className="text-xs font-bold text-zinc-900 dark:text-zinc-100">
                  Data Tersimpan di HP Ini
                </h4>
                <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                  {transactions.length} transaksi & {categories.length} kategori aman secara lokal
                </p>
              </div>
            </div>
            <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-500/15 px-2.5 py-1 rounded-full shrink-0">
              Lokal Aktif
            </span>
          </div>

          {syncFeedback && (
            <div
              className={`p-3 rounded-2xl border text-xs font-semibold ${
                syncFeedback.ok
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-600 dark:text-emerald-400'
                  : 'bg-rose-500/10 border-rose-500/30 text-rose-600 dark:text-rose-400'
              }`}
            >
              {syncFeedback.text}
            </div>
          )}

          {/* Active Sync ID Card */}
          {syncId ? (
            <div className="p-4 card space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Cloud className="w-4 h-4 text-emerald-500" />
                  <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                    Sync ID Aktif
                  </h3>
                </div>
                <span
                  className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${
                    syncStatus === 'syncing'
                      ? 'bg-blue-500/15 text-blue-500'
                      : syncStatus === 'error'
                      ? 'bg-rose-500/15 text-rose-500'
                      : syncStatus === 'offline'
                      ? 'bg-amber-500/15 text-amber-500'
                      : 'bg-emerald-500/15 text-emerald-500'
                  }`}
                >
                  {syncStatus === 'syncing'
                    ? 'Menyinkronkan...'
                    : syncStatus === 'error'
                    ? 'Perlu Sinkron'
                    : syncStatus === 'offline'
                    ? 'Offline'
                    : 'Tersinkron ✓'}
                </span>
              </div>

              <div className="p-3.5 rounded-2xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200/80 dark:border-zinc-700 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <span className="text-[10px] font-semibold text-zinc-400 uppercase block">
                    ID Akses Lintas HP
                  </span>
                  <p className="text-lg font-extrabold tracking-wider text-zinc-900 dark:text-zinc-50 truncate num">
                    {syncId}
                  </p>
                  {lastSyncedAt && (
                    <span className="text-[10px] text-zinc-400">
                      Terakhir sinkron:{' '}
                      {new Date(lastSyncedAt).toLocaleTimeString('id-ID', {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={handleCopySyncId}
                  className="min-h-[40px] px-3 rounded-xl bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5 active:scale-95 transition-all shrink-0"
                >
                  {copiedSyncId ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedSyncId ? 'Disalin' : 'Salin'}
                </button>
              </div>

              <p className="text-[11px] text-zinc-500 dark:text-zinc-400 leading-relaxed">
                Masukkan ID <strong>{syncId}</strong> di HP lain lewat menu <strong>Pengaturan → Add ID</strong> agar bisa mengakses & mengedit catatan keuangan yang sama.
              </p>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  disabled={syncStatus === 'syncing'}
                  onClick={() => syncNow()}
                  className="btn-primary w-full disabled:opacity-50"
                >
                  <RefreshCw className={`w-4 h-4 ${syncStatus === 'syncing' ? 'animate-spin' : ''}`} />
                  Sinkronkan
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (confirm('Lepas Sync ID dari HP ini? Data lokal di HP ini tetap aman dan tidak terhapus.')) {
                      disconnectSyncId();
                      setSyncFeedback(null);
                    }
                  }}
                  className="btn-secondary w-full"
                >
                  <LogOut className="w-4 h-4" />
                  Lepas ID
                </button>
              </div>
            </div>
          ) : (
            <div className="p-4 card space-y-4">
              <div>
                <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                  Add ID (Akses di HP Berbeda)
                </h3>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 leading-relaxed">
                  Buat ID baru atau masukkan ID yang sama di HP lain untuk membuka & mengedit data keuanganmu secara otomatis lintas perangkat.
                </p>
              </div>

              <form onSubmit={handleConnectSyncId} className="space-y-2.5">
                <label className="text-[11px] font-semibold text-zinc-400 block">
                  Masukkan ID Pilihan / ID dari HP Lain
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="cth. MT-BUDI-2026"
                    value={syncIdInput}
                    onChange={e => setSyncIdInput(e.target.value.toUpperCase())}
                    className="field flex-1 uppercase tracking-wider font-bold"
                  />
                  <button
                    type="submit"
                    disabled={isSyncBusy || syncIdInput.trim().length < 4}
                    className="btn-primary shrink-0 disabled:opacity-50"
                  >
                    {isSyncBusy ? '...' : 'Masuk ID'}
                  </button>
                </div>
                <p className="text-[10px] text-zinc-400">
                  Jika ID belum terdaftar, data HP ini akan otomatis disimpan ke ID tersebut. Jika ID sudah ada, data dari ID tersebut akan dimuat.
                </p>
              </form>

              <div className="relative flex items-center py-1">
                <div className="flex-1 border-t border-zinc-200 dark:border-zinc-800" />
                <span className="px-2.5 text-[10px] font-semibold text-zinc-400 uppercase">atau</span>
                <div className="flex-1 border-t border-zinc-200 dark:border-zinc-800" />
              </div>

              <button
                type="button"
                disabled={isSyncBusy}
                onClick={handleCreateAutoSyncId}
                className="btn-secondary w-full disabled:opacity-50"
              >
                <Plus className="w-4 h-4" />
                <span>{isSyncBusy ? 'Membuat ID...' : 'Buat ID Baru Otomatis'}</span>
              </button>
            </div>
          )}

          {/* Switch ID form when already connected */}
          {syncId && (
            <div className="p-4 card space-y-2.5">
              <h4 className="text-xs font-bold text-zinc-900 dark:text-zinc-100">
                Pindah ke ID Lain
              </h4>
              <form onSubmit={handleConnectSyncId} className="flex gap-2">
                <input
                  type="text"
                  placeholder="Ketik ID lain..."
                  value={syncIdInput}
                  onChange={e => setSyncIdInput(e.target.value.toUpperCase())}
                  className="field flex-1 uppercase tracking-wider font-bold"
                />
                <button
                  type="submit"
                  disabled={isSyncBusy || syncIdInput.trim().length < 4}
                  className="btn-secondary shrink-0 disabled:opacity-50"
                >
                  Pindah
                </button>
              </form>
            </div>
          )}
        </div>
      )}

      {/* SECTION 1: UBAH KATEGORI & SUB KATEGORI (Tanpa Search, Simple & Sistematis) */}
      {activeSection === 'categories' && (
        <div className="space-y-3">
          <div className="p-4 card">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                  Kelola Kategori & Sub Kategori
                </h3>
                <p className="text-[11px] text-zinc-400">
                  Tambah atau hapus kategori & sub kategori sesuai kebutuhan
                </p>
              </div>

              <button
                onClick={handleAddNewCategory}
                className="min-h-[36px] flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-500 text-white font-bold text-xs active:scale-95 transition-all shadow-sm shrink-0"
              >
                <Plus className="w-3.5 h-3.5 stroke-[3]" />
                <span>Kategori</span>
              </button>
            </div>

            {/* Income vs Expense Filter Switch */}
            <div className="grid grid-cols-2 p-1 rounded-2xl bg-zinc-100 dark:bg-zinc-800/80 gap-1 mb-4">
              <button
                type="button"
                onClick={() => setCategoryTypeFilter('expense')}
                className={`min-h-[40px] text-xs font-bold rounded-xl transition-all ${
                  categoryTypeFilter === 'expense'
                    ? 'bg-rose-500 text-white shadow-sm'
                    : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'
                }`}
              >
                Pengeluaran ({categories.filter(c => c.type === 'expense').length})
              </button>

              <button
                type="button"
                onClick={() => setCategoryTypeFilter('income')}
                className={`min-h-[40px] text-xs font-bold rounded-xl transition-all ${
                  categoryTypeFilter === 'income'
                    ? 'bg-emerald-500 text-white shadow-sm'
                    : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'
                }`}
              >
                Pemasukan ({categories.filter(c => c.type === 'income').length})
              </button>
            </div>

            {/* Category Cards List with Sub-Categories */}
            <div className="space-y-2.5">
              {categories
                .filter(c => c.type === categoryTypeFilter)
                .map(cat => {
                  const subs = cat.subCategories || [];
                  const isAddingSub = addingSubForCatId === cat.id;
                  return (
                    <div
                      key={cat.id}
                      className="p-3 rounded-2xl bg-zinc-50 dark:bg-zinc-800/40 border border-zinc-200/80 dark:border-zinc-800 space-y-2.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-3 min-w-0">
                          <div
                            className="w-10 h-10 rounded-2xl flex items-center justify-center text-white shadow-sm shrink-0"
                            style={{ backgroundColor: cat.color }}
                          >
                            <DynamicIcon name={cat.icon} className="w-5 h-5" />
                          </div>
                          <div className="min-w-0">
                            <h4 className="text-xs font-bold text-zinc-900 dark:text-zinc-100 truncate">
                              {cat.name}
                            </h4>
                            <span className="text-[10px] text-zinc-400">
                              {subs.length} sub kategori
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              sounds.playPop();
                              setAddingSubForCatId(isAddingSub ? null : cat.id);
                              setNewSubInput('');
                            }}
                            className="h-9 px-2.5 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[11px] font-bold flex items-center gap-1 active:scale-95 transition-all"
                            title="Tambah Sub Kategori"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            Sub
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              setEditingCategory(cat);
                              setCatName(cat.name);
                              setCatColor(cat.color);
                              setCatIcon(cat.icon);
                            }}
                            className="w-9 h-9 rounded-xl bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-300 hover:text-emerald-500 flex items-center justify-center active:scale-95 transition-all"
                            title="Edit Kategori"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>

                          {categories.filter(c => c.type === categoryTypeFilter).length > 1 && (
                            <button
                              type="button"
                              onClick={() => {
                                if (confirm(`Hapus kategori "${cat.name}"?`)) {
                                  deleteCategory(cat.id);
                                }
                              }}
                              className="w-9 h-9 rounded-xl bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-400 hover:text-rose-500 flex items-center justify-center active:scale-95 transition-all"
                              title="Hapus Kategori"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Inline Add Sub-Category Input */}
                      {isAddingSub && (
                        <div className="flex gap-2 pt-1 animate-fade-in">
                          <input
                            type="text"
                            autoFocus
                            placeholder={`Sub kategori baru di ${cat.name}...`}
                            value={newSubInput}
                            onChange={e => setNewSubInput(e.target.value)}
                            onKeyDown={e => {
                              if (e.key === 'Enter') {
                                e.preventDefault();
                                if (newSubInput.trim()) {
                                  addSubCategory(cat.id, newSubInput.trim());
                                  setNewSubInput('');
                                  setAddingSubForCatId(null);
                                }
                              }
                            }}
                            className="field !min-h-[38px] !py-1.5 !bg-white dark:!bg-zinc-900 flex-1"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              if (!newSubInput.trim()) return;
                              addSubCategory(cat.id, newSubInput.trim());
                              setNewSubInput('');
                              setAddingSubForCatId(null);
                            }}
                            className="btn-primary !min-h-[38px] !px-3 shrink-0"
                          >
                            Simpan
                          </button>
                        </div>
                      )}

                      {/* Sub-Category Chips */}
                      {subs.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 pt-1 border-t border-zinc-200/60 dark:border-zinc-700/60">
                          {subs.map(sub => (
                            <span
                              key={sub.id}
                              className="inline-flex items-center gap-1 pl-2.5 pr-1.5 py-1 rounded-full text-[11px] font-medium bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300"
                            >
                              <span>{sub.name}</span>
                              <button
                                type="button"
                                onClick={() => deleteSubCategory(cat.id, sub.id)}
                                aria-label={`Hapus sub kategori ${sub.name}`}
                                className="w-4 h-4 rounded-full hover:bg-rose-500/15 hover:text-rose-500 flex items-center justify-center text-zinc-400 transition-colors"
                              >
                                <X className="w-3 h-3" />
                              </button>
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
            </div>
          </div>
        </div>
      )}

      {/* SECTION 2: UBAH AKUN & DOMPET */}
      {activeSection === 'wallets' && (
        <div className="space-y-3">
          <div className="p-4 card">
            <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100 mb-3">
              Daftar Dompet
            </h3>

            <div className="space-y-2">
              {wallets.map(w => (
                <div
                  key={w.id}
                  className="p-3 rounded-2xl bg-zinc-50 dark:bg-zinc-800/40 border border-zinc-200/80 dark:border-zinc-800 flex items-center justify-between"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="w-10 h-10 rounded-2xl flex items-center justify-center text-white shadow-sm"
                      style={{ backgroundColor: w.color }}
                    >
                      <DynamicIcon name={w.icon} className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-zinc-900 dark:text-zinc-100">
                        {w.name}
                      </h4>
                      <p className="text-[10px] text-zinc-400">
                        {w.accountNumber || 'Akun Aktif'}
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      setEditingWallet(w);
                      setWalName(w.name);
                      setWalNumber(w.accountNumber || '');
                    }}
                    className="w-9 h-9 rounded-xl bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-300 hover:text-emerald-500 flex items-center justify-center active:scale-95 transition-all"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SECTION 3: DATA & CADANGAN (F-07) */}
      {activeSection === 'data' && (
        <div className="space-y-3">
          {/* Storage Diagnostic Card */}
          <div className="p-4 rounded-3xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 text-emerald-500 flex items-center justify-center">
                <Database className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-zinc-900 dark:text-zinc-100">
                  Penyimpanan Lokal
                </h4>
                <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                  {transactions.length} Transaksi tersimpan aman di Safari
                </p>
              </div>
            </div>
            <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-500/15 px-2.5 py-1 rounded-full">
              Aktif
            </span>
          </div>

          {importStatus && (
            <div className="p-3 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 text-xs font-bold flex items-center gap-2">
              <span>{importStatus}</span>
            </div>
          )}

          {/* Action List */}
          <div className="p-4 card space-y-2">
            <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100 mb-2">
              Cadangan & Ekspor
            </h3>

            {/* Export JSON */}
            <button
              onClick={exportJSON}
              className="w-full min-h-[48px] px-3.5 py-2.5 rounded-2xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200/80 dark:border-zinc-750 flex items-center justify-between hover:bg-zinc-100 dark:hover:bg-zinc-800 active:scale-98 transition-all text-left"
            >
              <div className="flex items-center gap-3">
                <Download className="w-4 h-4 text-emerald-500" />
                <h4 className="text-xs font-bold text-zinc-900 dark:text-zinc-100">
                  Cadangkan ke File (JSON)
                </h4>
              </div>
              <span className="text-[10px] font-bold text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded-lg">
                Utama
              </span>
            </button>

            {/* Restore JSON */}
            <div>
              <input
                type="file"
                ref={fileInputRef}
                accept=".json"
                onChange={handleFileChange}
                className="hidden"
              />
              <button
                onClick={() => fileInputRef.current?.click()}
                className="w-full min-h-[48px] px-3.5 py-2.5 rounded-2xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200/80 dark:border-zinc-750 flex items-center justify-between hover:bg-zinc-100 dark:hover:bg-zinc-800 active:scale-98 transition-all text-left"
              >
                <div className="flex items-center gap-3">
                  <Upload className="w-4 h-4 text-blue-500" />
                  <h4 className="text-xs font-bold text-zinc-900 dark:text-zinc-100">
                    Pulihkan Cadangan (Restore JSON)
                  </h4>
                </div>
              </button>
            </div>

            {/* Export CSV */}
            <button
              onClick={exportCSV}
              className="w-full min-h-[48px] px-3.5 py-2.5 rounded-2xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200/80 dark:border-zinc-750 flex items-center justify-between hover:bg-zinc-100 dark:hover:bg-zinc-800 active:scale-98 transition-all text-left"
            >
              <div className="flex items-center gap-3">
                <FileText className="w-4 h-4 text-teal-500" />
                <h4 className="text-xs font-bold text-zinc-900 dark:text-zinc-100">
                  Unduh Excel / CSV
                </h4>
              </div>
            </button>

            {/* Financial Report PDF */}
            {onOpenReport && (
              <button
                onClick={onOpenReport}
                className="w-full min-h-[48px] px-3.5 py-2.5 rounded-2xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200/80 dark:border-zinc-750 flex items-center justify-between hover:bg-zinc-100 dark:hover:bg-zinc-800 active:scale-98 transition-all text-left"
              >
                <div className="flex items-center gap-3">
                  <FileText className="w-4 h-4 text-indigo-500" />
                  <h4 className="text-xs font-bold text-zinc-900 dark:text-zinc-100">
                    Laporan Cetak PDF
                  </h4>
                </div>
              </button>
            )}

            <div className="my-1 border-t border-zinc-100 dark:border-zinc-800" />

            {/* Reset Data Demo */}
            <button
              onClick={() => {
                if (confirm('Kembalikan ke data contoh (demo)? Semua data saat ini akan diganti.')) {
                  resetData();
                  showToast('Data demo dipulihkan');
                }
              }}
              className="btn-secondary w-full"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Pakai data contoh (demo)</span>
            </button>
            <button
              onClick={() => {
                if (
                  confirm(
                    'Kosongkan semua transaksi, anggaran, target, tagihan, hutang & investasi? Kategori dan nama dompet tetap ada. Sebaiknya backup dulu.'
                  )
                ) {
                  clearAllData();
                }
              }}
              className="btn-danger w-full"
            >
              <Trash2 className="w-4 h-4" />
              <span>Mulai dari nol (kosongkan data)</span>
            </button>
          </div>
        </div>
      )}

      {/* SECTION 4: FITUR EKSTRA & LABORATORIUM (F-05) */}
      {activeSection === 'extra' && (
        <div className="space-y-3">
          <div className="p-4 card">
            <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100 mb-3">
              Fitur Tambahan
            </h3>

            <div className="grid grid-cols-2 gap-2">
              {/* Target & Anggaran */}
              <button
                onClick={() => onNavigate && onNavigate('goals')}
                className="p-3 rounded-2xl bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200/80 dark:border-zinc-800 text-left hover:border-emerald-500 active:scale-95 transition-all flex items-center gap-2.5"
              >
                <div className="w-8 h-8 rounded-xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center shrink-0">
                  <Target className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h4 className="text-xs font-bold text-zinc-900 dark:text-zinc-100 truncate">
                    Target & Anggaran
                  </h4>
                </div>
              </button>

              {/* Catatan Hutang & Piutang */}
              <button
                onClick={() => onNavigate && onNavigate('debts')}
                className="p-3 rounded-2xl bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200/80 dark:border-zinc-800 text-left hover:border-emerald-500 active:scale-95 transition-all flex items-center gap-2.5"
              >
                <div className="w-8 h-8 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center shrink-0">
                  <HandCoins className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h4 className="text-xs font-bold text-zinc-900 dark:text-zinc-100 truncate">
                    Hutang Piutang
                  </h4>
                </div>
              </button>

              {/* Tagihan & Langganan Rutin */}
              <button
                onClick={() => onNavigate && onNavigate('recurring')}
                className="p-3 rounded-2xl bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200/80 dark:border-zinc-800 text-left hover:border-emerald-500 active:scale-95 transition-all flex items-center gap-2.5"
              >
                <div className="w-8 h-8 rounded-xl bg-indigo-500/10 text-indigo-500 flex items-center justify-center shrink-0">
                  <Repeat className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h4 className="text-xs font-bold text-zinc-900 dark:text-zinc-100 truncate">
                    Tagihan Rutin
                  </h4>
                </div>
              </button>

              {/* Simulator PPh 21 & Bunga */}
              <button
                onClick={() => onNavigate && onNavigate('simulator')}
                className="p-3 rounded-2xl bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200/80 dark:border-zinc-800 text-left hover:border-emerald-500 active:scale-95 transition-all flex items-center gap-2.5"
              >
                <div className="w-8 h-8 rounded-xl bg-indigo-500/10 text-indigo-500 flex items-center justify-center shrink-0">
                  <Calculator className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h4 className="text-xs font-bold text-zinc-900 dark:text-zinc-100 truncate">
                    Simulasi Pajak
                  </h4>
                </div>
              </button>

              {/* Klaim Kantor (Reimbursement) */}
              <button
                onClick={() => onNavigate && onNavigate('reimburse')}
                className="p-3 rounded-2xl bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200/80 dark:border-zinc-800 text-left hover:border-emerald-500 active:scale-95 transition-all flex items-center gap-2.5"
              >
                <div className="w-8 h-8 rounded-xl bg-blue-500/10 text-blue-500 flex items-center justify-center shrink-0">
                  <FileCheck className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h4 className="text-xs font-bold text-zinc-900 dark:text-zinc-100 truncate">
                    Klaim Kantor
                  </h4>
                </div>
              </button>

              {/* Kalender Arus Kas */}
              <button
                onClick={() => onNavigate && onNavigate('calendar')}
                className="p-3 rounded-2xl bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200/80 dark:border-zinc-800 text-left hover:border-emerald-500 active:scale-95 transition-all flex items-center gap-2.5"
              >
                <div className="w-8 h-8 rounded-xl bg-teal-500/10 text-teal-500 flex items-center justify-center shrink-0">
                  <Calendar className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h4 className="text-xs font-bold text-zinc-900 dark:text-zinc-100 truncate">
                    Kalender Kas
                  </h4>
                </div>
              </button>

              {/* Split Bill */}
              <button
                onClick={() => onNavigate && onNavigate('splitbill')}
                className="p-3 rounded-2xl bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200/80 dark:border-zinc-800 text-left hover:border-emerald-500 active:scale-95 transition-all flex items-center gap-2.5"
              >
                <div className="w-8 h-8 rounded-xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center shrink-0">
                  <Users className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h4 className="text-xs font-bold text-zinc-900 dark:text-zinc-100 truncate">
                    Split Bill
                  </h4>
                </div>
              </button>

              {/* Daftar Belanja */}
              <button
                onClick={() => onNavigate && onNavigate('shopping')}
                className="p-3 rounded-2xl bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200/80 dark:border-zinc-800 text-left hover:border-emerald-500 active:scale-95 transition-all flex items-center gap-2.5"
              >
                <div className="w-8 h-8 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center shrink-0">
                  <ShoppingBag className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h4 className="text-xs font-bold text-zinc-900 dark:text-zinc-100 truncate">
                    Daftar Belanja
                  </h4>
                </div>
              </button>

              {/* Portofolio Investasi */}
              <button
                onClick={() => onNavigate && onNavigate('investments')}
                className="p-3 rounded-2xl bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200/80 dark:border-zinc-800 text-left hover:border-emerald-500 active:scale-95 transition-all flex items-center gap-2.5"
              >
                <div className="w-8 h-8 rounded-xl bg-purple-500/10 text-purple-500 flex items-center justify-center shrink-0">
                  <TrendingUp className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h4 className="text-xs font-bold text-zinc-900 dark:text-zinc-100 truncate">
                    Portofolio Aset
                  </h4>
                </div>
              </button>

              {/* Aura AI Advisor */}
              <button
                onClick={() => onNavigate && onNavigate('advisor')}
                className="p-3 rounded-2xl bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200/80 dark:border-zinc-800 text-left hover:border-emerald-500 active:scale-95 transition-all flex items-center gap-2.5"
              >
                <div className="w-8 h-8 rounded-xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center shrink-0">
                  <Bot className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h4 className="text-xs font-bold text-zinc-900 dark:text-zinc-100 truncate">
                    AI Advisor
                  </h4>
                </div>
              </button>

              {/* Kalkulator Valas / Kurs */}
              {onOpenCurrencyConverter && (
                <button
                  onClick={onOpenCurrencyConverter}
                  className="p-3 rounded-2xl bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200/80 dark:border-zinc-800 text-left hover:border-emerald-500 active:scale-95 transition-all flex items-center gap-2.5"
                >
                  <div className="w-8 h-8 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center shrink-0">
                    <Coins className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-xs font-bold text-zinc-900 dark:text-zinc-100 truncate">
                      Kurs Valas
                    </h4>
                  </div>
                </button>
              )}

              {/* Badges / Pencapaian */}
              {onOpenBadges && (
                <button
                  onClick={onOpenBadges}
                  className="p-3 rounded-2xl bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200/80 dark:border-zinc-800 text-left hover:border-emerald-500 active:scale-95 transition-all flex items-center gap-2.5"
                >
                  <div className="w-8 h-8 rounded-xl bg-yellow-500/10 text-yellow-500 flex items-center justify-center shrink-0">
                    <Trophy className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-xs font-bold text-zinc-900 dark:text-zinc-100 truncate">
                      Pencapaian
                    </h4>
                  </div>
                </button>
              )}

              {/* Preset Persona */}
              {onOpenPersonas && (
                <button
                  onClick={onOpenPersonas}
                  className="p-3 rounded-2xl bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200/80 dark:border-zinc-800 text-left hover:border-emerald-500 active:scale-95 transition-all flex items-center gap-2.5"
                >
                  <div className="w-8 h-8 rounded-xl bg-purple-500/10 text-purple-500 flex items-center justify-center shrink-0">
                    <UserCircle2 className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-xs font-bold text-zinc-900 dark:text-zinc-100 truncate">
                      Persona
                    </h4>
                  </div>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* SECTION 5: PROFIL & TAMPILAN */}
      {activeSection === 'profile' && (
        <div className="space-y-3">
          {/* Theme Selector */}
          <div className="p-4 card">
            <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100 mb-2">
              Tema Tampilan
            </h3>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'dark', label: 'Dark iOS', icon: '🌙' },
                { id: 'oled', label: 'Midnight OLED', icon: '🖤' },
                { id: 'light', label: 'Cupertino Light', icon: '☀️' },
              ].map(t => (
                <button
                  key={t.id}
                  onClick={() => setAppTheme(t.id as any)}
                  className={`min-h-[44px] py-2 px-2 rounded-2xl text-xs font-bold border transition-all flex flex-col items-center justify-center ${
                    appTheme === t.id
                      ? 'border-emerald-500 bg-emerald-500/10 text-emerald-500'
                      : 'border-zinc-200 dark:border-zinc-800 text-zinc-500'
                  }`}
                >
                  <span className="text-base mb-0.5">{t.icon}</span>
                  <span>{t.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="p-4 card">
            <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100 mb-3">
              Ubah Profil Pengguna
            </h3>

            <form onSubmit={handleSaveProfile} className="space-y-3.5">
              <div>
                <label className="text-[11px] font-semibold text-zinc-400 block mb-1">
                  Nama Panggilan
                </label>
                <input
                  type="text"
                  value={profileName}
                  onChange={e => setProfileName(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-zinc-100 dark:bg-zinc-800 text-[16px] sm:text-xs text-zinc-900 dark:text-zinc-100 font-bold focus:outline-none"
                />
              </div>

              <div>
                <label className="text-[11px] font-semibold text-zinc-400 block mb-1">
                  Status Finansial
                </label>
                <input
                  type="text"
                  value={profileTitle}
                  onChange={e => setProfileTitle(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-zinc-100 dark:bg-zinc-800 text-[16px] sm:text-xs text-zinc-900 dark:text-zinc-100 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="w-full min-h-[44px] py-2.5 rounded-2xl bg-emerald-500 text-white font-bold text-xs active:scale-95 transition-all shadow-md"
              >
                Simpan Profil
              </button>
            </form>
          </div>
        </div>
      )}

      {/* SECTION 6: KEAMANAN & PIN */}
      {activeSection === 'security' && (
        <div className="space-y-3">
          <div className="p-4 card">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Shield className="w-5 h-5 text-emerald-500" />
                <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                  Kunci Aplikasi (PIN 4-Digit)
                </h3>
              </div>

              <button
                onClick={togglePinLock}
                className={`min-w-[48px] h-7 rounded-full p-1 transition-colors ${
                  pinLockEnabled ? 'bg-emerald-500' : 'bg-zinc-300 dark:bg-zinc-700'
                }`}
              >
                <div
                  className={`w-5 h-5 rounded-full bg-white transition-transform ${
                    pinLockEnabled ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {pinLockEnabled && (
              <form onSubmit={handleSavePin} className="mt-4 pt-3 border-t border-zinc-100 dark:border-zinc-800 space-y-3">
                <label className="text-[11px] font-semibold text-zinc-400 block">
                  Ubah 4 Digit PIN Keamanan
                </label>
                <div className="flex gap-2">
                  <input
                    type="password"
                    maxLength={4}
                    inputMode="numeric"
                    placeholder="••••"
                    value={newPin}
                    onChange={e => setNewPin(e.target.value.replace(/\D/g, ''))}
                    className="flex-1 min-h-[44px] px-3.5 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-800 text-center text-lg font-bold tracking-widest text-zinc-900 dark:text-zinc-100 focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="min-h-[44px] px-4 rounded-xl bg-emerald-500 text-white font-bold text-xs active:scale-95 transition-all"
                  >
                    Set PIN
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* ADD NEW CATEGORY MODAL (BATCH 65) */}
      {isAddingCategory && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="fixed inset-0" onClick={() => setIsAddingCategory(false)} />
          <div className="relative w-full max-w-lg bg-white dark:bg-zinc-900 rounded-t-[32px] p-5 shadow-ios-elevated z-10 border-t border-zinc-200 dark:border-zinc-800">
            <div className="w-12 h-1.5 bg-zinc-300 dark:bg-zinc-700 rounded-full mx-auto mb-4" />
            <div className="flex items-center gap-3 mb-3">
              <div
                className="w-11 h-11 rounded-2xl flex items-center justify-center text-white shadow-sm shrink-0"
                style={{ backgroundColor: catColor }}
              >
                <DynamicIcon name={catIcon} className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-100">
                  Tambah {categoryTypeFilter === 'income' ? 'Sumber Pendapatan' : 'Kategori Pengeluaran'}
                </h3>
                <p className="text-[11px] text-zinc-400">
                  Kustomisasi nama, warna, dan ikon kategori barumu
                </p>
              </div>
            </div>

            <form onSubmit={handleCreateCategorySubmit} className="space-y-3.5">
              <div>
                <label className="text-[11px] font-semibold text-zinc-400 block mb-1">
                  Nama Kategori / Sumber
                </label>
                <input
                  type="text"
                  required
                  placeholder={
                    categoryTypeFilter === 'income'
                      ? 'e.g. Toko Online, Dividen, Bonus'
                      : 'e.g. Langganan Streaming, Olahraga, Kucing'
                  }
                  value={catName}
                  onChange={e => setCatName(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-zinc-100 dark:bg-zinc-800 text-[16px] sm:text-sm font-bold text-zinc-900 dark:text-zinc-100 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-[11px] font-semibold text-zinc-400 block mb-1">
                  Pilih Warna Ikon
                </label>
                <div className="flex gap-2 flex-wrap">
                  {colorPalette.map(c => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setCatColor(c)}
                      className={`w-8 h-8 rounded-full transition-transform active:scale-90 ${
                        catColor === c ? 'ring-2 ring-emerald-500 scale-110' : ''
                      }`}
                      style={{ backgroundColor: c }}
                    />
                  ))}
                </div>
              </div>

              <div>
                <label className="text-[11px] font-semibold text-zinc-400 block mb-1">
                  Pilih Ikon
                </label>
                <div className="flex gap-2 flex-wrap max-h-28 overflow-y-auto p-1">
                  {iconPalette.map(ic => (
                    <button
                      key={ic}
                      type="button"
                      onClick={() => setCatIcon(ic)}
                      className={`p-2 rounded-xl border flex items-center justify-center transition-all ${
                        catIcon === ic
                          ? 'border-emerald-500 bg-emerald-500/10 text-emerald-500'
                          : 'border-zinc-200 dark:border-zinc-800 text-zinc-500'
                      }`}
                    >
                      <DynamicIcon name={ic} className="w-5 h-5" />
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-2 flex gap-2">
                <button
                  type="submit"
                  className="flex-1 min-h-[48px] py-3 rounded-2xl bg-emerald-500 text-white font-bold text-xs active:scale-95 transition-all shadow-md"
                >
                  Tambah Kategori
                </button>
                <button
                  type="button"
                  onClick={() => setIsAddingCategory(false)}
                  className="min-h-[48px] py-3 px-4 rounded-2xl bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 font-semibold text-xs active:scale-95"
                >
                  Batal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT CATEGORY MODAL */}
      {editingCategory && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="fixed inset-0" onClick={() => setEditingCategory(null)} />
          <div className="relative w-full max-w-lg bg-white dark:bg-zinc-900 rounded-t-[32px] p-5 shadow-ios-elevated z-10 border-t border-zinc-200 dark:border-zinc-800">
            <div className="w-12 h-1.5 bg-zinc-300 dark:bg-zinc-700 rounded-full mx-auto mb-4" />
            <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-100 mb-3">
              Edit Kategori: {editingCategory.name}
            </h3>

            <form onSubmit={handleSaveCategory} className="space-y-3.5">
              <div>
                <label className="text-[11px] font-semibold text-zinc-400 block mb-1">
                  Nama Kategori / Sumber
                </label>
                <input
                  type="text"
                  required
                  value={catName}
                  onChange={e => setCatName(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-zinc-100 dark:bg-zinc-800 text-[16px] sm:text-sm font-bold text-zinc-900 dark:text-zinc-100 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-[11px] font-semibold text-zinc-400 block mb-1">
                  Pilih Warna Ikon
                </label>
                <div className="flex gap-2 flex-wrap">
                  {colorPalette.map(c => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setCatColor(c)}
                      className={`w-8 h-8 rounded-full transition-transform active:scale-90 ${
                        catColor === c ? 'ring-2 ring-emerald-500 scale-110' : ''
                      }`}
                      style={{ backgroundColor: c }}
                    />
                  ))}
                </div>
              </div>

              <div>
                <label className="text-[11px] font-semibold text-zinc-400 block mb-1">
                  Pilih Ikon
                </label>
                <div className="flex gap-2 flex-wrap max-h-28 overflow-y-auto p-1">
                  {iconPalette.map(ic => (
                    <button
                      key={ic}
                      type="button"
                      onClick={() => setCatIcon(ic)}
                      className={`p-2 rounded-xl border flex items-center justify-center transition-all ${
                        catIcon === ic
                          ? 'border-emerald-500 bg-emerald-500/10 text-emerald-500'
                          : 'border-zinc-200 dark:border-zinc-800 text-zinc-500'
                      }`}
                    >
                      <DynamicIcon name={ic} className="w-5 h-5" />
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-2 flex gap-2">
                <button
                  type="submit"
                  className="flex-1 min-h-[48px] py-3 rounded-2xl bg-emerald-500 text-white font-bold text-xs active:scale-95 transition-all shadow-md"
                >
                  Simpan Perubahan
                </button>
                <button
                  type="button"
                  onClick={() => setEditingCategory(null)}
                  className="min-h-[48px] py-3 px-4 rounded-2xl bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 font-semibold text-xs active:scale-95"
                >
                  Batal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT WALLET MODAL */}
      {editingWallet && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="fixed inset-0" onClick={() => setEditingWallet(null)} />
          <div className="relative w-full max-w-lg bg-white dark:bg-zinc-900 rounded-t-[32px] p-5 shadow-ios-elevated z-10 border-t border-zinc-200 dark:border-zinc-800">
            <div className="w-12 h-1.5 bg-zinc-300 dark:bg-zinc-700 rounded-full mx-auto mb-4" />
            <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-100 mb-3">
              Edit Dompet: {editingWallet.name}
            </h3>

            <form onSubmit={handleSaveWallet} className="space-y-3.5">
              <div>
                <label className="text-[11px] font-semibold text-zinc-400 block mb-1">
                  Nama Dompet / Bank
                </label>
                <input
                  type="text"
                  required
                  value={walName}
                  onChange={e => setWalName(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-zinc-100 dark:bg-zinc-800 text-[16px] sm:text-sm font-bold text-zinc-900 dark:text-zinc-100 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-[11px] font-semibold text-zinc-400 block mb-1">
                  Keterangan / Nomor Akun
                </label>
                <input
                  type="text"
                  value={walNumber}
                  onChange={e => setWalNumber(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-zinc-100 dark:bg-zinc-800 text-[16px] sm:text-xs text-zinc-900 dark:text-zinc-100 focus:outline-none"
                />
              </div>

              <div className="pt-2 flex gap-2">
                <button
                  type="submit"
                  className="flex-1 min-h-[48px] py-3 rounded-2xl bg-emerald-500 text-white font-bold text-xs active:scale-95 transition-all shadow-md"
                >
                  Simpan Perubahan
                </button>
                <button
                  type="button"
                  onClick={() => setEditingWallet(null)}
                  className="min-h-[48px] py-3 px-4 rounded-2xl bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 font-semibold text-xs active:scale-95"
                >
                  Batal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
