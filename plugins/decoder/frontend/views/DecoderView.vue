<template>
  <div class="decoder-view w-full max-w-[1720px] mx-auto p-4 md:p-6 space-y-4">
    <!-- Header -->
    <header class="page-header flex flex-wrap items-center justify-between gap-4 p-4 md:p-5 bg-base-200/60 border border-base-300 rounded-xl backdrop-blur-md shadow-sm mb-4">
      <div class="header-title">
        <div class="eyebrow flex items-center gap-2 text-xs font-mono text-primary font-bold">
          <span class="w-2 h-2 rounded-full bg-primary animate-pulse" /> DECODER ENGINE
        </div>
        <h2 class="text-xl md:text-2xl font-bold flex items-center gap-2.5 tracking-tight text-base-content mt-0.5">
          <Cpu class="w-6 h-6 text-primary" />
          <span>LoRaWAN Decoder (Payload Decoder)</span>
        </h2>
        <p class="subtitle text-xs text-base-content/70 mt-1">
          Manage standard LoRaWAN payload decoder JS scripts, auto-detected by SKU &amp; LONG_FW from MemMap.
        </p>
      </div>

      <div class="header-actions flex items-center gap-2 flex-wrap">
        <button
          type="button"
          class="btn btn-primary btn-sm gap-2 shadow-sm"
          @click="openCreateDialog"
        >
          <Plus class="w-4 h-4" />
          Create New Decoder
        </button>

        <button
          type="button"
          class="btn btn-outline btn-sm gap-2"
          :disabled="loading"
          @click="refreshData"
        >
          <RefreshCw class="w-4 h-4" :class="{ 'animate-spin': loading }" />
          Refresh
        </button>
      </div>
    </header>

    <!-- Main Tabs -->
    <div v-if="!isIsolatedView" role="tablist" class="tabs tabs-boxed bg-base-200/60 p-1 mb-4 border border-base-300 rounded-xl flex flex-wrap gap-1">
      <button
        role="tab"
        type="button"
        class="tab font-semibold transition-all flex items-center gap-2 rounded-lg"
        :class="{ 'tab-active !bg-primary !text-primary-content shadow-sm': activeTab === 'list' }"
        @click="activeTab = 'list'"
      >
        <List class="w-4 h-4" />
        Decoder List
      </button>
      <button
        role="tab"
        type="button"
        class="tab font-semibold transition-all flex items-center gap-2 rounded-lg"
        :class="{ 'tab-active !bg-primary !text-primary-content shadow-sm': activeTab === 'memmap' }"
        @click="activeTab = 'memmap'"
      >
        <Link2 class="w-4 h-4" />
        MemMap Linking
      </button>
      <button
        role="tab"
        type="button"
        class="tab font-semibold transition-all flex items-center gap-2 rounded-lg"
        :class="{ 'tab-active !bg-primary !text-primary-content shadow-sm': activeTab === 'sandbox' }"
        @click="activeTab = 'sandbox'"
      >
        <Terminal class="w-4 h-4" />
        Decoder Sandbox
      </button>
    </div>

    <!-- TAB 1: Decoder Scripts -->
    <div v-if="activeTab === 'list'" class="space-y-4">
      <!-- Filter Bar -->
      <div class="card bg-base-200/60 border border-base-content/10 p-4 shadow-sm backdrop-blur-md">
        <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-12 gap-3 items-end">
          <div class="form-control md:col-span-5">
            <label class="label py-1"><span class="label-text text-xs font-medium">Search</span></label>
            <div class="relative">
              <Search class="w-4 h-4 absolute left-3 top-2.5 text-base-content/40" />
              <input
                v-model="filters.search"
                type="text"
                placeholder="Search by name, ITEM CODE, FW VERSION..."
                class="input input-sm input-bordered bg-base-100 pl-9 text-xs w-full"
                @keyup.enter="loadScripts"
              />
            </div>
          </div>

          <div class="form-control md:col-span-3">
            <label class="label py-1"><span class="label-text text-xs font-medium">ITEM_CODE</span></label>
            <select v-model="filters.itemCode" class="select select-sm select-bordered bg-base-100 text-xs w-full" @change="loadScripts">
              <option value="">All ITEM CODE</option>
              <option v-for="code in uniqueItemCodes" :key="code" :value="code">{{ code }}</option>
            </select>
          </div>

          <div class="form-control md:col-span-2">
            <label class="label py-1"><span class="label-text text-xs font-medium">Status</span></label>
            <select v-model="filters.isActive" class="select select-sm select-bordered bg-base-100 text-xs w-full" @change="loadScripts">
              <option value="">All</option>
              <option value="true">Active</option>
              <option value="false">Inactive</option>
            </select>
          </div>

          <div class="md:col-span-2 flex items-center gap-2">
            <button
              type="button"
              class="btn btn-primary btn-sm flex-1 gap-1.5"
              :disabled="loading"
              @click="loadScripts"
            >
              <Search class="w-3.5 h-3.5" :class="{ 'animate-spin': loading }" />
              Filter
            </button>
            <button
              type="button"
              class="btn btn-ghost btn-sm gap-1"
              @click="resetFilters"
            >
              <RotateCcw class="w-3.5 h-3.5" />
              Reset
            </button>
          </div>
        </div>
      </div>

      <!-- Table Card -->
      <div class="card bg-base-200/50 border border-base-content/10 shadow-sm overflow-hidden">
        <div class="overflow-x-auto">
          <table class="table table-zebra table-sm w-full">
            <thead class="bg-base-300/60 font-mono text-xs uppercase text-base-content/70">
              <tr>
                <th>Decoder Name</th>
                <th>ITEM CODE</th>
                <th>FW VERSION</th>
                <th class="text-center w-28">Status</th>
                <th class="text-right w-44">Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="loading && scriptList.length === 0">
                <td colspan="5" class="text-center py-8 text-base-content/50">
                  <span class="loading loading-spinner loading-md text-primary mr-2"></span> Loading decoders...
                </td>
              </tr>
              <tr v-else-if="scriptList.length === 0">
                <td colspan="5" class="text-center py-8 text-base-content/40 font-mono text-sm">
                  No decoder scripts yet. Click "Create New Decoder"!
                </td>
              </tr>
              <tr v-for="row in scriptList" :key="row.id" class="hover:bg-base-300/30 transition-colors">
                <td>
                  <div class="font-bold text-sm text-base-content flex items-center gap-2">
                    <span>{{ row.name }}</span>
                    <span v-if="row.version" class="badge badge-outline badge-xs font-mono">v{{ row.version }}</span>
                  </div>
                  <div class="text-xs text-base-content/60 mt-0.5 line-clamp-1">{{ row.description || 'No description' }}</div>
                </td>
                <td>
                  <div class="font-mono text-xs font-bold text-primary">{{ row.itemCode || row.sku || 'Not set' }}</div>
                </td>
                <td>
                  <div class="font-mono text-xs text-base-content/70">{{ row.fwVersion || row.longFw || row.fwCode || 'Default' }}</div>
                </td>
                <td class="text-center">
                  <input
                    type="checkbox"
                    class="toggle toggle-primary toggle-sm"
                    :checked="row.isActive"
                    @change="row.isActive = !row.isActive; toggleScriptStatus(row)"
                  />
                </td>
                <td class="text-right">
                  <div class="flex items-center justify-end gap-1">
                    <button
                      type="button"
                      class="btn btn-sm btn-square bg-blue-600/15 hover:bg-blue-600/25 text-blue-600 border border-blue-500/30 hover:border-blue-500/50 rounded-lg shadow-none"
                      title="Run test"
                      aria-label="Run test"
                      @click="testInSandbox(row)"
                    >
                      <Play class="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      class="btn btn-sm btn-square bg-sky-500/10 hover:bg-sky-500/20 text-sky-500 border border-sky-500/30 hover:border-sky-500/50 rounded-lg shadow-none"
                      title="Edit"
                      aria-label="Edit"
                      @click="openEditDialog(row)"
                    >
                      <Edit class="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      class="btn btn-sm btn-square bg-rose-500/10 hover:bg-rose-500/20 text-rose-500 border border-rose-500/30 hover:border-rose-500/50 rounded-lg shadow-none"
                      title="Delete decoder"
                      aria-label="Delete decoder"
                      @click="confirmDelete(row)"
                    >
                      <Trash2 class="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- TAB 2: MemMap Linking -->
    <div v-else-if="activeTab === 'memmap'" class="space-y-4">
      <div class="card bg-base-200/60 border border-base-content/10 p-4 shadow-sm backdrop-blur-md">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div class="relative w-full sm:w-80">
            <Search class="w-4 h-4 absolute left-3 top-2.5 text-base-content/40" />
            <input
              v-model="memmapSearch"
              type="text"
              placeholder="Search by SKU, model, LONG FW..."
              class="input input-sm input-bordered bg-base-100 pl-9 text-xs w-full"
            />
          </div>
          <span class="text-xs text-base-content/60 font-mono">
            Total: {{ filteredMemmaps.length }} device profiles
          </span>
        </div>
      </div>

      <div class="card bg-base-200/50 border border-base-content/10 shadow-sm overflow-hidden">
        <div class="overflow-x-auto">
          <table class="table table-zebra table-sm w-full">
            <thead class="bg-base-300/60 font-mono text-xs uppercase text-base-content/70">
              <tr>
                <th class="w-20 text-center">Profile ID</th>
                <th>Device Name / Profile</th>
                <th>ITEM_CODE</th>
                <th>FW_VERSION</th>
                <th class="text-center w-36">Decoder Status</th>
                <th class="text-right w-36">Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="loadingMemmaps && memmapList.length === 0">
                <td colspan="6" class="text-center py-8 text-base-content/50">
                  <span class="loading loading-spinner loading-md text-primary mr-2"></span> Loading MemMap data...
                </td>
              </tr>
              <tr v-else-if="filteredMemmaps.length === 0">
                <td colspan="6" class="text-center py-8 text-base-content/40 font-mono text-sm">
                  No matching MemMap configuration found
                </td>
              </tr>
              <tr v-for="row in filteredMemmaps" :key="row.id || row.profileId" class="hover:bg-base-300/30 transition-colors">
                <td class="text-center font-mono text-xs text-base-content/60">{{ row.id || row.profileId || '—' }}</td>
                <td>
                  <div class="font-bold text-xs text-base-content">{{ row.modelName || row.name || 'Unnamed device' }}</div>
                  <div class="text-[11px] text-base-content/50 font-mono">{{ row.description || '' }}</div>
                </td>
                <td>
                  <span class="badge badge-primary badge-sm font-mono font-bold">{{ row.itemCode }}</span>
                </td>
                <td>
                  <span class="badge badge-ghost badge-sm font-mono">{{ row.fwVersion || 'All' }}</span>
                </td>
                <td class="text-center">
                  <span
                    class="badge badge-sm font-mono gap-1"
                    :class="row.hasDecoder ? 'badge-success text-success-content' : 'badge-warning text-warning-content'"
                  >
                    <Check v-if="row.hasDecoder" class="w-3 h-3" />
                    <AlertCircle v-else class="w-3 h-3" />
                    {{ row.hasDecoder ? 'Decoder Assigned' : 'No Decoder' }}
                  </span>
                </td>
                <td class="text-right">
                  <button
                    v-if="!row.hasDecoder"
                    type="button"
                    class="btn btn-xs btn-outline btn-primary gap-1"
                    @click="assignDecoderFromMemmap(row)"
                  >
                    <Plus class="w-3 h-3" />
                    Assign Decoder
                  </button>
                  <button
                    v-else
                    type="button"
                    class="btn btn-xs btn-ghost text-success gap-1 font-semibold"
                    @click="goToDecoderOfMemmap(row)"
                  >
                    <Eye class="w-3.5 h-3.5" />
                    Xem Decoder
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- TAB 3: Interactive Sandbox -->
    <div v-else-if="activeTab === 'sandbox'" class="space-y-4">
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <!-- Configuration / Script column -->
        <div class="lg:col-span-6 card bg-base-200/60 border border-base-content/10 shadow-sm p-5 space-y-4">
          <div class="flex items-center justify-between border-b border-base-content/10 pb-3">
            <span class="font-bold text-sm flex items-center gap-2 text-base-content">
              <FileCode class="w-4 h-4 text-primary" />
              LoRaWAN JavaScript Script
            </span>
            <div class="flex flex-wrap items-center gap-1.5">
              <button type="button" class="btn min-h-11" @click="loadSampleScript('daviteq')">WSLRW-DI FW 3</button>
              <button
                type="button"
                class="btn btn-xs btn-outline"
                @click="loadSampleScript('chirpstack_v4')"
              >
                ChirpStack v4 template
              </button>
              <button
                type="button"
                class="btn btn-xs btn-outline"
                @click="loadSampleScript('ttn_v3')"
              >
                TTN v3 template
              </button>
            </div>
          </div>

          <!-- Script Textarea -->
          <div class="form-control">
            <textarea
              v-model="sandboxForm.script"
              rows="12"
              class="textarea textarea-bordered bg-base-300 font-mono text-xs text-base-content leading-relaxed w-full focus:outline-none"
              placeholder="// Enter decodeUplink(input) function..."
            ></textarea>
          </div>

          <!-- Payload & Port Form -->
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div class="form-control sm:col-span-2">
              <label class="label py-1"><span class="label-text text-xs font-medium">Sample HEX payload:</span></label>
              <input
                v-model="sandboxForm.payload"
                type="text"
                placeholder="09C4138805..."
                class="input input-sm input-bordered bg-base-100 font-mono text-xs w-full"
              />
            </div>
            <div class="form-control">
              <label class="label py-1"><span class="label-text text-xs font-medium">fPort:</span></label>
              <input
                v-model.number="sandboxForm.fPort"
                type="number"
                min="1"
                max="223"
                class="input input-sm input-bordered bg-base-100 font-mono text-xs w-full"
              />
            </div>
          </div>

          <button
            type="button"
            class="btn btn-primary btn-sm w-full gap-2 mt-2"
            :disabled="runningTest"
            @click="runSandboxDecode"
          >
            <Play class="w-4 h-4" :class="{ 'animate-pulse': runningTest }" />
            Decode Now (Execute Sandbox)
          </button>
        </div>

        <!-- Result column -->
        <div class="lg:col-span-6 card bg-base-200/50 border border-base-content/10 shadow-sm overflow-hidden">
          <div class="p-3 border-b border-base-content/10 flex items-center justify-between text-xs font-semibold text-base-content">
            <div class="flex items-center gap-2 font-mono text-cyan-400">
              <Cpu class="w-4 h-4" />
              <span>DECODE RESULT (TELEMETRY JSON)</span>
            </div>
            <span v-if="testResult" class="badge badge-success badge-sm font-mono text-success-content">
              SUCCESS
            </span>
            <span v-else-if="testError" class="badge badge-error badge-sm font-mono text-error-content">
              ERROR
            </span>
          </div>

          <!-- Error Alert -->
          <div v-if="testError" class="p-4 bg-error/10 border-b border-error/20 flex items-start gap-3 text-xs text-error">
            <AlertCircle class="w-5 h-5 flex-shrink-0 mt-0.5" />
            <div class="font-mono">{{ testError }}</div>
          </div>

          <!-- Result Container -->
          <div class="p-4 bg-base-300/80 font-mono text-xs overflow-x-auto min-h-[380px] max-h-[500px] overflow-y-auto">
            <pre class="text-base-content"><code>{{ testResult ? JSON.stringify(testResult, null, 2) : '// Click "Decode Now" to see the parsed JSON result...' }}</code></pre>
          </div>
        </div>
      </div>
    </div>

    <!-- DIALOG / MODAL: Add / Edit Decoder Script -->
    <dialog class="modal" :class="{ 'modal-open': editorDialogVisible }" @keydown.esc="editorDialogVisible = false">
      <div class="modal-box max-w-4xl bg-base-100 border border-base-content/15 shadow-2xl p-6 space-y-5">
        <div class="flex items-center justify-between border-b border-base-content/10 pb-3">
          <div class="flex items-center gap-2 text-lg font-bold text-base-content">
            <Cpu class="w-5 h-5 text-primary" />
            <span>{{ isEditing ? 'Edit Decoder' : 'Create New LoRaWAN Decoder' }}</span>
          </div>
          <button type="button" class="btn btn-sm btn-ghost btn-circle" @click="editorDialogVisible = false">
            <X class="w-4 h-4" />
          </button>
        </div>

        <form @submit.prevent="submitForm" class="space-y-4">
          <!-- Name -->
          <div class="form-control">
            <label class="label py-1"><span class="label-text text-xs font-semibold">Decoder name <span class="text-error">*</span></span></label>
            <input
              v-model="form.name"
              type="text"
              placeholder="VD: WS433-CL - LoRaWAN Soil Moisture Decoder"
              class="input input-sm input-bordered bg-base-100 text-xs w-full"
              required
            />
          </div>

          <!-- ITEM_CODE & FW_VERSION Grid -->
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div class="form-control">
              <label class="label py-1"><span class="label-text text-xs font-semibold">ITEM_CODE <span class="text-error">*</span></span></label>
              <input
                id="decoder-item-code"
                v-model.trim="form.itemCode"
                type="text"
                list="itemcode-datalist"
                maxlength="100"
                class="input input-sm input-bordered bg-base-100 text-xs font-mono uppercase w-full"
                required
                @input="handleFormItemCodeChange"
              />
              <datalist id="itemcode-datalist">
                <option v-for="code in memmapItemCodeOptions" :key="code" :value="code" />
              </datalist>
            </div>

            <div class="form-control">
              <label class="label py-1"><span class="label-text text-xs font-semibold">FW_VERSION <span class="text-error">*</span></span></label>
              <input
                id="decoder-fw-version"
                v-model.trim="form.fwVersion"
                type="text"
                list="fwversion-datalist"
                maxlength="6"
                class="input input-sm input-bordered bg-base-100 text-xs font-mono uppercase w-full"
                :class="{ 'input-error': fwVersionError }"
                required
                @input="handleFormFwVersionChange"
              />
              <datalist id="fwversion-datalist">
                <option v-for="fw in availableFwOptions" :key="fw" :value="fw" />
              </datalist>
              <span v-if="fwVersionError" class="text-[11px] text-error mt-0.5">{{ fwVersionError }}</span>
            </div>
          </div>

          <!-- Description -->
          <div class="form-control">
            <label class="label py-1"><span class="label-text text-xs font-medium">Description</span></label>
            <textarea
              v-model="form.description"
              rows="2"
              placeholder="Notes about packet format or device..."
              class="textarea textarea-bordered bg-base-100 text-xs w-full"
            ></textarea>
          </div>

          <!-- Script JS Header & Actions -->
          <div class="flex items-center justify-between border-t border-base-content/10 pt-3">
            <span class="font-bold text-xs text-base-content">JavaScript Script Content: <span class="text-error">*</span></span>
            <div class="flex items-center gap-2">
              <button
                type="button"
                class="btn btn-xs btn-ghost text-primary"
                @click="fillFormSampleScript('chirpstack_v4')"
              >
                Template ChirpStack v4
              </button>
              <label class="btn btn-xs btn-outline gap-1 cursor-pointer">
                <Upload class="w-3.5 h-3.5" />
                <span>Upload .js</span>
                <input type="file" class="hidden" accept=".js,.txt" @change="handleFileUpload" />
              </label>
            </div>
          </div>

          <!-- Code Editor -->
          <div class="form-control">
            <textarea
              v-model="form.script"
              rows="10"
              class="textarea textarea-bordered bg-base-300 font-mono text-xs text-base-content leading-relaxed w-full"
              placeholder="// Enter decoder JavaScript code..."
              required
            ></textarea>
          </div>

          <!-- Sample Payload & Port -->
          <div class="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
            <div class="form-control sm:col-span-7">
              <label class="label py-1"><span class="label-text text-xs font-medium">Test HEX Payload:</span></label>
              <input
                v-model="form.samplePayload"
                type="text"
                placeholder="09C4138805..."
                class="input input-sm input-bordered bg-base-100 font-mono text-xs w-full"
              />
            </div>
            <div class="form-control sm:col-span-2">
              <label class="label py-1"><span class="label-text text-xs font-medium">fPort:</span></label>
              <input
                v-model.number="form.sampleFport"
                type="number"
                min="1"
                max="223"
                class="input input-sm input-bordered bg-base-100 font-mono text-xs w-full"
              />
            </div>
            <div class="sm:col-span-3">
              <button
                type="button"
                class="btn btn-sm btn-outline btn-info w-full gap-1.5"
                :disabled="testingFormScript"
                @click="testCurrentFormScript"
              >
                <Play class="w-3.5 h-3.5" :class="{ 'animate-pulse': testingFormScript }" />
                Run Test Now
              </button>
            </div>
          </div>

          <!-- Active toggle -->
          <div class="flex items-center gap-3 pt-2">
            <input
              v-model="form.isActive"
              type="checkbox"
              class="toggle toggle-primary toggle-sm"
              id="script-active-toggle"
            />
            <label for="script-active-toggle" class="text-xs font-semibold cursor-pointer select-none">
              Enable immediately for devices with this SKU &amp; LONG FW
            </label>
          </div>

          <!-- Modal Action Buttons -->
          <div class="modal-action border-t border-base-content/10 pt-4">
            <button
              type="button"
              class="btn btn-ghost btn-sm"
              @click="editorDialogVisible = false"
            >
              Cancel
            </button>
            <button
              type="submit"
              class="btn btn-primary btn-sm gap-2"
              :disabled="submittingForm"
            >
              <span v-if="submittingForm" class="loading loading-spinner loading-xs"></span>
              {{ isEditing ? 'Update Decoder' : 'Save Decoder' }}
            </button>
          </div>
        </form>
      </div>
    </dialog>

    <!-- MODAL: Test Script Result Details -->
    <dialog class="modal" :class="{ 'modal-open': testModalVisible }">
      <div class="modal-box max-w-2xl bg-base-100 border border-base-content/15 shadow-2xl p-5 space-y-4">
        <div class="flex items-center justify-between border-b border-base-content/10 pb-2">
          <div class="flex items-center gap-2 font-bold text-sm text-success">
            <Check class="w-4 h-4" />
            <span>Script Test Passed</span>
          </div>
          <button type="button" class="btn btn-xs btn-ghost btn-circle" @click="testModalVisible = false">
            <X class="w-4 h-4" />
          </button>
        </div>

        <div class="p-4 bg-base-300/80 rounded-lg font-mono text-xs overflow-x-auto max-h-[350px] overflow-y-auto">
          <pre class="text-base-content"><code>{{ testModalContent }}</code></pre>
        </div>

        <div class="modal-action pt-2">
          <button type="button" class="btn btn-primary btn-sm" @click="testModalVisible = false">
            Close
          </button>
        </div>
      </div>
    </dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, watch, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import {
  Cpu,
  Radio,
  Plus,
  RefreshCw,
  Search,
  RotateCcw,
  Play,
  Edit,
  Trash2,
  List,
  Link2,
  Terminal,
  FileCode,
  Upload,
  Check,
  AlertCircle,
  Eye,
  X,
} from 'lucide-vue-next';
import httpClient from '@/api/httpClient';
import { cyberToast, cyberConfirm } from '@/cyber/hud';

