<template>
  <div class="testing-view w-full max-w-[1720px] mx-auto p-4 md:p-6 space-y-4">
    <!-- Header (Chỉ hiển thị khi không ở chế độ phân lập tab) -->
    <header v-if="!isIsolatedView" class="page-header flex flex-wrap items-center justify-between gap-4 p-4 md:p-5 bg-base-200/60 border border-base-300 rounded-xl backdrop-blur-md shadow-sm mb-4">
      <div class="header-title">
        <div class="eyebrow flex items-center gap-2 text-xs font-mono text-primary font-bold">
          <span class="w-2 h-2 rounded-full bg-primary" /> LORAWAN TESTING SUITE
        </div>
        <h2 class="text-xl md:text-2xl font-bold flex items-center gap-2.5 tracking-tight text-base-content mt-0.5">
          <Gauge class="w-6 h-6 text-primary" />
          <span>LoRaWAN Testing Suite</span>
        </h2>
        <p class="subtitle text-xs text-base-content/70 mt-1">
          Hệ thống kiểm thử Gateway kết nối ChirpStack, giám sát gói tin Dual Payload, Giả lập thiết bị LoRaWAN &amp; Tự động kiểm tra chất lượng (Device Auto Check)
        </p>
      </div>
    </header>

    <!-- Navigation: 5 mục chính, active = chữ + gạch chân xanh -->
    <nav v-if="!isIsolatedView" aria-label="Điều hướng LoRaWAN Testing Suite" class="testing-nav flex flex-wrap items-center gap-1 md:gap-2 mb-4 pb-2 border-b border-[var(--owl-border)]">
      <button
        v-for="item in primaryNav"
        :key="item.key"
        type="button"
        role="tab"
        :aria-selected="activeTab === item.tab || (item.key === 'batch' && isBatchTab) || (item.key === 'gateway' && isGatewayTab)"
        class="testing-nav-item px-3 py-2 text-xs md:text-sm font-bold font-display rounded-lg bg-transparent text-[var(--owl-text-secondary)] hover:bg-[var(--owl-bg-card-hover)] hover:text-[var(--owl-text-primary)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--owl-border-focus)]"
        :class="{ 'testing-nav-active text-[var(--owl-text-primary)]': isPrimaryActive(item.key) }"
        @click="item.action()"
      >
        <component :is="item.icon" class="w-4 h-4 inline-block mr-1.5 align-[-2px]" />
        {{ item.label }}
      </button>

      <details class="relative ml-auto">
        <summary
          class="testing-nav-item list-none cursor-pointer px-3 py-2 text-xs md:text-sm font-bold font-display rounded-lg bg-transparent text-[var(--owl-text-secondary)] hover:bg-[var(--owl-bg-card-hover)] hover:text-[var(--owl-text-primary)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--owl-border-focus)]"
          :class="{ 'testing-nav-active text-[var(--owl-text-primary)]': toolsActive }"
        >
          <Wrench class="w-4 h-4 inline-block mr-1.5 align-[-2px]" /> Công cụ
        </summary>
        <div class="absolute right-0 z-30 mt-1 min-w-[240px] rounded-xl border border-[var(--owl-border)] bg-[var(--owl-bg-surface)] p-1 shadow-lg">
          <button
            v-for="tool in toolsNav"
            :key="tool.tab"
            type="button"
            class="w-full text-left px-3 py-2 rounded-lg bg-transparent text-xs font-semibold text-[var(--owl-text-secondary)] hover:bg-[var(--owl-bg-card-hover)] hover:text-[var(--owl-text-primary)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--owl-border-focus)]"
            :class="{ 'text-[var(--owl-text-primary)]': activeTab === tool.tab }"
            @click="selectTab(tool.tab); (($event.currentTarget as HTMLElement).closest('details') as HTMLDetailsElement).open = false"
          >
            {{ tool.label }}
          </button>
        </div>
      </details>
    </nav>

    <!-- Primary action bar: nút xanh đặc cho thao tác chính của màn hình danh sách -->
    <div v-if="!isIsolatedView && primaryAction" class="flex items-center justify-end gap-2 mb-3">
      <button
        type="button"
        class="testing-primary-btn h-9 px-4 rounded-lg bg-[var(--owl-primary)] hover:bg-[var(--owl-primary-hover)] border border-[var(--owl-primary-hover)] text-[var(--owl-text-bright)] text-xs font-bold flex items-center gap-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--owl-border-focus)]"
        @click="selectTab(primaryAction.tab)"
      >
        <Plus class="w-4 h-4" /> {{ primaryAction.label }}
      </button>
      <button
        type="button"
        class="h-9 px-3 rounded-lg bg-[var(--owl-bg-surface)] hover:bg-[var(--owl-bg-card-hover)] border border-[var(--owl-border)] text-[var(--owl-text-secondary)] text-xs font-bold flex items-center gap-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--owl-border-focus)]"
        :disabled="loading"
        @click="refreshActiveTab"
      >
        <RefreshCw class="w-4 h-4" /> Làm mới
      </button>
    </div>

    <!-- TAB: Create Gateway Testing -->
    <div v-if="activeTab === 'create-gateway-testing'">
      <CreateGatewayTestPanel
        @switch-tab="selectTab"
        @success="handleGatewayRegistrationSuccess"
      />
    </div>

    <!-- TAB: List Gateway Testing -->
    <div v-if="activeTab === 'list-gateway-testing' || activeTab === 'gateway-sessions'">
      <ListGatewayTestPanel @switch-tab="onSwitchTabWithPayload" />
    </div>

    <!-- TAB: Gateway Test Batch (Treo 12 Giờ) -->
    <div v-if="activeTab === 'gateway-test-batch'">
      <GatewayTestBatchPanel
        :initial-payload="selectedBatchPayload"
        @switch-tab="selectTab"
      />
    </div>

    <!-- TAB: Device Payload (ChirpStack Ingestion & Dynamic Sensor Telemetry) -->
    <div v-if="activeTab === 'device-payload'" class="space-y-3">
      <div class="flex flex-wrap items-center justify-between gap-2 p-3 bg-base-200/80 border border-base-300 rounded-xl text-xs">
        <span class="text-base-content/80">
          Màn hình Device Payload hiện đã được phát triển thành <strong>phân hệ độc lập</strong>.
        </span>
        <router-link to="/plugins/device-payload" class="btn btn-xs btn-primary gap-1 font-mono">
          <Monitor class="w-3.5 h-3.5" /> Mở Màn Hình Độc Lập (/plugins/device-payload)
        </router-link>
      </div>
      <DevicePayloadPanel />
    </div>

    <!-- TAB: List Flow Simulation (Kịch Bản Mô Phỏng) -->
    <div v-if="activeTab === 'list-flow-simulation'">
      <ListFlowSimulationPanel
        @switch-tab="onSwitchTabWithPayload"
        @edit-flow="onEditFlow"
      />
    </div>

    <!-- TAB 3: Device Simulation (Giả Lập Thiết Bị & Tạo Flow) -->
    <div v-show="activeTab === 'device-simulation'">
      <DeviceSimulationPanel
        ref="deviceSimulationPanelRef"
        :edit-flow-data="selectedFlowToEdit"
        @packet-emitted="onDevicePacketEmitted"
        @switch-tab="selectTab"
        @clear-edit-flow="selectedFlowToEdit = null"
      />
    </div>

    <!-- TAB: List Device Simulation (Danh Sách Thiết Bị Simulation) -->
    <div v-if="activeTab === 'list-device-simulation' || activeTab === 'simulation-devices'">
      <SimulationDevicesPanel @select-for-flow="onSelectDeviceForFlow" />
    </div>

    <!-- TAB: Create Device Testing (Tạo Kiểm Thử Thiết Bị) -->
    <div v-if="activeTab === 'create-device-testing'">
      <CreateDeviceTestPanel @select-tab="selectTab" />
    </div>

    <!-- TAB: List Device Testing (Danh Sách Thiết Bị Test) -->
    <div v-if="activeTab === 'list-device-testing'">
      <ListDeviceTestPanel ref="listDevicePanelRef" @switch-tab="selectTab" />
    </div>

    <!-- TAB: Device Test Batch (Kiểm Thử Hàng Loạt & Đối Chiếu Chuẩn) -->
    <div v-if="activeTab === 'test-batch' || activeTab === 'device-test-batch'">
      <DeviceTestBatchPanel :initial-batch-payload="selectedBatchPayload" @switch-tab="selectTab" />
    </div>

    <!-- TAB: Create Test Batch (Tạo Cấu Hình Test Batch) -->
    <div v-if="activeTab === 'create-test-batch'">
      <CreateTestBatchPanel @switch-tab="onSwitchTabWithPayload" />
    </div>

    <!-- TAB: List Test Batch (Danh Sách Test Batch Đã Thiết Lập) -->
    <div v-if="activeTab === 'list-test-batch'">
      <ListTestBatchPanel @switch-tab="onSwitchTabWithPayload" />
    </div>

    <!-- TAB: SO Test Batch (Liên kết SO & Test Batch theo ITEM_CODE) -->
    <div v-if="activeTab === 'so-test-batch'">
      <SoTestBatchPanel />
    </div>

    <!-- TAB: Create Preconfig (Tạo Cấu Hình Preconfig từ Memmap) -->
    <div v-if="activeTab === 'create-preconfig'">
      <PreconfigView initial-tab="create" />
    </div>

    <!-- TAB: List Preconfig (Danh Sách Preconfig Profiles) -->
    <div v-if="activeTab === 'list-preconfig'">
      <PreconfigView initial-tab="manager" />
    </div>

    <!-- TAB 4: Device Auto Check (Kiểm Tra Tự Động) -->
    <div v-if="activeTab === 'device-auto-check'">
      <DeviceAutoCheckPanel ref="autoCheckPanelRef" />
    </div>

    <!-- Dialog Chi Tiết Gói Tin Dual Payload -->
    <dialog class="modal" :class="{ 'modal-open': packetDetailVisible }">
      <div v-if="selectedPacket" class="modal-box w-11/12 max-w-3xl border border-base-content/10 bg-base-100 p-6">
        <div class="flex items-center justify-between pb-3 mb-4 border-b border-base-content/10">
          <h3 class="font-bold text-lg flex items-center gap-2">
            <Radio class="w-5 h-5 text-primary" />
            Chi Tiết Gói Tin Dual Payload (Raw &amp; Decoded)
          </h3>
          <button class="btn btn-ghost btn-xs btn-circle" @click="packetDetailVisible = false">
            <X class="w-4 h-4" />
          </button>
        </div>

        <div class="space-y-4 text-sm">
          <div class="grid grid-cols-2 md:grid-cols-4 gap-3 bg-base-200/50 p-3 rounded-lg border border-base-content/10 font-mono text-xs">
            <div>
              <span class="text-base-content/60 block">ID:</span>
              <span class="font-bold">{{ selectedPacket.id }}</span>
            </div>
            <div>
              <span class="text-base-content/60 block">DevEUI:</span>
              <span class="font-bold text-primary">{{ selectedPacket.devEui || selectedPacket.dev_eui || '—' }}</span>
            </div>
            <div>
              <span class="text-base-content/60 block">Gateway ID:</span>
              <span>{{ selectedPacket.gatewayId || selectedPacket.gateway_id || '—' }}</span>
            </div>
            <div>
              <span class="text-base-content/60 block">Loại Gói:</span>
              <span class="badge badge-xs" :class="getPacketTypeBadgeClass(selectedPacket.packetType || selectedPacket.packet_type)">
                {{ selectedPacket.packetType || selectedPacket.packet_type }}
              </span>
            </div>
            <div>
              <span class="text-base-content/60 block">FPort / FCnt:</span>
              <span>{{ selectedPacket.fPort ?? selectedPacket.f_port ?? '—' }} / {{ selectedPacket.fCnt ?? selectedPacket.f_cnt ?? '—' }}</span>
            </div>
            <div>
              <span class="text-base-content/60 block">RSSI / SNR:</span>
              <span>{{ selectedPacket.rssi ?? '—' }} dBm / {{ selectedPacket.snr ?? '—' }} dB</span>
            </div>
            <div class="col-span-2">
              <span class="text-base-content/60 block">Thời Gian:</span>
              <span>{{ formatDateTime(selectedPacket.receivedAt || selectedPacket.received_at) }}</span>
            </div>
          </div>

          <div>
            <div class="font-semibold text-xs text-primary mb-1 flex items-center gap-1">
              <FileText class="w-3.5 h-3.5" /> Raw Payload (HEX / Base64)
            </div>
            <pre class="bg-base-300 text-base-content p-3 rounded font-mono text-xs overflow-x-auto border border-base-content/10">{{ selectedPacket.rawPayload || selectedPacket.raw_payload || 'Trống' }}</pre>
          </div>

          <div>
            <div class="font-semibold text-xs text-primary mb-1 flex items-center gap-1">
              <Binary class="w-3.5 h-3.5" /> Decoded Payload (JSONB)
            </div>
            <pre class="bg-base-300 text-base-content p-3 rounded font-mono text-xs overflow-x-auto border border-base-content/10 max-h-60">{{ JSON.stringify(selectedPacket.decodedPayload || selectedPacket.decoded_payload || {}, null, 2) }}</pre>
          </div>
        </div>

        <div class="modal-action border-t border-base-content/10 pt-3 mt-4">
          <button class="btn btn-sm" @click="packetDetailVisible = false">Đóng</button>
        </div>
      </div>

      <form method="dialog" class="modal-backdrop" @click="packetDetailVisible = false">
        <button>close</button>
      </form>
    </dialog>

    <!-- Dialog Đăng Ký Gateway Testing & Tạo Phiên Mới -->
    <GatewayRegistrationModal
      v-model="createSessionDialogVisible"
      @success="handleGatewayRegistrationSuccess"
    />

    <!-- Modal Xác Nhận Rời Tab Device Simulation Khi Chưa Lưu -->
    <dialog class="modal" :class="{ 'modal-open': showTestingViewUnsavedModal }">
      <div class="modal-box max-w-md bg-base-100 border border-base-content/10 shadow-2xl rounded-2xl p-6">
        <div class="flex items-center gap-3 text-warning pb-3 border-b border-base-content/10">
          <div class="w-10 h-10 rounded-xl bg-warning/15 border border-warning/30 flex items-center justify-center text-warning text-lg shrink-0">
            ⚠️
          </div>
          <div>
            <h3 class="font-bold text-base text-base-content">Chưa lưu kịch bản kiểm thử!</h3>
            <p class="text-xs text-base-content/60">Bạn đang chuyển sang phân hệ kiểm thử khác.</p>
          </div>
        </div>

        <p class="py-4 text-xs text-base-content/80 leading-relaxed">
          Kịch bản Simulation Flow hiện tại của bạn có các thay đổi chưa được lưu. Nếu rời đi, toàn bộ các bước flow vừa thiết lập sẽ không được lưu lại.
        </p>

        <div class="modal-action flex items-center justify-end gap-2 pt-2 border-t border-base-content/10">
          <button
            type="button"
            class="btn btn-sm btn-ghost font-semibold text-xs"
            @click="cancelLeaveTestingTab"
          >
            Ở lại lưu kịch bản
          </button>
          <button
            type="button"
            class="btn btn-sm btn-error font-bold text-xs gap-1 shadow-sm"
            @click="confirmLeaveTestingTab"
          >
            <span>Rời đi &amp; Bỏ qua</span>
          </button>
        </div>
      </div>
      <form method="dialog" class="modal-backdrop">
        <button type="button" @click="cancelLeaveTestingTab">close</button>
      </form>
    </dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, watch, onMounted } from 'vue';
