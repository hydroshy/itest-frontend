<template>
  <section class="memmap-page w-full max-w-[1720px] mx-auto p-4 md:p-6 space-y-4">
    <header class="page-header flex flex-wrap items-center justify-between gap-4 p-4 md:p-5 bg-base-200/60 border border-base-300 rounded-xl backdrop-blur-md shadow-sm mb-4">
      <div>
        <div class="eyebrow flex items-center gap-2 text-xs font-mono text-primary font-bold">
          <span class="w-2 h-2 rounded-full bg-primary animate-pulse" /> MEMMAP PAYLOAD
        </div>
        <h2 class="text-xl md:text-2xl font-bold tracking-tight text-base-content flex items-center gap-2.5 mt-0.5">
          <Layers class="w-6 h-6 text-primary" /> Memmap Payload
        </h2>
        <p class="subtitle text-xs text-base-content/70 mt-1">Quản lý và tải lên bản đồ bộ nhớ thiết bị.</p>
      </div>
      <div class="header-actions flex items-center gap-2">
        <button
          v-if="activeTab === 'manager'"
          type="button"
          class="btn btn-sm btn-primary gap-1.5 shadow-sm"
          @click="changeTab('upload')"
        >
          <Upload class="w-4 h-4" />
          <span>Tải lên Memmap mới</span>
        </button>
        <button
          v-else
          type="button"
          class="btn btn-sm btn-outline btn-primary gap-1.5 shadow-sm"
          @click="changeTab('manager')"
        >
          <Layers class="w-4 h-4" />
          <span>Danh sách Profile</span>
        </button>
        <button
          v-if="canManageGlobal"
          type="button"
          class="btn btn-sm btn-outline btn-info gap-2"
          :disabled="loading"
          @click="changeTab('global')"
        >
          <Database class="w-4 h-4" />
          <span>Import Global Memmap</span>
        </button>
        <button class="btn btn-sm btn-outline btn-info gap-2" :disabled="loading" @click="fetchProfiles">
          <RefreshCw class="w-4 h-4" :class="{ 'animate-spin': loading }" />
          <span>Refresh</span>
        </button>
      </div>
    </header>

    <div v-if="errorMessage" role="alert" class="alert alert-error text-sm flex items-center justify-between py-2.5 shadow-sm">
      <div class="flex items-center gap-2">
        <AlertTriangle class="w-4 h-4 shrink-0" />
        <span>{{ errorMessage }}</span>
      </div>
      <button class="btn btn-ghost btn-xs btn-circle" @click="errorMessage = ''">✕</button>
    </div>

    <div v-if="!isIsolatedView" role="tablist" class="tabs tabs-boxed bg-base-200/60 p-1 mb-4 border border-base-300 rounded-xl flex flex-wrap gap-1">
      <button
        role="tab"
        type="button"
        class="tab font-semibold transition-all flex items-center gap-2 rounded-lg"
        :class="{ 'tab-active !bg-primary !text-primary-content shadow-sm': activeTab === 'manager' }"
        @click="changeTab('manager')"
      >
        <Layers class="w-4 h-4" />
        <span>Danh Sách Memmap (Manager)</span>
        <span v-if="profiles.length > 0" class="badge badge-sm ml-1" :class="activeTab === 'manager' ? 'badge-neutral' : 'badge-ghost'">{{ profiles.length }}</span>
      </button>
      <button
        role="tab"
        type="button"
        class="tab font-semibold transition-all flex items-center gap-2 rounded-lg"
        :class="{ 'tab-active !bg-primary !text-primary-content shadow-sm': activeTab === 'upload' }"
        @click="changeTab('upload')"
      >
        <Upload class="w-4 h-4" />
        <span>Tải Lên Memmap (Upload)</span>
      </button>
      <button
        v-if="canManageGlobal"
        role="tab"
        type="button"
        class="tab font-semibold transition-all flex items-center gap-2 rounded-lg"
        :class="{ 'tab-active !bg-primary !text-primary-content shadow-sm': activeTab === 'global' }"
        @click="changeTab('global')"
      >
        <Database class="w-4 h-4" />
        <span>Import Global Memmap</span>
      </button>
    </div>

    <!-- TAB 1: Memmap Manager -->
    <div v-show="activeTab === 'manager'" class="memmap-tab-pane">
      <div class="card bg-base-200/60 border border-base-300 rounded-xl shadow-sm backdrop-blur-md p-4">
        <div>
          <div class="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-base-content/10">
            <div class="flex items-center gap-2">
              <span class="font-bold text-sm text-base-content">Danh sách Memmap Payload</span>
              <span v-if="!loading" class="text-xs text-base-content/60 font-mono">({{ profiles.length }} profile)</span>
            </div>
            <div class="flex items-center gap-2">
              <input
                v-model="searchQuery"
                type="text"
                class="input input-sm input-bordered bg-base-100 w-64 text-xs"
                placeholder=""
              />
              <button
                type="button"
                class="btn btn-sm btn-primary gap-1"
                @click="changeTab('upload')"
              >
                <Plus class="w-3.5 h-3.5" />
                <span>Upload mới</span>
              </button>
            </div>
          </div>
          <div v-show="loading" class="flex items-center justify-center py-8">
            <span class="loading loading-spinner loading-md text-primary"></span>
          </div>
          <div ref="profileTableEl" class="tabulator-host profile-table-host mt-2" />
          <p class="table-hint text-xs text-base-content/60 mt-2">Nhấp chuột phải hoặc nhấn Chi tiết / Xóa để thao tác.</p>
        </div>
      </div>
    </div>

    <!-- TAB 2: Memmap Upload -->
    <div v-show="activeTab === 'upload'" class="memmap-tab-pane">
      <div class="card bg-base-200/60 border border-base-300 rounded-xl shadow-sm backdrop-blur-md p-4">
        <div>
          <div class="flex items-center justify-between pb-3 border-b border-base-content/10 mb-3">
            <div>
              <span class="font-bold text-sm text-base-content">Tải lên Memmap Payload mới</span>
            </div>
            <button type="button" class="btn btn-sm btn-ghost gap-1 text-xs" @click="changeTab('manager')">
              ← Danh sách Memmap
            </button>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-12 gap-4 mb-4">
            <div class="form-control md:col-span-4">
              <label class="label py-1"><span class="label-text text-xs font-medium">Sensors Connectivity <span class="text-error">*</span></span></label>
              <select v-model="uploadForm.connectivity" class="select select-sm select-bordered bg-base-100 w-full" @change="invalidatePreview">
                <option value="LoRaWAN">LoRaWAN</option>
                <option value="Sigfox">Sigfox</option>
              </select>
            </div>
            <div class="form-control md:col-span-4">
              <label class="label py-1"><span class="label-text text-xs font-medium">ITEM_CODE <span class="text-error">*</span></span></label>
              <input
                v-model="uploadForm.itemCode"
                type="text"
                class="input input-sm input-bordered bg-base-100 w-full font-mono uppercase"
                placeholder=""
                @input="onItemCodeInput"
              />
            </div>
            <div class="form-control md:col-span-4">
              <label class="label py-1"><span class="label-text text-xs font-medium">FW_VERSION <span class="text-error">*</span></span></label>
              <input
                v-model="uploadForm.fwVersion"
                type="text"
                maxlength="7"
                class="input input-sm input-bordered bg-base-100 w-full font-mono uppercase"
                :class="{ 'input-error': fwVersionError }"
                placeholder=""
                @input="normalizeFwVersion"
              />
              <span v-if="fwVersionError" class="text-[11px] text-error mt-1">{{ fwVersionError }}</span>
            </div>
          </div>

          <div class="form-control mb-4">
            <div class="flex flex-wrap items-center gap-3">
              <label class="btn btn-sm btn-outline btn-info gap-2 cursor-pointer">
                <Upload class="w-4 h-4" />
                <span>{{ selectedFile ? 'Đổi tệp CSV' : 'Chọn tệp CSV' }}</span>
                <input type="file" accept=".csv" class="hidden" @change="onFileInputChange" />
              </label>
              <span v-if="selectedFile" class="text-xs text-base-content/80 font-mono flex items-center gap-1.5 bg-base-100 px-3 py-1.5 rounded border border-base-content/10">
                <FileText class="w-3.5 h-3.5 text-info" />
                {{ selectedFile.name }} ({{ (selectedFile.size / 1024).toFixed(1) }} KB)
                <button type="button" class="btn btn-ghost btn-xs btn-circle ml-1" @click="handleFileRemove">✕</button>
              </span>
              <span v-else class="text-xs text-base-content/50">Chưa chọn tệp</span>
            </div>
          </div>

          <div class="flex items-center gap-2 mb-4">
            <button
              type="button"
              class="btn btn-sm btn-outline btn-secondary gap-2"
              :disabled="!canPreview || previewLoading"
              @click="runPreview"
            >
              <span v-if="previewLoading" class="loading loading-spinner loading-xs"></span>
              Kiểm tra &amp; Preview
            </button>
            <button
              type="button"
              class="btn btn-sm btn-primary gap-2"
              :disabled="!canUpload || importing"
              @click="submitImport"
            >
              <span v-if="importing" class="loading loading-spinner loading-xs"></span>
              <Upload v-else class="w-4 h-4" />
              Upload Payload
            </button>
          </div>

          <div v-if="previewResult && !previewResult.valid" role="alert" class="alert alert-error text-xs py-2.5 shadow-sm mb-4">
            <div>
              <span class="font-bold">Payload chưa hợp lệ:</span>
              <ul class="list-disc list-inside mt-1">
                <li v-for="(err, idx) in previewResult.errors" :key="idx">{{ (typeof err === 'object' && err) ? ((err as any).message || JSON.stringify(err)) : String(err) }}</li>
              </ul>
            </div>
          </div>

          <div v-if="previewResult" class="preview-box p-3 bg-base-300/50 rounded-lg border border-base-content/10">
            <div class="flex flex-wrap items-center gap-3 text-xs mb-3">
              <span class="badge" :class="previewResult.valid ? 'badge-success' : 'badge-error'">
                {{ previewResult.valid ? 'Sẵn sàng Upload' : 'Cần sửa lỗi' }}
              </span>
              <span><strong>ITEM_CODE:</strong> {{ uploadForm.itemCode }}</span>
              <span><strong>FW_VERSION:</strong> {{ uploadForm.fwVersion }}</span>
              <span><strong>Registers:</strong> {{ previewResult.registers?.length || 0 }}</span>
              <span class="badge badge-sm" :class="previewResult.profile?.decimalCheck === false ? 'badge-error' : 'badge-success'">
                DEC: {{ previewResult.profile?.decimalCheck === false ? 'FAIL' : 'PASS' }}
              </span>
              <span class="badge badge-sm" :class="previewResult.profile?.hexCheck === false ? 'badge-error' : 'badge-success'">
                HEX: {{ previewResult.profile?.hexCheck === false ? 'FAIL' : 'PASS' }}
              </span>
              <span v-if="previewInvalidRowsCount > 0" class="badge badge-sm badge-error">{{ previewInvalidRowsCount }} dòng lỗi</span>
              <span v-if="currentUsername"><strong>Created by:</strong> {{ currentUsername }}</span>
            </div>
            <div ref="previewTableEl" class="tabulator-host register-table-host" />
          </div>
        </div>
      </div>
    </div>

    <!-- TAB 3: Import Global Memmap -->
    <div v-show="activeTab === 'global' && canManageGlobal" class="memmap-tab-pane">
      <div class="card bg-base-200/60 border border-base-300 rounded-xl shadow-sm backdrop-blur-md p-4">
        <div class="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-base-content/10 mb-3">
          <div>
            <span class="font-bold text-sm text-base-content">Import Global Memmap (PostgreSQL memmap_global)</span>
            <p class="text-xs text-base-content/60 mt-0.5">Source is SELECT-only. Preview-only by default; commit requires server env opt-in, target DB verification and insert-only privileges.</p>
          </div>
          <div class="flex items-center gap-2">
            <button type="button" class="btn btn-sm btn-outline btn-secondary gap-2" :disabled="globalLoading" @click="runGlobalPreview">
              <span v-if="globalLoading" class="loading loading-spinner loading-xs" />
              <Database v-else class="w-4 h-4" />
              <span>Preview / Dry-run</span>
            </button>
            <button
              type="button"
              class="btn btn-sm btn-primary gap-2"
              :disabled="!canCommitGlobal || globalLoading"
              @click="runGlobalCommit"
            >
              <Upload class="w-4 h-4" />
              <span>Import Qualified Profiles</span>
            </button>
          </div>
        </div>

        <div class="flex flex-wrap items-center gap-3 mb-3">
          <label class="form-control">
            <span class="label-text text-xs font-medium mb-1 block">Expected candidate profiles (optional)</span>
            <input v-model.number="globalExpected" type="number" min="0" class="input input-sm input-bordered bg-base-100 w-48 font-mono" placeholder="dynamic" />
          </label>
          <label class="flex items-center gap-2 text-xs mt-4">
            <input v-model="globalSkipConflicts" type="checkbox" class="checkbox checkbox-sm checkbox-warning" />
            <span>Skip conflicts and insert only clean profiles</span>
          </label>
          <label v-if="globalSkipConflicts" class="flex items-center gap-2 text-xs mt-4">
            <input v-model="globalConfirmSkip" type="checkbox" class="checkbox checkbox-sm checkbox-error" />
            <span>Confirm skipping conflicts (existing data untouched)</span>
          </label>
        </div>

        <div v-if="globalResult" class="space-y-3">
        <div role="alert" class="alert text-xs py-2.5" :class="globalResult.blocked ? 'alert-error' : 'alert-warning'">
          <div>
            <span class="font-bold">{{ globalResult.mode === 'dry-run' && !globalResult.blocked ? 'Preview only (0 rows written):' : '' }}</span>
            <span>{{ globalResult.message }}</span>
          </div>
        </div>
        <div class="flex flex-wrap gap-2 text-xs font-mono">
          <span class="badge badge-neutral">Candidates: {{ globalResult.snapshot?.candidateProfiles ?? 0 }}</span>
          <span class="badge badge-neutral">LoRaWAN: {{ globalResult.snapshot?.loraProfiles ?? 0 }}</span>
          <span class="badge badge-neutral">Sigfox: {{ globalResult.snapshot?.sigfoxProfiles ?? 0 }}</span>
          <span class="badge badge-success">Would insert: {{ globalResult.counts?.inserted ?? 0 }}</span>
          <span class="badge badge-ghost">Skipped: {{ globalResult.counts?.skipped ?? 0 }}</span>
          <span class="badge badge-warning">Conflict: {{ globalResult.counts?.conflict ?? 0 }}</span>
          <span class="badge badge-error">Error: {{ globalResult.counts?.error ?? 0 }}</span>
          <span class="badge badge-neutral">Written: {{ globalResult.transactionCommitted ? (globalResult.counts?.inserted ?? 0) : 0 }}</span>
        </div>
        <div v-if="globalResult.plans?.length" class="text-xs text-base-content/70">
          Plan rows: {{ globalResult.plans.length }} / Candidates: {{ globalResult.snapshot?.candidateProfiles ?? 0 }}
        </div>
        <div ref="globalPlanTableEl" class="tabulator-host register-table-host" />
        </div>
        <div v-else class="text-xs text-base-content/60 py-6 text-center">Click Preview / Dry-run to inspect snapshot and diff before importing.</div>
      </div>
    </div>

    <!-- MODAL CHI TIẾT PROFILE -->
    <dialog class="modal" :class="{ 'modal-open': detailDialogVisible }">
      <div class="modal-box w-11/12 max-w-7xl bg-base-200 border border-base-content/10 shadow-2xl p-6">
        <div class="flex items-center justify-between pb-3 border-b border-base-content/10 mb-4">
          <h3 class="font-bold text-base text-base-content">
            Chi tiết: {{ profileLabel(currentProfile) || 'Memmap Payload' }}
          </h3>
          <button type="button" class="btn btn-sm btn-ghost btn-circle" @click="closeDetailDialog">✕</button>
        </div>
        <div v-if="detailLoading" class="flex items-center justify-center py-12">
          <span class="loading loading-spinner loading-lg text-primary"></span>
        </div>
        <div v-show="!detailLoading">
          <div v-if="currentProfile" class="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs mb-4 bg-base-100 p-3.5 rounded-lg border border-base-content/10 font-mono">
            <div>
              <span class="text-base-content/60 block text-[11px] font-sans font-medium uppercase tracking-wider">ITEM_CODE</span>
              <span class="font-bold text-sm text-primary">{{ valueOf(currentProfile, 'itemCode', 'item_code') || valueOf(currentProfile, 'sku') || '—' }}</span>
            </div>
            <div>
              <span class="text-base-content/60 block text-[11px] font-sans font-medium uppercase tracking-wider">FW_VERSION</span>
              <span class="font-medium text-base-content">{{ valueOf(currentProfile, 'fwVersion', 'fw_version') || valueOf(currentProfile, 'longFw', 'long_fw') || '—' }}</span>
            </div>
            <div>
              <span class="text-base-content/60 block text-[11px] font-sans font-medium uppercase tracking-wider">Registers</span>
              <span class="badge badge-sm badge-neutral font-sans">{{ (currentProfile.registers as unknown[] | undefined)?.length ?? valueOf(currentProfile, 'registersCount', 'registers_count') ?? 0 }} registers</span>
            </div>
            <div>
              <span class="text-base-content/60 block text-[11px] font-sans font-medium uppercase tracking-wider">DEC check</span>
              <span class="badge badge-sm" :class="valueOf(currentProfile, 'decimalCheck', 'decCheck', 'dec_check') === false ? 'badge-error' : 'badge-success'">
                {{ valueOf(currentProfile, 'decimalCheck', 'decCheck', 'dec_check') === false ? 'FAIL' : 'PASS' }}
              </span>
            </div>
            <div>
              <span class="text-base-content/60 block text-[11px] font-sans font-medium uppercase tracking-wider">HEX check</span>
              <span class="badge badge-sm" :class="valueOf(currentProfile, 'hexCheck', 'hex_check') === false ? 'badge-error' : 'badge-success'">
                {{ valueOf(currentProfile, 'hexCheck', 'hex_check') === false ? 'FAIL' : 'PASS' }}
              </span>
            </div>
            <div>
              <span class="text-base-content/60 block text-[11px] font-sans font-medium uppercase tracking-wider">Created By</span>
              <span class="font-medium text-base-content">{{ valueOf(currentProfile, 'createdBy', 'created_by') || '—' }}</span>
            </div>
            <div>
              <span class="text-base-content/60 block text-[11px] font-sans font-medium uppercase tracking-wider">Date Created</span>
              <span class="text-base-content/80">{{ formatDate(valueOf(currentProfile, 'dateCreate', 'date_create', 'createdAt')) }}</span>
            </div>
          </div>
          <div ref="detailTableEl" class="tabulator-host register-table-host" />
        </div>
        <div class="modal-action mt-6 pt-3 border-t border-base-content/10">
          <button type="button" class="btn btn-sm btn-ghost" @click="closeDetailDialog">Đóng</button>
        </div>
      </div>
      <form method="dialog" class="modal-backdrop">
        <button type="button" @click="closeDetailDialog">close</button>
      </form>
    </dialog>
  </section>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import { RefreshCw, Upload, FileText, AlertTriangle, Layers, Plus, Database } from 'lucide-vue-next';
