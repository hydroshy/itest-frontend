<template>
  <div class="launcher-view flex-1 flex flex-col justify-between w-full max-w-[1720px] mx-auto px-3 sm:px-6 xl:px-8 py-2 select-none h-full overflow-hidden">
    <!-- Main Content Area: 4-Column x 3-Row Grid Auto-Fitted -->
    <div class="flex-1 flex flex-col justify-center w-full min-h-0 overflow-hidden py-1">
      <div v-if="isAdmin" class="flex justify-end px-3 sm:px-4 pt-1 shrink-0">
        <button
          type="button"
          class="btn btn-xs h-8 px-3 rounded-lg border border-[var(--owl-border)] bg-[var(--owl-bg-surface)] hover:border-blue-500/50 text-[var(--owl-text-primary)] text-xs font-bold flex items-center gap-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-500"
          @click="createFolderPrompt"
        >
          <font-awesome-icon :icon="['fas', 'folder-plus']" class="text-blue-500" />
          Tạo folder
        </button>
      </div>
      <div class="w-full h-full min-w-0 flex flex-col justify-center overflow-hidden">
          <!-- Loading Skeleton Grid (3 cột x 3 hàng giãn đều) -->
          <div
            v-if="loading"
            :key="'loading'"
            class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 sm:gap-8 lg:gap-10 w-full h-full auto-rows-fr max-w-[1560px] mx-auto py-3 px-2 sm:px-4"
          >
            <div
              v-for="i in cardsPerPage"
              :key="i"
              class="card bg-[var(--owl-bg-card)] border border-[var(--owl-border)] rounded-2xl p-4 flex flex-col items-center justify-center animate-pulse"
            >
              <div class="w-11 h-11 rounded-xl bg-[var(--owl-bg-surface)] mb-2"></div>
              <div class="w-2/3 h-4 rounded bg-[var(--owl-bg-surface)]"></div>
            </div>
          </div>

          <!-- Empty State -->
          <div
            v-else-if="filteredCards.length === 0"
            :key="'empty'"
            class="flex flex-col items-center justify-center p-8 text-center rounded-2xl bg-[var(--owl-bg-surface)] border border-dashed border-[var(--owl-border)] my-auto"
          >
            <div class="w-14 h-14 rounded-2xl bg-blue-600/10 border border-blue-500/20 text-blue-500 flex items-center justify-center mb-3 text-xl">
              <font-awesome-icon :icon="['fas', 'magnifying-glass']" />
            </div>
            <h3 class="text-sm font-bold font-display text-[var(--owl-text-primary)]">Không tìm thấy phân hệ phù hợp</h3>
            <p class="text-xs font-semibold text-[var(--owl-text-secondary)] mt-1 max-w-sm leading-relaxed">
              Vui lòng kiểm tra lại từ khóa tìm kiếm hoặc chuyển sang bộ lọc danh mục khác.
            </p>
            <button
              type="button"
              class="btn btn-xs mt-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white border-none font-bold text-xs px-3 py-1.5"
              @click="resetFilters"
            >
              Đặt lại bộ lọc
            </button>
          </div>

          <!-- Folder View: do admin định nghĩa; fallback flat-grid khi chưa có folder -->
          <div v-else key="folders" class="w-full h-full min-w-0 overflow-y-auto max-w-[1560px] mx-auto py-3 px-2 sm:px-4">
            <template v-if="folderStore.folders.value.length > 0">
              <section
                v-for="folder in folderStore.folders.value"
                :key="folder.id"
                class="mb-4 rounded-2xl border border-[var(--owl-border)] bg-[var(--owl-bg-surface)]"
              >
                <div class="flex items-center justify-between gap-2 px-4 py-2.5">
                  <button
                    type="button"
                    class="flex items-center gap-2 text-left text-sm font-bold font-display text-[var(--owl-text-primary)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-500 rounded-lg"
                    :aria-expanded="expandedFolders[folder.id] !== false"
                    :aria-controls="`folder-panel-${folder.id}`"
                    @click="toggleFolder(folder.id)"
                  >
                    <font-awesome-icon
                      :icon="['fas', expandedFolders[folder.id] !== false ? 'chevron-down' : 'chevron-right']"
                      class="text-[var(--owl-text-muted)]"
                    />
                    <font-awesome-icon :icon="['fas', 'folder-open']" class="text-blue-500" />
                    <span>{{ folder.name }}</span>
                    <span class="text-[10px] font-mono font-semibold text-[var(--owl-text-secondary)]">
                      ({{ cardsInFolder(folder.id).length }})
                    </span>
                  </button>

                  <div v-if="isAdmin" class="flex items-center gap-1">
                    <button
                      type="button"
                      class="btn btn-xs h-7 px-2 rounded-lg border border-[var(--owl-border)] bg-[var(--owl-bg-card)] text-[var(--owl-text-secondary)] hover:text-blue-500 text-xs font-bold"
                      :aria-label="`Đổi tên folder ${folder.name}`"
                      @click="renameFolderPrompt(folder)"
                    >
                      <font-awesome-icon :icon="['fas', 'pen']" />
                    </button>
                    <button
                      v-if="confirmDeleteId !== folder.id"
                      type="button"
                      class="btn btn-xs h-7 px-2 rounded-lg border border-[var(--owl-border)] bg-[var(--owl-bg-card)] text-[var(--owl-text-secondary)] hover:text-red-500 text-xs font-bold"
                      :aria-label="`Xoá folder ${folder.name}`"
                      @click="confirmDeleteId = folder.id"
                    >
                      <font-awesome-icon :icon="['fas', 'trash']" />
                    </button>
                    <button
                      v-else
                      type="button"
                      class="btn btn-xs h-7 px-2 rounded-lg bg-red-600 text-white font-bold"
                      :aria-label="`Xác nhận xoá folder ${folder.name}`"
                      @click="removeFolder(folder)"
                    >
                      Xác nhận
                    </button>
                  </div>
                </div>

                <div
                  v-show="expandedFolders[folder.id] !== false"
                  :id="`folder-panel-${folder.id}`"
                  class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6 px-3 pb-4"
                >
                  <MenuCardItem
                    v-for="card in cardsInFolder(folder.id)"
                    :key="card.id"
                    :card="card"
                    @navigate="navigateTo"
                    @contextmenu="handleContextMenu"
                  />
                </div>
              </section>

              <section
                v-if="uncategorizedCards.length > 0"
                class="mb-4 rounded-2xl border border-dashed border-[var(--owl-border)] bg-[var(--owl-bg-surface)]"
              >
                <div class="px-4 py-2.5 text-sm font-bold font-display text-[var(--owl-text-secondary)]">
                  Chưa phân loại ({{ uncategorizedCards.length }})
                </div>
                <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6 px-3 pb-4">
                  <MenuCardItem
                    v-for="card in uncategorizedCards"
                    :key="card.id"
                    :card="card"
                    @navigate="navigateTo"
                    @contextmenu="handleContextMenu"
                  />
                </div>
              </section>
            </template>

            <!-- Flat-grid fallback: chưa có folder nào -->
            <div
              v-else
              class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 sm:gap-8 lg:gap-10 w-full h-full auto-rows-fr"
            >
              <MenuCardItem
                v-for="card in paginatedCards"
                :key="card.id"
                :card="card"
                @navigate="navigateTo"
                @contextmenu="handleContextMenu"
              />
            </div>
          </div>
      </div>
    </div>

    <!-- Pagination Controls - Compact Bar fixed at bottom -->
    <div
      v-if="!loading && folderStore.folders.value.length === 0 && totalPages > 1"
      class="flex flex-wrap items-center justify-between gap-3 py-2 px-4 sm:px-6 bg-[var(--owl-bg-surface)] border border-[var(--owl-border)] rounded-xl shrink-0 mt-1"
    >
      <div class="text-xs font-semibold text-[var(--owl-text-secondary)]">
        Trang <span class="font-bold text-[var(--owl-text-primary)] font-mono">{{ currentPage }}</span> / {{ totalPages }}
        (Tổng số {{ filteredCards.length }} phân hệ)
      </div>

      <div class="flex items-center gap-2">
        <button
          type="button"
          class="btn btn-xs h-8 px-3 rounded-lg bg-[var(--owl-bg-card)] hover:bg-[var(--owl-bg-card-hover)] text-[var(--owl-text-primary)] border border-[var(--owl-border)] text-xs font-bold"
          :disabled="currentPage <= 1"
          @click="prevPage"
        >
          <font-awesome-icon :icon="['fas', 'chevron-left']" class="mr-1" />
          Trước
        </button>

        <div class="join bg-[var(--owl-bg-card)] rounded-lg border border-[var(--owl-border)] p-0.5">
          <button
            v-for="page in totalPages"
            :key="page"
            type="button"
            class="btn btn-xs join-item w-8 h-7 text-xs font-bold border-none transition-all"
            :class="currentPage === page ? 'bg-blue-600 text-white' : 'bg-transparent text-[var(--owl-text-secondary)] hover:text-[var(--owl-text-primary)]'"
            @click="setPage(page)"
          >
            {{ page }}
          </button>
        </div>

        <button
          type="button"
          class="btn btn-xs h-8 px-3 rounded-lg bg-[var(--owl-bg-card)] hover:bg-[var(--owl-bg-card-hover)] text-[var(--owl-text-primary)] border border-[var(--owl-border)] text-xs font-bold"
          :disabled="currentPage >= totalPages"
          @click="nextPage"
        >
          Sau
          <font-awesome-icon :icon="['fas', 'chevron-right']" class="ml-1" />
        </button>
      </div>
    </div>

    <!-- Context Menu -->
    <Teleport to="body">
      <div
        v-if="contextMenu.visible && contextMenu.card"
        class="fixed z-[9999] min-w-[210px] bg-[var(--owl-bg-surface)] border border-[var(--owl-border)] rounded-2xl shadow-xl py-1.5 px-1.5 text-[var(--owl-text-primary)] select-none animate-in fade-in zoom-in-95 duration-100"
        :style="{ top: `${contextMenu.y}px`, left: `${contextMenu.x}px` }"
        @click.stop
      >
        <div class="px-3 py-1.5 border-b border-[var(--owl-border-light)] mb-1">
          <div class="text-xs font-bold text-[var(--owl-text-primary)] truncate">{{ contextMenu.card.title }}</div>
          <div class="text-[10px] text-[var(--owl-text-muted)] truncate font-mono">{{ contextMenu.card.pluginId || contextMenu.card.category }}</div>
        </div>
        <button
          type="button"
          class="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-[var(--owl-text-primary)] hover:bg-blue-600/15 hover:text-blue-600 dark:hover:text-blue-400 rounded-lg transition-colors text-left"
          @click="openCardDetails(contextMenu.card)"
        >
          <font-awesome-icon :icon="['fas', 'circle-info']" class="text-blue-500" />
          <span>Hiển thị chi tiết</span>
        </button>
        <button
          type="button"
          class="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-[var(--owl-text-primary)] hover:bg-black/5 dark:hover:bg-white/5 rounded-lg transition-colors text-left"
          @click="navigateTo(contextMenu.card); closeContextMenu()"
        >
          <font-awesome-icon :icon="['fas', 'arrow-up-right-from-square']" class="text-[var(--owl-text-muted)]" />
          <span>Mở phân hệ</span>
        </button>
        <button
          v-if="isAdmin"
          type="button"
          class="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-[var(--owl-text-primary)] hover:bg-blue-600/15 hover:text-blue-600 dark:hover:text-blue-400 rounded-lg transition-colors text-left"
          @click="openAssignDialog(contextMenu.card)"
        >
          <font-awesome-icon :icon="['fas', 'folder-plus']" class="text-blue-500" />
          <span>Gán vào folder...</span>
        </button>
        <button
          type="button"
          class="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-[var(--owl-text-primary)] hover:bg-black/5 dark:hover:bg-white/5 rounded-lg transition-colors text-left"
          @click="openInNewTab(contextMenu.card); closeContextMenu()"
        >
          <font-awesome-icon :icon="['fas', 'layer-group']" class="text-[var(--owl-text-muted)]" />
          <span>Mở trong tab mới</span>
        </button>
      </div>
    </Teleport>

    <!-- Folder create/rename dialog -->
    <Teleport to="body">
      <dialog
        ref="folderDialogRef"
        class="w-[min(92vw,420px)] rounded-2xl border border-[var(--owl-border)] bg-[var(--owl-bg-surface)] text-[var(--owl-text-primary)] p-5 backdrop:bg-black/50"
        @close="folderDialogId = undefined"
      >
        <form method="dialog" class="flex justify-end mb-1">
          <button type="submit" class="text-[var(--owl-text-muted)] hover:text-[var(--owl-text-primary)] text-sm" aria-label="Đóng">✕</button>
        </form>
        <h3 class="text-base font-bold font-display mb-3">{{ folderDialogId ? 'Đổi tên folder' : 'Tạo folder mới' }}</h3>
        <form @submit.prevent="submitFolderDialog">
          <label class="block text-xs font-semibold text-[var(--owl-text-secondary)] mb-1" for="folder-name-input">Tên folder</label>
          <input
            id="folder-name-input"
            v-model="folderDialogName"
            type="text"
            required
            autofocus
            maxlength="80"
            class="w-full h-10 px-3 rounded-xl border border-[var(--owl-border)] bg-[var(--owl-bg-card)] text-sm text-[var(--owl-text-primary)] focus:border-blue-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-500"
            placeholder="Ví dụ: Thiết bị đang đo"
          />
          <div class="flex justify-end gap-2 mt-4">
            <button type="button" class="btn btn-xs h-9 px-4 rounded-lg border border-[var(--owl-border)] bg-[var(--owl-bg-card)] text-[var(--owl-text-secondary)] font-bold" @click="folderDialogRef?.close()">Huỷ</button>
            <button type="submit" class="btn btn-xs h-9 px-4 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold">Lưu</button>
          </div>
        </form>
      </dialog>
    </Teleport>

    <!-- Folder assignment dialog (admin only) -->
    <Teleport to="body">
      <dialog
        ref="assignDialogRef"
        class="w-[min(92vw,420px)] rounded-2xl border border-[var(--owl-border)] bg-[var(--owl-bg-surface)] text-[var(--owl-text-primary)] p-5 backdrop:bg-black/50"
        @close="assignCardId = null"
      >
        <form method="dialog" class="flex justify-end mb-1">
          <button type="submit" class="text-[var(--owl-text-muted)] hover:text-[var(--owl-text-primary)] text-sm" aria-label="Đóng">✕</button>
        </form>
        <h3 class="text-base font-bold font-display mb-1">Gán vào folder</h3>
        <p class="text-xs text-[var(--owl-text-secondary)] mb-4 truncate">{{ assigningCard?.title }}</p>

        <div v-if="folderStore.folders.value.length === 0" class="text-xs text-[var(--owl-text-secondary)] mb-3">
          Chưa có folder. Tạo folder mới trong thanh công cụ phía trên.
        </div>
        <label
          v-for="folder in folderStore.folders.value"
          :key="folder.id"
          class="flex items-center gap-2.5 py-2 text-sm cursor-pointer focus-within:outline focus-within:outline-2 focus-within:outline-blue-500 rounded-lg px-2"
        >
          <input
            type="radio"
            name="target-folder"
            :value="folder.id"
            :checked="folderStore.cardFolderId(assignCardId || '') === folder.id"
            @change="folderStore.assignCard(assignCardId || '', folder.id)"
          />
          <span>{{ folder.name }}</span>
        </label>

        <button
          v-if="assignCardId && folderStore.cardFolderId(assignCardId)"
          type="button"
          class="mt-3 btn btn-xs rounded-lg border border-[var(--owl-border)] bg-[var(--owl-bg-card)] text-[var(--owl-text-secondary)] hover:text-red-500 font-bold px-3 py-1.5 text-xs"
          @click="folderStore.assignCard(assignCardId, null)"
        >
          Bỏ khỏi folder
        </button>
      </dialog>
    </Teleport>

    <!-- Detail Modal Modular Component -->
    <MenuDetailModal
      :visible="detailModalVisible"
      :card="detailCard"
      :profiles="finalConfigProfiles"
      :loading="detailModalLoading"
      @close="detailModalVisible = false"
      @open="navigateTo(detailCard); detailModalVisible = false"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import { useCtosTransition } from '@/composables/useCtosTransition';