import { useRoute, useRouter, onBeforeRouteLeave } from 'vue-router';
import {
  Gauge,
  Search,
  Plus,
  RefreshCw,
  Eye,
  FileText,
  Binary,
  Radio,
  Activity,
  X,
  Cpu,
  CheckCircle2,
  FlaskConical,
  List,
  Boxes,
  FolderPlus,
  Layers,
  ListFilter,
  Monitor,
  Wrench,
} from 'lucide-vue-next';
import { useAuthStore } from '@/stores/auth';
import { cyberToast } from '@/services/cyberToast';
import { httpClient } from '@/api/client';
import GatewayRegistrationModal from '../components/GatewayRegistrationModal.vue';
import CreateGatewayTestPanel from '../components/CreateGatewayTestPanel.vue';
import ListGatewayTestPanel from '../components/ListGatewayTestPanel.vue';
import GatewayTestBatchPanel from '../components/GatewayTestBatchPanel.vue';
import DeviceSimulationPanel from '../components/DeviceSimulationPanel.vue';
import DeviceAutoCheckPanel from '../components/DeviceAutoCheckPanel.vue';
import SimulationDevicesPanel from '../components/SimulationDevicesPanel.vue';
import CreateDeviceTestPanel from '../components/CreateDeviceTestPanel.vue';
import ListDeviceTestPanel from '../components/ListDeviceTestPanel.vue';
import CreateTestBatchPanel from '../components/CreateTestBatchPanel.vue';
import ListTestBatchPanel from '../components/ListTestBatchPanel.vue';
import DeviceTestBatchPanel from '../components/DeviceTestBatchPanel.vue';
import DevicePayloadPanel from '../components/DevicePayloadPanel.vue';
import ListFlowSimulationPanel from '../components/ListFlowSimulationPanel.vue';
import SoTestBatchPanel from '../components/SoTestBatchPanel.vue';
import PreconfigView from '../../../preconfig-manager/frontend/views/PreconfigView.vue';

