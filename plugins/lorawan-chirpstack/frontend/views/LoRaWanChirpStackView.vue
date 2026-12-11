<template>
  <section class="chirpstack-page w-full max-w-[1720px] mx-auto p-4 md:p-6 space-y-4">
    <header class="page-header flex flex-wrap items-center justify-between gap-4 p-4 md:p-5 bg-base-200/60 border border-base-300 rounded-xl backdrop-blur-md shadow-sm mb-4">
      <div>
        <div class="eyebrow flex items-center gap-2 text-xs font-mono text-primary font-bold mb-0.5">
          <span class="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)] animate-pulse"></span>
          CHIRPSTACK v4
        </div>
        <h2 class="text-xl md:text-2xl font-bold tracking-tight text-base-content flex items-center gap-2.5 mt-0.5">
          <span>LoRaWAN Network Console</span>
        </h2>
      </div>
      <div class="header-actions flex items-center gap-2">
        <button type="button" class="btn btn-outline btn-sm gap-2" :disabled="loading" @click="refreshAll">Làm mới</button>
        <button type="button" class="btn btn-primary btn-sm gap-2" @click="serverDialogVisible = true">Thêm Network Server</button>
      </div>
    </header>

    <div v-if="loadError" class="alert alert-warning shadow-sm flex items-start gap-3 border border-warning/30">
      <AlertTriangle class="w-5 h-5 flex-shrink-0 text-warning mt-0.5" />
      <div class="flex-1">
        <div class="font-bold text-sm">Không kết nối được API ChirpStack; đang hiển thị dữ liệu cục bộ gần nhất.</div>
        <div class="text-xs opacity-70">{{ loadError }}</div>
      </div>
    </div>

    <div class="summary-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <div class="card bg-base-200/60 border border-base-300 rounded-xl shadow-sm p-4 backdrop-blur-md flex flex-col justify-between min-h-[110px]">
        <span class="text-xs font-mono text-base-content/60 uppercase tracking-wider">Network Server</span>
        <strong class="text-3xl font-mono font-bold my-1 text-emerald-400">{{ servers.filter((s) => s.status === 'online').length }}</strong>
        <small class="text-[11px] text-base-content/50">{{ servers.length }} server configured</small>
      </div>
    </div>

    <div class="card bg-base-200/50 border border-base-content/10 shadow-sm overflow-hidden">
      <div class="p-4 border-b border-base-content/10 flex items-center justify-between">
        <div class="font-bold text-base flex items-baseline gap-2">
          ChirpStack Network Servers
          <span class="text-xs font-normal text-base-content/60 font-mono">{{ servers.length }} configured</span>
        </div>
      </div>
      <div class="overflow-x-auto">
        <table class="table table-zebra table-sm w-full">
          <thead class="bg-base-300/60 font-mono text-xs uppercase text-base-content/70">
            <tr>
              <th>Tên Server</th>
              <th>Phiên bản</th>
              <th>Trạng thái</th>
              <th class="text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="loading && servers.length === 0">
              <td colspan="4" class="text-center py-8 text-base-content/50">Đang tải danh sách server...</td>
            </tr>
            <tr v-else-if="servers.length === 0">
              <td colspan="4" class="text-center py-8 text-base-content/40 font-mono text-sm">Chưa có Network Server</td>
            </tr>
            <tr v-for="row in servers" :key="row.id">
              <td class="font-medium text-base-content">{{ row.name }}</td>
              <td class="font-mono text-xs">{{ row.version || '—' }}</td>
              <td class="font-mono text-xs">{{ row.status }}</td>
              <td class="text-right space-x-1">
                <button type="button" class="btn btn-ghost btn-xs text-info hover:bg-info/10 font-mono" @click="openEditServerModal(row)">Edit</button>
                <button type="button" class="btn btn-ghost btn-xs text-error hover:bg-error/10" @click="confirmRemoveServer(row.id)">Delete</button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <dialog class="modal" :class="{ 'modal-open': serverDialogVisible }">
      <div class="modal-box max-w-2xl">
        <h3 class="font-bold text-lg mb-4">{{ editingServerId ? 'Chỉnh sửa Network Server' : 'Thêm ChirpStack Network Server' }}</h3>
        <div class="space-y-3">
          <label class="form-control w-full">
            <span class="label-text text-xs font-medium">Tên Server *</span>
            <input v-model="serverForm.name" type="text" class="input input-sm input-bordered bg-base-100 w-full" />
          </label>
          <div class="modal-action">
            <button type="button" class="btn btn-ghost btn-sm" @click="closeServerModal">Hủy</button>
            <button type="button" class="btn btn-primary btn-sm" :disabled="submitting" @click="submitServer">{{ editingServerId ? 'Lưu' : 'Thêm' }}</button>
          </div>
        </div>
      </div>
    </dialog>
  </section>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue';
import { AlertTriangle } from 'lucide-vue-next';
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
}

const API_BASE = '/api/plugins/lorawan-chirpstack';
const loading = ref(false);
const loadError = ref('');
const submitting = ref(false);
const testingId = ref<string | null>(null);
const serverDialogVisible = ref(false);
const editingServerId = ref<string | null>(null);
const servers = ref<NetworkServer[]>([]);

// Keep fields in data model and API payload; no markup renders them.
const serverForm = reactive({
  name: '',
  apiUrl: '',
  apiToken: '',
  tenantId: '',
  applicationId: '',
  simulationApplicationId: '',
  deviceProfileId: '',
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
  } catch (err: any) {
    loadError.value = err?.message || String(err);
  } finally {
    loading.value = false;
  }
}

function resetServerForm() {
  Object.assign(serverForm, { name: '', apiUrl: '', apiToken: '', tenantId: '', applicationId: '', simulationApplicationId: '', deviceProfileId: '' });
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
    deviceProfileId: row.deviceProfileId || '',
  });
  serverDialogVisible.value = true;
}

function closeServerModal() {
  serverDialogVisible.value = false;
  editingServerId.value = null;
  resetServerForm();
}

async function submitServer() {
  if (!serverForm.name.trim()) {
    cyberToast.warning('Vui lòng điền Tên Server');
    return;
  }
  submitting.value = true;
  try {
    if (editingServerId.value) {
      await request(`/servers/${editingServerId.value}`, { method: 'PUT', body: JSON.stringify(serverForm) });
    } else {
      await request('/servers', { method: 'POST', body: JSON.stringify(serverForm) });
    }
    cyberToast.success('Đã lưu Network Server');
    closeServerModal();
    await refreshAll();
  } catch (error) {
    cyberToast.error(error instanceof Error ? error.message : 'Không thể lưu Server');
  } finally {
    submitting.value = false;
  }
}

async function confirmRemoveServer(id: string) {
  if (!(await cyberConfirm('Bạn có chắc chắn muốn xóa Network Server này?'))) return;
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
    const ok = res.success ?? res.ok ?? false;
    if (ok) cyberToast.success(res.message || `Kết nối thành công! Phiên bản: ${res.version || 'v4'}`);
    else cyberToast.error(res.message || 'Kết nối thất bại');
    await refreshAll();
  } catch (error) {
    cyberToast.error(error instanceof Error ? error.message : 'Không kiểm tra được');
  } finally {
    testingId.value = null;
  }
}

onMounted(() => {
  refreshAll();
});
</script>