import { httpClient } from '@/api/client';
import MenuCardItem from './components/MenuCardItem.vue';
import MenuDetailModal from './components/MenuDetailModal.vue';
import { createMenuFolderStore, type MenuFolder } from './folderStore';

export type MenuSectionGroup = 'testing' | 'devices' | 'connectors' | 'system';

export interface MenuCardItemDef {
  id: string;
  title: string;
  description: string;
  icon?: string;
  route?: string;
  path?: string;
  pluginId?: string;
  tab?: string;
  category: 'system' | 'plugin';
  group?: MenuSectionGroup;
  order: number;
}

const router = useRouter();
const authStore = useAuthStore();

const searchQuery = ref('');
const selectedCategory = ref<'all' | MenuSectionGroup>('all');
const loading = ref(false);
const currentPage = ref(1);
const slideDirection = ref<'next' | 'prev'>('next');
const windowWidth = ref(typeof window !== 'undefined' ? window.innerWidth : 1200);

function resolveCardGroup(c: any): MenuSectionGroup {
  const id = (c.id || '').toLowerCase();
  const pluginId = (c.pluginId || '').toLowerCase();
  const route = (c.route || c.path || '').toLowerCase();

  // 1. Quản trị hệ thống
  if (c.category === 'system' || ['dashboard', 'users', 'roles', 'plugins'].includes(id) || route.startsWith('/users') || route.startsWith('/roles') || route === '/dashboard') {
    return 'system';
  }

  // 2. Kiểm thử & Đo đạc IoT (Testing Suite)
  if (
    pluginId === 'testing' ||
    pluginId === 'rd-testing' ||
    pluginId === 'device-payload' ||
    id.startsWith('testing:') ||
    id.startsWith('rd-testing:') ||
    id.startsWith('device-payload:') ||
    route.includes('/plugins/testing') ||
    route.includes('/plugins/rd-testing') ||
    route.includes('/plugins/device-payload')
  ) {
    return 'testing';
  }

  // 3. Cấu hình phần cứng & Thiết bị (Device Config)
  if (
    pluginId === 'final-config' ||
    pluginId === 'memmap-manager' ||
    id.startsWith('final-config:') ||
    id.startsWith('memmap-payload:') ||
    id.startsWith('preconfig:') ||
    route.includes('/plugins/final-config') ||
    route.includes('/plugins/memmap-manager')
  ) {
    return 'devices';
  }

  // 4. Giao tiếp, Mạng IoT & Phân loại dữ liệu (Connectors & Decoders)
  return 'connectors';
}

