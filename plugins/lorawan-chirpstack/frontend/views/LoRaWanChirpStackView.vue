<template>
  <section class="chirpstack-page w-full max-w-[1720px] mx-auto p-4 md:p-6 space-y-4">
    <header class="page-header flex flex-wrap items-center justify-between gap-4 p-4 md:p-5 bg-base-200/60 border border-base-300 rounded-xl backdrop-blur-md shadow-sm mb-4">
      <div>
        <div class="eyebrow flex items-center gap-2 text-xs font-mono text-primary font-bold mb-0.5">
          <span class="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)] animate-pulse"></span>
          NETWORK SERVER
        </div>
        <h2 class="text-xl md:text-2xl font-bold tracking-tight text-white flex items-center gap-2.5 mt-0.5">
          <Radio class="w-6 h-6 text-primary" />
          <span>Network Server</span>
        </h2>
        <p class="subtitle text-xs text-base-content/70 mt-1">Quản lý Network Server. Cấu hình mặc định dùng cho thiết bị và telemetry.</p>
      </div>
      <div class="header-actions flex items-center gap-2">
        <button
          type="button"
          class="btn btn-outline btn-sm gap-2"
          :disabled="loading"
          @click="refreshAll"
        >
          <RefreshCw class="w-4 h-4" :class="{ 'animate-spin': loading }" />
          Làm mới
        </button>
        <button
          type="button"
          class="btn btn-primary btn-sm gap-2 shadow-sm"
          @click="serverDialogVisible = true"
        >
          <Plus class="w-4 h-4" />
          Thêm Network Server
        </button>
      </div>
    </header>

    <div
      v-if="loadError"
      class="alert alert-warning shadow-sm flex items-start gap-3 border border-warning/30"
    >
      <AlertTriangle class="w-5 h-5 flex-shrink-0 text-warning mt-0.5" />
      <div class="flex-1">
        <div class="font-bold text-sm">Không kết nối được API ChirpStack; đang hiển thị dữ liệu cục bộ gần nhất.</div>
        <div class="text-xs opacity-90 mt-0.5 font-mono">{{ loadError }}</div>
      </div>
    </div>

    <!-- Summary: Network Server only -->
    <div class="summary-grid grid grid-cols-1 gap-4">
      <div class="card bg-base-200/60 border border-base-300 rounded-xl shadow-sm p-4 backdrop-blur-md flex flex-col justify-between min-h-[110px]">
        <span class="text-xs font-mono text-base-content/60 uppercase tracking-wider">NETWORK SERVER ONLINE</span>
        <strong class="text-3xl font-mono font-bold my-1 text-emerald-400">{{ onlineServerCount }}</strong>
        <small class="text-[11px] text-base-content/50">{{ servers.length }} server configured</small>
      </div>
    </div>

    <!-- Network Servers Panel -->
    <div class="card bg-base-200/50 border border-base-content/10 shadow-sm overflow-hidden">
      <div class="p-4 border-b border-base-content/10 flex items-center justify-between">
        <div class="font-bold text-base flex items-baseline gap-2">
          Network Servers
          <span class="text-xs font-normal text-base-content/60 font-mono">{{ servers.length }} configured</span>
        </div>
      </div>
      <div class="overflow-x-auto">
        <table class="table table-zebra table-sm w-full">
          <thead class="bg-base-300/60 font-mono text-xs uppercase text-base-content/70">
            <tr>
              <th>Tên Server</th>
              <th>API URL</th>
              <th>Tenant ID</th>
              <th>Application ID</th>
              <th>Trạng thái</th>
              <th class="text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="loading && servers.length === 0">
              <td colspan="6" class="text-center py-8 text-base-content/50">
                <span class="loading loading-spinner loading-md text-primary mr-2"></span> Đang tải danh sách server...
              </td>
            </tr>
            <tr v-else-if="servers.length === 0">
              <td colspan="6" class="text-center py-8 text-base-content/40 font-mono text-sm">Chưa có Network Server</td>
            </tr>
            <tr v-for="row in servers" :key="row.id">
              <td class="font-medium text-base-content">{{ row.name }}</td>
              <td class="font-mono text-xs text-base-content/70">{{ row.apiUrl }}</td>
              <td class="align-middle max-w-[240px]">
                <div class="flex items-center gap-1.5">
                  <code class="server-id" :title="row.tenantId || '—'">{{ row.tenantId || '—' }}</code>
                  <span v-if="row.tenantId" class="badge badge-xs badge-success/20 text-success font-mono shrink-0">Default</span>
                </div>
              </td>
              <td class="align-middle max-w-[240px]">
                <div class="flex items-center gap-1.5">
                  <code class="server-id" :title="row.applicationId || '—'">{{ row.applicationId || '—' }}</code>
                  <span v-if="row.applicationId" class="badge badge-xs badge-primary/20 text-primary font-mono shrink-0">Default</span>
                </div>
              </td>
              <td>
                <span class="badge badge-sm font-mono text-xs" :class="statusBadgeClass(row.status)">
                  {{ statusText(row.status) }}
                </span>
              </td>
              <td class="align-middle text-right">
                <div class="server-actions flex items-center justify-end gap-1.5 whitespace-nowrap">
                  <button type="button" class="btn btn-ghost btn-xs text-info hover:bg-info/10 font-mono min-h-[32px]" title="Sửa / Mặc định" aria-label="Sửa / Mặc định" @click="openEditServerModal(row)">Sửa / Mặc định</button>
                  <button type="button" class="btn btn-ghost btn-xs text-primary hover:bg-primary/10 font-mono min-h-[32px]" :disabled="testingId === row.id" title="Kiểm tra" aria-label="Kiểm tra" @click="testServer(row.id)"><span v-if="testingId === row.id" class="loading loading-spinner loading-xs mr-1"></span>Kiểm tra</button>
                  <button type="button" class="btn btn-ghost btn-xs text-error hover:bg-error/10 font-mono min-h-[32px]" title="Xóa" aria-label="Xóa" @click="confirmRemoveServer(row.id)">Xóa</button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Dialog: Server Modal -->
    <dialog class="modal" :class="{ 'modal-open': serverDialogVisible }">
      <div class="modal-backdrop" @click.stop.prevent></div>
      <div class="modal-box bg-base-200 border border-base-content/15 shadow-2xl max-w-lg">
        <h3 class="font-bold text-lg text-base-content mb-4 flex items-center gap-2">
          <Server class="w-5 h-5 text-primary" />
          {{ editingServerId ? 'Chỉnh sửa & Thiết lập Mặc định Network Server' : 'Thêm Network Server' }}
        </h3>
        <div class="space-y-3">
          <div class="form-control">
            <label class="label py-1"><span class="label-text text-xs font-medium">Tên hiển thị *</span></label>
            <input v-model="serverForm.name" type="text" placeholder="Network Server EU868 Production" class="input input-sm input-bordered bg-base-100 w-full" />
          </div>
          <div class="form-control">
            <label class="label py-1"><span class="label-text text-xs font-medium">API URL (ChirpStack v4 gRPC-web / REST) *</span></label>
            <input v-model="serverForm.apiUrl" type="text" placeholder="http://192.168.1.100:8080" class="input input-sm input-bordered bg-base-100 font-mono text-xs w-full" />
          </div>
          <div class="form-control">
            <label class="label py-1"><span class="label-text text-xs font-medium">API Token (JWT từ ChirpStack Console) *</span></label>
            <input v-model="serverForm.apiToken" type="password" placeholder="eyJhbGciOi..." class="input input-sm input-bordered bg-base-100 font-mono text-xs w-full" />
          </div>
          <div class="form-control">
            <label class="label py-1">
              <span class="label-text text-xs font-medium">TENANT ID *</span>
              <span class="label-text-alt text-[10px] text-success font-mono uppercase font-bold">Mặc định</span>
            </label>
            <input v-model="serverForm.tenantId" type="text" placeholder="UUID Tenant mặc định (ví dụ: 52f14fb4-c5a1-4566-9b57-69502b78a9c1)" class="input input-sm input-bordered bg-base-100 font-mono text-xs w-full" />
          </div>
          <div class="form-control">
            <label class="label py-1">
              <span class="label-text text-xs font-medium">TESTING UNIT APPLICATION ID *</span>
              <span class="label-text-alt text-[10px] text-primary font-mono uppercase font-bold">Mặc định</span>
            </label>
            <input v-model="serverForm.applicationId" type="text" placeholder="UUID hoặc ID Application Testing Unit (ví dụ: app-iot-monitoring)" class="input input-sm input-bordered bg-base-100 font-mono text-xs w-full" />
          </div>
          <div class="form-control">
            <label class="label py-1">
              <span class="label-text text-xs font-medium">SIMULATION DEVICE APPLICATION ID *</span>
              <span class="label-text-alt text-[10px] text-primary font-mono uppercase font-bold">Mặc định</span>
            </label>
            <input v-model="serverForm.simulationApplicationId" type="text" placeholder="UUID hoặc ID Application Simulation Device (ví dụ: app-simulation)" class="input input-sm input-bordered bg-base-100 font-mono text-xs w-full" />
          </div>
          <div class="form-control">
            <label class="label py-1"><span class="label-text text-xs font-medium">DEVICE PROFILE ID</span></label>
            <div class="input input-sm input-bordered bg-base-100/60 font-mono text-xs w-full flex items-center text-base-content/70">
              Dynamic by Region &amp; Version
            </div>
          </div>
          <div class="p-3 bg-base-300/40 rounded-lg border border-base-content/10 text-xs text-base-content/70 space-y-1">
            <div class="flex items-center gap-1.5 font-semibold text-info">
              <Cpu class="w-3.5 h-3.5" />
              <span>Device Profile (Tự động tra cứu theo Tenant)</span>
            </div>
            <p class="text-[11px] leading-relaxed text-base-content/60">
              Không gán cố định Device Profile. Hệ thống tự động gọi API <code class="text-primary font-mono text-[10px]">/api/device-profiles</code> theo Default Tenant ID và phân giải Profile tương thích với Region (Thanh ghi 69) và Class (Thanh ghi 85) khi tạo thiết bị test.
            </p>
          </div>
          <div class="form-control">
            <label class="label py-1"><span class="label-text text-xs font-medium">Mô tả</span></label>
            <input v-model="serverForm.description" type="text" placeholder="Mô tả server..." class="input input-sm input-bordered bg-base-100 w-full" />
          </div>
        </div>
        <div class="modal-action mt-6">
          <button type="button" class="btn btn-sm btn-ghost" @click="closeServerModal">Hủy</button>
          <button type="button" class="btn btn-sm btn-primary" :disabled="submitting" @click="submitServer">
            <span v-if="submitting" class="loading loading-spinner loading-xs mr-1"></span>
            {{ editingServerId ? 'Lưu Thiết Lập Mặc Định' : 'Lưu Server' }}
          </button>
        </div>
      </div>
    </dialog>
  </section>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue';