import { cyberToast as ElMessage } from '@/services/cyberToast';
import { cyberConfirm as ElMessageBox } from '@/services/cyberConfirm';
import { TabulatorFull as Tabulator } from 'tabulator-tables';
import 'tabulator-tables/dist/css/tabulator.min.css';
import { ensureTabulatorPatched } from '@/utils/patchTabulator';

ensureTabulatorPatched();

const API_BASE = '/api/plugins/memmap-manager';
type RecordRow = Record<string, unknown>;
interface PreviewResponse { valid: boolean; profile?: RecordRow; registers?: RecordRow[]; errors?: string[]; }

const route = useRoute();
const isIsolatedView = computed(() => route.query.from === 'menu' || route.query.isolated === 'true');
const router = useRouter();
const authStore = useAuthStore();
const currentUsername = computed(() => authStore.user?.username || (localStorage.getItem('itest_user') ? (() => { try { return JSON.parse(localStorage.getItem('itest_user') || '{}')?.username || ''; } catch { return ''; } })() : ''));

const activeTab = ref(route?.query?.tab === 'upload' ? 'upload' : 'manager');
const loading = ref(false);
const errorMessage = ref('');
const profiles = ref<RecordRow[]>([]);
const searchQuery = ref('');

watch(() => route?.query?.tab, (t) => {
  if (t === 'upload' || t === 'manager' || t === 'global') {
    activeTab.value = t;
    handleTabChange(t);
  }
});