let daviteqSample = '';

// Standard ChirpStack v4 script template
const CHIRPSTACK_V4_SAMPLE = `// Decode uplink function for ChirpStack v4
// Input: bytes (array of numbers), fPort (number)
// Output: decoded object or null
function decodeUplink(input) {
  var bytes = input.bytes;
  var fPort = input.fPort;
  var decoded = {};

  if (fPort === 1) {
    // Example: 2 bytes temperature (int16), 2 bytes humidity (uint16), 1 byte battery
    if (bytes.length >= 5) {
      var rawTemp = (bytes[0] << 8) | bytes[1];
      if (rawTemp > 32767) rawTemp -= 65536;
      decoded.temperature = rawTemp / 100.0; // °C
      
      var rawHum = (bytes[2] << 8) | bytes[3];
      decoded.humidity = rawHum / 100.0;     // %RH
      
      decoded.battery = bytes[4];            // %
    }
  }

  return {
    data: decoded
  };
}`;

const TTN_V3_SAMPLE = `// Decode uplink function for The Things Network (TTN) v3
function decodeUplink(input) {
  var bytes = input.bytes;
  var fPort = input.fPort;
  var data = {};
  var warnings = [];

  switch (fPort) {
    case 1:
      data.raw = bytes.map(function(b) {
        return ('0' + b.toString(16)).slice(-2);
      }).join('').toUpperCase();
      break;
    default:
      warnings.push("Unsupported fPort: " + fPort);
  }

  return {
    data: data,
    warnings: warnings
  };
}`;