import {
  RefreshCw,
  Plus,
  AlertTriangle,
  Server,
  Cpu,
  Radio
} from 'lucide-vue-next';
import { cyberToast, cyberConfirm } from '@/cyber/hud';

interface NetworkServer {
  id: string;
  name: string;
  apiUrl: string;
  apiToken?: string;
  tenantId?: string;
  applicationId?: string;
  simulationApplicationId?: string;
  deviceProfileId?: string;
  version?: string;
  status: 'online' | 'offline' | 'unknown';
  gatewayCount?: number;
  deviceCount?: number;
}

const API_BASE = '/api/plugins/lorawan-chirpstack';

const loading = ref(false);
const loadError = ref('');
const testingId = ref<string | null>(null);
const submitting = ref(false);

const onlineServerCount = computed(() => servers.value.filter((s) => s.status === 'online').length);

const servers = ref<NetworkServer[]>([]);

const serverDialogVisible = ref(false);
const editingServerId = ref<string | null>(null);

const serverForm = reactive({
  name: '',
  apiUrl: '',
  apiToken: '',
  tenantId: '',
  applicationId: '',
  simulationApplicationId: '',
  description: '',
});

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 10000);
  try {
    const response = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
      signal: controller.signal,
    });
    if (!response.ok) throw new Error(`API trả về ${response.status}`);
    return (await response.json()) as T;
  } finally {
    window.clearTimeout(timer);
  }
}