interface GlobalPlanRow { status: string; connectivity: string; itemCode: string; sheet: string; shortFw: string | null; fwVersion: string | null; fwReleaseDate: string | null; fwReleaseDateStatus: string | null; hwVersion: string | null; itemCodeAliases: string[]; registerCount: number; reason?: string; }
interface GlobalResult {
  mode: string;
  blocked: boolean;
  transactionCommitted: boolean;
  message: string;
  snapshot: { candidateProfiles: number; loraProfiles: number; sigfoxProfiles: number };
  counts: { inserted: number; skipped: number; conflict: number; error: number };
  plans: GlobalPlanRow[];
}
const canManageGlobal = computed(() => authStore.isAdmin || authStore.hasPermission('memmap:profiles:manage'));
const globalLoading = ref(false);
const globalCapability = ref<{ commitEnabled: boolean; targetDbConfigured: boolean; importerUserConfigured: boolean } | null>(null);
const globalResult = ref<GlobalResult | null>(null);
const globalExpected = ref<number | undefined>(undefined);
const globalSkipConflicts = ref(false);
const globalConfirmSkip = ref(false);
const globalPlanTableEl = ref<HTMLElement>();
let globalPlanTable: Tabulator | undefined;
const canCommitGlobal = computed(() => canManageGlobal.value
  && globalCapability.value?.commitEnabled === true
  && globalCapability.value?.targetDbConfigured === true
  && globalCapability.value?.importerUserConfigured === true
  && globalResult.value?.blocked === false
  && (globalResult.value?.counts?.inserted ?? 0) > 0
  && (!globalSkipConflicts.value || globalConfirmSkip.value)
  && ((globalResult.value?.counts?.conflict ?? 0) === 0
    || (globalSkipConflicts.value && globalConfirmSkip.value))
  && ((globalResult.value?.counts?.error ?? 0) === 0)
  && (globalResult.value?.plans || []).every((p) => !p.fwReleaseDateStatus || p.fwReleaseDateStatus === 'PASS'));