// Fallback logic
async function requestWithFallback(method: 'get' | 'post' | 'put' | 'delete', path: string, data?: any) {
  try {
    return await (httpClient as any)[method](`/plugins/decoder${path}`, data);
  } catch (err: any) {
    if (err?.response?.status === 404 || err?.status === 404) {
      return await (httpClient as any)[method](`/decoder${path}`, data);
    }
    throw err;
  }
}

// State
const route = useRoute();
const router = useRouter();

const isIsolatedView = computed(() => route.query.from === 'menu' || route.query.isolated === 'true');
const activeTab = ref<'list' | 'memmap' | 'sandbox'>('list');
watch(() => route.query.tab, (value) => {
  const tab = value === 'memmaps' ? 'memmap' : value;
  if (typeof tab === 'string' && ["list","memmap","sandbox"].includes(tab)) activeTab.value = tab as typeof activeTab.value;
}, { immediate: true });
const loading = ref(false);
const scriptList = ref<any[]>([]);

// Filters
const filters = reactive({
  search: '',
  itemCode: '',
  isActive: '',
});

// Memmaps
const loadingMemmaps = ref(false);
const memmapList = ref<any[]>([]);
const memmapSearch = ref('');

// Sandbox State
const runningTest = ref(false);
const testResult = ref<any>(null);
const testError = ref<string>('');
const sandboxForm = reactive({
  script: CHIRPSTACK_V4_SAMPLE,
  payload: '09C4138805',
  fPort: 1,
});