const route = useRoute();
const isIsolatedView = computed(() => route.query.from === 'menu' || route.query.isolated === 'true');
const router = useRouter();

const VALID_TABS = [
  'create-gateway-testing',
  'list-gateway-testing',
  'gateway-test-batch',
  'gateway-sessions',
  'device-payload',
  'create-device-testing',
  'list-device-testing',
  'create-preconfig',
  'list-preconfig',
  'test-batch',
  'device-test-batch',
  'create-test-batch',
  'list-test-batch',
  'so-test-batch',
  'list-flow-simulation',
  'device-simulation',
  'list-device-simulation',
  'simulation-devices',
  'simulation-flow',
  'device-auto-check',
];

const authStore = useAuthStore();

/** Menu permission id do backend định nghĩa (identity/modules/menu/menu.service.ts). */
function canUseMenu(permission: string): boolean {
  return authStore.isAdmin || authStore.hasPermission(permission);
}

type NavItem = { key: string; label: string; tab: string; icon: any; permission: string; action: () => void };

const allPrimaryNav: NavItem[] = [
  { key: 'batch', label: 'Lô kiểm thử', tab: 'list-test-batch', icon: Boxes, permission: 'menu:testing-list-test-batch:view', action: () => selectTab('list-test-batch') },
  { key: 'device', label: 'Thiết bị', tab: 'list-device-testing', icon: List, permission: 'menu:testing-list-device-testing:view', action: () => selectTab('list-device-testing') },
  { key: 'gateway', label: 'Gateway', tab: 'list-gateway-testing', icon: Radio, permission: 'menu:testing-list-gateway-testing:view', action: () => selectTab('list-gateway-testing') },
  { key: 'payload', label: 'Gói tin', tab: 'device-payload', icon: Monitor, permission: 'menu:device-payload:view', action: () => router.push('/plugins/device-payload') },
];