const defaultStaticCards: MenuCardItemDef[] = [
  {
    id: 'dashboard',
    title: 'Bảng điều khiển',
    description: 'Thống kê tổng quan hệ thống, tiện ích mở rộng và quản trị phân quyền.',
    icon: 'dashboard',
    route: '/dashboard',
    category: 'system',
    order: 1,
  },
  {
    id: 'users',
    title: 'Quản lý Tài khoản',
    description: 'Quản lý người dùng, kích hoạt tài khoản và gán vai trò truy cập.',
    icon: 'users',
    route: '/users',
    category: 'system',
    order: 2,
  },
  {
    id: 'roles',
    title: 'Phân quyền Hệ thống',
    description: 'Thiết lập nhóm vai trò và phân quyền chi tiết cho người dùng.',
    icon: 'roles',
    route: '/roles',
    category: 'system',
    order: 3,
  },
  {
    id: 'plugins',
    title: 'Quản lý Plugin',
    description: 'Xem danh sách plugin đã cài đặt, trạng thái nạp và thông số chẩn đoán.',
    icon: 'plugins',
    route: '/plugins',
    category: 'system',
    order: 4,
  },
  {
    id: 'device:manage',
    title: 'Thiết Bị (Devices)',
    description: 'Quản lý danh sách thiết bị IoT, liên kết dữ liệu Traceability (SO/WA/Item Code) và trạng thái hoạt động độc lập.',
    icon: 'microchip',
    route: '/plugins/device',
    pluginId: 'device',
    category: 'plugin',
    order: 5,
  },
  {
    id: 'final-config:tool',
    title: 'Final Config Tool',
    description: 'Nạp cấu hình thiết bị tự động qua Web Serial và kiểm thử 4 công đoạn.',
    icon: 'wrench',
    route: '/plugins/final-config?tab=tool',
    pluginId: 'final-config',
    tab: 'tool',
    category: 'plugin',
    order: 6,
  },
  {
    id: 'final-config:manager',
    title: 'Final Config Manager',
    description: 'Quản lý, tìm kiếm và tra cứu danh sách profile Final Config.',
    icon: 'file-lines',
    route: '/plugins/final-config?tab=manager',
    pluginId: 'final-config',
    tab: 'manager',
    category: 'plugin',
    order: 7,
  },
  {
    id: 'final-config:create',
    title: 'Tạo Final Config',
    description: 'Tạo mới cấu hình thiết bị từ Memmap Payload template.',
    icon: 'plus',
    route: '/plugins/final-config?tab=create',
    pluginId: 'final-config',
    tab: 'create',
    category: 'plugin',
    order: 8,
  },
  {
    id: 'device-traceability:so',
    title: 'Sales Orders & Work Orders',
    description: 'Quản lý cây đơn hàng SO, chỉ thị xuất kho WA và danh sách thiết bị.',
    icon: 'list',
    route: '/plugins/device-traceability?tab=so',
    pluginId: 'device-traceability',
    tab: 'so',
    category: 'plugin',
    order: 9,
  },
  {
    id: 'device-traceability:devices',
    title: 'Device Traceability List',
    description: 'Tra cứu danh sách thiết bị, lịch sử kiểm tra và phân bổ đơn hàng.',
    icon: 'magnifying-glass',
    route: '/plugins/device-traceability?tab=devices',
    pluginId: 'device-traceability',
    tab: 'devices',
    category: 'plugin',
    order: 10,
  },
  {
    id: 'rd-testing:main',
    title: 'RD Testing',
    description: 'Kiểm thử sản phẩm R&D linh hoạt (LoRaWAN & Sigfox, cắm cáp đọc thông tin, tự động đăng ký Network Server).',
    icon: 'microchip',
    route: '/plugins/rd-testing',
    pluginId: 'rd-testing',
    category: 'plugin',
    order: 10,
  },
  {
    id: 'device-payload:main',
    title: 'Device Payload',
    description: 'Giám sát trực tiếp dữ liệu thô hex và payload đã giải mã từ trạm testing (phân hệ độc lập).',
    icon: 'desktop',
    route: '/plugins/device-payload',
    pluginId: 'device-payload',
    category: 'plugin',
    order: 11,
  },
  {
    id: 'dis-manager:main',
    title: 'DIS Odoo Integration',
    description: 'Quản trị kết nối DIS API (Odoo), kiểm thử API Sandbox và đồng bộ Sales Orders vào iTest.',
    icon: 'truck-ramp-box',
    route: '/plugins/dis-manager',
    pluginId: 'dis-manager',
    category: 'plugin',
    order: 11,
  },
  {
    id: 'memmap-payload:main',
    title: 'Memmap Payload',
    description: 'Quản lý danh sách bản đồ bộ nhớ (Memmap) và tải lên bảng thanh ghi thiết bị.',
    icon: 'layer-group',
    route: '/plugins/memmap-manager?tab=manager',
    pluginId: 'memmap-manager',
    tab: 'manager',
    category: 'plugin',
    order: 12,
  },
  {
    id: 'decoder:scripts',
    title: 'Decoder',
    description: 'Quản lý kịch bản giải mã Uplink payload thiết bị IoT, liên kết Item Code và FW Code.',
    icon: 'file-code',
    route: '/plugins/decoder?tab=list',
    pluginId: 'decoder',
    tab: 'list',
    category: 'plugin',
    order: 13,
  },
  {
    id: 'lorawan-chirpstack:integration',
    title: 'ChirpStack',
    description: 'Giám sát trạm Gateway LoRaWAN, thiết bị Node và tích hợp ChirpStack v4.',
    icon: 'tower-broadcast',
    route: '/plugins/lorawan-chirpstack?tab=servers',
    pluginId: 'lorawan-chirpstack',
    tab: 'servers',
    category: 'plugin',
    order: 14,
  },
  {
    id: 'rd-testing:main',
    title: 'RD Testing',
    description: 'Kiểm thử sản phẩm R&D linh hoạt (LoRaWAN & Sigfox, cắm cáp đọc thông tin, tự động đăng ký Network Server).',
    icon: 'cpu',
    route: '/plugins/rd-testing',
    pluginId: 'rd-testing',
    tab: 'register',
    category: 'plugin',
    order: 14,
  },
  {
    id: 'device-payload:main',
    title: 'Device Payload',
    description: 'Giám sát trực tiếp dữ liệu thô hex và payload đã giải mã từ trạm testing (phân hệ độc lập).',
    icon: 'chart-line',
    route: '/plugins/device-payload',
    pluginId: 'device-payload',
    tab: 'live',
    category: 'plugin',
    order: 15,
  },
  {
    id: 'testing:create-device-testing',
    title: 'Create Device Testing',
    description: 'Quy trình khởi tạo thông tin thiết bị, gán cấu hình và sẵn sàng cho bài test.',
    icon: 'circle-plus',
    route: '/plugins/testing?tab=create-device-testing',
    pluginId: 'testing',
    tab: 'create-device-testing',
    category: 'plugin',
    order: 16,
  },
  {
    id: 'testing:list-device-testing',
    title: 'List Device Testing',
    description: 'Tra cứu, lọc và theo dõi trạng thái các thiết bị trong đợt kiểm tra.',
    icon: 'list-check',
    route: '/plugins/testing?tab=list-device-testing',
    pluginId: 'testing',
    tab: 'list-device-testing',
    category: 'plugin',
    order: 17,
  },
  {
    id: 'testing:list-test-batch',
    title: 'List Test Batch',
    description: 'Quản lý danh sách các lô kiểm thử (Batch) sản phẩm công nghiệp.',
    icon: 'boxes-stacked',
    route: '/plugins/testing?tab=list-test-batch',
    pluginId: 'testing',
    tab: 'list-test-batch',
    category: 'plugin',
    order: 18,
  },
  {
    id: 'testing:list-flow-simulation',
    title: 'List Flow Simulation',
    description: 'Danh mục luồng mô phỏng chu trình truyền thông và cảm biến.',
    icon: 'diagram-project',
    route: '/plugins/testing?tab=list-flow-simulation',
    pluginId: 'testing',
    tab: 'list-flow-simulation',
    category: 'plugin',
    order: 19,
  },
  {
    id: 'testing:list-device-simulation',
    title: 'List Device Simulation',
    description: 'Xem các thiết bị ảo phục vụ kiểm thử và mô phỏng tải gói tin.',
    icon: 'microchip',
    route: '/plugins/testing?tab=list-device-simulation',
    pluginId: 'testing',
    tab: 'list-device-simulation',
    category: 'plugin',
    order: 20,
  },
  {
    id: 'testing:so-test-batch',
    title: 'So Test Batch',
    description: 'Liên kết đợt kiểm thử lô sản phẩm trực tiếp với Sales Order (SO).',
    icon: 'file-invoice',
    route: '/plugins/testing?tab=so-test-batch',
    pluginId: 'testing',
    tab: 'so-test-batch',
    category: 'plugin',
    order: 21,
  },
  {
    id: 'testing:create-test-batch',
    title: 'Create Test Batch',
    description: 'Tạo đợt kiểm tra mới, thiết lập số lượng mẫu và tiêu chí đánh giá.',
    icon: 'folder-plus',
    route: '/plugins/testing?tab=create-test-batch',
    pluginId: 'testing',
    tab: 'create-test-batch',
    category: 'plugin',
    order: 22,
  },
  {
    id: 'testing:device-simulation',
    title: 'Create Simulation Flow',
    description: 'Xây dựng kịch bản mô phỏng kiểm thử hành vi thiết bị linh hoạt.',
    icon: 'wand-magic-sparkles',
    route: '/plugins/testing?tab=device-simulation',
    pluginId: 'testing',
    tab: 'device-simulation',
    category: 'plugin',
    order: 23,
  },
  {
    id: 'testing:create-gateway-testing',
    title: 'Create Gateway Testing',
    description: 'Thiết lập bài đo kiểm thu phát tín hiệu cho trạm thu Gateway LoRaWAN.',
    icon: 'tower-broadcast',
    route: '/plugins/testing?tab=create-gateway-testing',
    pluginId: 'testing',
    tab: 'create-gateway-testing',
    category: 'plugin',
    order: 24,
  },
  {
    id: 'testing:list-gateway-testing',
    title: 'List Gateway Testing',
    description: 'Lịch sử và báo cáo kết quả kiểm định chất lượng các Gateway.',
    icon: 'list-check',
    route: '/plugins/testing?tab=list-gateway-testing',
    pluginId: 'testing',
    tab: 'list-gateway-testing',
    category: 'plugin',
    order: 25,
  },
  {
    id: 'testing:gateway-test-batch',
    title: 'Gateway Test Batch',
    description: 'Quản lý lô kiểm tra và đánh giá hàng loạt trạm thu Gateway.',
    icon: 'boxes-stacked',
    route: '/plugins/testing?tab=gateway-test-batch',
    pluginId: 'testing',
    tab: 'gateway-test-batch',
    category: 'plugin',
    order: 26,
  },
  {
    id: 'rd-testing:register',
    title: 'RD Create Device',
    description: 'Đăng ký thiết bị R&D.',
    icon: 'circle-plus',
    route: '/plugins/rd-testing?tab=register',
    pluginId: 'rd-testing',
    tab: 'register',
    category: 'plugin',
    order: 27,
  },
  {
    id: 'rd-testing:devices',
    title: 'RD List Device',
    description: 'Danh sách thiết bị R&D đã đăng ký.',
    icon: 'list-check',
    route: '/plugins/rd-testing?tab=devices',
    pluginId: 'rd-testing',
    tab: 'devices',
    category: 'plugin',
    order: 28,
  },
  {
    id: 'rd-testing:troubleshoot',
    title: 'RD Decode Uplink',
    description: 'Decode uplink của thiết bị R&D.',
    icon: 'chart-line',
    route: '/plugins/rd-testing?tab=troubleshoot',
    pluginId: 'rd-testing',
    tab: 'troubleshoot',
    category: 'plugin',
    order: 29,
  },
];