function globalPayload() {
  return {
    expectedCandidateProfiles: globalExpected.value || undefined,
    skipConflicts: globalSkipConflicts.value,
    confirmSkipConflicts: globalSkipConflicts.value && globalConfirmSkip.value,
  };
}

function renderGlobalPlanTable() {
  destroyTable(globalPlanTable);
  globalPlanTable = undefined;
  if (!globalPlanTableEl.value || !globalResult.value?.plans?.length) return;
  globalPlanTable = new Tabulator(globalPlanTableEl.value, {
    data: globalResult.value.plans,
    layout: 'fitDataFill',
    height: '360px',
    pagination: true,
    paginationSize: 25,
    columns: [
      { title: 'Status', field: 'status', minWidth: 140 },
      { title: 'Connectivity', field: 'connectivity', minWidth: 110 },
      { title: 'Item Code', field: 'itemCode', minWidth: 150 },
      { title: 'Sheet', field: 'sheet', minWidth: 100 },
      { title: 'FW (short)', field: 'shortFw', minWidth: 90 },
      { title: 'FW_VERSION', field: 'fwVersion', minWidth: 110 },
      { title: 'Released Date', field: 'fwReleaseDate', minWidth: 115 },
      { title: 'Date Status', field: 'fwReleaseDateStatus', minWidth: 115 },
      { title: 'HW', field: 'hwVersion', minWidth: 90 },
      { title: 'Aliases', field: 'itemCodeAliases', minWidth: 200, formatter: (c: any) => (c.getValue() || []).join(', ') },
      { title: 'Registers', field: 'registerCount', width: 100, hozAlign: 'right' },
      { title: 'Reason', field: 'reason', minWidth: 240 },
    ],
  });
}