const primaryNav = computed(() => allPrimaryNav.filter((item) => canUseMenu(item.permission)));

const allToolsNav = [
  { tab: 'create-preconfig', label: 'Cấu hình trước', permission: 'menu:testing-create-preconfig:view' },
  { tab: 'list-preconfig', label: 'Danh sách cấu hình trước', permission: 'menu:testing-list-preconfig:view' },
  { tab: 'list-flow-simulation', label: 'Luồng mô phỏng', permission: 'menu:testing-list-flow-simulation:view' },
  { tab: 'device-simulation', label: 'Tạo luồng mô phỏng', permission: 'menu:testing-device-simulation:view' },
  { tab: 'list-device-simulation', label: 'Thiết bị mô phỏng', permission: 'menu:testing-list-device-simulation:view' },
  { tab: 'test-batch', label: 'Kiểm thử lô theo SO', permission: 'menu:testing-list-test-batch:view' },
  { tab: 'so-test-batch', label: 'Liên kết SO & lô kiểm thử', permission: 'menu:testing-so-test-batch:view' },
  { tab: 'create-test-batch', label: 'Tạo lô kiểm thử', permission: 'menu:testing-create-test-batch:view' },
  { tab: 'create-gateway-testing', label: 'Tạo kiểm thử Gateway', permission: 'menu:testing-create-gateway-testing:view' },
  { tab: 'gateway-test-batch', label: 'Lô kiểm thử Gateway', permission: 'menu:testing-gateway-test-batch:view' },
  { tab: 'create-device-testing', label: 'Tạo kiểm thử thiết bị', permission: 'menu:testing-create-device-testing:view' },
];