// Editor Dialog State
const editorDialogVisible = ref(false);
const isEditing = ref(false);
const submittingForm = ref(false);
const testingFormScript = ref(false);
const editingId = ref<string | null>(null);

// Test Result Modal State
const testModalVisible = ref(false);
const testModalContent = ref('');

const form = reactive({
  name: '',
  sku: '',
  longFw: '',
  itemCode: '',
  fwVersion: '',
  fwCode: '',
  description: '',
  script: CHIRPSTACK_V4_SAMPLE,
  samplePayload: '09C4138805',
  sampleFport: 1,
  isActive: true,
});

const fwVersionRegex = /^[0-9]+F[0-9]+$/i;
const fwVersionError = computed(() => {
  if (!form.fwVersion) return '';
  return !fwVersionRegex.test(form.fwVersion) ? 'FW VERSION must be XXFXXXX (X is a digit, e.g. 4F0505, 32F0505)' : '';
});

// Computed
const uniqueItemCodes = computed(() => {
  const codes = new Set<string>();
  scriptList.value.forEach((s) => {
    const code = s.itemCode || s.sku;
    if (code) codes.add(code);
  });
  return Array.from(codes);
});

const memmapItemCodeOptions = computed(() => {
  const codes = new Set<string>();
  memmapList.value.forEach((m) => {
    const code = m.itemCode || m.item_code || m.sku;
    if (code) codes.add(code);
  });
  return Array.from(codes);
});