const cards = ref<MenuCardItemDef[]>([]);

const isAdmin = computed(() => authStore.isAdmin);
const folderStore = createMenuFolderStore(window.localStorage, String(authStore.user?.id || authStore.user?.username || 'anonymous'));
const expandedFolders = ref<Record<string, boolean>>({});
const assignDialogRef = ref<HTMLDialogElement | null>(null);
const folderDialogRef = ref<HTMLDialogElement | null>(null);
const folderDialogId = ref<string | undefined>(undefined);
const folderDialogName = ref('');
const confirmDeleteId = ref<string | null>(null);
const assignCardId = ref<string | null>(null);
const assigningCard = computed(() => cards.value.find((c) => c.id === assignCardId.value) || null);

function cardsInFolder(folderId: string): MenuCardItemDef[] {
  return filteredCards.value.filter((c) => folderStore.cardFolderId(c.id) === folderId);
}

const uncategorizedCards = computed(() =>
  filteredCards.value.filter((c) => !folderStore.cardFolderId(c.id))
);

function toggleFolder(id: string) {
  expandedFolders.value[id] = expandedFolders.value[id] === false;
}

function createFolderPrompt() {
  folderDialogId.value = undefined;
  folderDialogName.value = '';
  folderDialogRef.value?.showModal();
}

