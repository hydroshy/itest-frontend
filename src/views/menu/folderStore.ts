import { ref, computed } from 'vue';

type FolderStorage = Pick<globalThis.Storage, 'getItem' | 'setItem'>;

export const FOLDER_STORAGE_KEY = 'itest.menu.folders';

export interface MenuFolder {
  id: string;
  name: string;
  createdAt: number;
}

interface FolderState {
  folders: MenuFolder[];
  cardFolderIds: Record<string, string>;
}

function emptyState(): FolderState {
  return { folders: [], cardFolderIds: {} };
}

function readState(storage: FolderStorage, key: string): FolderState {
  try {
    const raw = storage.getItem(key);
    if (!raw) return emptyState();
    const parsed = JSON.parse(raw);
    const folders = Array.isArray(parsed?.folders)
      ? parsed.folders.filter((f: any) => f && typeof f.id === 'string' && typeof f.name === 'string')
      : [];
    const cardFolderIds =
      parsed?.cardFolderIds && typeof parsed.cardFolderIds === 'object' && !Array.isArray(parsed.cardFolderIds)
        ? parsed.cardFolderIds
        : {};
    return { folders, cardFolderIds };
  } catch {
    return emptyState();
  }
}

export function createMenuFolderStore(storage: FolderStorage, userId: string) {
  const key = `${FOLDER_STORAGE_KEY}:${userId || 'anonymous'}`;
  const state = ref<FolderState>(readState(storage, key));

  function persist() {
    try {
      storage.setItem(key, JSON.stringify(state.value));
    } catch {
      // Quota exceeded / private mode: giữ state in-memory, không crash launcher.
    }
  }

  const folders = computed(() => state.value.folders);

  function createFolder(name: string): MenuFolder {
    const trimmed = String(name || '').trim();
    if (!trimmed) throw new Error('Tên folder không được rỗng');
    const folder: MenuFolder = {
      id: `f-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      name: trimmed,
      createdAt: Date.now(),
    };
    state.value.folders.push(folder);
    persist();
    return folder;
  }

  function renameFolder(id: string, name: string) {
    const trimmed = String(name || '').trim();
    if (!trimmed) throw new Error('Tên folder không được rỗng');
    const folder = state.value.folders.find((f) => f.id === id);
    if (!folder) return;
    folder.name = trimmed;
    persist();
  }

  function removeFolder(id: string) {
    state.value.folders = state.value.folders.filter((f) => f.id !== id);
    for (const cardId of Object.keys(state.value.cardFolderIds)) {
      if (state.value.cardFolderIds[cardId] === id) delete state.value.cardFolderIds[cardId];
    }
    persist();
  }

  function assignCard(cardId: string, folderId: string | null) {
    if (!folderId) {
      delete state.value.cardFolderIds[cardId];
    } else {
      if (!state.value.folders.some((f) => f.id === folderId)) return;
      state.value.cardFolderIds[cardId] = folderId;
    }
    persist();
  }

  function cardFolderId(cardId: string): string | null {
    return state.value.cardFolderIds[cardId] || null;
  }

  function cardsInFolder(folderId: string): string[] {
    return Object.keys(state.value.cardFolderIds).filter((id) => state.value.cardFolderIds[id] === folderId);
  }

  return { folders, createFolder, renameFolder, removeFolder, assignCard, cardFolderId, cardsInFolder };
}