const toolsNav = computed(() => allToolsNav.filter((item) => canUseMenu(item.permission)));

const isBatchTab = computed(() => ['list-test-batch', 'test-batch', 'so-test-batch', 'create-test-batch'].includes(activeTab.value));
const isGatewayTab = computed(() => ['list-gateway-testing', 'gateway-test-batch', 'create-gateway-testing'].includes(activeTab.value));
const toolsActive = computed(() => allToolsNav.some((t) => t.tab === activeTab.value));

function isPrimaryActive(key: string): boolean {
  if (key === 'batch') return isBatchTab.value;
  if (key === 'gateway') return isGatewayTab.value;
  if (key === 'device') return ['list-device-testing', 'create-device-testing'].includes(activeTab.value);
  return activeTab.value === 'device-payload';
}

const primaryAction = computed(() => {
  switch (activeTab.value) {
    case 'list-test-batch': return { tab: 'create-test-batch', label: 'Tạo lô kiểm thử' };
    case 'list-device-testing': return { tab: 'create-device-testing', label: 'Tạo kiểm thử thiết bị' };
    case 'list-gateway-testing': return { tab: 'create-gateway-testing', label: 'Tạo kiểm thử gateway' };
    case 'list-preconfig': return { tab: 'create-preconfig', label: 'Tạo cấu hình trước' };
    case 'list-flow-simulation': return { tab: 'device-simulation', label: 'Tạo luồng mô phỏng' };
    default: return null;
  }
});

