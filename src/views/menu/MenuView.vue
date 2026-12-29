<template>
  <div class="launcher-view flex-1 flex flex-col justify-between w-full max-w-[1720px] mx-auto px-3 sm:px-6 xl:px-8 py-2 select-none h-full overflow-hidden">
    <!-- Main Content Area: 4-Column x 3-Row Grid Auto-Fitted -->
    <div class="flex-1 flex flex-col justify-center w-full min-h-0 overflow-hidden py-1">
      <div class="w-full h-full min-w-0 flex flex-col justify-center overflow-hidden">
          <!-- Loading skeleton grid -->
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
            <h3 class="text-sm font-bold font-display text-[var(--owl-text-primary)]">No matching subsystem found</h3>
            <p class="text-xs font-semibold text-[var(--owl-text-secondary)] mt-1 max-w-sm leading-relaxed">
              Check your search keyword or switch to another category filter.
            </p>
            <button
              type="button"
              class="btn btn-xs mt-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white border-none font-bold text-xs px-3 py-1.5"
              @click="resetFilters"
            >
              Reset filters
            </button>
          </div>

          <!-- Main launcher: all permitted cards; folders act as quick filters only -->
          <div class="w-full h-full min-w-0 overflow-y-auto max-w-[1560px] mx-auto py-3 px-2 sm:px-4">
            <!-- Folder quick-filter bar (never hides cards; "All" restores full grid) -->
            <div v-if="visibleFolders.length > 0" class="flex flex-wrap items-center gap-2 mb-4 px-1">
              <button
                type="button"
                class="h-9 px-3 rounded-lg border text-xs font-bold flex items-center gap-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--owl-border-focus)]"
                :class="folderSelection ? 'border-[var(--owl-border)] bg-[var(--owl-bg-surface)] text-[var(--owl-text-primary)]' : 'border-blue-600 bg-blue-600 text-white'"
                :aria-pressed="!folderSelection"
                @click="backToFolders"
              >
                <font-awesome-icon :icon="['fas', 'border-all']" />
                All
              </button>
              <button
                v-for="folder in visibleFolders"
                :key="folder.id"
                type="button"
                class="h-9 px-3 rounded-lg border text-xs font-bold flex items-center gap-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--owl-border-focus)]"
                :class="folderSelection === folder.id ? 'border-blue-600 bg-blue-600 text-white' : 'border-[var(--owl-border)] bg-[var(--owl-bg-surface)] text-[var(--owl-text-primary)] hover:border-[var(--owl-border-focus)]'"
                :aria-pressed="folderSelection === folder.id"
                :aria-label="`Filter by folder ${folder.name}, ${folderCardCount(folder.id)} cards`"
                @click="toggleFolder(folder.id)"
              >
                <font-awesome-icon :icon="['fas', 'folder-open']" />
                {{ folder.name }}
                <span class="text-[10px] font-mono opacity-80">{{ folderCardCount(folder.id) }}</span>
              </button>
            </div>

            <div
              v-if="selectedFolder && selectedFolderCards.length === 0"
              class="flex flex-col items-center justify-center p-8 text-center rounded-2xl bg-[var(--owl-bg-surface)] border border-dashed border-[var(--owl-border)]"
            >
              <font-awesome-icon :icon="['fas', 'folder-open']" class="text-2xl text-[var(--owl-teal)] mb-3" />
              <h3 class="text-sm font-bold font-display text-[var(--owl-text-primary)]">This folder has no cards</h3>
              <p class="text-xs text-[var(--owl-text-secondary)] mt-1 max-w-sm leading-relaxed">
                Assign cards to this folder from the Folder Launcher tab on the Dashboard.
              </p>
              <button
                type="button"
                class="btn btn-xs mt-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white border-none font-bold text-xs px-3 py-1.5"
                @click="backToFolders"
              >
                All
              </button>
            </div>
            <div
              v-else
              class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 sm:gap-8 lg:gap-10 w-full auto-rows-fr"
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
      v-if="!loading && totalPages > 1"
      class="flex flex-wrap items-center justify-between gap-3 py-2 px-4 sm:px-6 bg-[var(--owl-bg-surface)] border border-[var(--owl-border)] rounded-xl shrink-0 mt-1"
    >
      <div class="text-xs font-semibold text-[var(--owl-text-secondary)]">
        Page <span class="font-bold text-[var(--owl-text-primary)] font-mono">{{ currentPage }}</span> / {{ totalPages }}
        (Total {{ filteredCards.length }} subsystems)
      </div>

      <div class="flex items-center gap-2">
        <button
          type="button"
          class="btn btn-xs h-8 px-3 rounded-lg bg-[var(--owl-bg-card)] hover:bg-[var(--owl-bg-card-hover)] text-[var(--owl-text-primary)] border border-[var(--owl-border)] text-xs font-bold"
          :disabled="currentPage <= 1"
          @click="prevPage"
        >
          <font-awesome-icon :icon="['fas', 'chevron-left']" class="mr-1" />
          Previous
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
          Next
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
          <span>View details</span>
        </button>
        <button
          type="button"
          class="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-[var(--owl-text-primary)] hover:bg-black/5 dark:hover:bg-white/5 rounded-lg transition-colors text-left"
          @click="navigateTo(contextMenu.card); closeContextMenu()"
        >
          <font-awesome-icon :icon="['fas', 'arrow-up-right-from-square']" class="text-[var(--owl-text-muted)]" />
          <span>Open subsystem</span>
        </button>
        <button
          type="button"
          class="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-[var(--owl-text-primary)] hover:bg-black/5 dark:hover:bg-white/5 rounded-lg transition-colors text-left"
          @click="openInNewTab(contextMenu.card); closeContextMenu()"
        >
          <font-awesome-icon :icon="['fas', 'layer-group']" class="text-[var(--owl-text-muted)]" />
          <span>Open in new tab</span>
        </button>
      </div>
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
import { getMenuFolderContext, canViewFolder } from './folderStore';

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

  // 1. System administration
  if (c.category === 'system' || ['dashboard', 'users', 'roles', 'plugins'].includes(id) || route.startsWith('/users') || route.startsWith('/roles') || route === '/dashboard') {
    return 'system';
  }

  // 2. Testing & IoT measurement (Testing Suite)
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

  // 3. Hardware & device configuration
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

  // 4. IoT connectivity, networking & data classification
  return 'connectors';
}

