<template>
  <div class="space-y-5">
    <!-- Folder selector + admin actions -->
    <div class="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 p-5 rounded-2xl bg-[var(--owl-bg-card)] border border-[var(--owl-border)]">
      <div class="flex flex-col sm:flex-row sm:items-center gap-3 w-full md:w-auto">
        <label for="folder-select" class="text-xs font-bold uppercase tracking-wider text-[var(--owl-text-secondary)] font-display shrink-0">
          Chọn folder để xem:
        </label>
        <select
          id="folder-select"
          :value="selection || ''"
          class="select select-sm h-10 rounded-xl bg-[var(--owl-bg-surface)] border-[var(--owl-border)] text-xs font-bold text-[var(--owl-text-primary)] focus:border-blue-500 w-full sm:w-64 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-500"
          @change="onSelect(($event.target as HTMLSelectElement).value)"
        >
          <option value="">Tất cả phân hệ</option>
          <option v-for="folder in store.folders.value" :key="folder.id" :value="folder.id">{{ folder.name }}</option>
        </select>
      </div>

      <div v-if="isAdmin" class="flex items-center gap-2">
        <button
          type="button"
          class="btn btn-sm h-10 px-4 rounded-xl bg-[var(--owl-bg-surface)] hover:bg-[var(--owl-bg-card-hover)] border border-[var(--owl-border)] text-[var(--owl-text-primary)] text-xs font-bold flex items-center gap-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-500"
          @click="openFolderDialog()"
        >
          <font-awesome-icon :icon="['fas', 'folder-plus']" class="text-blue-500" />
          Tạo folder
        </button>
      </div>
    </div>

    <!-- Empty state when no folders -->
    <div
      v-if="store.folders.value.length === 0"
      class="text-center py-12 px-4 border border-dashed border-[var(--owl-border)] rounded-2xl bg-[var(--owl-bg-card)]/50"
    >
      <font-awesome-icon :icon="['fas', 'folder-open']" class="text-2xl text-blue-500 mb-3" />
      <h3 class="text-sm font-bold text-[var(--owl-text-primary)] font-display">Chưa có folder nào</h3>
      <p class="text-xs text-[var(--owl-text-secondary)] mt-1">
        Tạo folder để nhóm các thẻ launcher theo ý admin.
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
            class="flex items-center gap-2 text-left text-sm font-bold font-display text-[var(--owl-text-primary)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-500 rounded-lg"
            :aria-expanded="expanded[folder.id] !== false"
            :aria-controls="`dash-folder-${folder.id}`"
            @click="toggle(folder.id)"
          >
            <font-awesome-icon :icon="['fas', expanded[folder.id] !== false ? 'chevron-down' : 'chevron-right']" class="text-[var(--owl-text-muted)]" />
            <span>{{ folder.name }}</span>
            <span class="text-[10px] font-mono font-semibold text-[var(--owl-text-secondary)]">({{ store.cardsInFolder(folder.id).length }})</span>
          </button>

          <div v-if="isAdmin" class="flex items-center gap-1">
            <button
              type="button"
              class="btn btn-xs h-7 px-2 rounded-lg border border-[var(--owl-border)] text-[var(--owl-text-secondary)] hover:text-blue-500 font-bold focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-500"
              :aria-label="`Đổi tên folder ${folder.name}`"
              @click="openFolderDialog(folder)"
            >
              <font-awesome-icon :icon="['fas', 'pen']" />
            </button>
            <button
              v-if="confirmDeleteId !== folder.id"
              type="button"
              class="btn btn-xs h-7 px-2 rounded-lg border border-[var(--owl-border)] text-[var(--owl-text-secondary)] hover:text-red-500 font-bold focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-500"
              :aria-label="`Xoá folder ${folder.name}`"
              @click="confirmDeleteId = folder.id"
            >
              <font-awesome-icon :icon="['fas', 'trash']" />
            </button>
            <button
              v-else
              type="button"
              class="btn btn-xs h-7 px-3 rounded-lg bg-red-600 text-white font-bold"
              :aria-label="`Xác nhận xoá folder ${folder.name}`"
              @click="removeFolder(folder)"
            >Xác nhận</button>
          </div>
        </div>

        <div v-show="expanded[folder.id] !== false" :id="`dash-folder-${folder.id}`" class="px-4 pb-4">
          <p v-if="store.cardsInFolder(folder.id).length === 0" class="text-xs text-[var(--owl-text-secondary)] py-2">
            Chưa có thẻ nào. Chọn thẻ bên dưới để gán vào folder này.
          </p>
          <div v-else class="flex flex-wrap gap-2">
            <span
              v-for="cardId in store.cardsInFolder(folder.id)"
              :key="cardId"
              class="inline-flex items-center gap-2 text-xs font-semibold px-3 py-1.5 rounded-lg bg-blue-600/10 border border-blue-500/25 text-[var(--owl-text-primary)]"
            >
              {{ cardTitle(cardId) }}
              <button
                v-if="isAdmin"
                type="button"
                class="text-[var(--owl-text-muted)] hover:text-red-500"
                :aria-label="`Bỏ ${cardTitle(cardId)} khỏi folder`"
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
        <h3 class="text-sm font-bold font-display text-[var(--owl-text-primary)] mb-3">Gán thẻ vào folder</h3>
        <div v-if="loading" class="text-xs text-[var(--owl-text-secondary)]">Đang tải danh sách thẻ...</div>
        <div v-else-if="cards.length === 0" class="text-xs text-[var(--owl-text-secondary)]">Không có thẻ nào để gán.</div>
        <div v-else class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
          <label
            v-for="card in cards"
            :key="card.id"
            class="flex items-center gap-2.5 px-3 py-2 rounded-xl border border-[var(--owl-border)] text-xs font-semibold text-[var(--owl-text-primary)] cursor-pointer focus-within:outline focus-within:outline-2 focus-within:outline-blue-500"
          >
            <font-awesome-icon :icon="['fas', 'folder-plus']" class="text-blue-500 shrink-0" />
            <span class="truncate flex-1">{{ card.title }}</span>
            <select
              class="select select-xs h-7 max-w-[140px] rounded-lg bg-[var(--owl-bg-surface)] border-[var(--owl-border)] text-[11px] font-bold text-[var(--owl-text-primary)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-500"
              :aria-label="`Folder của ${card.title}`"
              :value="store.cardFolderId(card.id) || ''"
              @change="store.assignCard(card.id, ($event.target as HTMLSelectElement).value || null)"
            >
              <option value="">Chưa gán</option>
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
          <button type="submit" class="text-[var(--owl-text-muted)] hover:text-[var(--owl-text-primary)] text-sm" aria-label="Đóng">✕</button>
        </form>
        <h3 class="text-base font-bold font-display mb-3">{{ editingId ? 'Đổi tên folder' : 'Tạo folder mới' }}</h3>
        <form @submit.prevent="submitFolder">
          <label for="dash-folder-name" class="block text-xs font-semibold text-[var(--owl-text-secondary)] mb-1">Tên folder</label>
          <input
            id="dash-folder-name"
            v-model="folderName"
            type="text"
            required
            maxlength="80"
            autofocus
            placeholder="Ví dụ: Thiết bị đang đo"
            class="w-full h-10 px-3 rounded-xl border border-[var(--owl-border)] bg-[var(--owl-bg-card)] text-sm text-[var(--owl-text-primary)] focus:border-blue-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-500"
          />
          <div class="flex justify-end gap-2 mt-4">
            <button type="button" class="btn btn-xs h-9 px-4 rounded-lg border border-[var(--owl-border)] font-bold text-[var(--owl-text-secondary)]" @click="folderDialogRef?.close()">Huỷ</button>
            <button type="submit" class="btn btn-xs h-9 px-4 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold">Lưu</button>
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
import { getMenuFolderContext, type MenuFolder } from '../../menu/folderStore';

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

function removeFolder(folder: MenuFolder) {
  store.removeFolder(folder.id);
  delete expanded.value[folder.id];
  confirmDeleteId.value = null;
}

onMounted(async () => {
  loading.value = true;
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