async function loadGlobalCapability() {
  try {
    globalCapability.value = await request<{ commitEnabled: boolean; targetDbConfigured: boolean; importerUserConfigured: boolean }>('/global/config');
  } catch {
    globalCapability.value = { commitEnabled: false, targetDbConfigured: false, importerUserConfigured: false };
  }
}

async function runGlobalPreview() {
  globalLoading.value = true;
  try {
    globalResult.value = await request<GlobalResult>('/global/import/preview', {
      method: 'POST',
      body: JSON.stringify(globalPayload()),
    });
    await nextTick();
    renderGlobalPlanTable();
    ElMessage.success('Global memmap preview completed');
  } catch (e) {
    globalResult.value = null;
    ElMessage.error(e instanceof Error ? e.message : 'Preview failed');
  } finally {
    globalLoading.value = false;
  }
}

async function runGlobalCommit() {
  if (!canCommitGlobal.value) return;
  try {
    await ElMessageBox.confirm(
      'Insert-only import into memmap_manager. Existing profiles and registers are never updated or deleted.',
      'Confirm Global Memmap Import',
      { confirmButtonText: 'Import', cancelButtonText: 'Cancel', type: 'warning' },
    );
  } catch {
    return;
  }
  globalLoading.value = true;
  try {
    globalResult.value = await request<GlobalResult>('/global/import', {
      method: 'POST',
      body: JSON.stringify(globalPayload()),
    });
    await nextTick();
    renderGlobalPlanTable();
    ElMessage.success('Global memmap import completed');
    await fetchProfiles();
  } catch (e) {
    ElMessage.error(e instanceof Error ? e.message : 'Global memmap import failed');
  } finally {
    globalLoading.value = false;
  }
}

function changeTab(tab: 'manager' | 'upload' | 'global') {
  if (tab === 'global' && !canManageGlobal.value) return;
  activeTab.value = tab;
  router?.replace({ query: { ...route.query, tab } }).catch(() => {});
  handleTabChange(tab);
}

const selectedFile = ref<File | null>(null);
const previewLoading = ref(false);
const importing = ref(false);
const previewResult = ref<PreviewResponse | null>(null);

const uploadForm = ref({ connectivity: 'LoRaWAN', itemCode: '', fwVersion: '' });

const detailDialogVisible = ref(false);
const detailLoading = ref(false);
const currentProfile = ref<RecordRow | null>(null);

const profileTableEl = ref<HTMLElement>();
const previewTableEl = ref<HTMLElement>();
const detailTableEl = ref<HTMLElement>();
let profileTable: Tabulator | undefined;
let previewTable: Tabulator | undefined;
let detailTable: Tabulator | undefined;

const fwVersionValid = computed(() => /^[0-9]{2}F[0-9]{4}$/i.test(uploadForm.value.fwVersion.trim()) || /^[0-9]+F[0-9]+$/i.test(uploadForm.value.fwVersion.trim()));
const fwVersionError = computed(() => uploadForm.value.fwVersion && !fwVersionValid.value ? 'FW_VERSION không hợp lệ (mẫu XXFXXXX với X là số, F cố định, ví dụ: 01F0001, 04F0505).' : '');
const canPreview = computed(() => Boolean(uploadForm.value.itemCode.trim() && fwVersionValid.value && selectedFile.value));
const canUpload = computed(() => canPreview.value && previewResult.value?.valid === true && previewInvalidRowsCount.value === 0 && (previewResult.value?.errors?.length ?? 0) === 0);
const previewInvalidRowsCount = computed(() => (previewResult.value?.registers || []).filter((r: RecordRow) => r.decimalValid === false || r.hexValid === false).length);

