import React, { createContext, useContext, useState, useEffect, useMemo, ReactNode } from 'react';
import { ALL_TRACKER_ITEMS, ARC_GROUPS } from '../data';
import { ChapterLoreInfo, getChapterLore } from '../data/chapterLore';
import { TrackerItem } from '../types/tracker';

const CHAPTER_EDITS_STORAGE_KEY = 'rezero_chapter_codex_edits_v1';

export interface ChapterEditsStore {
  chapterOverrides: Record<string, Partial<TrackerItem>>;
  loreOverrides: Record<string, ChapterLoreInfo>;
  customChapters: TrackerItem[];
  deletedChapterIds: string[];
}

interface ChapterDataContextType {
  chapters: TrackerItem[];
  deletedChapters: TrackerItem[];
  chapterOverrides: Record<string, Partial<TrackerItem>>;
  loreOverrides: Record<string, ChapterLoreInfo>;
  customChapters: TrackerItem[];
  deletedChapterIds: string[];
  getChapterLoreInfo: (item: TrackerItem) => ChapterLoreInfo;
  isChapterEdited: (id: string) => boolean;
  isCustomChapter: (id: string) => boolean;
  updateChapter: (
    id: string,
    itemUpdates: Partial<TrackerItem>,
    loreUpdates?: ChapterLoreInfo
  ) => void;
  addChapter: (
    newItem: Omit<TrackerItem, 'id'>,
    lore?: ChapterLoreInfo
  ) => TrackerItem;
  deleteChapter: (id: string) => void;
  restoreChapter: (id: string) => void;
  restoreAllDeleted: () => void;
  resetAllChapterEdits: () => void;
  exportChapterEdits: () => ChapterEditsStore;
  importChapterEdits: (data: Partial<ChapterEditsStore>) => void;
}

const ChapterDataContext = createContext<ChapterDataContextType | undefined>(undefined);

const EMPTY_STORE: ChapterEditsStore = {
  chapterOverrides: {},
  loreOverrides: {},
  customChapters: [],
  deletedChapterIds: [],
};

function loadStoredEdits(): ChapterEditsStore {
  try {
    const raw = localStorage.getItem(CHAPTER_EDITS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        chapterOverrides: parsed.chapterOverrides || {},
        loreOverrides: parsed.loreOverrides || {},
        customChapters: Array.isArray(parsed.customChapters) ? parsed.customChapters : [],
        deletedChapterIds: Array.isArray(parsed.deletedChapterIds) ? parsed.deletedChapterIds : [],
      };
    }
  } catch (e) {
    console.error('Failed to load chapter codex edits', e);
  }
  return EMPTY_STORE;
}

const ARC_ORDER_MAP: Record<string, number> = {};
ARC_GROUPS.forEach((arc, idx) => {
  ARC_ORDER_MAP[arc.id] = idx;
});

const BUILTIN_ID_SET = new Set(ALL_TRACKER_ITEMS.map((it) => it.id));