function renameFolderPrompt(folder: MenuFolder) {
  folderDialogId.value = folder.id;
  folderDialogName.value = folder.name;
  folderDialogRef.value?.showModal();
}

function submitFolderDialog() {
  const name = folderDialogName.value.trim();
  if (!name) return;
  if (folderDialogId.value) {
    folderStore.renameFolder(folderDialogId.value, name);
  } else {
    const folder = folderStore.createFolder(name);
    expandedFolders.value[folder.id] = true;
  }
  folderDialogRef.value?.close();
}

function removeFolder(folder: MenuFolder) {
  folderStore.removeFolder(folder.id);
  delete expandedFolders.value[folder.id];
  confirmDeleteId.value = null;
}

function openAssignDialog(card: MenuCardItemDef | null) {
  if (!card) return;
  assignCardId.value = card.id;
  closeContextMenu();
  assignDialogRef.value?.showModal();
}

async function initCardsForUser() {
  loading.value = true;
  try {
    const res: any = await httpClient.get('/menu/my-cards');
    const myCards = Array.isArray(res) ? res : (res?.data || res?.items || []);
    if (Array.isArray(myCards) && myCards.length > 0) {
      const seen = new Set<string>();
      const list: MenuCardItemDef[] = [];
      for (const c of myCards) {
        const key = (c.route || c.path || c.id || '').toLowerCase().trim();
        if (key && !seen.has(key)) {
          seen.add(key);
          let title = c.title;
          const group = resolveCardGroup(c);
          list.push({
            id: c.id,
            title,
            description: c.description || '',
            icon: c.icon,
            route: c.route || c.path,
            pluginId: c.pluginId,
            tab: c.tab,
            category: c.category || 'plugin',
            group,
            order: c.order || 99,
          });
        }
      }

      list.sort((a, b) => (a.order || 0) - (b.order || 0));
      cards.value = list;
      return;
    }
  } catch (err) {
    console.warn('Could not fetch /menu/my-cards from backend, using fallback:', err);
  } finally {
    loading.value = false;
  }

  // Fallback to deduplicated defaultStaticCards
  const seen = new Set<string>();
  const list: MenuCardItemDef[] = [];
  for (const c of defaultStaticCards) {
    const key = (c.route || c.path || c.id || '').toLowerCase().trim();
    if (key && !seen.has(key)) {
      seen.add(key);
      const group = resolveCardGroup(c);
      list.push({ ...c, group });
    }
  }
  cards.value = list;
}