const defaultStaticCards: MenuCardItemDef[] = [
  {
    id: 'dashboard',
    title: 'Dashboard',
    description: 'System overview, extensions and role management.',
    icon: 'dashboard',
    route: '/dashboard',
    category: 'system',
    order: 1,
  },
  {
    id: 'users',
    title: 'User Management',
    description: 'Manage users, activate accounts and assign access roles.',
    icon: 'users',
    route: '/users',
    category: 'system',
    order: 2,
  },
  {
    id: 'roles',
    title: 'System Roles',
    description: 'Configure role groups and detailed user permissions.',
    icon: 'roles',
    route: '/roles',
    category: 'system',
    order: 3,
  },
  {
    id: 'plugins',
    title: 'Plugin Management',
    description: 'View installed plugins, load state and diagnostics.',
    icon: 'plugins',
    route: '/plugins',
    category: 'system',
    order: 4,
  },
  {
    id: 'device:manage',
    title: 'Devices',
    description: 'Manage IoT devices, Traceability data (SO/WA/Item Code) and standalone status.',
    icon: 'microchip',
    route: '/plugins/device',
    pluginId: 'device',
    category: 'plugin',
    order: 5,
  },
  {
    id: 'final-config:tool',
    title: 'Final Config Tool',
    description: 'Load device configuration via Web Serial and run four test stages.',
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
    description: 'Manage, search and inspect Final Config profiles.',
    icon: 'file-lines',
    route: '/plugins/final-config?tab=manager',
    pluginId: 'final-config',
    tab: 'manager',
    category: 'plugin',
    order: 7,
  },
  {
    id: 'final-config:create',
    title: 'Create Final Config',
    description: 'Create a device configuration from a MemMap payload template.',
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
    description: 'Manage SO orders, WA dispatch notes and device lists.',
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
    description: 'Inspect devices, test history and order assignments.',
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
    description: 'Flexible R&D product testing (LoRaWAN & Sigfox, cabled inspection, automatic Network Server registration).',
    icon: 'microchip',
    route: '/plugins/rd-testing',
    pluginId: 'rd-testing',
    category: 'plugin',
    order: 10,
  },
  {
    id: 'device-payload:main',
    title: 'Device Payload',
    description: 'Live raw hex and decoded payload monitoring from the test station (standalone).',
    icon: 'desktop',
    route: '/plugins/device-payload',
    pluginId: 'device-payload',
    category: 'plugin',
    order: 11,
  },
  {
    id: 'dis-manager:main',
    title: 'DIS Odoo Integration',
    description: 'Manage DIS API (Odoo) connectivity, Sandbox API testing and Sales Order sync into iTest.',
    icon: 'truck-ramp-box',
    route: '/plugins/dis-manager',
    pluginId: 'dis-manager',
    category: 'plugin',
    order: 11,
  },
  {
    id: 'memmap-payload:main',
    title: 'Memmap Payload',
    description: 'Manage MemMap register templates and upload device register tables.',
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
    description: 'Manage IoT uplink decoder scripts linked to ITEM CODE and FW CODE.',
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
    description: 'Monitor LoRaWAN gateways, node devices and ChirpStack v4 integration.',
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
    description: 'Flexible R&D product testing (LoRaWAN & Sigfox, cabled inspection, automatic Network Server registration).',
    icon: 'cpu',
    route: '/plugins/rd-testing',
    pluginId: 'rd-testing',
    tab: 'register',
    category: 'plugin',
    order: 14,
  },
  {
    id: 'testing:operation',
    title: 'LoRaWAN Testing — Operation',
    description: 'Operate device and gateway test batches by SO: progress, Pass/Fail and per-device results.',
    icon: 'boxes-stacked',
    route: '/plugins/testing?tab=test-batch',
    pluginId: 'testing',
    tab: 'test-batch',
    category: 'plugin',
    order: 17,
  },
  {
    id: 'testing:dev',
    title: 'LoRaWAN Testing — Dev',
    description: 'Preconfig, Flow Simulation, Device Simulation and Auto Check',
    icon: 'diagram-project',
    route: '/plugins/testing?tab=list-preconfig',
    pluginId: 'testing',
    tab: 'list-preconfig',
    category: 'plugin',
    order: 18,
  },
  {
    id: 'rd-testing:register',
    title: 'RD Create Device',
    description: 'Register R&D devices.',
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
    description: 'List registered R&D devices.',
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
    description: 'Decode R&D device uplink.',
    icon: 'chart-line',
    route: '/plugins/rd-testing?tab=troubleshoot',
    pluginId: 'rd-testing',
    tab: 'troubleshoot',
    category: 'plugin',
    order: 29,
  },
];