const availableFwOptions = computed(() => {
  const selectedItem = form.itemCode || form.sku;
  if (!selectedItem) return [];
  const fws = new Set<string>();
  memmapList.value
    .filter((m) => (m.itemCode || m.item_code || m.sku) === selectedItem)
    .forEach((m) => {
      const fw = m.fwVersion || m.fw_version || m.longFw || m.firmwareVersion;
      if (fw) fws.add(fw);
    });
  return Array.from(fws);
});

const filteredMemmaps = computed(() => {
  return memmapList.value
    .map((m) => {
      const mItem = (m.itemCode || m.item_code || m.sku || '').toLowerCase();
      const mFw = (m.fwVersion || m.fw_version || m.longFw || m.firmwareVersion || '').toLowerCase();
      const matchedDecoder = scriptList.value.find((s) => {
        const sItem = (s.itemCode || s.sku || '').toLowerCase();
        const sFw = (s.longFw || s.fwCode || '').toLowerCase();
        return sItem === mItem && (!sFw || sFw === mFw);
      });
      return {
        ...m,
        itemCode: m.itemCode || m.item_code || m.sku,
        fwVersion: m.fwVersion || m.fw_version || m.longFw || m.firmwareVersion,
        hasDecoder: !!matchedDecoder,
        decoderId: matchedDecoder?.id,
      };
    })
    .filter((m) => {
      if (!memmapSearch.value) return true;
      const q = memmapSearch.value.toLowerCase();
      const itemCode = (m.itemCode || m.item_code || m.sku || '').toLowerCase();
      const name = (m.modelName || m.name || '').toLowerCase();
      const fw = (m.fwVersion || m.fw_version || m.longFw || m.firmwareVersion || '').toLowerCase();
      return itemCode.includes(q) || name.includes(q) || fw.includes(q);
    });
});