const filteredCards = computed(() => {
  let list = cards.value;
  if (selectedCategory.value !== 'all') {
    list = list.filter((c) => c.group === selectedCategory.value);
  }
  if (searchQuery.value.trim()) {
    const q = searchQuery.value.toLowerCase().trim();
    list = list.filter(
      (c) =>
        c.title.toLowerCase().includes(q) ||
        (c.description && c.description.toLowerCase().includes(q)) ||
        (c.category && c.category.toLowerCase().includes(q))
    );
  }
  return list;
});

const cardsPerPage = computed(() => {
  // 3 cột x 3 hàng = 9 cards cố định cho mỗi trang
  return 9;
});

const totalPages = computed(() => {
  return Math.max(1, Math.ceil(filteredCards.value.length / cardsPerPage.value));
});

const paginatedCards = computed(() => {
  const start = (currentPage.value - 1) * cardsPerPage.value;
  return filteredCards.value.slice(start, start + cardsPerPage.value);
});

const categoryCounts = computed(() => {
  const all = cards.value.length;
  const testing = cards.value.filter((c) => c.group === 'testing').length;
  const devices = cards.value.filter((c) => c.group === 'devices').length;
  const connectors = cards.value.filter((c) => c.group === 'connectors').length;
  const system = cards.value.filter((c) => c.group === 'system').length;
  return { all, testing, devices, connectors, system };
});

