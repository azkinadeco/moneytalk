import {
  UserProfile,
  Transaction,
  Category,
  Wallet,
  Budget,
  FinancialGoal,
  RecurringTransaction,
  DebtItem,
  InvestmentAsset,
  ShoppingItem,
} from '../types';

export interface SyncPayload {
  version: number;
  updatedAt: number;
  syncId: string;
  userProfile: UserProfile;
  transactions: Transaction[];
  categories: Category[];
  wallets: Wallet[];
  budgets: Budget[];
  goals: FinancialGoal[];
  recurring: RecurringTransaction[];
  debts: DebtItem[];
  investments: InvestmentAsset[];
  shoppingItems: ShoppingItem[];
}

export function normalizeSyncId(raw: string): string {
  return raw
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9-_]/g, '');
}

export function generateRandomSyncId(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let part1 = '';
  let part2 = '';
  for (let i = 0; i < 4; i++) {
    part1 += chars[Math.floor(Math.random() * chars.length)];
    part2 += chars[Math.floor(Math.random() * chars.length)];
  }
  return `MT-${part1}-${part2}`;
}

async function hashSyncKey(syncId: string): Promise<string> {
  const normalized = normalizeSyncId(syncId);
  const input = `moneytalk_vault_v4::${normalized}`;
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const data = new TextEncoder().encode(input);
    const hashBuf = await crypto.subtle.digest('SHA-256', data);
    const hex = Array.from(new Uint8Array(hashBuf))
      .map(b => b.toString(16).padStart(2, '0'))
      .join('');
    return hex.slice(0, 32);
  }
  // Fallback deterministic FNV-1a hex if crypto.subtle unavailable (e.g. non-HTTPS LAN)
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  const partA = (h1 >>> 0).toString(16).padStart(8, '0');
  const partB = (h2 >>> 0).toString(16).padStart(8, '0');
  return `${partA}${partB}${normalized.toLowerCase().replace(/[^a-z0-9]/g, '')}`.slice(0, 32);
}

function isValidPayload(data: unknown): data is SyncPayload {
  if (!data || typeof data !== 'object') return false;
  const obj = data as Record<string, unknown>;
  return Array.isArray(obj.transactions) && Array.isArray(obj.categories) && Array.isArray(obj.wallets);
}

async function fetchWithTimeout(url: string, options: RequestInit = {}, timeoutMs = 8000): Promise<Response> {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(id);
  }
}

/**
 * Push financial state snapshot to cloud under a deterministic Sync ID.
 * Uses JSONBlob if ID starts with JB-, otherwise uses deterministic keyed KV stores with fallback.
 */
export async function pushCloudData(syncId: string, payload: SyncPayload): Promise<{ ok: boolean; error?: string }> {
  const cleanId = normalizeSyncId(syncId);
  if (cleanId.length < 4) {
    return { ok: false, error: 'ID minimal 4 karakter' };
  }

  const body = JSON.stringify({ ...payload, syncId: cleanId });

  // 1. JSONBlob direct vault ID
  if (cleanId.startsWith('JB-')) {
    const blobId = cleanId.slice(3).toLowerCase();
    try {
      const res = await fetchWithTimeout(`https://jsonblob.com/api/jsonBlob/${blobId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body,
      });
      if (res.ok) return { ok: true };
    } catch {
      // fall through
    }
  }

  const key = await hashSyncKey(cleanId);

  // 2. Primary keyed store: textdb.dev
  try {
    const res = await fetchWithTimeout(`https://textdb.dev/api/data/mt4_${key}`, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
      body,
    });
    if (res.ok) return { ok: true };
  } catch {
    // fallback to next provider
  }

  // 3. Secondary keyed store: kvdb.io
  try {
    const res = await fetchWithTimeout(`https://kvdb.io/M7xMoneyTalkSyncV4/${key}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body,
    });
    if (res.ok) return { ok: true };
  } catch {
    // fallback exhausted
  }

  return { ok: false, error: 'Gagal terhubung ke server sinkronisasi. Data tetap aman tersimpan di HP ini.' };
}

/**
 * Pull financial state snapshot from cloud for the given Sync ID.
 * Returns { ok: true, data: null } if the ID has no cloud data yet (new ID).
 */
export async function pullCloudData(
  syncId: string
): Promise<{ ok: boolean; data: SyncPayload | null; error?: string }> {
  const cleanId = normalizeSyncId(syncId);
  if (cleanId.length < 4) {
    return { ok: false, data: null, error: 'ID minimal 4 karakter' };
  }

  // 1. JSONBlob direct vault ID
  if (cleanId.startsWith('JB-')) {
    const blobId = cleanId.slice(3).toLowerCase();
    try {
      const res = await fetchWithTimeout(`https://jsonblob.com/api/jsonBlob/${blobId}`, {
        method: 'GET',
        headers: { Accept: 'application/json' },
      });
      if (res.status === 404) return { ok: true, data: null };
      if (res.ok) {
        const parsed = await res.json();
        if (isValidPayload(parsed)) return { ok: true, data: parsed };
      }
    } catch {
      // fall through
    }
  }

  const key = await hashSyncKey(cleanId);
  let networkReachable = false;

  // 2. Primary keyed store: textdb.dev
  try {
    const res = await fetchWithTimeout(`https://textdb.dev/api/data/mt4_${key}`, {
      method: 'GET',
    });
    if (res.ok) {
      networkReachable = true;
      const text = await res.text();
      if (text && text.trim().startsWith('{')) {
        const parsed = JSON.parse(text);
        if (isValidPayload(parsed)) return { ok: true, data: parsed };
      }
    } else if (res.status === 404) {
      networkReachable = true;
    }
  } catch {
    // try secondary
  }

  // 3. Secondary keyed store: kvdb.io
  try {
    const res = await fetchWithTimeout(`https://kvdb.io/M7xMoneyTalkSyncV4/${key}`, {
      method: 'GET',
    });
    if (res.ok) {
      networkReachable = true;
      const text = await res.text();
      if (text && text.trim().startsWith('{')) {
        const parsed = JSON.parse(text);
        if (isValidPayload(parsed)) return { ok: true, data: parsed };
      }
    } else if (res.status === 404) {
      networkReachable = true;
    }
  } catch {
    // ignore
  }

  if (networkReachable) {
    return { ok: true, data: null };
  }
  return { ok: false, data: null, error: 'Tidak dapat terhubung ke server sinkronisasi.' };
}
