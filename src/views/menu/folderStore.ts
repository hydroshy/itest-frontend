import { ref, computed, watch } from 'vue';

type FolderStorage = Pick<globalThis.Storage, 'getItem' | 'setItem' | 'removeItem'>;

export const FOLDER_STORAGE_KEY = 'itest.menu.folders';
export const SELECTION_STORAGE_KEY = 'itest.menu.folders.selected';

export interface MenuFolder {
  id: string;
  name: string;
  createdAt: number;
  viewPermission?: string;
}

/** Mỗi folder có đúng một view-permission; key do shell sinh, admin chỉ bật/tắt gán. */
export function folderViewPermission(folderId: string): string {
  return `menu:folder:${folderId}:view`;
}

/** Fail-closed: thiếu permission hoặc không có viewPermission thì user thường không thấy. */
export function canViewFolder(folder: MenuFolder, isAdmin: boolean, permissions: string[]): boolean {
  if (isAdmin || permissions.includes('*')) return true;
  if (!folder.viewPermission) return false;
  return permissions.includes(folder.viewPermission);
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
      ? parsed.folders
          .filter((f: any) => f && typeof f.id === 'string' && typeof f.name === 'string')
          .map((f: any) => ({
            id: f.id,
            name: f.name,
            createdAt: typeof f.createdAt === 'number' ? f.createdAt : 0,
            ...(typeof f.viewPermission === 'string' && f.viewPermission ? { viewPermission: f.viewPermission } : {}),
          }))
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

export function createFolderSelection(storage: FolderStorage, userId: string) {
  const key = `${SELECTION_STORAGE_KEY}:${userId || 'anonymous'}`;
  let initial: string | null = null;
  try {
    initial = storage.getItem(key);
  } catch {
    initial = null;
  }
  const selection = ref<string | null>(initial);
  watch(selection, (val) => {
    try {
      if (val) storage.setItem(key, val);
      else storage.removeItem(key);
    } catch {
      // giữ in-memory khi storage không khả dụng
    }
  }, { flush: 'sync' });
  return selection;
}

const contextCache = new Map<string, ReturnType<typeof buildContext>>();

function buildContext(storage: FolderStorage, userId: string) {
  const selection = createFolderSelection(storage, userId);
  const store = createMenuFolderStore(storage, userId, selection);
  return { store, selection };
}

/** Dùng chung một instance store + selection cho mọi view trong cùng browser tab. */
export function getMenuFolderContext(storage: FolderStorage, userId: string) {
  const key = userId || 'anonymous';
  if (!contextCache.has(key)) contextCache.set(key, buildContext(storage, key));
  return contextCache.get(key)!;
}

export function createMenuFolderStore(storage: FolderStorage, userId: string, selection?: ReturnType<typeof createFolderSelection>) {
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

  function setViewPermission(id: string, permission: string | null) {
    const folder = state.value.folders.find((f) => f.id === id);
    if (!folder) return;
    if (permission && permission.trim()) folder.viewPermission = permission.trim();
    else delete folder.viewPermission;
    persist();
  }

  function removeFolder(id: string) {
    state.value.folders = state.value.folders.filter((f) => f.id !== id);
    for (const cardId of Object.keys(state.value.cardFolderIds)) {
      if (state.value.cardFolderIds[cardId] === id) delete state.value.cardFolderIds[cardId];
    }
    if (selection?.value === id) selection.value = null;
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

  return { folders, createFolder, renameFolder, removeFolder, setViewPermission, assignCard, cardFolderId, cardsInFolder };
}