function onItemCodeInput() {
  uploadForm.value.itemCode = uploadForm.value.itemCode.toUpperCase().trim();
  invalidatePreview();
}

function normalizeFwVersion() {
  uploadForm.value.fwVersion = uploadForm.value.fwVersion.toUpperCase().replace(/\s/g, '');
  invalidatePreview();
}

function valueOf(row: RecordRow | null | undefined, ...keys: string[]) {
  for (const key of keys) {
    const v = row?.[key];
    if (v !== undefined && v !== null && v !== '') return v;
  }
  return undefined;
}

function profileLabel(p?: RecordRow | null) {
  return String(valueOf(p, 'sku', 'name', 'profileName') || '');
}

function formatDate(v?: unknown) {
  if (!v) return '—';
  const date = new Date(String(v));
  return Number.isNaN(date.valueOf()) ? String(v) : date.toLocaleString('vi-VN');
}

const registerColumns = [
  { title: 'No.', field: 'rowNumber', width: 72, formatter: (c: any) => valueOf(c.getRow().getData(), 'rowNumber', 'no', 'No.') ?? '—' },
  { title: 'Modbus Register (Decimal)', field: 'modbusRegisterDecimal', minWidth: 170, formatter: (c: any) => valueOf(c.getRow().getData(), 'modbusRegisterDecimal', 'modbusRegisterDec', 'modbus_register_dec', 'address') ?? '—' },
  { title: 'Modbus Register (Hex)', field: 'modbusRegisterHex', minWidth: 155, formatter: (c: any) => valueOf(c.getRow().getData(), 'modbusRegisterHex', 'modbus_register_hex', 'hex') ?? '—' },
  { title: 'Function Code (Read)', field: 'functionCodeRead', minWidth: 140, formatter: (c: any) => valueOf(c.getRow().getData(), 'functionCodeRead', 'fcRead', 'fc_read') ?? '—' },
  { title: 'Function Code (Write)', field: 'functionCodeWrite', minWidth: 145, formatter: (c: any) => valueOf(c.getRow().getData(), 'functionCodeWrite', 'fcWrite', 'fc_write', 'accessMode') ?? '—' },
  { title: '# of Registers', field: 'registerCount', minWidth: 120, formatter: (c: any) => valueOf(c.getRow().getData(), 'registerCount', 'numRegisters', 'num_registers') ?? '—' },
  { title: 'Description', field: 'description', minWidth: 220, formatter: (c: any) => valueOf(c.getRow().getData(), 'description', 'name') ?? '—' },
  { title: 'Range', field: 'range', minWidth: 150 },
  { title: 'End-user Default', field: 'endUserDefault', minWidth: 145, formatter: (c: any) => valueOf(c.getRow().getData(), 'endUserDefault', 'end_user_default', 'defaultValue') ?? '—' },
  { title: 'Format', field: 'format', minWidth: 120, formatter: (c: any) => valueOf(c.getRow().getData(), 'format', 'dataType') ?? '—' },
  { title: 'Downlink 5', field: 'downlink5', minWidth: 110, formatter: (c: any) => valueOf(c.getRow().getData(), 'downlink5', 'downlink_5') ?? '—' },
  { title: 'In RD1 Template', field: 'inRd1Template', minWidth: 130, formatter: (c: any) => valueOf(c.getRow().getData(), 'inRd1Template', 'in_rd1_template') ?? '—' },
  { title: 'Comment', field: 'comment', minWidth: 200, formatter: (c: any) => valueOf(c.getRow().getData(), 'comment', 'notes') ?? '—' },
];

function safeRedraw(table?: Tabulator, el?: HTMLElement | null) {
  if (!table || !el || el.offsetWidth === 0) return;
  try {
    table.redraw();
  } catch {
    // ignore
  }
}

function makeRegisterTable(host: HTMLElement, data: RecordRow[]) {
  return new Tabulator(host, {
    data,
    layout: 'fitDataFill',
    responsiveLayout: false,
    height: '440px',
    pagination: true,
    paginationSize: 25,
    paginationSizeSelector: [25, 50, 100],
    movableColumns: true,
    columns: registerColumns as any,
    rowFormatter: (row: any) => {
      const d = row.getData();
      if (d && (d.decimalValid === false || d.hexValid === false)) {
        row.getElement()?.classList?.add('table-row-invalid');
      }
    },
  });
}

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers || {});
  if (!(options.body instanceof FormData) && !headers.has('Content-Type')) headers.set('Content-Type', 'application/json');
  const token = localStorage.getItem('itest_token') || localStorage.getItem('token') || sessionStorage.getItem('token');
  if (token && !headers.has('Authorization')) headers.set('Authorization', `Bearer ${token}`);
  const res = await fetch(`${API_BASE}${endpoint}`, { ...options, headers });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.message || `Lỗi yêu cầu: ${res.status} ${res.statusText}`);
  }
  return res.json();
}

function destroyTable(t?: Tabulator) {
  t?.destroy();
}