// Refresh all
async function refreshData() {
  await Promise.all([loadScripts(), loadMemmaps()]);
}

// Load scripts
async function loadScripts() {
  loading.value = true;
  try {
    const res: any = await requestWithFallback('get', '/scripts', {
      params: {
        search: filters.search || undefined,
        itemCode: filters.itemCode || undefined,
        sku: filters.itemCode || undefined,
        isActive: filters.isActive !== '' ? filters.isActive === 'true' : undefined,
      },
    });
    const rows = res?.data || (Array.isArray(res) ? res : []);
    scriptList.value = rows.map((row: any) => ({
      ...row,
      longFw: row.longFw ?? row.long_fw,
      itemCode: row.itemCode ?? row.item_code,
      fwCode: row.fwCode ?? row.fw_code,
      samplePayload: row.samplePayload ?? row.sample_payload,
      sampleFport: row.sampleFport ?? row.sample_fport,
      isActive: row.isActive ?? row.is_active,
    }));
  } catch (err: any) {
    console.error('Error loading decoder scripts:', err);
    cyberToast.error(err?.message || 'Failed to load decoder scripts');
  } finally {
    loading.value = false;
  }
}

// Load Memmaps
async function loadMemmaps() {
  loadingMemmaps.value = true;
  try {
    let res: any;
    try {
      res = await httpClient.get('/plugins/memmap-manager/profiles');
    } catch {
      res = await requestWithFallback('get', '/memmaps');
    }
    const rawList = res?.data || (Array.isArray(res) ? res : []);
    memmapList.value = Array.isArray(rawList) ? rawList : [];
  } catch (err: any) {
    console.error('Error loading memmaps:', err);
  } finally {
    loadingMemmaps.value = false;
  }
}