const activeTab = ref('list-test-batch');
const loading = ref(false);
const autoCheckPanelRef = ref<any>(null);
const listDevicePanelRef = ref<any>(null);
const deviceSimulationPanelRef = ref<any>(null);
const pendingSwitchTab = ref<string | null>(null);
const showTestingViewUnsavedModal = ref(false);
const selectedBatchPayload = ref<any>(null);
const selectedFlowToEdit = ref<any>(null);

function onEditFlow(flow: any) {
  selectedFlowToEdit.value = flow;
  selectTab('device-simulation');
}

function onSwitchTabWithPayload(tabName: string, payload?: any) {
  if (tabName === 'device-simulation' && payload) {
    selectedFlowToEdit.value = payload;
  } else if (payload) {
    selectedBatchPayload.value = payload;
  }
  selectTab(tabName);
}

function normalizeTab(tabName: string): string {
  if (tabName === 'gateway-sessions' || tabName === 'gateway') return 'create-gateway-testing';
  if (tabName === 'device-test-batch') return 'test-batch';
  if (tabName === 'simulation-devices') return 'list-device-simulation';
  if (tabName === 'simulation-flow') return 'list-flow-simulation';
  if (tabName === 'device-auto-check') return 'device-simulation';
  return tabName;
}

function selectTab(tabName: string) {
  const normalizedTab = normalizeTab(tabName);
  // Nếu đang ở tab device-simulation và người dùng chuyển sang tab khác
  if (activeTab.value === 'device-simulation' && normalizedTab !== 'device-simulation') {
    if (deviceSimulationPanelRef.value?.checkIsDirty && deviceSimulationPanelRef.value.checkIsDirty()) {
      pendingSwitchTab.value = normalizedTab;
      showTestingViewUnsavedModal.value = true;
      return;
    }
  }

  doSwitchTab(normalizedTab);
}