export const ChapterDataProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const initial = useMemo(() => loadStoredEdits(), []);

  const [chapterOverrides, setChapterOverrides] = useState<Record<string, Partial<TrackerItem>>>(
    initial.chapterOverrides
  );
  const [loreOverrides, setLoreOverrides] = useState<Record<string, ChapterLoreInfo>>(
    initial.loreOverrides
  );
  const [customChapters, setCustomChapters] = useState<TrackerItem[]>(
    initial.customChapters
  );
  const [deletedChapterIds, setDeletedChapterIds] = useState<string[]>(
    initial.deletedChapterIds
  );

  useEffect(() => {
    const store: ChapterEditsStore = {
      chapterOverrides,
      loreOverrides,
      customChapters,
      deletedChapterIds,
    };
    localStorage.setItem(CHAPTER_EDITS_STORAGE_KEY, JSON.stringify(store));
  }, [chapterOverrides, loreOverrides, customChapters, deletedChapterIds]);

  const deletedSet = useMemo(() => new Set(deletedChapterIds), [deletedChapterIds]);

  const chapters = useMemo(() => {
    const mergedBuiltIns = ALL_TRACKER_ITEMS
      .filter((item) => !deletedSet.has(item.id))
      .map((item) => {
        const override = chapterOverrides[item.id];
        return override ? { ...item, ...override, id: item.id } : item;
      });

    const activeCustom = customChapters
      .filter((item) => !deletedSet.has(item.id))
      .map((item) => {
        const override = chapterOverrides[item.id];
        return override ? { ...item, ...override, id: item.id } : item;
      });

    const combined = [...mergedBuiltIns, ...activeCustom];
    combined.sort((a, b) => {
      const arcOrderA = ARC_ORDER_MAP[a.arcId] ?? 999;
      const arcOrderB = ARC_ORDER_MAP[b.arcId] ?? 999;
      if (arcOrderA !== arcOrderB) return arcOrderA - arcOrderB;
      return (a.order ?? 0) - (b.order ?? 0);
    });
    return combined;
  }, [chapterOverrides, customChapters, deletedSet]);

  const deletedChapters = useMemo(() => {
    return ALL_TRACKER_ITEMS.filter((item) => deletedSet.has(item.id));
  }, [deletedSet]);

  const getChapterLoreInfo = (item: TrackerItem): ChapterLoreInfo => {
    if (loreOverrides[item.id]) {
      return loreOverrides[item.id];
    }
    return getChapterLore(item.id, item.title, item.arcTitle);
  };

  const isChapterEdited = (id: string): boolean => {
    return Boolean(chapterOverrides[id] || loreOverrides[id]);
  };

  const isCustomChapter = (id: string): boolean => {
    return !BUILTIN_ID_SET.has(id);
  };

  const updateChapter = (
    id: string,
    itemUpdates: Partial<TrackerItem>,
    loreUpdates?: ChapterLoreInfo
  ) => {
    if (BUILTIN_ID_SET.has(id)) {
      setChapterOverrides((prev) => ({
        ...prev,
        [id]: {
          ...(prev[id] || {}),
          ...itemUpdates,
        },
      }));
    } else {
      setCustomChapters((prev) =>
        prev.map((ch) => (ch.id === id ? { ...ch, ...itemUpdates, id } : ch))
      );
    }

    if (loreUpdates) {
      setLoreOverrides((prev) => ({
        ...prev,
        [id]: loreUpdates,
      }));
    }
  };

  const addChapter = (
    newItem: Omit<TrackerItem, 'id'>,
    lore?: ChapterLoreInfo
  ): TrackerItem => {
    const id = `custom-ch-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const created: TrackerItem = {
      ...newItem,
      id,
    };
    setCustomChapters((prev) => [...prev, created]);

    if (lore) {
      setLoreOverrides((prev) => ({
        ...prev,
        [id]: lore,
      }));
    }

    return created;
  };

  const deleteChapter = (id: string) => {
    if (BUILTIN_ID_SET.has(id)) {
      setDeletedChapterIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
    } else {
      setCustomChapters((prev) => prev.filter((ch) => ch.id !== id));
      setChapterOverrides((prev) => {
        const next = { ...prev };
        delete next[id];
        return next;
      });
      setLoreOverrides((prev) => {
        const next = { ...prev };
        delete next[id];
        return next;
      });
    }
  };

  const restoreChapter = (id: string) => {
    setDeletedChapterIds((prev) => prev.filter((dId) => dId !== id));
    setChapterOverrides((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
    setLoreOverrides((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
  };

  const restoreAllDeleted = () => {
    setDeletedChapterIds([]);
  };

  const resetAllChapterEdits = () => {
    setChapterOverrides({});
    setLoreOverrides({});
    setCustomChapters([]);
    setDeletedChapterIds([]);
  };

  const exportChapterEdits = (): ChapterEditsStore => ({
    chapterOverrides,
    loreOverrides,
    customChapters,
    deletedChapterIds,
  });

  const importChapterEdits = (data: Partial<ChapterEditsStore>) => {
    setChapterOverrides(data.chapterOverrides || {});
    setLoreOverrides(data.loreOverrides || {});
    setCustomChapters(Array.isArray(data.customChapters) ? data.customChapters : []);
    setDeletedChapterIds(Array.isArray(data.deletedChapterIds) ? data.deletedChapterIds : []);
  };

  return (
    <ChapterDataContext.Provider
      value={{
        chapters,
        deletedChapters,
        chapterOverrides,
        loreOverrides,
        customChapters,
        deletedChapterIds,
        getChapterLoreInfo,
        isChapterEdited,
        isCustomChapter,
        updateChapter,
        addChapter,
        deleteChapter,
        restoreChapter,
        restoreAllDeleted,
        resetAllChapterEdits,
        exportChapterEdits,
        importChapterEdits,
      }}
    >
      {children}
    </ChapterDataContext.Provider>
  );
};

export function useChapterData() {
  const ctx = useContext(ChapterDataContext);
  if (!ctx) {
    throw new Error('useChapterData must be used within a ChapterDataProvider');
  }
  return ctx;
}