function resetFilters() {
  filters.search = '';
  filters.itemCode = '';
  filters.isActive = '';
  loadScripts();
}

// Toggle status
async function toggleScriptStatus(row: any) {
  try {
    await requestWithFallback('put', `/scripts/${row.id}`, {
      isActive: row.isActive,
    });
    cyberToast.success(`Script ${row.isActive ? 'activated' : 'deactivated'} successfully`);
  } catch (err: any) {
    row.isActive = !row.isActive;
    cyberToast.error(err?.message || 'Failed to update script status');
  }
}

// Delete
async function confirmDelete(row: any) {
  const confirmed = await cyberConfirm({
    title: 'Confirm Delete Decoder',
    message: `Delete decoder "${row.name}" (SKU: ${row.sku})? This cannot be undone.`,
    confirmText: 'Delete Permanently',
    cancelText: 'Cancel',
    type: 'error',
  });
  if (!confirmed) return;

  try {
    await requestWithFallback('delete', `/scripts/${row.id}`);
    cyberToast.success('Decoder deleted successfully');
    loadScripts();
  } catch (err: any) {
    cyberToast.error(err?.message || 'Failed to delete decoder');
  }
}

// Sandbox test
function testInSandbox(row: any) {
  sandboxForm.script = row.script;
  sandboxForm.payload = row.samplePayload || '09C4138805';
  sandboxForm.fPort = row.sampleFport || 1;
  activeTab.value = 'sandbox';
  runSandboxDecode();
}

async function loadDaviteqSample() {
  try {
    const res: any = await requestWithFallback('get', '/template');
    daviteqSample = res.defaultTemplate;
    if (!daviteqSample) throw new Error('API did not provide a Daviteq template');
    return daviteqSample;
  } catch (err: any) {
    cyberToast.error(err.message || 'Failed to load Daviteq template');
    return '';
  }
}

async function loadSampleScript(type: 'chirpstack_v4' | 'ttn_v3' | 'daviteq') {
  if (type === 'daviteq') {
    const sample = daviteqSample || await loadDaviteqSample();
    if (sample) { sandboxForm.script = sample; sandboxForm.payload = '00030000000000000000'; }
    return;
  }
  if (type === 'chirpstack_v4') {
    sandboxForm.script = CHIRPSTACK_V4_SAMPLE;
  } else {
    sandboxForm.script = TTN_V3_SAMPLE;
  }
  cyberToast.info('Script template loaded');
}

async function runSandboxDecode() {
  if (!sandboxForm.script) {
    cyberToast.warning('Enter a script to decode');
    return;
  }
  runningTest.value = true;
  testResult.value = null;
  testError.value = '';

  try {
    const res: any = await requestWithFallback('post', '/test', {
      script: sandboxForm.script,
      payload: sandboxForm.payload,
      fPort: sandboxForm.fPort,
    });
    testResult.value = res?.data || res;
    cyberToast.success('Decoded successfully!');
  } catch (err: any) {
    testError.value = err?.response?.data?.message || err?.message || 'Script execution error';
    cyberToast.error('Decoding failed');
  } finally {
    runningTest.value = false;
  }
}

// Memmap Link Actions
function assignDecoderFromMemmap(row: any) {
  isEditing.value = false;
  editingId.value = null;
  form.name = `Decoder - ${row.itemCode || row.sku}`;
  form.itemCode = row.itemCode || row.item_code || row.sku || '';
  form.sku = form.itemCode;
  form.fwVersion = row.fwVersion || row.fw_version || row.longFw || '';
  form.longFw = form.fwVersion;
  form.fwCode = form.fwVersion;
  form.description = `Auto-generated from MemMap config: ${row.modelName || row.name || ''}`;
  form.script = daviteqSample || CHIRPSTACK_V4_SAMPLE;
  form.samplePayload = daviteqSample ? '00030000000000000000' : '09C4138805';
  form.sampleFport = 1;
  form.isActive = true;
  editorDialogVisible.value = true;
}