function doSwitchTab(normalizedTab: string) {
  activeTab.value = normalizedTab;
  handleTabChange(normalizedTab);
  if (!isIsolatedView.value) {
    router.replace({ query: { ...route.query, tab: normalizedTab } }).catch(() => {});
  }
}

function confirmLeaveTestingTab() {
  showTestingViewUnsavedModal.value = false;
  if (pendingSwitchTab.value) {
    const nextTab = pendingSwitchTab.value;
    pendingSwitchTab.value = null;
    doSwitchTab(nextTab);
  }
}

function cancelLeaveTestingTab() {
  showTestingViewUnsavedModal.value = false;
  pendingSwitchTab.value = null;
}

onBeforeRouteLeave((to, from, next) => {
  if (activeTab.value === 'device-simulation') {
    if (deviceSimulationPanelRef.value?.checkIsDirty && deviceSimulationPanelRef.value.checkIsDirty()) {
      pendingSwitchTab.value = null;
      const answer = window.confirm('Kịch bản Simulation Flow của bạn chưa được lưu! Bạn có chắc chắn muốn rời khỏi trang này?');
      if (!answer) {
        next(false);
        return;
      }
    }
  }
  next();
});

function onSelectDeviceForFlow(device?: any) {
  selectTab('device-simulation');
}

function onDevicePacketEmitted(packet: any) {
  if (autoCheckPanelRef.value?.handleIncomingPacket) {
    autoCheckPanelRef.value.handleIncomingPacket(packet);
  }
}

// Packets State
const loadingPackets = ref(false);
const packetList = ref<any[]>([]);
const packetFilters = reactive({
  networkId: '',
  packetType: '',
  search: '',
});
const packetPagination = reactive({
  page: 1,
  limit: 20,
  total: 0,
});
const packetDetailVisible = ref(false);
const selectedPacket = ref<any>(null);

// Gateway Sessions State
const loadingSessions = ref(false);
const sessionList = ref<any[]>([]);
const createSessionDialogVisible = ref(false);

function handleGatewayRegistrationSuccess(createdSession: any) {
  loadGatewaySessions();
  if (createdSession?.gatewayId) {
    cyberToast.success(`Phiên test cho Gateway ${createdSession.gatewayId} đã được khởi tạo!`);
  }
}