async function refreshAll() {
  loading.value = true;
  loadError.value = '';
  try {
    servers.value = await request<NetworkServer[]>('/servers');
  } catch (error) {
    loadError.value = error instanceof Error ? error.message : 'Lỗi không xác định khi tải dữ liệu ChirpStack.';
    cyberToast.warning('Không kết nối được ChirpStack backend');
  } finally {
    loading.value = false;
  }
}

function openEditServerModal(row: NetworkServer) {
  editingServerId.value = row.id;
  Object.assign(serverForm, {
    name: row.name || '',
    apiUrl: row.apiUrl || '',
    apiToken: row.apiToken || '',
    tenantId: row.tenantId || '',
    applicationId: row.applicationId || '',
    simulationApplicationId: row.simulationApplicationId || '',
    description: '',
  });
  serverDialogVisible.value = true;
}

function closeServerModal() {
  serverDialogVisible.value = false;
  editingServerId.value = null;
  Object.assign(serverForm, {
    name: '',
    apiUrl: '',
    apiToken: '',
    tenantId: '',
    applicationId: '',
    simulationApplicationId: '',
    description: '',
  });
}

async function submitServer() {
  if (
    !serverForm.name.trim() ||
    !serverForm.apiUrl.trim() ||
    !serverForm.apiToken.trim() ||
    !serverForm.tenantId.trim() ||
    !serverForm.applicationId.trim() ||
    !serverForm.simulationApplicationId.trim()
  ) {
    cyberToast.warning('Vui lòng điền đủ Tên, API URL, API Token, TENANT ID, TESTING UNIT APPLICATION ID và SIMULATION DEVICE APPLICATION ID');
    return;
  }
  const payload = {
    name: serverForm.name.trim(),
    apiUrl: serverForm.apiUrl.trim(),
    apiToken: serverForm.apiToken.trim(),
    tenantId: serverForm.tenantId.trim(),
    applicationId: serverForm.applicationId.trim(),
    simulationApplicationId: serverForm.simulationApplicationId.trim(),
    description: serverForm.description.trim(),
  };
  submitting.value = true;
  try {
    if (editingServerId.value) {
      await request(`/servers/${editingServerId.value}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
      });
      cyberToast.success('Đã cập nhật Network Server và thiết lập mặc định!');
    } else {
      await request('/servers', { method: 'POST', body: JSON.stringify(payload) });
      cyberToast.success('Đã lưu Network Server');
    }
    closeServerModal();
    await refreshAll();
  } catch (error) {
    cyberToast.error(error instanceof Error ? error.message : 'Không thể lưu Server');
  } finally {
    submitting.value = false;
  }
}

async function confirmRemoveServer(id: string) {
  const confirmed = await cyberConfirm('Bạn có chắc chắn muốn xóa Network Server này?');
  if (!confirmed) return;
  try {
    await request(`/servers/${id}`, { method: 'DELETE' });
    cyberToast.success('Đã xóa Server');
    await refreshAll();
  } catch (error) {
    cyberToast.error(error instanceof Error ? error.message : 'Không thể xóa Server');
  }
}

async function testServer(id: string) {
  testingId.value = id;
  try {
    const res = await request<{ ok?: boolean; success?: boolean; version?: string; message?: string }>(`/servers/${id}/test`, { method: 'POST' });
    const isSuccess = res.success ?? res.ok ?? false;
    if (isSuccess) {
      cyberToast.success(res.message || `Kết nối thành công! Phiên bản: ${res.version || 'v4'}`);
    } else {
      cyberToast.error(res.message || 'Kết nối thất bại');
    }
    await refreshAll();
  } catch (error) {
    cyberToast.error(error instanceof Error ? error.message : 'Không kiểm tra được');
  } finally {
    testingId.value = null;
  }
}

function statusBadgeClass(status?: string): string {
  if (status === 'online' || status === 'active') return 'badge-success badge-outline';
  if (status === 'offline') return 'badge-error badge-outline';
  return 'badge-ghost text-base-content/60';
}

function statusText(status?: string): string {
  if (status === 'online') return 'Online';
  if (status === 'active') return 'Active';
  if (status === 'offline') return 'Offline';
  return 'Chưa rõ';
}

onMounted(() => {
  refreshAll();
});
</script>

<style scoped>
.chirpstack-page .server-id {
  display: block;
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 11px;
  color: var(--owl-text-primary, #e5e7eb);
}
.chirpstack-page .server-actions { display: flex; }
@media (max-width: 640px) {
  .chirpstack-page .server-actions { flex-wrap: wrap; justify-content: flex-end; }
}
</style>