function goToDecoderOfMemmap(row: any) {
  if (row.decoderId) {
    activeTab.value = 'list';
    filters.itemCode = row.itemCode || row.sku;
    loadScripts();
  }
}

// Editor Dialog
async function openCreateDialog() {
  const sample = daviteqSample || await loadDaviteqSample();
  if (!sample) return;
  isEditing.value = false;
  editingId.value = null;
  form.name = '';
  form.itemCode = '';
  form.sku = '';
  form.fwVersion = '';
  form.longFw = '';
  form.fwCode = '';
  form.description = '';
  form.script = daviteqSample || CHIRPSTACK_V4_SAMPLE;
  form.samplePayload = daviteqSample ? '00030000000000000000' : '09C4138805';
  form.sampleFport = 1;
  form.isActive = true;
  editorDialogVisible.value = true;
}

function openEditDialog(row: any) {
  isEditing.value = true;
  editingId.value = row.id;
  form.name = row.name;
  form.itemCode = row.itemCode || row.item_code || row.sku || '';
  form.sku = form.itemCode;
  form.fwVersion = row.fwVersion || row.fw_version || row.longFw || row.long_fw || '';
  form.longFw = form.fwVersion;
  form.fwCode = row.fwCode || form.fwVersion;
  form.description = row.description || '';
  form.script = row.script;
  form.samplePayload = row.samplePayload || row.sample_payload || '09C4138805';
  form.sampleFport = row.sampleFport || row.sample_fport || 1;
  form.isActive = row.isActive !== undefined ? row.isActive : (row.is_active !== undefined ? row.is_active : true);
  editorDialogVisible.value = true;
}

function handleFormItemCodeChange() {
  form.itemCode = (form.itemCode || '').toUpperCase();
  form.sku = form.itemCode;
  if (availableFwOptions.value.length > 0 && !form.fwVersion) {
    form.fwVersion = availableFwOptions.value[0];
    form.longFw = form.fwVersion;
    form.fwCode = form.fwVersion;
  }
}

function handleFormFwVersionChange() {
  form.fwVersion = (form.fwVersion || '').toUpperCase();
  form.longFw = form.fwVersion;
  form.fwCode = form.fwVersion;
}

function fillFormSampleScript(type: 'chirpstack_v4') {
  if (type === 'chirpstack_v4') {
    form.script = CHIRPSTACK_V4_SAMPLE;
    cyberToast.info('ChirpStack v4 template loaded into the editor');
  }
}

function handleFileUpload(event: Event) {
  const target = event.target as HTMLInputElement;
  const file = target.files?.[0];
  if (!file) return;

  if (!file.name.endsWith('.js') && !file.name.endsWith('.txt')) {
    cyberToast.error('Only JavaScript (.js) or Text (.txt) files are supported');
    return;
  }

  const reader = new FileReader();
  reader.onload = (e) => {
    const content = e.target?.result as string;
    if (content) {
      form.script = content;
      cyberToast.success(`Read file ${file.name}`);
    }
  };
  reader.readAsText(file);
  target.value = '';
}

async function testCurrentFormScript() {
  if (!form.script) {
    cyberToast.warning('Enter script content before testing');
    return;
  }
  testingFormScript.value = true;
  try {
    const res: any = await requestWithFallback('post', '/test', {
      script: form.script,
      payload: form.samplePayload || '09C4138805',
      fPort: form.sampleFport || 1,
    });
    const data = res?.data || res;
    testModalContent.value = JSON.stringify(data, null, 2);
    testModalVisible.value = true;
  } catch (err: any) {
    cyberToast.error(err?.message || 'Script produced an error');
  } finally {
    testingFormScript.value = false;
  }
}

// Submit Form
async function submitForm() {
  const itemCode = form.itemCode?.trim() || form.sku?.trim();
  const fwVersion = form.fwVersion?.trim() || form.longFw?.trim();
  if (!form.name || !itemCode || !fwVersion || !form.script) {
    cyberToast.warning('Please fill in all required fields (*)');
    return;
  }

  if (fwVersionError.value) {
    cyberToast.warning(fwVersionError.value);
    return;
  }

  submittingForm.value = true;
  try {
    const payload = {
      name: form.name,
      itemCode,
      fwVersion,
      fwCode: fwVersion,
      sku: itemCode,
      longFw: fwVersion,
      description: form.description,
      script: form.script,
      samplePayload: form.samplePayload,
      sampleFport: form.sampleFport,
      isActive: form.isActive,
    };

    if (isEditing.value && editingId.value) {
      await requestWithFallback('put', `/scripts/${editingId.value}`, payload);
      cyberToast.success('Decoder updated successfully');
    } else {
      await requestWithFallback('post', '/scripts', payload);
      cyberToast.success('Decoder created successfully');
    }
    editorDialogVisible.value = false;
    refreshData();
  } catch (err: any) {
    console.error('Error submitting decoder script:', err);
    cyberToast.error(err?.message || 'Failed to save decoder');
  } finally {
    submittingForm.value = false;
  }
}

onMounted(() => {
  refreshData();
});
</script>