function resetFilters() {
  searchQuery.value = '';
  selectedCategory.value = 'all';
  currentPage.value = 1;
}

watch(selectedCategory, () => {
  currentPage.value = 1;
});

watch(searchQuery, () => {
  currentPage.value = 1;
});

function setPage(page: number) {
  slideDirection.value = page > currentPage.value ? 'next' : 'prev';
  currentPage.value = page;
}

function prevPage() {
  if (currentPage.value > 1) {
    slideDirection.value = 'prev';
    currentPage.value--;
  }
}

function nextPage() {
  if (currentPage.value < totalPages.value) {
    slideDirection.value = 'next';
    currentPage.value++;
  }
}

function navigateTo(card: MenuCardItemDef | null) {
  if (!card) return;
  const target = card.route || card.path;
  if (target) {
    const { triggerTransition } = useCtosTransition();
    triggerTransition(card.title, 'LAUNCH_INTERFACE');
    if (target.startsWith('/plugins/')) {
      const separator = target.includes('?') ? '&' : '?';
      router.push(`${target}${separator}from=menu`);
    } else {
      router.push(target);
    }
  }
}

function openInNewTab(card: MenuCardItemDef | null) {
  if (!card) return;
  const target = card.route || card.path;
  if (target) {
    const separator = target.includes('?') ? '&' : '?';
    const url = router.resolve(target.startsWith('/plugins/') ? `${target}${separator}from=menu` : target).href;
    window.open(url, '_blank');
  }
}