function formatDateTime(isoStr?: string) {
  if (!isoStr) return '—';
  try {
    const d = new Date(isoStr);
    return d.toLocaleString('vi-VN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  } catch {
    return isoStr;
  }
}

function getStatusBadgeClass(status?: string) {
  switch ((status || '').toUpperCase()) {
    case 'RUNNING':
    case 'IN_PROGRESS':
      return 'badge-primary';
    case 'PASSED':
    case 'COMPLETED':
    case 'SUCCESS':
      return 'badge-success text-success-content';
    case 'FAILED':
    case 'ERROR':
      return 'badge-error text-error-content';
    case 'ABORTED':
    case 'STOPPED':
      return 'badge-warning text-warning-content';
    default:
      return 'badge-ghost';
  }
}

function getPacketTypeBadgeClass(type?: string) {
  switch ((type || '').toLowerCase()) {
    case 'uplink':
      return 'badge-success text-success-content';
    case 'downlink':
      return 'badge-primary text-primary-content';
    case 'join_request':
      return 'badge-warning text-warning-content';
    case 'ack':
      return 'badge-info text-info-content';
    case 'status':
      return 'badge-neutral';
    default:
      return 'badge-ghost';
  }
}

function handleTabChange(tab: string | number) {
  if (tab === 'gateway-sessions') {
    loadGatewaySessions();
  } else if (tab === 'list-device-testing') {
    listDevicePanelRef.value?.loadDevices?.();
  }
}

function refreshActiveTab() {
  if (activeTab.value === 'gateway-sessions') {
    loadGatewaySessions();
  } else if (activeTab.value === 'list-device-testing') {
    listDevicePanelRef.value?.loadDevices?.();
  }
}

// Packets loading
async function loadPackets() {
  loadingPackets.value = true;
  try {
    const res: any = await httpClient.get('/plugins/testing/packets', {
      params: {
        page: packetPagination.page,
        limit: packetPagination.limit,
        networkId: packetFilters.networkId || undefined,
        packetType: packetFilters.packetType || undefined,
        search: packetFilters.search || undefined,
      },
    });
    if (res?.data) {
      packetList.value = Array.isArray(res.data) ? res.data : (res.data.items || []);
      packetPagination.total = res.total ?? (res.data.total ?? packetList.value.length);
    } else if (Array.isArray(res)) {
      packetList.value = res;
      packetPagination.total = res.length;
    }
  } catch (err: any) {
    console.error('Error loading packets:', err);
    cyberToast.error(err?.message || 'Không thể tải danh sách gói tin');
  } finally {
    loadingPackets.value = false;
  }
}

function resetPacketFilters() {
  packetFilters.networkId = '';
  packetFilters.packetType = '';
  packetFilters.search = '';
  packetPagination.page = 1;
  loadPackets();
}

function inspectPacket(packet: any) {
  selectedPacket.value = packet;
  packetDetailVisible.value = true;
}

// Gateway sessions
async function loadGatewaySessions() {
  loadingSessions.value = true;
  try {
    const res: any = await httpClient.get('/plugins/testing/gateway-sessions');
    sessionList.value = res?.data || (Array.isArray(res) ? res : []);
  } catch (err: any) {
    console.error('Error loading gateway sessions:', err);
    cyberToast.error(err?.message || 'Không thể tải danh sách phiên test Gateway');
  } finally {
    loadingSessions.value = false;
  }
}

function viewSessionPackets(session: any) {
  activeTab.value = 'packets';
  packetFilters.networkId = session.gatewayId || session.gateway_id || '';
  packetPagination.page = 1;
  handleTabChange('packets');
}

function openCreateSessionDialog() {
  createSessionDialogVisible.value = true;
}

watch(() => route.query.tab, (tab) => {
  if (typeof tab === 'string' && VALID_TABS.includes(tab)) {
    activeTab.value = normalizeTab(tab);
    refreshActiveTab();
  }
});

onMounted(() => {
  const queryTab = route.query.tab as string;
  if (queryTab && VALID_TABS.includes(queryTab)) {
    activeTab.value = normalizeTab(queryTab);
  }
  if (route.query.networkId) {
    packetFilters.networkId = String(route.query.networkId);
  }
  refreshActiveTab();
});
</script>

<style scoped>
.testing-view {
  width: 100%;
}

.testing-nav {
  flex-wrap: nowrap;
  overflow-x: auto;
  scrollbar-width: none;
}

.testing-nav::-webkit-scrollbar {
  display: none;
}

.testing-nav-item {
  white-space: nowrap;
  border-bottom: 2px solid transparent;
  border-radius: 8px 8px 0 0;
}

.testing-nav-active {
  border-bottom-color: var(--owl-primary);
  color: var(--owl-text-primary) !important;
}

.testing-primary-btn {
  background-color: var(--owl-primary) !important;
  border-color: var(--owl-primary-hover) !important;
  color: var(--owl-text-bright) !important;
}

.testing-primary-btn:hover {
  background-color: var(--owl-primary-hover) !important;
}

@media (max-width: 767px) {
  .testing-nav {
    flex-wrap: wrap;
    overflow-x: visible;
  }
}
</style>
