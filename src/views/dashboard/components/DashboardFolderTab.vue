<template>
  <div class="space-y-5">
    <!-- Folder selector + admin actions -->
    <div class="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 p-5 rounded-2xl bg-[var(--owl-bg-card)] border border-[var(--owl-border)]">
      <div class="flex flex-col sm:flex-row sm:items-center gap-3 w-full md:w-auto">
        <label for="folder-select" class="text-xs font-bold uppercase tracking-wider text-[var(--owl-text-secondary)] font-display shrink-0">
          Select folder to view:
        </label>
        <select
          id="folder-select"
          :value="selection || ''"
          class="h-10 rounded-xl bg-[var(--owl-bg-card)] border border-[var(--owl-border)] text-xs font-bold text-[var(--owl-text-primary)] focus:border-[var(--owl-border-focus)] outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--owl-border-focus)] w-full sm:w-64 folder-native-control"
          @change="onSelect(($event.target as HTMLSelectElement).value)"
        >
          <option value="">All subsystems</option>
          <option v-for="folder in store.folders.value" :key="folder.id" :value="folder.id">{{ folder.name }}</option>
        </select>
      </div>

      <div v-if="isAdmin" class="flex items-center gap-2">
        <button
          type="button"
          class="h-10 px-4 rounded-xl bg-[var(--owl-bg-surface)] hover:bg-[var(--owl-bg-card-hover)] border border-[var(--owl-border)] text-[var(--owl-text-primary)] text-xs font-bold flex items-center gap-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--owl-border-focus)]"
          @click="openFolderDialog()"
        >
          <font-awesome-icon :icon="['fas', 'folder-plus']" class="text-[var(--owl-teal)]" />
          Create folder
        </button>
      </div>
    </div>

    <!-- Empty state when no folders -->
    <div
      v-if="store.folders.value.length === 0"
      class="text-center py-12 px-4 border border-dashed border-[var(--owl-border)] rounded-2xl bg-[var(--owl-bg-card)]/50"
    >
      <font-awesome-icon :icon="['fas', 'folder-open']" class="text-2xl text-[var(--owl-teal)] mb-3" />
      <h3 class="text-sm font-bold text-[var(--owl-text-primary)] font-display">No folders yet</h3>
      <p class="text-xs text-[var(--owl-text-secondary)] mt-1">
        Create a folder to group launcher cards.
      </p>
    </div>

    <!-- Folder rows: rename / delete / assigned cards -->
    <div v-else class="space-y-3">
      <section
        v-for="folder in store.folders.value"
        :key="folder.id"
        class="rounded-2xl border border-[var(--owl-border)] bg-[var(--owl-bg-card)] overflow-hidden"
      >
        <div class="flex items-center justify-between gap-3 px-4 py-3">
          <button
            type="button"
            class="folder-expand-btn bg-transparent flex items-center gap-2 text-left text-sm font-bold font-display text-[var(--owl-text-primary)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--owl-border-focus)] rounded-lg"
            :aria-expanded="expanded[folder.id] !== false"
            :aria-controls="`dash-folder-${folder.id}`"
            @click="toggle(folder.id)"
          >
            <font-awesome-icon :icon="['fas', expanded[folder.id] !== false ? 'chevron-down' : 'chevron-right']" class="text-[var(--owl-text-muted)]" />
            <span>{{ folder.name }}</span>
            <span class="text-[10px] font-mono font-semibold text-[var(--owl-text-secondary)]">({{ store.cardsInFolder(folder.id).length }})</span>
          </button>

          <div v-if="isAdmin" class="flex items-center gap-2">
            <label
              class="flex items-center gap-1.5 text-[11px] font-semibold text-[var(--owl-text-secondary)] cursor-pointer focus-within:outline focus-within:outline-2 focus-within:outline-[var(--owl-border-focus)] rounded px-1"
              :title="folderViewPermission(folder.id)"
            >
              <span class="folder-checkbox relative inline-flex items-center justify-center shrink-0">
                <input
                  type="checkbox"
                  class="folder-checkbox-input appearance-none w-4 h-4 rounded border border-[var(--owl-border)] bg-[var(--owl-bg-card)] cursor-pointer m-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--owl-border-focus)]"
                  :checked="folder.viewPermission === folderViewPermission(folder.id)"
                  :aria-label="`Allow viewing folder ${folder.name}`"
                  @change="toggleViewPermission(folder, ($event.target as HTMLInputElement).checked)"
                />
                <font-awesome-icon
                  :icon="['fas', 'check']"
                  class="folder-check-mark pointer-events-none absolute text-[10px] text-[var(--owl-text-bright)]"
                />
              </span>
              Visible
              <code class="hidden lg:inline font-mono text-[10px] text-[var(--owl-text-muted)]">{{ folderViewPermission(folder.id) }}</code>
            </label>
            <button
              type="button"
              class="h-7 px-2 rounded-lg bg-[var(--owl-bg-surface)] border border-[var(--owl-border)] text-[var(--owl-text-secondary)] hover:bg-[var(--owl-bg-card-hover)] hover:text-[var(--owl-text-primary)] font-bold focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--owl-border-focus)]"
              :aria-label="`Rename folder ${folder.name}`"
              @click="openFolderDialog(folder)"
            >
              <font-awesome-icon :icon="['fas', 'pen']" />
            </button>
            <button
              v-if="confirmDeleteId !== folder.id"
              type="button"
              class="h-7 px-2 rounded-lg bg-[var(--owl-bg-surface)] border border-[var(--owl-border)] text-[var(--owl-text-secondary)] hover:bg-[var(--owl-coral-dim)] hover:text-[var(--owl-coral)] font-bold focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--owl-border-focus)]"
              :aria-label="`Delete folder ${folder.name}`"
              @click="confirmDeleteId = folder.id"
            >
              <font-awesome-icon :icon="['fas', 'trash']" />
            </button>
            <button
              v-else
              type="button"
              class="h-7 px-3 rounded-lg bg-[var(--owl-coral-dim)] border border-[var(--owl-coral)] text-[var(--owl-coral)] hover:underline font-bold focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--owl-border-focus)]"
              :aria-label="`Confirm delete folder ${folder.name}`"
              @click="removeFolder(folder)"
            >Confirm</button>
          </div>
        </div>

        <div v-show="expanded[folder.id] !== false" :id="`dash-folder-${folder.id}`" class="px-4 pb-4">
          <p v-if="store.cardsInFolder(folder.id).length === 0" class="text-xs text-[var(--owl-text-secondary)] py-2">
            No cards yet. Select a card below to assign it to this folder.
          </p>
          <div v-else class="flex flex-wrap gap-2">
            <span
              v-for="cardId in store.cardsInFolder(folder.id)"
              :key="cardId"
              class="inline-flex items-center gap-2 text-xs font-semibold px-3 py-1.5 rounded-lg bg-[var(--owl-primary-soft)] border border-[var(--owl-border)] text-[var(--owl-text-primary)]"
            >
              {{ cardTitle(cardId) }}
              <button
                v-if="isAdmin"
                type="button"
                class="text-[var(--owl-text-muted)] hover:text-[var(--owl-coral)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--owl-border-focus)] rounded"
                :aria-label="`Remove ${cardTitle(cardId)} from folder`"
                @click="store.assignCard(cardId, null)"
              >
                <font-awesome-icon :icon="['fas', 'xmark']" />
              </button>
            </span>
          </div>
        </div>
      </section>

      <!-- Assignable cards -->
      <section class="rounded-2xl border border-[var(--owl-border)] bg-[var(--owl-bg-card)] p-4">
        <h3 class="text-sm font-bold font-display text-[var(--owl-text-primary)] mb-3">Assign cards to folder</h3>
        <div v-if="loading" class="text-xs text-[var(--owl-text-secondary)]">Loading cards...</div>
        <div v-else-if="cards.length === 0" class="text-xs text-[var(--owl-text-secondary)]">No cards to assign.</div>
        <div v-else class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
          <label
            v-for="card in cards"
            :key="card.id"
            class="flex items-center gap-2.5 px-3 py-2 rounded-xl border border-[var(--owl-border)] bg-[var(--owl-bg-card)] text-xs font-semibold text-[var(--owl-text-primary)] cursor-pointer focus-within:outline focus-within:outline-2 focus-within:outline-[var(--owl-border-focus)]"
          >
            <font-awesome-icon :icon="['fas', 'folder-plus']" class="text-[var(--owl-teal)] shrink-0" />
            <span class="truncate flex-1">{{ card.title }}</span>
            <select
              class="h-7 max-w-[140px] rounded-lg bg-[var(--owl-bg-surface)] border border-[var(--owl-border)] text-[11px] font-bold text-[var(--owl-text-primary)] outline-none focus:border-[var(--owl-border-focus)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--owl-border-focus)] folder-native-control"
              :aria-label="`Folder for ${card.title}`"
              :value="store.cardFolderId(card.id) || ''"
              @change="store.assignCard(card.id, ($event.target as HTMLSelectElement).value || null)"
            >
              <option value="">Unassigned</option>
              <option v-for="folder in store.folders.value" :key="folder.id" :value="folder.id">{{ folder.name }}</option>
            </select>
          </label>
        </div>
      </section>
    </div>

    <!-- Create / rename dialog -->
    <Teleport to="body">
      <dialog
        ref="folderDialogRef"
        class="w-[min(92vw,420px)] rounded-2xl border border-[var(--owl-border)] bg-[var(--owl-bg-surface)] text-[var(--owl-text-primary)] p-5 backdrop:bg-black/50"
        @close="editingId = undefined"
      >
        <form method="dialog" class="flex justify-end mb-1">
          <button type="submit" class="folder-close-btn bg-transparent text-[var(--owl-text-muted)] hover:text-[var(--owl-text-primary)] text-sm rounded focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--owl-border-focus)]" aria-label="Close">✕</button>
        </form>
        <h3 class="text-base font-bold font-display mb-3">{{ editingId ? 'Rename folder' : 'Create folder' }}</h3>
        <form @submit.prevent="submitFolder">
          <label for="dash-folder-name" class="block text-xs font-semibold text-[var(--owl-text-secondary)] mb-1">Folder name</label>
          <input
            id="dash-folder-name"
            v-model="folderName"
            type="text"
            required
            maxlength="80"
            autofocus
            placeholder="e.g. Devices under test"
            class="w-full h-10 px-3 rounded-xl border border-[var(--owl-border)] bg-[var(--owl-bg-card)] text-sm text-[var(--owl-text-primary)] placeholder:text-[var(--owl-text-muted)] outline-none focus:border-[var(--owl-border-focus)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--owl-border-focus)]"
          />
          <div class="flex justify-end gap-2 mt-4">
            <button type="button" class="h-9 px-4 rounded-lg bg-[var(--owl-bg-card)] hover:bg-[var(--owl-bg-card-hover)] border border-[var(--owl-border)] font-bold text-[var(--owl-text-secondary)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--owl-border-focus)]" @click="folderDialogRef?.close()">Cancel</button>
            <button type="submit" class="folder-primary-btn h-9 px-4 rounded-lg bg-[var(--owl-primary)] hover:bg-[var(--owl-primary-hover)] border border-[var(--owl-primary-hover)] text-[var(--owl-text-bright)] font-bold focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--owl-border-focus)]">Save</button>
          </div>
        </form>
      </dialog>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { httpClient } from '@/api/client';