// Context Menu
const contextMenu = ref({
  visible: false,
  x: 0,
  y: 0,
  card: null as MenuCardItemDef | null,
});

function handleContextMenu(e: MouseEvent, card: MenuCardItemDef) {
  const menuWidth = 220;
  const menuHeight = 160;
  let posX = e.clientX;
  let posY = e.clientY;

  if (posX + menuWidth > window.innerWidth) {
    posX = Math.max(10, window.innerWidth - menuWidth - 10);
  }
  if (posY + menuHeight > window.innerHeight) {
    posY = Math.max(10, window.innerHeight - menuHeight - 10);
  }

  contextMenu.value = {
    visible: true,
    x: posX,
    y: posY,
    card,
  };
}

function closeContextMenu() {
  contextMenu.value.visible = false;
}

// Detail Modal
const detailModalVisible = ref(false);
const detailModalLoading = ref(false);
const detailCard = ref<MenuCardItemDef | null>(null);
const finalConfigProfiles = ref<any[]>([]);

async function openCardDetails(card: MenuCardItemDef | null) {
  if (!card) return;
  detailCard.value = card;
  detailModalVisible.value = true;
  closeContextMenu();

  if (card.pluginId === 'final-config' || card.id?.includes('final-config')) {
    detailModalLoading.value = true;
    try {
      const res: any = await httpClient.get('/plugins/final-config/profiles');
      const data = res?.data || res;
      finalConfigProfiles.value = Array.isArray(data) ? data : (data?.data || []);
    } catch {
      finalConfigProfiles.value = [];
    } finally {
      detailModalLoading.value = false;
    }
  }
}

function handleResize() {
  windowWidth.value = window.innerWidth;
}

onMounted(() => {
  initCardsForUser();
  window.addEventListener('resize', handleResize);
  window.addEventListener('click', closeContextMenu);
});

onUnmounted(() => {
  window.removeEventListener('resize', handleResize);
  window.removeEventListener('click', closeContextMenu);
});
</script>

<style scoped>
.launcher-view {
  font-family: var(--cyber-font-body);
}

.slide-left-enter-active,
.slide-left-leave-active,
.slide-right-enter-active,
.slide-right-leave-active {
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
}

.slide-left-enter-from {
  opacity: 0;
  transform: translateX(16px);
}
.slide-left-leave-to {
  opacity: 0;
  transform: translateX(-16px);
}

.slide-right-enter-from {
  opacity: 0;
  transform: translateX(-16px);
}
.slide-right-leave-to {
  opacity: 0;
  transform: translateX(16px);
}
</style>
