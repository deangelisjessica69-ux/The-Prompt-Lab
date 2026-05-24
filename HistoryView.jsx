import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

export const HISTORY_KEY = ['promptLabHistory'];
const LS_KEY = 'promptLabHistory';
const MAX_ITEMS = 20;

// ── localStorage helpers ─────────────────────────────────────────────────────

function readHistory() {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    // localStorage corrotto → reset sicuro
    try { localStorage.removeItem(LS_KEY); } catch {}
    return [];
  }
}

function writeHistory(items) {
  try {
    localStorage.setItem(LS_KEY, JSON.stringify(items));
  } catch {}
}

export function saveToHistory(entry) {
  const items = readHistory();
  const newItem = { id: Date.now().toString(), ...entry };
  const updated = [newItem, ...items].slice(0, MAX_ITEMS);
  writeHistory(updated);
  return updated;
}

export function deleteFromHistory(id) {
  const items = readHistory();
  const updated = items.filter((i) => i.id !== id);
  writeHistory(updated);
  return updated;
}

// ── React Query hooks ─────────────────────────────────────────────────────────

export function useHistory() {
  return useQuery({
    queryKey: HISTORY_KEY,
    queryFn: readHistory,
    staleTime: 0,
  });
}

export function useHistoryStats() {
  return useQuery({
    queryKey: [...HISTORY_KEY, 'stats'],
    queryFn: () => {
      const items = readHistory();
      return {
        total: items.length,
        byMode: {
          image: items.filter((i) => i.mode === 'image').length,
          video: items.filter((i) => i.mode === 'video').length,
        },
      };
    },
    staleTime: 0,
  });
}

export function useDeleteHistory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id }) => {
      deleteFromHistory(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: HISTORY_KEY });
    },
  });
}

export function useGenerate() {
  return useMutation({
    mutationFn: ({ data }) =>
      fetch('/.netlify/functions/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      }).then(async (res) => {
        if (!res.ok) {
          let err;
          try { err = await res.json(); } catch { err = {}; }
          throw new Error(err.error || `HTTP ${res.status}`);
        }
        return res.json();
      }),
  });
}