import { getMenuFolderContext, folderViewPermission, type MenuFolder } from '../../menu/folderStore';

const authStore = useAuthStore();
const isAdmin = computed(() => authStore.isAdmin);
const userId = String(authStore.user?.id || authStore.user?.username || 'anonymous');
const { store, selection } = getMenuFolderContext(window.localStorage, userId);

interface CardDef { id: string; title: string }
const cards = ref<CardDef[]>([]);
const loading = ref(false);
const expanded = ref<Record<string, boolean>>({});
const confirmDeleteId = ref<string | null>(null);
const folderDialogRef = ref<HTMLDialogElement | null>(null);
const editingId = ref<string | undefined>(undefined);
const folderName = ref('');

function onSelect(value: string) {
  selection.value = value || null;
}

function toggle(id: string) {
  expanded.value[id] = expanded.value[id] === false;
}

function cardTitle(id: string) {
  return cards.value.find((c) => c.id === id)?.title || id;
}

function openFolderDialog(folder?: MenuFolder) {
  editingId.value = folder?.id;
  folderName.value = folder?.name || '';
  folderDialogRef.value?.showModal();
}

function submitFolder() {
  const name = folderName.value.trim();
  if (!name) return;
  if (editingId.value) store.renameFolder(editingId.value, name);
  else {
    const created = store.createFolder(name);
    expanded.value[created.id] = true;
  }
  folderDialogRef.value?.close();
}