/** Testing sub-tabs removed from /menu/my-cards by migration 037 (LEGACY_TESTING_MENU_IDS).
 *  Restored here with RBAC so the launcher shows the real testing views again. */
const supplementalTestingCards: Array<MenuCardItemDef & { requiredPermission: string }> = [
  { id: 'testing:test-batch', title: 'Device Test Batch', description: 'Run device test batches by SO with Pass/Fail results.', icon: 'boxes-stacked', route: '/plugins/testing?tab=test-batch', pluginId: 'testing', tab: 'test-batch', category: 'plugin', order: 40, requiredPermission: 'menu:testing-operation:view' },
  { id: 'testing:list-device-testing', title: 'List Device Testing', description: 'Inspect registered test devices and ChirpStack status.', icon: 'list-check', route: '/plugins/testing?tab=list-device-testing', pluginId: 'testing', tab: 'list-device-testing', category: 'plugin', order: 41, requiredPermission: 'menu:testing-operation:view' },
  { id: 'testing:so-test-batch', title: 'SO Test Batch', description: 'Link Sales Orders to configured Test Batches.', icon: 'link', route: '/plugins/testing?tab=so-test-batch', pluginId: 'testing', tab: 'so-test-batch', category: 'plugin', order: 42, requiredPermission: 'menu:testing-operation:view' },
  { id: 'testing:list-test-batch', title: 'Test Batch List', description: 'Search and manage configured Test Batches.', icon: 'list', route: '/plugins/testing?tab=list-test-batch', pluginId: 'testing', tab: 'list-test-batch', category: 'plugin', order: 43, requiredPermission: 'menu:testing-dev:view' },
  { id: 'testing:list-gateway-testing', title: 'Gateway Testing', description: 'Registered LoRaWAN gateways and test sessions.', icon: 'tower-broadcast', route: '/plugins/testing?tab=list-gateway-testing', pluginId: 'testing', tab: 'list-gateway-testing', category: 'plugin', order: 44, requiredPermission: 'menu:testing-operation:view' },
  { id: 'testing:gateway-test-batch', title: 'Gateway Test Batch', description: '12-hour gateway connectivity measurement batches.', icon: 'tower-broadcast', route: '/plugins/testing?tab=gateway-test-batch', pluginId: 'testing', tab: 'gateway-test-batch', category: 'plugin', order: 45, requiredPermission: 'menu:testing-operation:view' },
  { id: 'testing:create-device-testing', title: 'Create Device Testing', description: 'Register a device for testing via Web Serial.', icon: 'circle-plus', route: '/plugins/testing?tab=create-device-testing', pluginId: 'testing', tab: 'create-device-testing', category: 'plugin', order: 46, requiredPermission: 'menu:testing-operation:view' },
  { id: 'testing:create-test-batch', title: 'Create Test Batch', description: 'Configure a new device test batch.', icon: 'circle-plus', route: '/plugins/testing?tab=create-test-batch', pluginId: 'testing', tab: 'create-test-batch', category: 'plugin', order: 47, requiredPermission: 'menu:testing-operation:view' },
  { id: 'testing:create-gateway-testing', title: 'Create Gateway Testing', description: 'Register a gateway and start a test session.', icon: 'circle-plus', route: '/plugins/testing?tab=create-gateway-testing', pluginId: 'testing', tab: 'create-gateway-testing', category: 'plugin', order: 48, requiredPermission: 'menu:testing-operation:view' },
  { id: 'testing:list-preconfig', title: 'Preconfig', description: 'Manage device preconfig profiles from MemMap.', icon: 'sliders', route: '/plugins/testing?tab=list-preconfig', pluginId: 'testing', tab: 'list-preconfig', category: 'plugin', order: 49, requiredPermission: 'menu:testing-dev:view' },
  { id: 'testing:list-flow-simulation', title: 'Flow Simulation', description: 'Manage simulation flow profiles.', icon: 'diagram-project', route: '/plugins/testing?tab=list-flow-simulation', pluginId: 'testing', tab: 'list-flow-simulation', category: 'plugin', order: 50, requiredPermission: 'menu:testing-dev:view' },
  { id: 'testing:list-device-simulation', title: 'Device Simulation', description: 'Manage simulated devices for ChirpStack.', icon: 'microchip', route: '/plugins/testing?tab=list-device-simulation', pluginId: 'testing', tab: 'list-device-simulation', category: 'plugin', order: 51, requiredPermission: 'menu:testing-dev:view' },
  { id: 'testing:device-auto-check', title: 'Simulation', description: 'Simulation flow and Auto Check configuration.', icon: 'play', route: '/plugins/testing?tab=device-auto-check', pluginId: 'testing', tab: 'device-auto-check', category: 'plugin', order: 52, requiredPermission: 'menu:testing-dev:view' },
  { id: 'testing:create-preconfig', title: 'Create Preconfig', description: 'Create a device preconfig from MemMap.', icon: 'circle-plus', route: '/plugins/testing?tab=create-preconfig', pluginId: 'testing', tab: 'create-preconfig', category: 'plugin', order: 53, requiredPermission: 'menu:testing-dev:view' },
];