function renderProfileTable() {
  destroyTable(profileTable);
  if (!profileTableEl.value) return;
  profileTable = new Tabulator(profileTableEl.value, {
    data: profiles.value,
    layout: 'fitColumns',
    placeholder: 'Chưa có Memmap Payload nào',
    columns: [
      {
        title: 'ITEM_CODE',
        field: 'itemCode',
        minWidth: 200,
        formatter: (c: any) => {
          const row = c.getRow().getData();
          const code = valueOf(row, 'itemCode', 'item_code') || profileLabel(row) || valueOf(row, 'sku') || '—';
          return `<span class="font-mono font-bold text-xs text-primary">${code}</span>`;
        },
      },
      {
        title: 'FW_VERSION',
        field: 'fwVersion',
        minWidth: 140,
        formatter: (c: any) => {
          const row = c.getRow().getData();
          const ver = valueOf(row, 'fwVersion', 'fw_version', 'longFw', 'long_fw') ?? '—';
          return `<span class="font-mono font-bold text-xs badge badge-neutral">${ver}</span>`;
        },
      },
      { title: 'Registers', field: 'registersCount', width: 110, hozAlign: 'right', formatter: (c: any) => String((c.getRow().getData().registers as unknown[] | undefined)?.length ?? valueOf(c.getRow().getData(), 'registersCount', 'registers_count') ?? 0) },
      { title: 'Created by', field: 'createdBy', minWidth: 130, formatter: (c: any) => valueOf(c.getRow().getData(), 'createdBy', 'created_by') ?? '—' },
      { title: 'Date create', field: 'dateCreate', minWidth: 180, formatter: (c: any) => formatDate(valueOf(c.getRow().getData(), 'dateCreate', 'date_create', 'createdAt')) },
      {
        title: 'Thao tác',
        width: 140,
        hozAlign: 'center',
        headerSort: false,
        formatter: () => `<div class="flex items-center justify-center gap-1.5"><button type="button" class="btn btn-xs btn-outline btn-primary view-action-btn">Chi tiết</button><button type="button" class="btn btn-xs btn-outline btn-error delete-action-btn">Xóa</button></div>`,
        cellClick: (_e: Event, cell: any) => {
          const target = _e.target as HTMLElement;
          const data = cell.getRow().getData();
          if (target.closest('.view-action-btn')) {
            viewDetail(String(data.id));
          } else if (target.closest('.delete-action-btn')) {
            deleteProfile(data);
          }
        }
      }
    ],
    rowContextMenu: [
      { label: 'Xem chi tiết profile', action: (_e: Event, row: any) => viewDetail(String(row.getData().id)) },
      { label: 'Xóa profile', action: (_e: Event, row: any) => deleteProfile(row.getData()) },
    ],
    rowDblClick: (_e: Event, row: any) => viewDetail(String(row.getData().id)),
  });
  applyProfileFilter();
}

function applyProfileFilter() {
  const q = searchQuery.value.trim().toLowerCase();
  if (!profileTable) return;
  if (!q) profileTable.clearFilter(true);
  else profileTable.setFilter((row: RecordRow) => JSON.stringify(row).toLowerCase().includes(q));
}

async function fetchProfiles() {
  loading.value = true;
  errorMessage.value = '';
  try {
    const data = await request<unknown>('/profiles');
    profiles.value = Array.isArray(data) ? (data as RecordRow[]) : [];
    await nextTick();
    renderProfileTable();
    await nextTick();
    safeRedraw(profileTable, profileTableEl.value);
  } catch (e) {
    errorMessage.value = e instanceof Error ? e.message : 'Không thể tải danh sách payload';
    profiles.value = [];
  } finally {
    loading.value = false;
  }
}

async function viewDetail(id: string) {
  detailDialogVisible.value = true;
  detailLoading.value = true;
  currentProfile.value = null;
  try {
    currentProfile.value = await request<RecordRow>(`/profiles/${id}`);
    detailLoading.value = false;
    await nextTick();
    requestAnimationFrame(() => {
      renderDetailTable();
      requestAnimationFrame(() => {
        safeRedraw(detailTable, detailTableEl.value);
      });
    });
  } catch (e) {
    ElMessage.error(e instanceof Error ? e.message : 'Không thể tải profile');
    detailDialogVisible.value = false;
    detailLoading.value = false;
  }
}

function renderDetailTable() {
  destroyDetailTable();
  if (detailTableEl.value) {
    detailTable = makeRegisterTable(detailTableEl.value, (currentProfile.value?.registers as RecordRow[] | undefined) || []);
  }
}

function destroyDetailTable() {
  destroyTable(detailTable);
  detailTable = undefined;
}

function closeDetailDialog() {
  detailDialogVisible.value = false;
  destroyDetailTable();
}

async function deleteProfile(profile: RecordRow) {
  try {
    await ElMessageBox.confirm(
      `Xóa ${profileLabel(profile) || 'profile này'} và toàn bộ registers? Thao tác không thể hoàn tác.`,
      'Xác nhận xóa',
      { confirmButtonText: 'Xóa', cancelButtonText: 'Hủy', type: 'warning' }
    );
    await request(`/profiles/${profile.id}`, { method: 'DELETE' });
    ElMessage.success('Đã xóa Memmap Payload');
    await fetchProfiles();
  } catch (e) {
    if (e !== 'cancel' && e !== 'close') {
      ElMessage.error(e instanceof Error ? e.message : 'Không thể xóa payload');
    }
  }
}

function invalidatePreview() {
  if (previewResult.value) {
    previewResult.value = null;
    destroyTable(previewTable);
    previewTable = undefined;
  }
}

function onFileInputChange(event: Event) {
  const target = event.target as HTMLInputElement;
  const file = target.files?.[0];
  if (file) {
    selectedFile.value = file;
    invalidatePreview();
    if (canPreview.value) void runPreview();
  }
}

function handleFileRemove() {
  selectedFile.value = null;
  invalidatePreview();
}

function appendPayload(form: FormData) {
  if (!selectedFile.value) return;
  form.append('file', selectedFile.value);
  form.append('itemCode', uploadForm.value.itemCode);
  form.append('fwVersion', uploadForm.value.fwVersion);
  // Compatibility params for existing endpoints if needed
  form.append('sku', uploadForm.value.itemCode);
  form.append('longFw', uploadForm.value.fwVersion);
  const author = currentUsername.value;
  if (author) form.append('createdBy', author);
}