function toggleViewPermission(folder: MenuFolder, enabled: boolean) {
  store.setViewPermission(folder.id, enabled ? folderViewPermission(folder.id) : null);
}

function removeFolder(folder: MenuFolder) {
  store.removeFolder(folder.id);
  delete expanded.value[folder.id];
  confirmDeleteId.value = null;
}

onMounted(async () => {
  loading.value = true;
  void store.loadFromServer();
  try {
    const res: any = await httpClient.get('/menu/my-cards');
    const list = Array.isArray(res) ? res : (res?.data || res?.items || []);
    cards.value = (Array.isArray(list) ? list : []).map((c: any) => ({
      id: c.id,
      title: c.title || c.id,
    })).filter((c: CardDef) => !!c.id);
  } catch {
    cards.value = [];
  } finally {
    loading.value = false;
  }
});
</script>

<style scoped>
/* Native dropdowns must follow iTEST dark tokens instead of daisyUI/browser defaults. */
.folder-native-control {
  color-scheme: dark;
}

.folder-native-control option {
  background-color: var(--owl-bg-card);
  color: var(--owl-text-primary);
}

/* `dialog button[type=submit]` from global base styles wins over utilities; keep primary on-theme. */
.folder-primary-btn {
  background-color: var(--owl-primary) !important;
  color: var(--owl-text-bright) !important;
  border-color: var(--owl-primary-hover) !important;
}

.folder-primary-btn:hover {
  background-color: var(--owl-primary-hover) !important;
}

/* Same global `dialog button[type=submit]` rule also hits the close button. */
.folder-close-btn {
  background-color: transparent !important;
  border-color: transparent !important;
}

.folder-expand-btn {
  background-color: transparent !important;
  border-color: transparent !important;
}

.folder-checkbox {
  color-scheme: dark;
}

.folder-checkbox-input {
  background-color: var(--owl-bg-card) !important;
  border-color: var(--owl-border) !important;
  transition: background-color 0.15s ease, border-color 0.15s ease;
}

.folder-checkbox-input:checked {
  background-color: var(--owl-primary) !important;
  border-color: var(--owl-primary-hover) !important;
}

.folder-check-mark {
  opacity: 0;
}

.folder-checkbox-input:checked + .folder-check-mark {
  opacity: 1;
}
</style>