function allowedSupplementalCards(): MenuCardItemDef[] {
  return supplementalTestingCards
    .filter((c) => authStore.isAdmin || authStore.hasPermission(c.requiredPermission))
    .map(({ requiredPermission: _perm, ...card }) => ({ ...card, group: resolveCardGroup(card) }));
}

const cards = ref<MenuCardItemDef[]>([]);

const folderContext = getMenuFolderContext(window.localStorage, String(authStore.user?.id || authStore.user?.username || 'anonymous'));
const folderStore = folderContext.store;
const folderSelection = folderContext.selection;

async function initCardsForUser() {
  loading.value = true;
  // Server folders are authoritative; localStorage only serves as offline fallback.
  void folderStore.loadFromServer();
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
      for (const c of allowedSupplementalCards()) {
        const key = (c.route || c.path || c.id || '').toLowerCase().trim();
        const dup = list.some((existing) => {
          const ekey = (existing.route || existing.path || existing.id || '').toLowerCase().trim();
          return ekey === key && existing.title.toLowerCase() === c.title.toLowerCase();
        });
        if (key && !dup) {
          seen.add(key);
          list.push(c);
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
  for (const c of allowedSupplementalCards()) {
    const key = (c.route || c.path || c.id || '').toLowerCase().trim();
    if (key && !seen.has(key)) {
      seen.add(key);
      list.push(c);
    }
  }
  cards.value = list;
}

const FOLDER_CARD_ALIASES: Record<string, string> = {
  'device:devices': 'device:manage',
};

function cardBelongsToFolder(cardId: string, folderId: string): boolean {
  const direct = folderStore.cardFolderId(cardId) === folderId;
  const alias = FOLDER_CARD_ALIASES[cardId];
  return direct || (!!alias && folderStore.cardFolderId(alias) === folderId);
}

const filteredCards = computed(() => {
  let list = cards.value;
  if (selectedFolder.value) {
    list = list.filter((c) => cardBelongsToFolder(c.id, selectedFolder.value!.id));
  }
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
  // 3 columns x 3 rows = 9 cards per page
  return 9;
});

const totalPages = computed(() => {
  return Math.max(1, Math.ceil(filteredCards.value.length / cardsPerPage.value));
});

const paginatedCards = computed(() => {
  const start = (currentPage.value - 1) * cardsPerPage.value;
  return filteredCards.value.slice(start, start + cardsPerPage.value);
});

const hasFolders = computed(() => folderStore.folders.value.length > 0);

const userPermissions = computed<string[]>(() => authStore.permissions || []);

const visibleFolders = computed(() =>
  folderStore.folders.value.filter((f) => canViewFolder(f, authStore.isAdmin, userPermissions.value))
);

const selectedFolder = computed(() => {
  const folder = folderStore.folders.value.find((f) => f.id === folderSelection.value) || null;
  if (!folder || !canViewFolder(folder, authStore.isAdmin, userPermissions.value)) return null;
  return folder;
});

const selectedFolderCards = computed(() => {
  const id = folderSelection.value;
  if (!id || !selectedFolder.value) return [];
  return filteredCards.value.filter((c) => folderStore.cardFolderId(c.id) === id);
});

function folderCardCount(folderId: string): number {
  return cards.value.filter((c) => cardBelongsToFolder(c.id, folderId)).length;
}

function openFolder(folderId: string) {
  folderSelection.value = folderId;
}

function toggleFolder(folderId: string) {
  folderSelection.value = folderSelection.value === folderId ? null : folderId;
  currentPage.value = 1;
}

function backToFolders() {
  folderSelection.value = null;
  currentPage.value = 1;
}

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
  folderSelection.value = null;
  currentPage.value = 1;
}

watch(folderSelection, () => {
  currentPage.value = 1;
});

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