async function runPreview() {
  if (!canPreview.value) return;
  previewLoading.value = true;
  try {
    const form = new FormData();
    appendPayload(form);
    previewResult.value = await request<PreviewResponse>('/import/preview', { method: 'POST', body: form });
    await nextTick();
    destroyTable(previewTable);
    if (previewTableEl.value) {
      previewTable = makeRegisterTable(previewTableEl.value, previewResult.value.registers || []);
      requestAnimationFrame(() => {
        safeRedraw(previewTable, previewTableEl.value);
      });
    }
    ElMessage[previewResult.value.valid ? 'success' : 'warning'](previewResult.value.valid ? 'Payload hợp lệ và sẵn sàng Upload' : 'Payload có lỗi');
  } catch (e) {
    previewResult.value = { valid: false, errors: [e instanceof Error ? e.message : 'Lỗi khi preview'] };
  } finally {
    previewLoading.value = false;
  }
}

async function submitImport() {
  if (!canUpload.value) return;
  importing.value = true;
  try {
    const form = new FormData();
    appendPayload(form);
    await request('/import', { method: 'POST', body: form });
    ElMessage.success('Đã upload Memmap Payload');
    selectedFile.value = null;
    previewResult.value = null;
    activeTab.value = 'manager';
    await fetchProfiles();
  } catch (e) {
    ElMessage.error(e instanceof Error ? e.message : 'Không thể upload payload');
  } finally {
    importing.value = false;
  }
}

async function handleTabChange(tab: string | number) {
  if (tab === 'global' && !canManageGlobal.value) return;
  if (tab === 'global') await loadGlobalCapability();
  if (tab === 'manager') {
    if (profiles.value.length === 0) {
      await fetchProfiles();
    } else {
      await nextTick();
      safeRedraw(profileTable, profileTableEl.value);
    }
  } else if (tab === 'upload') {
    await nextTick();
    safeRedraw(previewTable, previewTableEl.value);
  }
}

watch(searchQuery, applyProfileFilter);
onMounted(async () => {
  await fetchProfiles();
  if (activeTab.value === 'upload') {
    await handleTabChange('upload');
  }
});
onBeforeUnmount(() => {
  destroyTable(profileTable);
  destroyTable(previewTable);
  destroyDetailTable();
  destroyTable(globalPlanTable);
  globalPlanTable = undefined;
});
</script>

<style scoped>
.memmap-page {
  display: flex;
  flex-direction: column;
  gap: 16px;
  background: transparent;
}
.memmap-tab-pane {
  display: block;
  width: 100%;
}
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
}
.eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-family: var(--cyber-font-mono, 'JetBrains Mono', monospace);
  font-size: 11px;
  letter-spacing: 1.5px;
  color: hsl(var(--p));
  text-transform: uppercase;
  margin-bottom: 4px;
}
.live-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: hsl(var(--p));
}
.page-header h2 {
  margin: 4px 0;
  font-size: 22px;
  font-weight: 700;
  letter-spacing: 0.5px;
  color: hsl(var(--bc));
}
.page-header p {
  margin: 0;
  font-size: 13px;
  color: hsl(var(--bc) / 0.7);
}
.tabulator-host {
  width: 100%;
}
.profile-table-host {
  min-height: 180px;
}
.register-table-host {
  min-height: 280px;
}
:deep(.tabulator) {
  font-size: 12px;
  border-color: hsl(var(--bc) / 0.15);
  background-color: transparent !important;
}
:deep(.tabulator .tabulator-header) {
  background: hsl(var(--b2, 220 18% 18%)) !important;
  color: hsl(var(--bc)) !important;
  border-bottom: 1px solid hsl(var(--bc) / 0.15) !important;
}
:deep(.tabulator .tabulator-row) {
  background: transparent !important;
  color: hsl(var(--bc)) !important;
  border-bottom: 1px solid hsl(var(--bc) / 0.08) !important;
}
:deep(.tabulator .tabulator-row.tabulator-row-even) {
  background: hsl(var(--bc) / 0.02) !important;
}
:deep(.tabulator .tabulator-row:hover) {
  background-color: hsl(var(--bc) / 0.06) !important;
}
:deep(.tabulator .tabulator-row.table-row-invalid) {
  background-color: hsl(var(--er) / 0.15) !important;
  color: hsl(var(--er)) !important;
}
:deep(.tabulator .tabulator-row.table-row-invalid:hover) {
  background-color: hsl(var(--er) / 0.25) !important;
}
:deep(.tabulator .tabulator-header .tabulator-col.tabulator-frozen) {
  background: hsl(var(--b2, 220 18% 18%)) !important;
}
:deep(.tabulator .tabulator-row .tabulator-cell.tabulator-frozen) {
  background: hsl(var(--b1)) !important;
}
:deep(.tabulator .tabulator-row.tabulator-row-even .tabulator-cell.tabulator-frozen) {
  background: hsl(var(--b2)) !important;
}
:deep(.tabulator .tabulator-row:hover .tabulator-cell.tabulator-frozen) {
  background: hsl(var(--b3)) !important;
}
:deep(.tabulator .tabulator-cell) {
  border-right-color: hsl(var(--bc) / 0.08) !important;
}
:deep(.tabulator .tabulator-footer) {
  background: hsl(var(--b2)) !important;
  border-top: 1px solid hsl(var(--bc) / 0.15) !important;
  color: hsl(var(--bc) / 0.7) !important;
}
:deep(.tabulator-page) {
  background: hsl(var(--b3)) !important;
  border-color: hsl(var(--bc) / 0.15) !important;
  color: hsl(var(--bc)) !important;
}
:deep(.tabulator-page.active) {
  background: hsl(var(--p)) !important;
  color: hsl(var(--pc)) !important;
}
</style>
