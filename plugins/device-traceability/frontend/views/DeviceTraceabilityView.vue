<template>
  <div class="traceability-container w-full max-w-[1720px] mx-auto p-4 md:p-6 space-y-4">
    <!-- Page Header (shown when not isolated, or isolated view header) -->
    <div v-if="isIsolatedView" class="isolated-header-bar flex flex-wrap items-center justify-between gap-3 p-3 bg-base-200/60 rounded-xl mb-4 border border-base-300 shadow-sm backdrop-blur-md">
      <div class="flex items-center gap-3">
        <button class="btn btn-ghost btn-sm gap-2 text-primary font-medium" @click="goBackToMenu">
          <ArrowLeft class="w-4 h-4" /> Back to Menu
        </button>
        <div class="divider divider-horizontal my-1 mx-0"></div>
        <span class="isolated-title font-semibold text-base text-base-content">{{ isolatedTitle }}</span>
      </div>
      <div class="header-actions flex items-center gap-2 flex-wrap">
        <button class="btn btn-outline btn-sm gap-1" @click="refreshActiveTabData">
          <RefreshCw class="w-4 h-4" /> Refresh Data
        </button>
      </div>
    </div>

    <header v-else class="page-header flex flex-wrap items-center justify-between gap-4 p-4 md:p-5 bg-base-200/60 border border-base-300 rounded-xl backdrop-blur-md shadow-sm mb-4">
      <div class="header-title">
        <div class="eyebrow flex items-center gap-2 text-xs font-mono text-primary font-bold">
          <span class="w-2 h-2 rounded-full bg-primary animate-pulse" /> TRACEABILITY MANAGEMENT
        </div>
        <h2 class="text-xl md:text-2xl font-bold flex items-center gap-2.5 tracking-tight text-base-content mt-0.5">
          <Files class="w-6 h-6 text-primary" />
          <span>Traceability Management</span>
        </h2>
        <p class="subtitle text-xs text-base-content/70 mt-1">
          Manage Sale Orders, Work Authorizations, Tested Devices &amp; Final Configuration
        </p>
      </div>
      <div class="header-actions flex items-center gap-2 flex-wrap">
        <button class="btn btn-outline btn-sm gap-1" @click="refreshAllData">
          <RefreshCw class="w-4 h-4" /> Refresh Data
        </button>
      </div>
    </header>

    <!-- Main Navigation Tabs (Hidden in Isolated View) -->
    <div v-if="!isIsolatedView" role="tablist" class="tabs tabs-boxed bg-base-200/60 p-1 mb-4 border border-base-300 rounded-xl flex flex-wrap gap-1">
      <button
        role="tab"
        class="tab font-semibold transition-all flex items-center gap-2 rounded-lg"
        :class="{ 'tab-active !bg-primary !text-primary-content shadow-sm': activeTab === 'sale-orders' || activeTab === 'so-wa' }"
        @click="switchTab('sale-orders')"
      >
        <FolderOpen class="w-4 h-4" />
        SO &rarr; WA (Sale Order &amp; Work Authorization)
      </button>
      <button
        role="tab"
        class="tab font-semibold transition-all flex items-center gap-2 rounded-lg"
        :class="{ 'tab-active !bg-primary !text-primary-content shadow-sm': activeTab === 'so-item-device' }"
        @click="switchTab('so-item-device')"
      >
        <FolderTree class="w-4 h-4" />
        SO &rarr; ITEMCODE &rarr; TESTED DEVICE
      </button>
      <button
        role="tab"
        class="tab font-semibold transition-all flex items-center gap-2 rounded-lg"
        :class="{ 'tab-active !bg-primary !text-primary-content shadow-sm': activeTab === 'device-testing' }"
        @click="switchTab('device-testing')"
      >
        <List class="w-4 h-4" />
        DEVICE TESTING LIST
      </button>
      <button
        role="tab"
        class="tab font-semibold transition-all flex items-center gap-2 rounded-lg"
        :class="{ 'tab-active !bg-primary !text-primary-content shadow-sm': activeTab === 'device-final-config' }"
        @click="switchTab('device-final-config')"
      >
        <CheckCircle2 class="w-4 h-4" />
        DEVICE FINAL CONFIG LIST
      </button>
    </div>

    <!-- Unified Tab Content Panels (v-show preserves Tabulator DOM elements) -->
    <div class="tab-panels space-y-4">
      <!-- TAB 1 & 2: SALE ORDERS & HIERARCHY TREE -->
      <div v-show="isSoTreeTab" class="trace-tab-pane">
        <div class="card bg-base-200/60 border border-base-300 rounded-xl shadow-sm backdrop-blur-md p-4 space-y-4">
          <div class="filter-bar flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-base-content/10">
            <div class="filter-left flex flex-wrap items-center gap-2">
              <div class="relative">
                <input
                  v-model="soSearchNumber"
                  type="text"
                  placeholder="Search SO number..."
                  class="h-8 w-48 pl-3 pr-8 bg-base-100 hover:bg-base-200 focus:bg-base-100 text-xs font-mono text-base-content placeholder:text-base-content/40 placeholder:italic placeholder:font-light rounded-lg border border-base-300 focus:border-primary/80 focus:ring-1 focus:ring-primary/30 shadow-inner transition-all outline-none"
                  @keyup.enter="loadSoTreeData"
                />
                <button
                  v-if="soSearchNumber"
                  class="absolute right-2 top-1/2 -translate-y-1/2 text-base-content/50 hover:text-base-content text-xs"
                  @click="soSearchNumber = ''; loadSoTreeData()"
                >✕</button>
              </div>
              <div class="relative">
                <input
                  v-model="soSearchCustomer"
                  type="text"
                  placeholder="Search customer name..."
                  class="h-8 w-52 pl-3 pr-8 bg-base-100 hover:bg-base-200 focus:bg-base-100 text-xs text-base-content placeholder:text-base-content/40 placeholder:italic placeholder:font-light rounded-lg border border-base-300 focus:border-primary/80 focus:ring-1 focus:ring-primary/30 shadow-inner transition-all outline-none"
                  @keyup.enter="loadSoTreeData"
                />
                <button
                  v-if="soSearchCustomer"
                  class="absolute right-2 top-1/2 -translate-y-1/2 text-base-content/50 hover:text-base-content text-xs"
                  @click="soSearchCustomer = ''; loadSoTreeData()"
                >✕</button>
              </div>
              <button class="btn btn-primary btn-sm gap-1" @click="loadSoTreeData">
                <Search class="w-4 h-4" /> Search
              </button>
              <button class="btn btn-ghost btn-sm text-xs" @click="resetSoFilters">Reset</button>
            </div>
            <div class="filter-right flex flex-wrap items-center gap-2">
              <button class="btn btn-outline btn-sm" @click="expandAllSoTree">Expand All</button>
              <button class="btn btn-outline btn-sm" @click="collapseAllSoTree">Collapse All</button>
              <span class="table-guide-hint text-xs text-base-content/60 flex items-center gap-1">
                <Info class="w-4 h-4 text-info" /> Double-click or right-click a SO row to view details &amp; WA list
              </span>
            </div>
          </div>

          <div class="table-wrapper relative min-h-[400px]">
            <div ref="soTableRef" class="tabulator-custom-theme"></div>
            <div v-if="soTreeLoading" class="loading-overlay absolute inset-0 bg-base-300/60 backdrop-blur-sm flex items-center justify-center gap-2 z-10">
              <Loader2 class="w-5 h-5 animate-spin text-primary" />
              <span class="text-sm font-medium">Loading Sale Order tree...</span>
            </div>
          </div>
        </div>
      </div>

      <!-- TAB 2: DEVICE TESTING LIST -->
      <div v-show="currentDisplayTab === 'device-testing'" class="trace-tab-pane">
        <div class="card bg-base-200/60 border border-base-300 rounded-xl shadow-sm backdrop-blur-md p-4 space-y-4">
          <div class="filter-bar flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-base-content/10">
            <div class="filter-left flex flex-wrap items-center gap-2">
              <div class="relative">
                <input
                  v-model="testingSearchSerial"
                  type="text"
                  placeholder="Search S/N or DevEUI..."
                  class="h-8 w-48 pl-3 pr-8 bg-base-100 hover:bg-base-200 focus:bg-base-100 text-xs font-mono text-base-content placeholder:text-base-content/40 placeholder:italic placeholder:font-light rounded-lg border border-base-300 focus:border-primary/80 focus:ring-1 focus:ring-primary/30 shadow-inner transition-all outline-none"
                  @keyup.enter="loadTestingDevices"
                />
                <button
                  v-if="testingSearchSerial"
                  class="absolute right-2 top-1/2 -translate-y-1/2 text-base-content/50 hover:text-base-content text-xs"
                  @click="testingSearchSerial = ''; loadTestingDevices()"
                >✕</button>
              </div>
              <div class="relative">
                <input
                  v-model="testingSearchSo"
                  type="text"
                  placeholder="Filter by SO Number..."
                  class="h-8 w-44 pl-3 pr-8 bg-base-100 hover:bg-base-200 focus:bg-base-100 text-xs font-mono text-base-content placeholder:text-base-content/40 placeholder:italic placeholder:font-light rounded-lg border border-base-300 focus:border-primary/80 focus:ring-1 focus:ring-primary/30 shadow-inner transition-all outline-none"
                  @keyup.enter="loadTestingDevices"
                />
                <button
                  v-if="testingSearchSo"
                  class="absolute right-2 top-1/2 -translate-y-1/2 text-base-content/50 hover:text-base-content text-xs"
                  @click="testingSearchSo = ''; loadTestingDevices()"
                >✕</button>
              </div>
              <select v-model="testingFilterResult" class="select select-bordered select-sm w-36 h-8 min-h-0 bg-base-100 text-xs border-base-300 text-base-content rounded-lg focus:border-primary/80" @change="loadTestingDevices">
                <option value="">All Results</option>
                <option value="PASS">PASS</option>
                <option value="FAIL">FAIL</option>
                <option value="NONE">NONE / PENDING</option>
              </select>
              <button class="btn btn-primary btn-sm gap-1" @click="loadTestingDevices">
                <Search class="w-4 h-4" /> Apply Filter
              </button>
              <button class="btn btn-ghost btn-sm text-xs" @click="resetTestingFilters">Reset</button>
            </div>
            <div class="filter-right flex flex-wrap items-center gap-2">
              <button class="btn btn-success btn-sm gap-1" @click="openImportCsvDialog">
                <Upload class="w-4 h-4" /> Import CSV
              </button>
              <button class="btn btn-outline btn-sm gap-1" @click="loadTestingDevices">
                <RefreshCw class="w-4 h-4" /> Refresh
              </button>
              <span class="table-guide-hint text-xs text-base-content/60 flex items-center gap-1">
                <Info class="w-4 h-4 text-info" /> Double-click a row to view the Measurement Report (RF Metrics & Timeline); right-click to change status or options
              </span>
            </div>
          </div>

          <div class="table-wrapper relative min-h-[400px]">
            <div ref="testingTableRef" class="tabulator-custom-theme"></div>
            <div v-if="testingLoading" class="loading-overlay absolute inset-0 bg-base-300/60 backdrop-blur-sm flex items-center justify-center gap-2 z-10">
              <Loader2 class="w-5 h-5 animate-spin text-primary" />
              <span class="text-sm font-medium">Loading tested device list...</span>
            </div>
          </div>

          <!-- Pagination Bar -->
          <div class="pagination-bar flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-base-content/10 text-xs">
            <div class="text-base-content/70">
              Total: <span class="font-bold text-primary">{{ testingTotal }}</span> records
            </div>
            <div class="flex items-center gap-2">
              <span class="text-base-content/70">Rows per page:</span>
              <select v-model="testingLimit" class="select select-bordered select-xs" @change="testingPage = 1; loadTestingDevices()">
                <option :value="20">20 / page</option>
                <option :value="50">50 / page</option>
                <option :value="100">100 / page</option>
                <option :value="200">200 / page</option>
              </select>
              <div class="join">
                <button class="join-item btn btn-xs" :disabled="testingPage <= 1" @click="testingPage--; loadTestingDevices()">«</button>
                <button class="join-item btn btn-xs btn-ghost pointer-events-none">
                  Trang {{ testingPage }} / {{ Math.ceil(testingTotal / testingLimit) || 1 }}
                </button>
                <button class="join-item btn btn-xs" :disabled="testingPage >= (Math.ceil(testingTotal / testingLimit) || 1)" @click="testingPage++; loadTestingDevices()">»</button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- TAB 3: DEVICE FINAL CONFIG LIST -->
      <div v-show="currentDisplayTab === 'device-final-config'" class="trace-tab-pane">
        <div class="card bg-base-200/60 border border-base-300 rounded-xl shadow-sm backdrop-blur-md p-4 space-y-4">
          <div class="filter-bar flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-base-content/10">
            <div class="filter-left flex flex-wrap items-center gap-2">
              <div class="relative">
                <input
                  v-model="configSearchSerial"
                  type="text"
                  placeholder="Search S/N or DevEUI..."
                  class="h-8 w-48 pl-3 pr-8 bg-base-100 hover:bg-base-200 focus:bg-base-100 text-xs font-mono text-base-content placeholder:text-base-content/40 placeholder:italic placeholder:font-light rounded-lg border border-base-300 focus:border-primary/80 focus:ring-1 focus:ring-primary/30 shadow-inner transition-all outline-none"
                  @keyup.enter="loadFinalConfigDevices"
                />
                <button
                  v-if="configSearchSerial"
                  class="absolute right-2 top-1/2 -translate-y-1/2 text-base-content/50 hover:text-base-content text-xs"
                  @click="configSearchSerial = ''; loadFinalConfigDevices()"
                >✕</button>
              </div>
              <select v-model="configFilterStatus" class="select select-bordered select-sm w-48 h-8 min-h-0 bg-base-100 text-xs border-base-300 text-base-content rounded-lg focus:border-primary/80" @change="loadFinalConfigDevices">
                <option value="">All Statuses</option>
                <option value="CONFIGURED_PASS">CONFIGURED_PASS</option>
                <option value="CONFIG_FAILED">CONFIG_FAILED</option>
                <option value="NONE">UNCONFIGURED / NONE</option>
              </select>
              <button class="btn btn-primary btn-sm gap-1" @click="loadFinalConfigDevices">
                <Search class="w-4 h-4" /> Apply Filter
              </button>
              <button class="btn btn-ghost btn-sm text-xs" @click="resetConfigFilters">Reset</button>
            </div>
            <div class="filter-right flex flex-wrap items-center gap-2">
              <button class="btn btn-outline btn-sm gap-1" @click="loadFinalConfigDevices">
                <RefreshCw class="w-4 h-4" /> Refresh
              </button>
              <span class="table-guide-hint text-xs text-base-content/60 flex items-center gap-1">
                <Info class="w-4 h-4 text-info" /> Right-click to view Session / Change Config Status / Delete
              </span>
            </div>
          </div>

          <div class="table-wrapper relative min-h-[400px]">
            <div ref="configTableRef" class="tabulator-custom-theme"></div>
            <div v-if="configLoading" class="loading-overlay absolute inset-0 bg-base-300/60 backdrop-blur-sm flex items-center justify-center gap-2 z-10">
              <Loader2 class="w-5 h-5 animate-spin text-primary" />
              <span class="text-sm font-medium">Loading final-config device list...</span>
            </div>
          </div>

          <!-- Pagination Bar -->
          <div class="pagination-bar flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-base-content/10 text-xs">
            <div class="text-base-content/70">
              Total: <span class="font-bold text-primary">{{ configTotal }}</span> records
            </div>
            <div class="flex items-center gap-2">
              <span class="text-base-content/70">Rows per page:</span>
              <select v-model="configLimit" class="select select-bordered select-xs" @change="configPage = 1; loadFinalConfigDevices()">
                <option :value="20">20 / page</option>
                <option :value="50">50 / page</option>
                <option :value="100">100 / page</option>
                <option :value="200">200 / page</option>
              </select>
              <div class="join">
                <button class="join-item btn btn-xs" :disabled="configPage <= 1" @click="configPage--; loadFinalConfigDevices()">«</button>
                <button class="join-item btn btn-xs btn-ghost pointer-events-none">
                  Trang {{ configPage }} / {{ Math.ceil(configTotal / configLimit) || 1 }}
                </button>
                <button class="join-item btn btn-xs" :disabled="configPage >= (Math.ceil(configTotal / configLimit) || 1)" @click="configPage++; loadFinalConfigDevices()">»</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>



    <!-- DIALOG: DEVICE TEST METRICS REPORT (MODULARIZED) -->
    <DeviceTestMetricsModal
      :visible="metricsModalVisible"
      :device="selectedMetricsDevice"
      @close="metricsModalVisible = false"
    />

    <!-- DIALOG 1: RAW TEST DATA VIEWER (MODULARIZED) -->
    <RawTestDataModal
      :visible="rawTestDialogVisible"
      :device="selectedRawDevice"
      :raw-data="viewingRawData"
      @close="rawTestDialogVisible = false"
    />

    <!-- DIALOG 2: SESSION AUDIT VIEWER (MODULARIZED) -->
    <SessionAuditModal
      :visible="sessionAuditDialogVisible"
      :device="selectedSessionDevice"
      @close="sessionAuditDialogVisible = false"
    />

    <!-- DIALOG 3: CREATE NEW SALE ORDER (MODULARIZED) -->
    <CreateSoModal
      :visible="createSoVisible"
      :submitting="submittingSo"
      @close="createSoVisible = false"
      @submit="handleCreateSoSubmit"
    />

    <!-- DIALOG 4: CREATE NEW WORK AUTHORIZATION (WA) (MODULARIZED) -->
    <CreateWaModal
      :visible="createWaVisible"
      :target-so="targetSoForWa"
      :submitting="submittingWa"
      @close="createWaVisible = false"
      @submit="handleCreateWaSubmit"
    />

    <!-- DIALOG 5: SALE ORDER DETAILS & WORK AUTHORIZATIONS (WA) LIST (MODULARIZED) -->
    <SoDetailModal
      :visible="soDetailVisible"
      :selected-so="selectedSo"
      @close="soDetailVisible = false"
      @create-wa="openCreateWaDialog"
      @import-csv-wa="openImportCsvForWa"
      @import-csv-so="openImportCsvForSo"
    />

    <!-- DIALOG 6: IMPORT TESTED DEVICE CSV FILE -->
    <dialog class="modal" :class="{ 'modal-open': importCsvVisible }">
      <div class="modal-box max-w-3xl bg-base-100 border border-base-300">
        <div class="flex items-center justify-between pb-3 border-b border-base-300 mb-4">
          <h3 class="font-bold text-lg flex items-center gap-2">
            <Upload class="w-5 h-5 text-primary" />
            Import Tested Device List (CSV)
          </h3>
          <button class="btn btn-sm btn-circle btn-ghost" @click="importCsvVisible = false">✕</button>
        </div>

        <div class="alert alert-info py-2.5 px-4 text-xs rounded-lg mb-4 flex items-start gap-2">
          <Info class="w-4 h-4 shrink-0 mt-0.5" />
          <div>
            <div class="font-semibold">Test Data Import Rules</div>
            <div class="opacity-90">The system supports the hardware test CSV structure (e.g. WSLRW-C-RS485-01_tested.csv). Devices can be linked directly to a SO or via a WA (when a WA is entered, the system automatically assigns it to the corresponding SO).</div>
          </div>
        </div>

        <form @submit.prevent="submitCsvImport" class="space-y-4">
          <div class="form-control">
            <label class="label py-1"><span class="label-text font-semibold text-xs">Assignment Method <span class="text-error">*</span></span></label>
            <div class="join">
              <button
                type="button"
                class="join-item btn btn-sm"
                :class="importAssignMode === 'WA' ? 'btn-primary' : 'btn-ghost border-base-300'"
                @click="importAssignMode = 'WA'"
              >
                Assign by WA (recommended)
              </button>
              <button
                type="button"
                class="join-item btn btn-sm"
                :class="importAssignMode === 'SO' ? 'btn-primary' : 'btn-ghost border-base-300'"
                @click="importAssignMode = 'SO'"
              >
                Assign directly to SO
              </button>
            </div>
          </div>

          <!-- WA Mode -->
          <div v-if="importAssignMode === 'WA'" class="form-control">
            <label class="label py-1"><span class="label-text font-semibold text-xs">WA Number (WA/xxxx/xxxxx) <span class="text-error">*</span></span></label>
            <select
              v-model="selectedImportWaId"
              class="select select-bordered select-sm w-full"
              @change="handleImportWaChanged(selectedImportWaId)"
            >
              <option value="">-- Select or enter WA number --</option>
              <option
                v-for="wa in allAvailableWas"
                :key="wa.id"
                :value="wa.id"
              >
                {{ wa.waNumber }} [SO: {{ wa.soNumber || 'N/A' }}] - {{ wa.itemCode || '' }}
              </option>
            </select>
            <div v-if="parsedAutoSo" class="text-xs text-primary mt-1 flex items-center gap-1">
              <Check class="w-3.5 h-3.5" /> Auto-detected Sale Order: <b>{{ parsedAutoSo }}</b>
            </div>
          </div>

          <!-- SO Mode -->
          <div v-if="importAssignMode === 'SO'" class="space-y-3">
            <div class="form-control">
              <label class="label py-1"><span class="label-text font-semibold text-xs">Sale Order Number (SO) <span class="text-error">*</span></span></label>
              <select
                v-model="selectedImportSoId"
                class="select select-bordered select-sm w-full"
                @change="onImportSoChanged(selectedImportSoId)"
              >
                <option value="">-- Select SO number --</option>
                <option
                  v-for="so in saleOrdersList"
                  :key="so.id"
                  :value="so.id"
                >
                  {{ so.soNumber }} ({{ so.customerName || 'N/A' }})
                </option>
              </select>
            </div>
            <div v-if="selectedImportSoId" class="form-control">
              <label class="label py-1"><span class="label-text font-semibold text-xs">Work Authorization (WA)</span></label>
              <select
                v-model="selectedImportWaId"
                class="select select-bordered select-sm w-full"
              >
                <option value="">-- Select a WA of this SO (recommended for accurate linking) --</option>
                <option
                  v-for="wa in availableWasForSelectedSo"
                  :key="wa.id"
                  :value="wa.id"
                >
                  {{ wa.waNumber }} - {{ wa.itemCode || 'No ITEM CODE' }} (Planned: {{ wa.plannedQuantity || 0 }} pcs)
                </option>
              </select>
              <div v-if="availableWasForSelectedSo.length === 0" class="text-xs text-warning mt-1">
                ⚠️ This SO has no WA yet. Devices will be assigned directly to the SO.
              </div>
              <div v-else class="text-xs text-info mt-1">
                ℹ️ Found {{ availableWasForSelectedSo.length }} WA(s) for this SO. Selecting a WA links devices to the specific item/production order.
              </div>
            </div>
          </div>

          <!-- File upload button -->
          <div class="form-control">
            <label class="label py-1"><span class="label-text font-semibold text-xs">Select CSV File <span class="text-error">*</span></span></label>
            <input
              type="file"
              ref="csvFileInputRef"
              accept=".csv,text/csv"
              class="hidden"
              @change="handleCsvFileSelected"
            />
            <div class="flex items-center gap-3">
              <button type="button" class="btn btn-outline btn-primary btn-sm gap-2" @click="triggerFileInput">
                <Upload class="w-4 h-4" /> Upload CSV File
              </button>
              <span v-if="selectedFileName" class="font-mono font-bold text-xs text-primary">{{ selectedFileName }}</span>
            </div>
          </div>

          <!-- Preview Table -->
          <div v-if="parsedCsvDevices.length > 0" class="mt-4 border border-base-300 rounded-lg p-3 bg-base-200/50 space-y-2">
            <div class="flex items-center justify-between">
              <span class="text-xs font-semibold">
                Preview: <b>{{ parsedCsvDevices.length }}</b> device records read from file
              </span>
              <span class="badge badge-success badge-sm font-bold">
                {{ parsedCsvDevices.filter(d => d.testResult === 'PASS').length }} PASS / {{ parsedCsvDevices.filter(d => d.testResult === 'FAIL').length }} FAIL
              </span>
            </div>

            <div class="overflow-x-auto max-h-48 border border-base-300 rounded">
              <table class="table table-xs table-zebra w-full">
                <thead>
                  <tr class="bg-base-200">
                    <th class="w-36">S/N</th>
                    <th class="w-36">DevEUI</th>
                    <th class="w-24 text-center">Result</th>
                    <th>ITEM CODE</th>
                    <th class="w-28">Test Station</th>
                    <th class="w-36">Time</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(row, idx) in parsedCsvDevices.slice(0, 5)" :key="idx">
                    <td class="font-mono text-xs font-semibold">{{ row.serialNumber }}</td>
                    <td class="font-mono text-xs text-primary">{{ row.devEui || '-' }}</td>
                    <td class="text-center">
                      <span class="badge badge-xs font-semibold" :class="row.testResult === 'PASS' ? 'badge-success' : 'badge-error'">
                        {{ row.testResult }}
                      </span>
                    </td>
                    <td class="text-xs">{{ row.itemCode || '-' }}</td>
                    <td class="text-xs">{{ row.testStation || '-' }}</td>
                    <td class="text-xs font-mono">{{ row.testedAt || '-' }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <div v-if="parsedCsvDevices.length > 5" class="text-xs text-base-content/60 text-center">
              (Showing 5 / {{ parsedCsvDevices.length }} records)
            </div>
          </div>

          <div class="modal-action mt-6">
            <button type="button" class="btn btn-ghost btn-sm" @click="importCsvVisible = false">Close</button>
            <button
              type="submit"
              class="btn btn-success btn-sm gap-1"
              :disabled="parsedCsvDevices.length === 0 || submittingImport"
            >
              <Loader2 v-if="submittingImport" class="w-4 h-4 animate-spin" />
              <Check v-else class="w-4 h-4" />
              Confirm Import into System
            </button>
          </div>
        </form>
      </div>
      <div class="modal-backdrop bg-black/60" @click="importCsvVisible = false"></div>
    </dialog>

    <!-- DIALOG 7: DEVICE / TEST DETAILS & EDIT -->
    <dialog class="modal" :class="{ 'modal-open': editDeviceDialogVisible }">
      <div class="modal-box max-w-2xl bg-base-100 border border-base-300">
        <div class="flex items-center justify-between pb-3 border-b border-base-300 mb-4">
          <h3 class="font-bold text-lg flex items-center gap-2">
            <Info class="w-5 h-5 text-primary" />
            Device Details & Edit
          </h3>
          <button class="btn btn-sm btn-circle btn-ghost" @click="editDeviceDialogVisible = false">✕</button>
        </div>

        <div v-if="editingDeviceForm" class="space-y-4">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div class="form-control">
              <label class="label py-1"><span class="label-text font-semibold">Serial Number (S/N):</span></label>
              <input :value="editingDeviceForm.serialNumber" disabled class="input input-bordered input-sm bg-base-200 text-base-content/70 cursor-not-allowed" />
            </div>
            <div class="form-control">
              <label class="label py-1"><span class="label-text font-semibold">DevEUI:</span></label>
              <input v-model="editingDeviceForm.devEui" placeholder="Enter DevEUI (16 hex)" class="input input-bordered input-sm" />
            </div>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div class="form-control">
              <label class="label py-1"><span class="label-text font-semibold">Product Code (Item):</span></label>
              <input v-model="editingDeviceForm.itemCode" placeholder="Item code..." class="input input-bordered input-sm" />
            </div>
            <div class="form-control">
              <label class="label py-1"><span class="label-text font-semibold">SKU:</span></label>
              <input v-model="editingDeviceForm.sku" placeholder="Product SKU..." class="input input-bordered input-sm" />
            </div>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div class="form-control">
              <label class="label py-1"><span class="label-text font-semibold">Result Test:</span></label>
              <select v-model="editingDeviceForm.testResult" class="select select-bordered select-sm">
                <option value="PASS">PASS</option>
                <option value="FAIL">FAIL</option>
                <option value="PENDING">NONE / PENDING</option>
              </select>
            </div>
            <div class="form-control">
              <label class="label py-1"><span class="label-text font-semibold">Config Status:</span></label>
              <select v-model="editingDeviceForm.configStatus" class="select select-bordered select-sm">
                <option value="CONFIGURED_PASS">CONFIGURED_PASS (Flashed)</option>
                <option value="CONFIG_FAILED">CONFIG_FAILED (Configuration error)</option>
                <option value="PENDING">PENDING / UNCONFIGURED</option>
              </select>
            </div>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div class="form-control">
              <label class="label py-1"><span class="label-text font-semibold">Test Station:</span></label>
              <input v-model="editingDeviceForm.testStation" placeholder="E.g. STATION_01" class="input input-bordered input-sm" />
            </div>
            <div class="form-control">
              <label class="label py-1"><span class="label-text font-semibold">Tested By:</span></label>
              <input v-model="editingDeviceForm.testPerson" placeholder="Name or employee ID..." class="input input-bordered input-sm" />
            </div>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div class="form-control">
              <label class="label py-1"><span class="label-text font-semibold">HW Version:</span></label>
              <input v-model="editingDeviceForm.hwVersion" placeholder="Hardware version..." class="input input-bordered input-sm" />
            </div>
            <div class="form-control">
              <label class="label py-1"><span class="label-text font-semibold">FW Version:</span></label>
              <input v-model="editingDeviceForm.fwVersion" placeholder="Firmware version..." class="input input-bordered input-sm" />
            </div>
          </div>

          <div class="form-control">
            <label class="label py-1"><span class="label-text font-semibold">Raw Test Data (JSON):</span></label>
            <textarea
              v-model="editingDeviceForm.rawJsonText"
              rows="5"
              placeholder="{ ... }"
              class="textarea textarea-bordered font-mono text-xs"
            ></textarea>
          </div>
        </div>

        <div class="modal-action border-t border-base-300 pt-3 mt-4">
          <button class="btn btn-sm btn-ghost" @click="editDeviceDialogVisible = false">Cancel</button>
          <button class="btn btn-sm btn-primary" :disabled="savingDeviceDetails" @click="submitEditDeviceDetails">
            <Loader2 v-if="savingDeviceDetails" class="w-4 h-4 animate-spin" />
            Save Changes
          </button>
        </div>
      </div>
      <div class="modal-backdrop bg-black/60" @click="editDeviceDialogVisible = false"></div>
    </dialog>

    <!-- DIALOG 8: SEARCH & SYNC SALES ORDERS FROM DIS (ODOO) -->
    <dialog class="modal" :class="{ 'modal-open': disSyncDialogVisible }">
      <div class="modal-box max-w-5xl bg-base-100 border border-base-300">
        <div class="flex items-center justify-between pb-3 border-b border-base-300 mb-4">
          <h3 class="font-bold text-lg flex items-center gap-2">
            <RefreshCw class="w-5 h-5 text-primary" />
            Search & Sync Sales Orders from DIS (Odoo ERP)
          </h3>
          <button class="btn btn-sm btn-circle btn-ghost" @click="disSyncDialogVisible = false">✕</button>
        </div>

        <div class="space-y-4">
          <!-- Status & Mode Notice -->
          <div class="flex flex-wrap items-center justify-between gap-2 p-3 bg-base-200/60 rounded-lg border border-base-300 text-sm">
            <div class="flex items-center gap-2">
              <span class="font-semibold text-base-content/80">DIS API Connection Status:</span>
              <span v-if="disStatus.connected && !disStatus.isMock" class="badge badge-success badge-sm font-semibold">
                Live Connection (HTTPS)
              </span>
              <span v-else-if="disStatus.isMock" class="badge badge-warning badge-sm font-semibold">
                Mock Mode (Offline Simulation)
              </span>
              <span v-else class="badge badge-ghost badge-sm">Not connected / Checking...</span>
            </div>
            <div class="text-xs text-base-content/60 font-mono">
              <span v-if="disStatus.isMock">
                (DIS_SO_TOKEN missing, using OpenAPI v1.1.0 sample data)
              </span>
              <span v-else>
                Base URL: {{ disStatus.baseUrl || 'https://dis-so.daviteq.com' }}
              </span>
            </div>
          </div>

          <!-- Filter bar -->
          <div class="grid grid-cols-1 md:grid-cols-12 gap-2">
            <div class="md:col-span-2">
              <input
                v-model.number="disFilterYear"
                type="number"
                min="2020"
                max="2035"
                placeholder="Year (all)"
                class="input input-bordered input-sm w-full"
              />
            </div>
            <div class="md:col-span-2">
              <select v-model="disFilterMonth" class="select select-bordered select-sm w-full">
                <option :value="undefined">All Months</option>
                <option v-for="m in 12" :key="m" :value="m">Month {{ m }}</option>
              </select>
            </div>
            <div class="md:col-span-3">
              <select v-model="disFilterState" class="select select-bordered select-sm w-full">
                <option value="">All Statuses</option>
                <option value="sale">Sale Order (Approved)</option>
                <option value="done">Completed (Done)</option>
                <option value="draft">Quotation (Draft)</option>
                <option value="cancel">Cancelled (Cancel)</option>
              </select>
            </div>
            <div class="md:col-span-4">
              <div class="join w-full">
                <input
                  v-model="disFilterQuery"
                  placeholder="Search SO number (e.g. SO26...), customer..."
                  class="input input-bordered input-sm join-item w-full"
                  @keyup.enter="searchDisOrders"
                />
                <button class="btn btn-sm btn-primary join-item" :disabled="loadingDisList" @click="searchDisOrders">
                  <Loader2 v-if="loadingDisList" class="w-4 h-4 animate-spin" />
                  <Search v-else class="w-4 h-4" />
                  Search
                </button>
              </div>
            </div>
            <div class="md:col-span-1 flex items-center justify-end">
              <button class="btn btn-sm btn-ghost btn-square" title="Refresh" :disabled="loadingDisList" @click="searchDisOrders">
                <RefreshCw class="w-4 h-4" :class="{ 'animate-spin': loadingDisList }" />
              </button>
            </div>
          </div>

          <!-- Orders Table List -->
          <div class="overflow-x-auto border border-base-300 rounded-lg max-h-60 overflow-y-auto">
            <table class="table table-xs table-pin-rows table-zebra w-full">
              <thead>
                <tr class="bg-base-200">
                  <th class="text-center w-20">Odoo ID</th>
                  <th class="w-40">Order Number (SO)</th>
                  <th>Customer</th>
                  <th>Email Customer</th>
                  <th class="text-center w-36">Order Date</th>
                  <th class="text-center w-28">Status</th>
                </tr>
              </thead>
              <tbody>
                <tr v-if="loadingDisList">
                  <td colspan="6" class="text-center py-6 text-base-content/60">
                    <div class="flex items-center justify-center gap-2">
                      <Loader2 class="w-5 h-5 animate-spin text-primary" />
                      <span>Loading DIS order list...</span>
                    </div>
                  </td>
                </tr>
                <tr v-else-if="disOrdersList.length === 0">
                  <td colspan="6" class="text-center py-6 text-base-content/60">
                    No matching DIS orders found.
                  </td>
                </tr>
                <tr
                  v-for="row in disOrdersList"
                  :key="row.odoo_id || row.id"
                  class="cursor-pointer hover:bg-base-200 transition-colors"
                  :class="{ 'bg-primary/20 font-semibold': selectedDisOrder && (selectedDisOrder.odoo_id === row.odoo_id || selectedDisOrder.id === row.id) }"
                  @click="handleDisOrderSelect(row)"
                >
                  <td class="text-center font-mono">{{ row.odoo_id || row.id }}</td>
                  <td class="text-primary font-bold font-mono">{{ row.name }}</td>
                  <td class="truncate max-w-xs">{{ row.partner_name || '-' }}</td>
                  <td class="truncate max-w-xs">{{ row.partner_email || row.email || '-' }}</td>
                  <td class="text-center text-xs text-base-content/70">{{ row.date_order || '-' }}</td>
                  <td class="text-center">
                    <span class="badge badge-sm" :class="getDisStateBadgeClass(row.state)">
                      {{ row.state }}
                    </span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <!-- Selected SO Details & Line Items -->
          <div v-if="selectedDisOrder" class="mt-4 pt-4 border-t border-base-300 space-y-4">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div class="font-bold text-primary flex items-center gap-2">
                <span>Order Details:</span>
                <span class="text-accent">{{ selectedDisOrder.name }}</span>
                <span class="text-base-content/60 font-normal">- {{ selectedDisOrder.partner_name }}</span>
              </div>
              <button
                class="btn btn-sm btn-success text-white"
                :disabled="syncingDisOrder"
                @click="syncSelectedDisOrderToDatabase"
              >
                <Loader2 v-if="syncingDisOrder" class="w-4 h-4 animate-spin" />
                <Check v-else class="w-4 h-4" />
                Sync to Traceability Database
              </button>
            </div>

            <!-- Work Authorization (WA) on DIS & Fallback Info -->
            <div>
              <div v-if="selectedDisOrderWas.length > 0">
                <div class="font-semibold text-success text-sm flex items-center gap-1 mb-2">
                  <Ticket class="w-4 h-4" />
                  <span>Work Authorization (WA) orders on DIS ({{ selectedDisOrderWas.length }} available):</span>
                </div>
                <div class="overflow-x-auto border border-base-300 rounded-lg max-h-36 overflow-y-auto">
                  <table class="table table-xs table-pin-rows w-full">
                    <thead>
                      <tr class="bg-base-200">
                        <th class="w-44">WA Number</th>
                        <th class="text-center w-40">Warranty Status</th>
                        <th>Items / Lot Details</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr v-for="(row, idx) in selectedDisOrderWas" :key="idx" class="hover:bg-base-200">
                        <td class="font-bold text-warning font-mono">{{ row.wa_code }}</td>
                        <td class="text-center">
                          <span class="badge badge-sm" :class="row.warranty_status === 'under_warranty' ? 'badge-success' : 'badge-ghost'">
                            {{ row.warranty_status || 'Undetermined' }}
                          </span>
                        </td>
                        <td class="text-xs">
                          <span v-if="row.lines && row.lines.length > 0">
                            {{ row.lines.map((l: any) => `${l.item_code || l.product_name || 'Item'} (${l.quantity || 1} pcs)`).join(', ') }}
                          </span>
                          <span v-else class="text-base-content/50">-</span>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
              <div v-else>
                <div class="alert alert-info py-2 px-3 text-xs rounded-lg">
                  <Info class="w-4 h-4 flex-shrink-0" />
                  <div>
                    <span class="font-bold block">Work Authorization (WA) info for this order:</span>
                    <span>This order has no production/warranty order linked on DIS (wa: []). When clicking 'Sync to Traceability Database', the system automatically splits each product line below to generate the corresponding WA (format WA/&lt;YEAR&gt;/&lt;SO_NUMBER&gt;-&lt;SEQ&gt;) for each item, ready for tested-device assignment.</span>
                  </div>
                </div>
              </div>
            </div>

            <!-- Lines in Order -->
            <div>
              <div class="font-semibold text-info text-sm flex items-center gap-1 mb-2">
                <List class="w-4 h-4" />
                <span>Item / Order Lines list ({{ selectedDisOrderLines.length }} lines):</span>
              </div>
              <div class="overflow-x-auto border border-base-300 rounded-lg max-h-48 overflow-y-auto">
                <table class="table table-xs table-pin-rows table-zebra w-full">
                  <thead>
                    <tr class="bg-base-200">
                      <th class="text-center w-28">Line Type</th>
                      <th class="w-48">ITEM-CODE (Ordering Code)</th>
                      <th>Product Name / Description</th>
                      <th class="text-right w-28">Qty Ordered</th>
                      <th class="text-right w-24">Delivered</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-if="loadingDisDetail">
                      <td colspan="5" class="text-center py-4 text-base-content/60">
                        <div class="flex items-center justify-center gap-2">
                          <Loader2 class="w-4 h-4 animate-spin text-primary" />
                          <span>Loading order line details...</span>
                        </div>
                      </td>
                    </tr>
                    <tr v-else-if="selectedDisOrderLines.length === 0">
                      <td colspan="5" class="text-center py-4 text-base-content/60">
                        No items found.
                      </td>
                    </tr>
                    <tr v-for="(row, idx) in selectedDisOrderLines" :key="idx" class="hover:bg-base-200">
                      <td class="text-center">
                        <span
                          v-if="row.line_type === 'product' || row.line_type === 'item'"
                          class="badge badge-success badge-sm"
                        >
                          {{ row.line_type === 'item' ? 'Item' : 'Product' }}
                        </span>
                        <span v-else-if="row.line_type === 'section'" class="badge badge-info badge-sm">Section</span>
                        <span v-else class="badge badge-warning badge-sm">{{ row.line_type || 'Note' }}</span>
                      </td>
                      <td class="font-semibold text-primary font-mono text-xs">
                        {{ row.default_code || row.ordering_code || row.sku || row.product_code || '-' }}
                      </td>
                      <td class="text-xs max-w-sm truncate">{{ row.description || row.product_name || row.name || '-' }}</td>
                      <td class="text-right font-mono font-semibold">{{ row.quantity != null ? row.quantity : (row.product_uom_qty ?? 0) }}</td>
                      <td class="text-right font-mono">{{ row.delivered_quantity != null ? row.delivered_quantity : (row.qty_delivered ?? 0) }}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>

        <div class="modal-action border-t border-base-300 pt-3 mt-4">
          <button class="btn btn-sm btn-ghost" @click="disSyncDialogVisible = false">Close</button>
        </div>
      </div>
      <div class="modal-backdrop bg-black/60" @click="disSyncDialogVisible = false"></div>
    </dialog>

    <!-- Edit SO Number Dialog -->
    <dialog class="modal" :class="{ 'modal-open': editSoDialogVisible }">
      <div class="modal-box max-w-md bg-base-100 border border-base-300">
        <h3 class="font-bold text-lg text-base-content flex items-center gap-2">
          <Pencil class="w-5 h-5 text-primary" /> Edit Sale Order Number
        </h3>
        <p class="text-xs text-base-content/70 mt-1">
          Update the new SO number for this order.
        </p>

        <div class="form-control mt-4 space-y-1">
          <label class="label py-0"><span class="label-text text-xs font-semibold">Current SO Number</span></label>
          <input
            :value="editingSoData?.soNumber || editingSoData?.code"
            type="text"
            disabled
            class="input input-sm input-bordered w-full font-mono bg-base-200 opacity-70"
          />
        </div>

        <div class="form-control mt-3 space-y-1">
          <label class="label py-0"><span class="label-text text-xs font-semibold">New SO Number <span class="text-error">*</span></span></label>
          <input
            v-model="newSoNumberInput"
            type="text"
            placeholder="E.g. SO/2026/01527"
            class="input input-sm input-bordered w-full font-mono"
            @keyup.enter="handleSaveEditSo"
          />
        </div>

        <div class="modal-action border-t border-base-300 pt-3 mt-4">
          <button class="btn btn-sm btn-ghost" :disabled="savingEditSo" @click="editSoDialogVisible = false">Cancel</button>
          <button class="btn btn-sm btn-primary gap-1" :disabled="savingEditSo || !newSoNumberInput.trim()" @click="handleSaveEditSo">
            <span v-if="savingEditSo" class="loading loading-spinner loading-xs"></span>
            <Check v-else class="w-4 h-4" />
            Save changes
          </button>
        </div>
      </div>
      <div class="modal-backdrop bg-black/60" @click="editSoDialogVisible = false"></div>
    </dialog>

    <!-- Edit WA Number Modal -->
    <dialog class="modal" :class="{ 'modal-open': editWaDialogVisible }">
      <div class="modal-box max-w-md bg-base-100 border border-base-300">
        <h3 class="font-bold text-lg text-base-content flex items-center gap-2">
          <Pencil class="w-5 h-5 text-primary" /> Edit Work Assignment (WA) Number
        </h3>
        <p class="text-xs text-base-content/70 mt-1">
          Update the new WA number for this work assignment.
        </p>

        <div class="form-control mt-4 space-y-1">
          <label class="label py-0"><span class="label-text text-xs font-semibold">Current WA Number</span></label>
          <input
            :value="editingWaData?.waNumber || editingWaData?.code"
            type="text"
            disabled
            class="input input-sm input-bordered w-full font-mono bg-base-200 opacity-70"
          />
        </div>

        <div class="form-control mt-3 space-y-1">
          <label class="label py-0"><span class="label-text text-xs font-semibold">New WA Number <span class="text-error">*</span></span></label>
          <input
            v-model="newWaNumberInput"
            type="text"
            placeholder="E.g. WA/2026/01527"
            class="input input-sm input-bordered w-full font-mono"
            @keyup.enter="handleSaveEditWa"
          />
        </div>

        <div class="modal-action border-t border-base-300 pt-3 mt-4">
          <button class="btn btn-sm btn-ghost" :disabled="savingEditWa" @click="editWaDialogVisible = false">Cancel</button>
          <button class="btn btn-sm btn-primary gap-1" :disabled="savingEditWa || !newWaNumberInput.trim()" @click="handleSaveEditWa">
            <span v-if="savingEditWa" class="loading loading-spinner loading-xs"></span>
            <Check v-else class="w-4 h-4" />
            Save changes
          </button>
        </div>
      </div>
      <div class="modal-backdrop bg-black/60" @click="editWaDialogVisible = false"></div>
    </dialog>

    <!-- Password Verification Modal for Actions (Admin/Engineering) -->
    <dialog class="modal" :class="{ 'modal-open': authPasswordDialogVisible }">
      <div class="modal-box max-w-sm bg-base-100 border border-base-300 shadow-xl">
        <h3 class="font-bold text-base text-base-content flex items-center gap-2">
          <ShieldAlert class="w-5 h-5 text-warning" /> Engineer Verification
        </h3>
        <p class="text-xs text-base-content/70 mt-1">
          Action: <strong class="text-primary">{{ pendingActionLabel }}</strong>
        </p>
        <p class="text-xs text-base-content/60 mt-0.5">
          Enter the verification password to perform this change.
        </p>

        <div class="form-control mt-4 space-y-1">
          <label class="label py-0"><span class="label-text text-xs font-semibold">Verification Password <span class="text-error">*</span></span></label>
          <input
            v-model="actionPasswordInput"
            type="password"
            placeholder="Enter password..."
            class="input input-sm input-bordered w-full font-mono"
            :class="{ 'input-error': passwordError }"
            @keyup.enter="confirmPasswordProtectedAction"
          />
          <span v-if="passwordError" class="text-xs text-error mt-1">{{ passwordError }}</span>
        </div>

        <div class="modal-action border-t border-base-300 pt-3 mt-4">
          <button class="btn btn-sm btn-ghost" @click="cancelPasswordDialog">Cancel</button>
          <button class="btn btn-sm btn-primary gap-1" :disabled="!actionPasswordInput" @click="confirmPasswordProtectedAction">
            <Check class="w-4 h-4" /> Confirm
          </button>
        </div>
      </div>
      <div class="modal-backdrop bg-black/60" @click="cancelPasswordDialog"></div>
    </dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, onBeforeUnmount, nextTick, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { ElMessage } from '@/services/cyberToast';
import { ElMessageBox } from '@/services/cyberConfirm';
import {
  Files,
  List,
  Plus,
  RefreshCw,
  FolderOpen,
  FolderTree,
  Upload,
  Download,
  CheckCircle2,
  Check,
  Search,
  UploadCloud,
  Eye,
  Info,
  Loader2,
  ArrowLeft,
  Ticket,
  Pencil,
  ShieldAlert,
} from 'lucide-vue-next';
import { TabulatorFull as Tabulator } from 'tabulator-tables';
import 'tabulator-tables/dist/css/tabulator.min.css';
import RawTestDataModal from '../components/RawTestDataModal.vue';
import SessionAuditModal from '../components/SessionAuditModal.vue';
import CreateSoModal from '../components/CreateSoModal.vue';
import CreateWaModal from '../components/CreateWaModal.vue';
import SoDetailModal from '../components/SoDetailModal.vue';
import DeviceTestMetricsModal from '../components/DeviceTestMetricsModal.vue';

const route = useRoute();
const router = useRouter();

// Isolated view check: only when URL has ?isolated=true
const isIsolatedView = computed(() => {
  return route.query.from === 'menu' || route.query.isolated === 'true';
});

const resolveTabName = (tab?: any): string => {
  const t = String(tab || '');
  if (t === 'devices' || t === 'testing-devices' || t === 'device-testing') return 'device-testing';
  if (t === 'config' || t === 'config-devices' || t === 'device-final-config') return 'device-final-config';
  if (t === 'so-item-device' || t === 'item-device') return 'so-item-device';
  if (t === 'so-wa' || t === 'sale-orders') return 'sale-orders';
  return 'sale-orders';
};

// Active Tab
const activeTab = ref(resolveTabName(route?.query?.tab));
const normalizedActiveTab = computed(() => activeTab.value);
const currentDisplayTab = normalizedActiveTab;
const isSoTreeTab = computed(() => activeTab.value === 'sale-orders' || activeTab.value === 'so-wa' || activeTab.value === 'so-item-device');

const isolatedTitle = computed(() => {
  if (normalizedActiveTab.value === 'device-testing') return 'Tested Device Lookup (Testing Devices)';
  if (normalizedActiveTab.value === 'device-final-config') return 'Final Config Lookup (Final Config Devices)';
  if (normalizedActiveTab.value === 'so-item-device') return 'SO -> ITEMCODE -> TESTED DEVICE Hierarchy';
  return 'Sale Order Management & Data Tree (Traceability)';
});

function goBackToMenu() {
  router.push('/menu');
}

watch(() => route?.query?.tab, (newTab) => {
  if (newTab) {
    const resolved = resolveTabName(newTab);
    if (activeTab.value !== resolved) {
      activeTab.value = resolved;
      onTabChange(resolved);
    }
  }
});

// Tabulator Instances & Container Refs
const soTableRef = ref<HTMLElement | null>(null);
const testingTableRef = ref<HTMLElement | null>(null);
const configTableRef = ref<HTMLElement | null>(null);

let soTabulator: Tabulator | null = null;
let testingTabulator: Tabulator | null = null;
let configTabulator: Tabulator | null = null;

// Loading States
const soTreeLoading = ref(false);
const testingLoading = ref(false);
const configLoading = ref(false);

// Filter & Search States
const soSearchNumber = ref('');
const soSearchCustomer = ref('');

const testingSearchSerial = ref('');
const testingSearchSo = ref('');
const testingFilterResult = ref('');
const testingPage = ref(1);
const testingLimit = ref(50);
const testingTotal = ref(0);

const configSearchSerial = ref('');
const configFilterStatus = ref('');
const configPage = ref(1);
const configLimit = ref(50);
const configTotal = ref(0);

// DIS (Odoo) Integration Dialog States
const disSyncDialogVisible = ref(false);
const loadingDisList = ref(false);
const loadingDisDetail = ref(false);
const syncingDisOrder = ref(false);
const disStatus = reactive<{
  connected: boolean;
  isMock: boolean;
  baseUrl: string;
}>({
  connected: false,
  isMock: false,
  baseUrl: '',
});
const disFilterYear = ref<number | undefined>(undefined);
const disFilterMonth = ref<number | undefined>(undefined);
const disFilterState = ref('sale');
const disFilterQuery = ref('');
const disOrdersList = ref<any[]>([]);
const selectedDisOrder = ref<any | null>(null);
const selectedDisOrderLines = ref<any[]>([]);
const selectedDisOrderWas = ref<any[]>([]);

// Dialog Data States
const editDeviceDialogVisible = ref(false);
const savingDeviceDetails = ref(false);
const editingDeviceForm = reactive<{
  id: string;
  serialNumber: string;
  devEui: string;
  itemCode: string;
  sku: string;
  hwVersion: string;
  fwVersion: string;
  testResult: string;
  configStatus: string;
  testStation: string;
  testPerson: string;
  rawJsonText: string;
}>({
  id: '',
  serialNumber: '',
  devEui: '',
  itemCode: '',
  sku: '',
  hwVersion: '',
  fwVersion: '',
  testResult: 'PENDING',
  configStatus: 'PENDING',
  testStation: '',
  testPerson: '',
  rawJsonText: '',
});

const openEditDeviceDialog = (device: any) => {
  if (!device) return;
  editingDeviceForm.id = device.id || '';
  editingDeviceForm.serialNumber = device.serialNumber || device.serial_number || device.code || '';
  editingDeviceForm.devEui = device.devEui || device.dev_eui || '';
  editingDeviceForm.itemCode = device.itemCode || device.item_code || '';
  editingDeviceForm.sku = device.sku || '';
  editingDeviceForm.hwVersion = device.hwVersion || device.hw_version || '';
  editingDeviceForm.fwVersion = device.fwVersion || device.fw_version || '';
  editingDeviceForm.testResult = (device.testResult || device.test_result || 'PENDING').toUpperCase();
  editingDeviceForm.configStatus = (device.configStatus || device.config_status || 'PENDING').toUpperCase();
  editingDeviceForm.testStation = device.testStation || device.test_station || '';
  editingDeviceForm.testPerson = device.testPerson || device.test_person || '';
  
  const rawData = device.testRawData || device.test_raw_data || null;
  editingDeviceForm.rawJsonText = rawData ? JSON.stringify(rawData, null, 2) : '';
  
  editDeviceDialogVisible.value = true;
};

const submitEditDeviceDetails = async () => {
  if (!editingDeviceForm.id && !editingDeviceForm.serialNumber) {
    ElMessage.warning('No device identifier found');
    return;
  }

  let parsedRaw: any = undefined;
  if (editingDeviceForm.rawJsonText.trim()) {
    try {
      parsedRaw = JSON.parse(editingDeviceForm.rawJsonText.trim());
    } catch (e: any) {
      ElMessage.error(`Invalid Raw Test Data JSON format: ${e.message}`);
      return;
    }
  }

  savingDeviceDetails.value = true;
  try {
    const targetKey = editingDeviceForm.id || editingDeviceForm.serialNumber;
    const url = `/api/plugins/device-traceability/devices/${encodeURIComponent(targetKey)}`;
    
    const payload: any = {
      testResult: editingDeviceForm.testResult,
      configStatus: editingDeviceForm.configStatus,
      devEui: editingDeviceForm.devEui,
      itemCode: editingDeviceForm.itemCode,
      sku: editingDeviceForm.sku,
      hwVersion: editingDeviceForm.hwVersion,
      fwVersion: editingDeviceForm.fwVersion,
      testStation: editingDeviceForm.testStation,
      testPerson: editingDeviceForm.testPerson,
    };
    if (parsedRaw !== undefined) {
      payload.testRawData = parsedRaw;
    }

    const res = await fetch(url, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.message || `HTTP ${res.status}`);
    }

    ElMessage.success(`Device ${editingDeviceForm.serialNumber} updated successfully!`);
    editDeviceDialogVisible.value = false;
    refreshActiveTabData();
  } catch (err: any) {
    ElMessage.error(`Error updating device details: ${err.message}`);
  } finally {
    savingDeviceDetails.value = false;
  }
};

const metricsModalVisible = ref(false);
const selectedMetricsDevice = ref<any>(null);
const openMetricsReport = (dev: any) => {
  selectedMetricsDevice.value = dev;
  metricsModalVisible.value = true;
};

const rawTestDialogVisible = ref(false);
const selectedRawDevice = ref<any>(null);

const sessionAuditDialogVisible = ref(false);
const selectedSessionDevice = ref<any>(null);

// Dialog States from original view
const createSoVisible = ref(false);
const submittingSo = ref(false);
const newSoForm = reactive({
  soNumber: '',
  customerName: '',
  customerCode: '',
  notes: '',
});

const createWaVisible = ref(false);
const submittingWa = ref(false);
const targetSoForWa = ref<any>(null);
const newWaForm = reactive({
  soNumber: '',
  waNumber: '',
  itemCode: '',
  plannedQuantity: 100,
  notes: '',
});

const soDetailVisible = ref(false);
const selectedSo = ref<any>(null);
const loadingSoDetail = ref(false);

const importCsvVisible = ref(false);
const submittingImport = ref(false);
const importAssignMode = ref('WA');
const selectedImportSoId = ref('');
const selectedImportWaId = ref('');
const parsedCsvDevices = ref<any[]>([]);
const soOptions = ref<any[]>([]);
const csvFileInputRef = ref<HTMLInputElement | null>(null);
const selectedFileName = ref('');
const parsedAutoSo = ref('');
const saleOrdersList = ref<any[]>([]);
const allAvailableWas = ref<any[]>([]);
const availableWasForSelectedSo = ref<any[]>([]);
const viewingRawData = ref<any>(null);

const formatWaNumberInput = () => {
  if (!newWaForm.waNumber) return;
  newWaForm.waNumber = newWaForm.waNumber.trim();
};

const handleImportWaChanged = (waId: string) => {
  const found = allAvailableWas.value.find(w => w.id === waId || w.waNumber === waId);
  if (found) {
    parsedAutoSo.value = found.soNumber || '';
    if (found.soId) {
      selectedImportSoId.value = found.soId;
    }
  } else {
    parsedAutoSo.value = '';
  }
};

const onImportSoChanged = async (soIdVal: string) => {
  selectedImportWaId.value = '';
  if (!soIdVal) {
    availableWasForSelectedSo.value = [];
    return;
  }
  const found = saleOrdersList.value.find((s) => s.id === soIdVal || s.soNumber === soIdVal);
  if (found && Array.isArray(found.workAuthorizations) && found.workAuthorizations.length > 0) {
    availableWasForSelectedSo.value = found.workAuthorizations;
    if (found.workAuthorizations.length === 1) {
      selectedImportWaId.value = found.workAuthorizations[0].id;
    }
    return;
  }
  try {
    const params = new URLSearchParams(
      found?.soNumber || soIdVal.includes('/')
        ? { soNumber: found?.soNumber || soIdVal }
        : { soId: soIdVal },
    );
    const res = await fetch(`/api/plugins/device-traceability/wa?${params}`, {
      headers: getAuthHeaders(),
    });
    if (res.ok) {
      const data = await res.json();
      const list = Array.isArray(data) ? data : (data.data || []);
      availableWasForSelectedSo.value = list;
      if (list.length === 1) {
        selectedImportWaId.value = list[0].id;
      }
    } else {
      availableWasForSelectedSo.value = [];
    }
  } catch (err) {
    console.warn('Error loading WA list for SO:', err);
    availableWasForSelectedSo.value = [];
  }
};

const fetchAllWas = async () => {
  try {
    const res = await fetch('/api/plugins/device-traceability/wa?limit=500', {
      headers: getAuthHeaders(),
    });
    if (res.ok) {
      const data = await res.json();
      allAvailableWas.value = Array.isArray(data) ? data : (data.items || data.data || []);
    }
  } catch (err) {
    console.warn('Error loading WA list:', err);
  }
};

const triggerFileInput = () => {
  if (csvFileInputRef.value) {
    csvFileInputRef.value.click();
  }
};

const handleCsvFileSelected = (event: Event) => {
  const target = event.target as HTMLInputElement;
  const file = target.files?.[0];
  if (!file) return;
  selectedFileName.value = file.name;
  const reader = new FileReader();
  reader.onload = (e) => {
    const text = (e.target?.result as string) || '';
    processCsvText(text);
  };
  reader.readAsText(file);
};

// Auth Helpers
const getAuthHeaders = (): Record<string, string> => {
  const token = localStorage.getItem('token') || localStorage.getItem('itest_token') || '';
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

// ==========================================
// DIS (ODOO) INTEGRATION METHODS
// ==========================================

const getDisStateTag = (state: string): string => {
  switch (state) {
    case 'sale':
      return 'success';
    case 'done':
      return 'info';
    case 'draft':
      return 'warning';
    case 'cancel':
      return 'danger';
    default:
      return '';
  }
};

const getDisStateBadgeClass = (state: string): string => {
  switch (state) {
    case 'sale':
      return 'badge-success text-success-content';
    case 'done':
      return 'badge-info text-info-content';
    case 'draft':
      return 'badge-warning text-warning-content';
    case 'cancel':
      return 'badge-error text-error-content';
    default:
      return 'badge-ghost';
  }
};

const checkDisStatus = async () => {
  try {
    let res = await fetch('/api/plugins/device-traceability/dis/status', {
      headers: getAuthHeaders(),
    });
    if (!res.ok) {
      res = await fetch('/api/plugins/dis-manager/status', {
        headers: getAuthHeaders(),
      });
    }
    if (!res.ok) {
      // Fallback route alias
      res = await fetch('/api/dis/status', {
        headers: getAuthHeaders(),
      });
    }

    if (res.ok) {
      const data = await res.json();
      const disObj = data.dis || {};
      disStatus.connected = typeof data.connected === 'boolean'
        ? data.connected
        : (typeof disObj.enabled === 'boolean' ? (disObj.enabled && disObj.tokenConfigured) : data.status === 'online');
      disStatus.isMock = typeof data.isMock === 'boolean'
        ? data.isMock
        : (typeof disObj.mockMode === 'boolean' ? disObj.mockMode : false);
      disStatus.baseUrl = data.baseUrl || data.apiUrl || disObj.apiUrl || 'https://dis-so.daviteq.com';
    } else {
      disStatus.connected = false;
      disStatus.isMock = true;
    }
  } catch (err) {
    console.warn('Error checking DIS API status, falling back to Mock:', err);
    disStatus.connected = true;
    disStatus.isMock = true;
    disStatus.baseUrl = 'https://dis-so.daviteq.com (Mock Fallback)';
  }
};

const openDisSyncDialog = async () => {
  disSyncDialogVisible.value = true;
  selectedDisOrder.value = null;
  selectedDisOrderLines.value = [];
  selectedDisOrderWas.value = [];
  await checkDisStatus();
  await searchDisOrders();
};

const searchDisOrders = async () => {
  loadingDisList.value = true;
  selectedDisOrder.value = null;
  selectedDisOrderLines.value = [];
  selectedDisOrderWas.value = [];
  try {
    const params = new URLSearchParams();
    if (disFilterYear.value) params.append('year', String(disFilterYear.value));
    if (disFilterMonth.value) params.append('month', String(disFilterMonth.value));
    if (disFilterState.value) params.append('state', disFilterState.value);
    if (disFilterQuery.value) params.append('q', disFilterQuery.value.trim());

    let res = await fetch(`/api/plugins/device-traceability/dis/sales-orders/search?${params.toString()}`, {
      headers: getAuthHeaders(),
    });
    if (!res.ok) {
      res = await fetch(`/api/plugins/device-traceability/dis/so/search?${params.toString()}`, {
        headers: getAuthHeaders(),
      });
    }
    if (!res.ok) {
      res = await fetch(`/api/dis/sales-orders/search?${params.toString()}`, {
        headers: getAuthHeaders(),
      });
    }
    if (!res.ok) {
      res = await fetch(`/api/dis/so/search?${params.toString()}`, {
        headers: getAuthHeaders(),
      });
    }

    if (res.ok) {
      const result = await res.json();
      const list = Array.isArray(result)
        ? result
        : (result.items || result.data || (result.result && result.result.items) || []);
      disOrdersList.value = Array.isArray(list) ? list : [];
    } else {
      ElMessage.warning('Could not load order list from DIS API.');
      disOrdersList.value = [];
    }
  } catch (err) {
    console.error('Error searching DIS Sales Orders:', err);
    ElMessage.error('Connection error when calling DIS API.');
    disOrdersList.value = [];
  } finally {
    loadingDisList.value = false;
  }
};

const handleDisOrderSelect = async (row: any) => {
  if (!row) {
    selectedDisOrder.value = null;
    selectedDisOrderLines.value = [];
    selectedDisOrderWas.value = [];
    return;
  }
  selectedDisOrder.value = row;
  loadingDisDetail.value = true;
  try {
    const odooId = row.odoo_id || row.id;
    let res = await fetch(`/api/plugins/device-traceability/dis/sales-orders/${odooId}`, {
      headers: getAuthHeaders(),
    });
    if (!res.ok) {
      res = await fetch(`/api/plugins/device-traceability/dis/so/${odooId}`, {
        headers: getAuthHeaders(),
      });
    }
    if (!res.ok) {
      res = await fetch(`/api/dis/sales-orders/${odooId}`, {
        headers: getAuthHeaders(),
      });
    }
    if (!res.ok) {
      res = await fetch(`/api/dis/so/${odooId}`, {
        headers: getAuthHeaders(),
      });
    }

    if (res.ok) {
      const data = await res.json();
      const detail = data.data || data;
      const email =
        detail.partner_email ||
        detail.partnerEmail ||
        detail.customer_email ||
        detail.customerEmail ||
        detail.email ||
        detail.customer?.email ||
        detail.partner?.email ||
        detail.partner_id?.email ||
        '';
      if (email) {
        row.partner_email = email;
        row.partnerEmail = email;
      }
      selectedDisOrder.value = {
        ...row,
        ...detail,
        partner_email: email || selectedDisOrder.value?.partner_email || '',
        partnerEmail: email || selectedDisOrder.value?.partnerEmail || '',
      };
      const rawLines = detail.lines || detail.items || detail.order_line || [];
      const linesArray = Array.isArray(rawLines) ? rawLines : [];
      // Filter out lines with default_code === 'N/A' or empty and map item_code from default_code
      selectedDisOrderLines.value = linesArray
        .filter((l: any) => {
          const code = String(l.default_code || l.ordering_code || l.sku || '').trim().toUpperCase();
          return code && code !== 'N/A';
        })
        .map((l: any) => ({
          ...l,
          default_code: l.default_code || l.ordering_code || l.sku || '',
          ordering_code: l.default_code || l.ordering_code || l.sku || '',
        }));

      const rawWas = detail.wa || row.wa || [];
      selectedDisOrderWas.value = Array.isArray(rawWas) ? rawWas : [];
    } else {
      selectedDisOrderLines.value = [];
      selectedDisOrderWas.value = [];
    }
  } catch (err) {
    console.error('Error loading SO details from DIS:', err);
    selectedDisOrderLines.value = [];
    selectedDisOrderWas.value = [];
  } finally {
    loadingDisDetail.value = false;
  }
};

const syncSelectedDisOrderToDatabase = async () => {
  if (!selectedDisOrder.value) return;
  const odooId = selectedDisOrder.value.odoo_id || selectedDisOrder.value.id;
  syncingDisOrder.value = true;
  try {
    let res = await fetch(`/api/plugins/device-traceability/dis/sales-orders/${odooId}/sync`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({
        autoCreateWa: true,
      }),
    });
    if (!res.ok) {
      res = await fetch(`/api/plugins/device-traceability/dis/so/${odooId}/sync`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          autoCreateWa: true,
        }),
      });
    }
    if (!res.ok) {
      res = await fetch(`/api/dis/sales-orders/${odooId}/sync`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          autoCreateWa: true,
        }),
      });
    }
    if (!res.ok) {
      res = await fetch(`/api/dis/so/${odooId}/sync`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          autoCreateWa: true,
        }),
      });
    }

    if (res.ok) {
      const result = await res.json();
      const syncedWa = result.syncedWaCount || (Array.isArray(result.workAuthorizations) ? result.workAuthorizations.length : 0);
      ElMessage.success(result.message || `Successfully synced Sales Order ${selectedDisOrder.value.name} (${syncedWa} WA order(s))!`);
      disSyncDialogVisible.value = false;
      await loadSoTreeData();
      if (result.so?.id) {
        await viewSoDetail(result.so.id);
      }
    } else {
      const err = await res.json().catch(() => ({}));
      ElMessage.error(err.message || 'Could not sync Sales Order from DIS.');
    }
  } catch (err) {
    console.error('Error syncing DIS order:', err);
    ElMessage.error('Network error during sync.');
  } finally {
    syncingDisOrder.value = false;
  }
};

// ==========================================
// TAB 1: SALE ORDERS TREE
// ==========================================

const initSoTreeTable = () => {
  if (!soTableRef.value) return;
  if (soTabulator) {
    soTabulator.destroy();
    soTabulator = null;
  }

  soTabulator = new Tabulator(soTableRef.value, {
    data: [],
    dataTree: true,
    dataTreeStartExpanded: true,
    dataTreeChildField: '_children',
    layout: 'fitColumns',
    responsiveLayout: 'collapse',
    placeholder: 'No Sale Order data',
    columns: [
      {
        title: 'Code / Entity Hierarchy',
        field: 'code',
        widthGrow: 2.4,
        responsive: 0,
        cellClick: (e, cell) => {
          const target = e.target as HTMLElement;
          const rowData = cell.getRow().getData();
          if (target.closest('.badge-so-wa-count') && rowData.type === 'SO' && rowData.id) {
            viewSoDetail(rowData.id);
          }
        },
        formatter: (cell) => {
          const rowData = cell.getRow().getData();
          const type = (rowData.type || '').toUpperCase();
          let icon = '📁';
          let badgeClass = 'badge-so';
          let typeLabel = 'SO';
          let label = rowData.code || rowData.soNumber || '';

          if (type === 'SO') {
            const waList = Array.isArray(rowData.workAuthorizations)
              ? rowData.workAuthorizations
              : Array.isArray(rowData.was)
              ? rowData.was
              : Array.isArray(rowData._children) && rowData._children.length > 0 && rowData._children[0].type === 'WA'
              ? rowData._children
              : [];
            const waNumbers = Array.from(
              new Set(waList.map((w: any) => (w.waNumber || w.wa_number || (w.type === 'WA' ? w.code : null))).filter(Boolean))
            );
            const waCount = waNumbers.length > 0 ? waNumbers.length : (rowData.waCount ?? 0);
            const waTooltip = waNumbers.length > 0 ? `WA List:\n- ${waNumbers.join('\n- ')}\n(Double-click or right-click to view details)` : 'No WA order yet';
            const waBadge = `<span class="badge-so-wa-count" title="${waTooltip}">📑 ${waCount} WA</span>`;

            return `<span class="tree-node ${badgeClass}">
              <span class="tree-icon">${icon}</span>
              <span class="tree-type-tag">${typeLabel}</span>
              <strong class="tree-label">${label}</strong>
              ${waBadge}
            </span>`;
          }

          if (type === 'ITEM' || type === 'ITEM_CODE' || type === 'ITEM-CODE' || type === 'SKU' || type === 'PRODUCT') {
            icon = '📦';
            badgeClass = 'badge-item';
            typeLabel = 'ITEM';
            label = rowData.code || rowData.itemCode || rowData.orderingCode || '';
          } else if (type === 'WA') {
            icon = '📑';
            badgeClass = 'badge-wa';
            typeLabel = 'WA';
            label = rowData.code || rowData.waNumber || '';
          } else if (type === 'DEVICE' || type === 'SERIAL_NUMBER' || type === 'SERIAL') {
            icon = '📟';
            badgeClass = 'badge-device';
            typeLabel = 'SN';
            label = rowData.code || rowData.serialNumber || '';
          }

          return `<span class="tree-node ${badgeClass}">
            <span class="tree-icon">${icon}</span>
            <span class="tree-type-tag">${typeLabel}</span>
            <strong class="tree-label">${label}</strong>
          </span>`;
        },
      },
      {
        title: 'Customer / Description / SKU',
        field: 'customerName',
        widthGrow: 2.2,
        formatter: (cell) => {
          const rowData = cell.getRow().getData();
          const type = (rowData.type || '').toUpperCase();
          if (type === 'SO') {
            const email = rowData.partnerEmail || rowData.partner_email || rowData.customerEmail || rowData.customer_email || rowData.email || rowData.partner?.email || rowData.customer?.email || '';
            const emailHtml = email ? ` <span class="customer-email-badge" title="Contact email">&lt;${email}&gt;</span>` : '';
            const cust = rowData.customerName || '<span class="text-muted">No customer name</span>';
            return `<div class="customer-cell"><span class="cust-name">${cust}</span>${emailHtml}</div>`;
          }
          if (type === 'ITEM' || type === 'ITEM_CODE' || type === 'ITEM-CODE' || type === 'SKU' || type === 'PRODUCT') {
            const desc = rowData.description || rowData.productName || rowData.itemCode || '-';
            const skuTag = rowData.sku && rowData.sku !== rowData.itemCode ? ` <span class="badge-item-sub">SKU: ${rowData.sku}</span>` : '';
            const waTag = rowData.waNumber ? ` <span class="badge-wa-sm" title="Attached WA order: ${rowData.waNumber}">WA: ${rowData.waNumber}</span>` : '';
            return `<div class="item-desc-cell"><span class="sku-cell" title="${desc}">${desc}</span>${skuTag}${waTag}</div>`;
          }
          if (type === 'DEVICE' || type === 'SERIAL_NUMBER' || type === 'SERIAL') {
            const waTag = rowData.waNumber || rowData.waCode ? `<span class="badge-wa-sm" title="Work Authorization">WA: ${rowData.waNumber || rowData.waCode}</span>` : '';
            const macTag = rowData.macAddress || rowData.mac ? ` <span class="mono-font text-muted" style="font-size:11px;">[MAC: ${rowData.macAddress || rowData.mac}]</span>` : '';
            return `<div class="device-cell"><span class="sku-cell">${rowData.sku || rowData.itemCode || '-'}</span>${waTag}${macTag}</div>`;
          }
          return '<span class="text-muted">-</span>';
        },
      },
      {
        title: 'Qty / DevEUI',
        field: 'plannedQuantity',
        widthGrow: 1.3,
        cellClick: (e, cell) => {
          const target = e.target as HTMLElement;
          const rowData = cell.getRow().getData();
          if (target.closest('.badge-so-wa-pill') && rowData.type === 'SO' && rowData.id) {
            viewSoDetail(rowData.id);
          }
        },
        formatter: (cell) => {
          const rowData = cell.getRow().getData();
          const type = (rowData.type || '').toUpperCase();
          if (type === 'SO') {
            const count = rowData.totalDevices != null ? rowData.totalDevices : (rowData.deviceCount ?? rowData.plannedQuantity ?? 0);
            const items = rowData.itemCount != null ? ` (${rowData.itemCount} items)` : '';
            const waList = Array.isArray(rowData.workAuthorizations)
              ? rowData.workAuthorizations
              : Array.isArray(rowData.was)
              ? rowData.was
              : Array.isArray(rowData._children) && rowData._children.length > 0 && rowData._children[0].type === 'WA'
              ? rowData._children
              : [];
            const waNumbers = Array.from(
              new Set(waList.map((w: any) => (w.waNumber || w.wa_number || (w.type === 'WA' ? w.code : null))).filter(Boolean))
            );
            const waCount = waNumbers.length > 0 ? waNumbers.length : (rowData.waCount ?? 0);
            return `<div class="d-flex align-items-center gap-1">
              <span class="quantity-badge so">${count} devices${items}</span>
              <span class="badge-so-wa-pill" title="Total Work Authorization orders">${waCount} WA</span>
            </div>`;
          }
          if (type === 'ITEM' || type === 'ITEM_CODE' || type === 'ITEM-CODE' || type === 'SKU' || type === 'PRODUCT') {
            const planned = rowData.plannedQuantity ?? rowData.quantity ?? 0;
            const tested = rowData.testedCount ?? rowData.totalDevices ?? (rowData.devices ? rowData.devices.length : 0);
            return `<span class="quantity-badge item" title="${tested} / Planned ${planned}">${tested}/${planned} units</span>`;
          }
          if (type === 'WA') {
            const count = rowData.plannedQuantity ?? rowData.quantity ?? rowData.deviceCount ?? 0;
            return `<span class="quantity-badge wa">${count} units</span>`;
          }
          if (type === 'DEVICE' || type === 'SERIAL_NUMBER' || type === 'SERIAL') {
            return `<span class="mono-font deveui-code">${rowData.devEui || '<span class="text-muted">-</span>'}</span>`;
          }
          return '-';
        },
      },
      {
        title: 'Test Progress / Status',
        field: 'testResult',
        widthGrow: 1.8,
        hozAlign: 'center',
        formatter: (cell) => {
          const rowData = cell.getRow().getData();
          const type = (rowData.type || '').toUpperCase();

          if (type === 'ITEM' || type === 'ITEM_CODE' || type === 'ITEM-CODE' || type === 'SKU' || type === 'PRODUCT') {
            const planned = Number(rowData.plannedQuantity ?? rowData.quantity ?? 0);
            const passCount = Number(rowData.passCount != null ? rowData.passCount : (rowData.testPassCount ?? rowData.devicePassCount ?? 0));
            const failCount = Number(rowData.failCount != null ? rowData.failCount : (rowData.testFailCount ?? rowData.deviceFailCount ?? 0));
            const totalTested = Number(rowData.testedCount ?? rowData.totalDevices ?? (passCount + failCount));
            const denom = planned > 0 ? planned : (totalTested > 0 ? totalTested : 1);
            const pct = Math.min(100, Math.round((passCount / denom) * 100));

            return `
              <div class="progress-cell-wrapper" title="PASS: ${passCount} | FAIL: ${failCount} | Planned: ${planned}">
                <div class="mini-progress-bar">
                  <div class="progress-fill ${pct >= 100 ? 'complete' : ''}" style="width: ${pct}%"></div>
                </div>
                <div class="progress-labels">
                  <span class="pct-text">${pct}%</span>
                  <span class="count-badge pass">PASS: ${passCount}</span>
                  ${failCount > 0 ? `<span class="count-badge fail">FAIL: ${failCount}</span>` : ''}
                </div>
              </div>`;
          }

          if (type === 'SO') {
            const passCount = rowData.passCount != null ? rowData.passCount : (rowData.testPassCount ?? rowData.devicePassCount ?? 0);
            const failCount = rowData.failCount != null ? rowData.failCount : (rowData.testFailCount ?? rowData.deviceFailCount ?? 0);
            const total = rowData.totalDevices ?? (passCount + failCount);
            const pct = total > 0 ? Math.min(100, Math.round((passCount / total) * 100)) : 0;
            return `
              <div class="progress-cell-wrapper" title="Total PASS: ${passCount}/${total}">
                <div class="mini-progress-bar">
                  <div class="progress-fill so-fill ${pct >= 100 && total > 0 ? 'complete' : ''}" style="width: ${pct}%"></div>
                </div>
                <div class="progress-labels">
                  <span class="pct-text">${pct}%</span>
                  <span class="count-badge pass">PASS: ${passCount}</span>
                  ${failCount > 0 ? `<span class="count-badge fail">FAIL: ${failCount}</span>` : ''}
                </div>
              </div>`;
          }

          if (type === 'WA') {
            const passCount = rowData.passCount != null ? rowData.passCount : (rowData.testPassCount ?? rowData.devicePassCount ?? 0);
            const failCount = rowData.failCount != null ? rowData.failCount : (rowData.testFailCount ?? rowData.deviceFailCount ?? 0);
            return `<span class="count-badge pass">PASS: ${passCount}</span>${failCount > 0 ? ` <span class="count-badge fail">FAIL: ${failCount}</span>` : ''}`;
          }

          const res = (rowData.testResult || rowData.testStatus || 'NONE').toUpperCase();
          if (res === 'PASS') return '<span class="status-pill pass">PASS</span>';
          if (res === 'FAIL') return '<span class="status-pill fail">FAIL</span>';
          return '<span class="status-pill pending">NONE</span>';
        },
      },
      {
        title: 'Final Config',
        field: 'configStatus',
        widthGrow: 1.3,
        hozAlign: 'center',
        formatter: (cell) => {
          const rowData = cell.getRow().getData();
          const type = (rowData.type || '').toUpperCase();
          if (type === 'SO' || type === 'ITEM' || type === 'ITEM_CODE' || type === 'SKU' || type === 'WA') {
            const cfgPass = rowData.configPassCount != null ? rowData.configPassCount : (rowData.deviceConfigPassCount ?? 0);
            return `<span class="count-badge pass" title="Number of devices successfully configured">CFG PASS: ${cfgPass}</span>`;
          }
          const res = (rowData.configStatus || rowData.finalConfigStatus || 'NONE').toUpperCase();
          if (res === 'CONFIGURED_PASS' || res === 'PASS') return '<span class="status-pill pass">CONFIG PASS</span>';
          if (res === 'CONFIG_FAILED' || res === 'FAIL') return '<span class="status-pill fail">CONFIG FAIL</span>';
          return '<span class="status-pill pending">UNCONFIG</span>';
        },
      },
      {
        title: 'Time',
        field: 'createdAt',
        widthGrow: 1.3,
        hozAlign: 'center',
        formatter: (cell) => {
          const d = cell.getValue();
          if (!d) return '<span class="text-muted">-</span>';
          try {
            const dt = new Date(d);
            return dt.toLocaleDateString('en-US') + ' ' + dt.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
          } catch {
            return String(d);
          }
        },
      },
    ],
    rowContextMenu: (e, row) => {
      const data = row.getData();
      const menu: any[] = [];

      if (data.type === 'SO') {
        menu.push({
          label: '➕ Add Work Authorization (WA)...',
          action: () => {
            openCreateWaDialog(data);
          },
        });
        menu.push({
          label: '📥 Import Device CSV into this SO...',
          action: () => {
            openImportCsvForSo(data.id);
          },
        });
        menu.push({
          label: '✏️ Edit Sale Order Number...',
          action: () => openEditSoDialog(data),
        });
        menu.push({
          label: '🔄 Sync DIS Odoo...',
          action: () => handleSyncDis(data.id),
        });
        menu.push({
          label: '❌ Delete Sale Order...',
          action: () => handleDeleteSo(data.id, data.soNumber || data.code),
        });
      } else if (data.type === 'ITEM' || data.type === 'ITEM_CODE' || data.type === 'ITEM-CODE' || data.type === 'SKU') {
        menu.push({
          label: '📥 Import Device CSV into this product...',
          action: () => {
            openImportCsvForSo(data.soId || data.id);
          },
        });
        menu.push({
          label: '❌ Delete ITEM CODE from this SO...',
          action: () => {
            handleDeleteItemCode(data.soId, data.itemCode || data.code);
          },
        });
      } else if (data.type === 'WA') {
        menu.push({
          label: '📥 Import Device CSV into this WA...',
          action: () => {
            openImportCsvForWa(data.soId, data.id);
          },
        });
        menu.push({
          label: '✏️ Edit WA Number...',
          action: () => {
            openEditWaDialog(data);
          },
        });
        menu.push({
          label: '❌ Delete this WA...',
          action: () => {
            handleDeleteWa(data.id, data.waNumber || data.code);
          },
        });
      } else if (data.type === 'DEVICE') {
        menu.push({
          label: '🧪 Set Test Status: PASS',
          action: () => {
            requestProtectedAction('Set Test Status: PASS', () =>
              handleUpdateDeviceStatus(data.id, { testResult: 'PASS', status: 'PASS', statusType: 'test_result' })
            );
          },
        });
        menu.push({
          label: '❌ Set Test Status: FAIL',
          action: () => {
            requestProtectedAction('Set Test Status: FAIL', () =>
              handleUpdateDeviceStatus(data.id, { testResult: 'FAIL', status: 'FAIL', statusType: 'test_result' })
            );
          },
        });
        menu.push({
          label: '⚪ Set Test Status: NONE',
          action: () => {
            requestProtectedAction('Set Test Status: NONE', () =>
              handleUpdateDeviceStatus(data.id, { testResult: 'NONE', status: 'NONE', statusType: 'test_result' })
            );
          },
        });
        menu.push({ separator: true });
        menu.push({
          label: '⚙️ Set Final Config: CONFIGURED_PASS',
          action: () => {
            requestProtectedAction('Set Final Config: CONFIGURED_PASS', () =>
              handleUpdateDeviceStatus(data.id, { configStatus: 'CONFIGURED_PASS', status: 'CONFIGURED_PASS', statusType: 'config_status' })
            );
          },
        });
        menu.push({
          label: '⚙️ Set Final Config: CONFIG_FAILED',
          action: () => {
            requestProtectedAction('Set Final Config: CONFIG_FAILED', () =>
              handleUpdateDeviceStatus(data.id, { configStatus: 'CONFIG_FAILED', status: 'CONFIG_FAILED', statusType: 'config_status' })
            );
          },
        });
        menu.push({
          label: '⚙️ Set Final Config: UNCONFIGURED (NONE)',
          action: () => {
            requestProtectedAction('Set Final Config: UNCONFIGURED (NONE)', () =>
              handleUpdateDeviceStatus(data.id, { configStatus: 'UNCONFIGURED', status: 'UNCONFIGURED', statusType: 'config_status' })
            );
          },
        });
        menu.push({
          label: '🔬 View MemMap Read-Back Table...',
          action: () => {
            requestProtectedAction('View MemMap Read-Back Table', () => {
              selectedSessionDevice.value = data;
              sessionAuditDialogVisible.value = true;
            });
          },
        });
        menu.push({ separator: true });
        menu.push({
          label: '🗑️ Delete this device',
          action: () => {
            requestProtectedAction(`Delete device ${data.serialNumber || data.code}`, () =>
              handleDeleteDevice(data.id, data.serialNumber || data.code)
            );
          },
        });
      }

      return menu;
    },
    rowDblClick: (e, row) => {
      const data = row.getData();
      if (data.type === 'SO') {
        viewSoDetail(data.id);
      }
    },
  });
};

const loadSoTreeData = async () => {
  soTreeLoading.value = true;
  try {
    const params = new URLSearchParams();
    if (soSearchNumber.value.trim()) params.append('soNumber', soSearchNumber.value.trim());
    if (soSearchCustomer.value.trim()) params.append('customerName', soSearchCustomer.value.trim());
    const hierarchy = activeTab.value === 'so-item-device' ? 'item' : 'wa';
    params.append('hierarchy', hierarchy);

    const url = `/api/plugins/device-traceability/so/tree?${params.toString()}`;
    const res = await fetch(url, { headers: getAuthHeaders() });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    const treeData = Array.isArray(data) ? data : (data.data || []);

    if (soTabulator) {
      await soTabulator.setData(treeData);
      soTabulator.redraw(true);
    }
  } catch (err: any) {
    ElMessage.error(`Error loading Sale Order tree: ${err.message}`);
  } finally {
    soTreeLoading.value = false;
  }
};

const resetSoFilters = () => {
  soSearchNumber.value = '';
  soSearchCustomer.value = '';
  loadSoTreeData();
};

const expandAllSoTree = () => {
  if (!soTabulator) return;
  const rows = soTabulator.getRows();
  rows.forEach((r) => {
    if (r.treeExpand) r.treeExpand();
  });
};

const collapseAllSoTree = () => {
  if (!soTabulator) return;
  const rows = soTabulator.getRows();
  rows.forEach((r) => {
    if (r.treeCollapse) r.treeCollapse();
  });
};

// ==========================================
// TAB 2: DEVICE TESTING LIST
// ==========================================

const initTestingTable = () => {
  if (!testingTableRef.value) return;
  if (testingTabulator) {
    testingTabulator.destroy();
    testingTabulator = null;
  }

  testingTabulator = new Tabulator(testingTableRef.value, {
    data: [],
    layout: 'fitColumns',
    responsiveLayout: 'collapse',
    placeholder: 'No tested device data',
    columns: [
      {
        title: 'SERIAL_NUMBER',
        field: 'serialNumber',
        widthGrow: 1.6,
        responsive: 0,
        formatter: (cell) => {
          const row = cell.getRow().getData();
          const val = cell.getValue() || row.SERIAL_NUMBER || row.serial_number || '-';
          return `<strong class="mono-font serial-text text-primary">${val}</strong>`;
        },
      },
      {
        title: 'DEV_EUI',
        field: 'devEui',
        widthGrow: 1.6,
        formatter: (cell) => {
          const row = cell.getRow().getData();
          const val = cell.getValue() || row.DEV_EUI || row.dev_eui || '-';
          return `<span class="mono-font">${val}</span>`;
        },
      },
      {
        title: 'APP_EUI',
        field: 'appEui',
        widthGrow: 1.6,
        formatter: (cell) => {
          const row = cell.getRow().getData();
          const val = cell.getValue() || row.test_raw_data?.app_eui || row.testRawData?.app_eui || row.APP_EUI || row.app_eui || '00000000';
          return `<span class="mono-font">${val}</span>`;
        },
      },
      {
        title: 'APP_KEY',
        field: 'appKey',
        widthGrow: 2.2,
        formatter: (cell) => {
          const row = cell.getRow().getData();
          const val = cell.getValue() || row.APP_KEY || row.app_key || row.test_raw_data?.app_key || row.testRawData?.app_key || row.test_raw_data?.final_config_audit?.app_key || '-';
          return val && val !== '-' ? `<span class="mono-font text-xs font-bold text-accent tracking-wider select-all">${val}</span>` : '<span class="text-muted">-</span>';
        },
      },
      {
        title: 'SO_NUMBER',
        field: 'soNumber',
        widthGrow: 1.2,
        formatter: (cell) => {
          const row = cell.getRow().getData();
          const num = row.soNumber || row.SO_NUMBER || row.so_number || (row.so ? row.so.so_number : '-');
          return `<span class="badge-so-sm">${num}</span>`;
        },
      },
      {
        title: 'WA_NUMBER',
        field: 'waNumber',
        widthGrow: 1.2,
        formatter: (cell) => {
          const row = cell.getRow().getData();
          const num = row.waNumber || row.WA_NUMBER || row.wa_number || (row.wa ? row.wa.wa_number : '-');
          return num && num !== '-' ? `<span class="badge-wa-sm">${num}</span>` : '<span class="text-muted">-</span>';
        },
      },
      {
        title: 'ITEM_CODE',
        field: 'itemCode',
        widthGrow: 1.3,
        formatter: (cell) => {
          const row = cell.getRow().getData();
          return cell.getValue() || row.ITEM_CODE || row.item_code || row.sku || '<span class="text-muted">-</span>';
        },
      },
      {
        title: 'HW_VERSION',
        field: 'hwVersion',
        widthGrow: 1.1,
        hozAlign: 'center',
        formatter: (cell) => {
          const row = cell.getRow().getData();
          return cell.getValue() || row.HW_VERSION || row.hw_version || '<span class="text-muted">-</span>';
        },
      },
      {
        title: 'FW_VERSION',
        field: 'fwVersion',
        widthGrow: 1.1,
        hozAlign: 'center',
        formatter: (cell) => {
          const row = cell.getRow().getData();
          return cell.getValue() || row.FW_VERSION || row.fw_version || '<span class="text-muted">-</span>';
        },
      },
      {
        title: 'RESULT',
        field: 'testResult',
        widthGrow: 1.2,
        hozAlign: 'center',
        formatter: (cell) => {
          const row = cell.getRow().getData();
          const val = (cell.getValue() || row.RESULT || row.test_result || row.status || 'NONE').toUpperCase();
          if (val === 'PASS') return '<span class="status-pill pass">PASS</span>';
          if (val === 'FAIL') return '<span class="status-pill fail">FAIL</span>';
          return '<span class="status-pill pending">NONE</span>';
        },
      },
      {
        title: 'TESTED BY',
        field: 'testPerson',
        widthGrow: 1.3,
        formatter: (cell) => {
          const row = cell.getRow().getData();
          const person = cell.getValue() || row['TESTED BY'] || row.test_person || row.testPerson || row.testStation || '-';
          return person !== '-' ? `<span class="font-medium">${person}</span>` : '<span class="text-muted">-</span>';
        },
      },
      {
        title: 'TIME TEST',
        field: 'testedAt',
        widthGrow: 1.4,
        hozAlign: 'center',
        formatter: (cell) => {
          const row = cell.getRow().getData();
          const d = cell.getValue() || row['TIME TEST'] || row.time_test || row.tested_at || row.testedAt || row.createdAt;
          if (!d) return '<span class="text-muted">-</span>';
          try {
            const dt = new Date(d);
            return dt.toLocaleDateString('en-US') + ' ' + dt.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
          } catch {
            return String(d);
          }
        },
      },
    ],
    rowDblClick: (e, row) => {
      openMetricsReport(row.getData());
    },
    rowContextMenu: (e, row) => {
      const data = row.getData();
      return [
        {
          label: '🧪 Set Test Status: PASS',
          action: () =>
            requestProtectedAction('Set Test Status: PASS', () =>
              handleUpdateDeviceStatus(data.id, { testResult: 'PASS', status: 'PASS', statusType: 'test_result' })
            ),
        },
        {
          label: '❌ Set Test Status: FAIL',
          action: () =>
            requestProtectedAction('Set Test Status: FAIL', () =>
              handleUpdateDeviceStatus(data.id, { testResult: 'FAIL', status: 'FAIL', statusType: 'test_result' })
            ),
        },
        {
          label: '⚪ Set Test Status: NONE',
          action: () =>
            requestProtectedAction('Set Test Status: NONE', () =>
              handleUpdateDeviceStatus(data.id, { testResult: 'NONE', status: 'NONE', statusType: 'test_result' })
            ),
        },
        { separator: true },
        {
          label: '📊 View Measurement Report Details (Metrics & RF)...',
          action: () =>
            requestProtectedAction('View Measurement Report', () => openMetricsReport(data)),
        },
        {
          label: '📋 View Raw Test Data...',
          action: () =>
            requestProtectedAction('View Raw Test Data', () => {
              selectedRawDevice.value = data;
              rawTestDialogVisible.value = true;
            }),
        },
        {
          label: '🔬 View MemMap Read-Back Table...',
          action: () =>
            requestProtectedAction('View MemMap Read-Back Table', () => {
              selectedSessionDevice.value = data;
              sessionAuditDialogVisible.value = true;
            }),
        },
        { separator: true },
        {
          label: '🗑️ Delete This Device',
          action: () =>
            requestProtectedAction(`Delete device ${data.serialNumber}`, () =>
              handleDeleteDevice(data.id, data.serialNumber)
            ),
        },
      ];
    },
  });
};

const loadTestingDevices = async () => {
  testingLoading.value = true;
  try {
    const params = new URLSearchParams({
      page: String(testingPage.value),
      limit: String(testingLimit.value),
    });

    if (testingSearchSerial.value.trim()) params.append('serialNumber', testingSearchSerial.value.trim());
    if (testingSearchSo.value.trim()) params.append('soNumber', testingSearchSo.value.trim());
    if (testingFilterResult.value) params.append('testResult', testingFilterResult.value);

    const res = await fetch(`/api/plugins/device-traceability/devices?${params.toString()}`, {
      headers: getAuthHeaders(),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const result = await res.json();

    const items = Array.isArray(result) ? result : (result.data || result.items || []);
    testingTotal.value = result.total ?? result.count ?? items.length;

    if (testingTabulator) {
      await testingTabulator.setData(items);
      testingTabulator.redraw(true);
    }
  } catch (err: any) {
    ElMessage.error(`Error loading test list: ${err.message}`);
  } finally {
    testingLoading.value = false;
  }
};

const resetTestingFilters = () => {
  testingSearchSerial.value = '';
  testingSearchSo.value = '';
  testingFilterResult.value = '';
  testingPage.value = 1;
  loadTestingDevices();
};

// ==========================================
// TAB 3: DEVICE FINAL CONFIG LIST
// ==========================================

const initConfigTable = () => {
  if (!configTableRef.value) return;
  if (configTabulator) {
    configTabulator.destroy();
    configTabulator = null;
  }

  configTabulator = new Tabulator(configTableRef.value, {
    data: [],
    layout: 'fitColumns',
    responsiveLayout: 'collapse',
    placeholder: 'No final-config device data',
    columns: [
      {
        title: 'Serial Number (S/N)',
        field: 'serialNumber',
        widthGrow: 1.8,
        responsive: 0,
        formatter: (cell) => `<strong class="mono-font serial-text">${cell.getValue() || '-'}</strong>`,
      },
      {
        title: 'DevEUI',
        field: 'devEui',
        widthGrow: 1.8,
        formatter: (cell) => `<span class="mono-font">${cell.getValue() || '-'}</span>`,
      },
      {
        title: 'AppEUI',
        field: 'appEui',
        widthGrow: 1.6,
        formatter: (cell) => {
          const row = cell.getRow().getData();
          const val = cell.getValue() || row.test_raw_data?.app_eui || row.testRawData?.app_eui || row.app_eui || '00000000';
          return `<span class="mono-font">${val}</span>`;
        },
      },
      {
        title: 'AppKey',
        field: 'appKey',
        widthGrow: 2.2,
        formatter: (cell) => {
          const row = cell.getRow().getData();
          const val = cell.getValue() || row.app_key || row.test_raw_data?.app_key || row.testRawData?.app_key || row.test_raw_data?.final_config_audit?.app_key || '-';
          return val && val !== '-' ? `<span class="mono-font text-xs font-bold text-accent tracking-wider select-all">${val}</span>` : '<span class="text-muted">-</span>';
        },
      },
      {
        title: 'SKU / Model',
        field: 'sku',
        widthGrow: 1.5,
        formatter: (cell) => cell.getValue() || cell.getRow().getData().itemCode || '<span class="text-muted">-</span>',
      },
      {
        title: 'Configured By',
        field: 'configPerson',
        widthGrow: 1.4,
        formatter: (cell) => {
          const row = cell.getRow().getData();
          const person = cell.getValue() || row.config_person || row.configPerson || row.test_raw_data?.config_person || row.test_raw_data?.final_config_audit?.config_person || row.operator || '-';
          return person !== '-' ? `<span class="font-medium">${person}</span>` : '<span class="text-muted">-</span>';
        },
      },
      {
        title: 'Config Status',
        field: 'configStatus',
        widthGrow: 1.6,
        hozAlign: 'center',
        formatter: (cell) => {
          const val = (cell.getValue() || 'UNCONFIGURED').toUpperCase();
          if (val === 'CONFIGURED_PASS' || val === 'PASS') return '<span class="status-pill pass">CONFIG PASS</span>';
          if (val === 'CONFIG_FAILED' || val === 'FAIL') return '<span class="status-pill fail">CONFIG FAIL</span>';
          return '<span class="status-pill pending">UNCONFIG</span>';
        },
      },
      {
        title: 'Final Config Session ID',
        field: 'finalConfigSessionId',
        widthGrow: 2.0,
        formatter: (cell) => {
          const val = cell.getValue();
          return val ? `<span class="mono-font session-id-text">${val}</span>` : '<span class="text-muted">No session attached</span>';
        },
      },
      {
        title: 'Updated At',
        field: 'updatedAt',
        widthGrow: 1.4,
        hozAlign: 'center',
        formatter: (cell) => {
          const d = cell.getValue() || cell.getRow().getData().createdAt;
          if (!d) return '<span class="text-muted">-</span>';
          try {
            const dt = new Date(d);
            return dt.toLocaleDateString('en-US') + ' ' + dt.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
          } catch {
            return String(d);
          }
        },
      },
    ],
    rowContextMenu: (e, row) => {
      const data = row.getData();
      return [
        {
          label: '⚙️ Set Config Status: CONFIGURED_PASS',
          action: () =>
            requestProtectedAction('Set Config Status: CONFIGURED_PASS', () =>
              handleUpdateDeviceStatus(data.id, { configStatus: 'CONFIGURED_PASS', status: 'CONFIGURED_PASS', statusType: 'config_status' })
            ),
        },
        {
          label: '⚙️ Set Config Status: CONFIG_FAILED',
          action: () =>
            requestProtectedAction('Set Config Status: CONFIG_FAILED', () =>
              handleUpdateDeviceStatus(data.id, { configStatus: 'CONFIG_FAILED', status: 'CONFIG_FAILED', statusType: 'config_status' })
            ),
        },
        {
          label: '⚙️ Set Config Status: UNCONFIGURED (NONE)',
          action: () =>
            requestProtectedAction('Set Config Status: UNCONFIGURED (NONE)', () =>
              handleUpdateDeviceStatus(data.id, { configStatus: 'UNCONFIGURED', status: 'UNCONFIGURED', statusType: 'config_status' })
            ),
        },
        { separator: true },
        {
          label: '📊 View MemMap Read-Back Table & Session...',
          action: () =>
            requestProtectedAction('View MemMap Read-Back Table & Session', () => {
              selectedSessionDevice.value = data;
              sessionAuditDialogVisible.value = true;
            }),
        },
        { separator: true },
        {
          label: '🗑️ Delete This Device',
          action: () =>
            requestProtectedAction(`Delete device ${data.serialNumber}`, () =>
              handleDeleteDevice(data.id, data.serialNumber)
            ),
        },
      ];
    },
  });
};

const loadFinalConfigDevices = async () => {
  configLoading.value = true;
  try {
    const params = new URLSearchParams({
      page: String(configPage.value),
      limit: String(configLimit.value),
    });

    if (configSearchSerial.value.trim()) params.append('serialNumber', configSearchSerial.value.trim());
    if (configFilterStatus.value) params.append('configStatus', configFilterStatus.value);

    const res = await fetch(`/api/plugins/device-traceability/final-config-devices?${params.toString()}`, {
      headers: getAuthHeaders(),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const result = await res.json();

    const items = Array.isArray(result) ? result : (result.data || result.items || []);
    configTotal.value = result.total ?? result.count ?? items.length;

    if (configTabulator) {
      await configTabulator.setData(items);
      configTabulator.redraw(true);
    }
  } catch (err: any) {
    ElMessage.error(`Error loading final-config list: ${err.message}`);
  } finally {
    configLoading.value = false;
  }
};

const resetConfigFilters = () => {
  configSearchSerial.value = '';
  configFilterStatus.value = '';
  configPage.value = 1;
  loadFinalConfigDevices();
};

// ==========================================
// SHARED DEVICE MUTATION ACTIONS & PASSWORD PROTECTION
// ==========================================

const REQUIRED_ACTION_PASSWORD = 'daviteqengineering';
const authPasswordDialogVisible = ref(false);
const actionPasswordInput = ref('');
const passwordError = ref('');
const pendingActionLabel = ref('');
let pendingActionCallback: (() => Promise<void> | void) | null = null;

const requestProtectedAction = (label: string, callback: () => Promise<void> | void) => {
  pendingActionLabel.value = label;
  pendingActionCallback = callback;
  actionPasswordInput.value = '';
  passwordError.value = '';
  authPasswordDialogVisible.value = true;
};

const cancelPasswordDialog = () => {
  authPasswordDialogVisible.value = false;
  pendingActionCallback = null;
  actionPasswordInput.value = '';
  passwordError.value = '';
};

const confirmPasswordProtectedAction = async () => {
  if (actionPasswordInput.value !== REQUIRED_ACTION_PASSWORD) {
    passwordError.value = 'Incorrect verification password!';
    return;
  }
  const callback = pendingActionCallback;
  cancelPasswordDialog();
  if (callback) {
    await callback();
  }
};

const handleUpdateDeviceStatus = async (
  deviceId: string,
  updates: { testResult?: string; configStatus?: string; status?: string; statusType?: string }
) => {
  try {
    const res = await fetch(`/api/plugins/device-traceability/devices/${deviceId}/status`, {
      method: 'PATCH',
      headers: getAuthHeaders(),
      body: JSON.stringify(updates),
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.message || `HTTP ${res.status}`);
    }

    ElMessage.success('Device status updated successfully!');
    refreshActiveTabData();
  } catch (err: any) {
    ElMessage.error(`Error updating status: ${err.message}`);
  }
};

const handleDeleteDevice = async (deviceId: string, identifier: string) => {
  try {
    await ElMessageBox.confirm(
      `Are you sure you want to delete device "${identifier}"? This action cannot be undone.`,
      'Confirm Device Deletion',
      {
        confirmButtonText: 'Delete Now',
        cancelButtonText: 'Cancel',
        type: 'warning',
      }
    );

    const res = await fetch(`/api/plugins/device-traceability/devices/${deviceId}`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.message || `HTTP ${res.status}`);
    }

    ElMessage.success(`Device ${identifier} deleted successfully.`);
    refreshActiveTabData();
  } catch (err: any) {
    if (err !== 'cancel') {
      ElMessage.error(`Error deleting device: ${err.message}`);
    }
  }
};

const editSoDialogVisible = ref(false);
const editingSoData = ref<any>(null);
const newSoNumberInput = ref('');
const savingEditSo = ref(false);

const editWaDialogVisible = ref(false);
const editingWaData = ref<any>(null);
const newWaNumberInput = ref('');
const savingEditWa = ref(false);

const openEditWaDialog = (waData: any) => {
  editingWaData.value = waData;
  newWaNumberInput.value = waData.waNumber || waData.code || '';
  editWaDialogVisible.value = true;
};

const handleSaveEditWa = async () => {
  if (!newWaNumberInput.value.trim() || savingEditWa.value) return;
  savingEditWa.value = true;
  try {
    const res = await fetch(`/api/plugins/device-traceability/wa/${editingWaData.value.id}`, {
      method: 'PUT',
      headers: { ...getAuthHeaders(), 'Content-Type': 'application/json' },
      body: JSON.stringify({ waNumber: newWaNumberInput.value.trim() }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.message || `HTTP ${res.status}`);
    }
    ElMessage.success('WA number updated successfully.');
    editWaDialogVisible.value = false;
    loadSoTreeData();
  } catch (err: any) {
    ElMessage.error(`Error updating WA: ${err.message}`);
  } finally {
    savingEditWa.value = false;
  }
};

const openEditSoDialog = (soData: any) => {
  editingSoData.value = soData;
  newSoNumberInput.value = soData.soNumber || soData.code || '';
  editSoDialogVisible.value = true;
};

const handleSaveEditSo = async () => {
  if (!newSoNumberInput.value.trim() || savingEditSo.value) return;
  savingEditSo.value = true;
  try {
    const res = await fetch(`/api/plugins/device-traceability/so/${editingSoData.value.id}`, {
      method: 'PUT',
      headers: { ...getAuthHeaders(), 'Content-Type': 'application/json' },
      body: JSON.stringify({ soNumber: newSoNumberInput.value.trim() }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.message || `HTTP ${res.status}`);
    }
    ElMessage.success('SO number updated successfully.');
    editSoDialogVisible.value = false;
    loadSoTreeData();
  } catch (err: any) {
    ElMessage.error(`Error updating SO: ${err.message}`);
  } finally {
    savingEditSo.value = false;
  }
};

const handleDeleteSo = async (soId: string, soNumber: string) => {
  try {
    await ElMessageBox.confirm(`Are you sure you want to delete SO "${soNumber}" and all related WA/devices? This action cannot be undone.`, 'Confirm SO Deletion', {
      confirmButtonText: 'Delete Now',
      cancelButtonText: 'Cancel',
      type: 'error',
    });
    const res = await fetch(`/api/plugins/device-traceability/so/${soId}`, { method: 'DELETE', headers: getAuthHeaders() });
    if (!res.ok) throw new Error((await res.json().catch(() => ({}))).message || `HTTP ${res.status}`);
    ElMessage.success(`SO ${soNumber} deleted successfully.`);
    loadSoTreeData();
  } catch (err: any) {
    if (err !== 'cancel') ElMessage.error(`Error deleting SO: ${err.message}`);
  }
};

const handleDeleteWa = async (waId: string, waNumber: string) => {
  try {
    await ElMessageBox.confirm(`Are you sure you want to delete WA "${waNumber}" and all related devices?`, 'Confirm WA Deletion', {
      confirmButtonText: 'Delete Now',
      cancelButtonText: 'Cancel',
      type: 'error',
    });
    const res = await fetch(`/api/plugins/device-traceability/wa/${waId}`, { method: 'DELETE', headers: getAuthHeaders() });
    if (!res.ok) throw new Error((await res.json().catch(() => ({}))).message || `HTTP ${res.status}`);
    ElMessage.success(`WA ${waNumber} deleted successfully.`);
    loadSoTreeData();
  } catch (err: any) {
    if (err !== 'cancel') ElMessage.error(`Error deleting WA: ${err.message}`);
  }
};

const handleDeleteItemCode = async (soId: string, itemCode: string) => {
  try {
    await ElMessageBox.confirm(`Are you sure you want to delete all devices with ITEM CODE "${itemCode}" in this SO?`, 'Confirm ITEM CODE Deletion', {
      confirmButtonText: 'Delete Now',
      cancelButtonText: 'Cancel',
      type: 'error',
    });
    const res = await fetch(`/api/plugins/device-traceability/so/${soId}/item-code/${encodeURIComponent(itemCode)}`, { method: 'DELETE', headers: getAuthHeaders() });
    if (!res.ok) throw new Error((await res.json().catch(() => ({}))).message || `HTTP ${res.status}`);
    ElMessage.success(`ITEM CODE ${itemCode} deleted successfully.`);
    loadSoTreeData();
  } catch (err: any) {
    if (err !== 'cancel') ElMessage.error(`Error deleting ITEM CODE: ${err.message}`);
  }
};

const handleSyncDis = async (soId: string) => {
  try {
    const res = await fetch(`/api/plugins/device-traceability/so/${soId}/sync-dis`, { method: 'POST', headers: getAuthHeaders() });
    if (!res.ok) throw new Error((await res.json().catch(() => ({}))).message || `HTTP ${res.status}`);
    ElMessage.success('Data re-synced from DIS successfully.');
    loadSoTreeData();
  } catch (err: any) {
    ElMessage.error(`DIS sync error: ${err.message}`);
  }
};
const loadedTabs = new Set<string>();
const onTabChange = (tabName: any) => {
  nextTick(() => {
    if (tabName === 'sale-orders' || tabName === 'so-item-device') {
      const first = !soTabulator;
      if (first) initSoTreeTable(); else soTabulator.redraw(true);
      if (first || !loadedTabs.has('so')) { loadSoTreeData(); loadedTabs.add('so'); }
    } else if (tabName === 'device-testing') {
      const first = !testingTabulator;
      if (first) initTestingTable(); else testingTabulator.redraw(true);
      if (first || !loadedTabs.has('testing')) { loadTestingDevices(); loadedTabs.add('testing'); }
    } else if (tabName === 'device-final-config') {
      const first = !configTabulator;
      if (first) initConfigTable(); else configTabulator.redraw(true);
      if (first || !loadedTabs.has('config')) { loadFinalConfigDevices(); loadedTabs.add('config'); }
    }
  });
};

const switchTab = (tabName: string) => {
  activeTab.value = tabName;
  router.replace({ query: { ...route.query, tab: tabName } });
  onTabChange(tabName);
};

const refreshActiveTabData = () => {
  if (activeTab.value === 'sale-orders' || activeTab.value === 'so-item-device') {
    loadSoTreeData();
  } else if (activeTab.value === 'device-testing') {
    loadTestingDevices();
  } else if (activeTab.value === 'device-final-config') {
    loadFinalConfigDevices();
  }
};

const refreshAllData = () => {
  loadSoTreeData();
  if (testingTabulator) loadTestingDevices();
  if (configTabulator) loadFinalConfigDevices();
  ElMessage.info('Refreshing data...');
};

// ==========================================
// SO / WA / CSV IMPORT LOGIC (FROM BACKUP)
// ==========================================

const openCreateSoDialog = () => {
  newSoForm.soNumber = '';
  newSoForm.customerName = '';
  newSoForm.customerCode = '';
  newSoForm.notes = '';
  createSoVisible.value = true;
};

const submitCreateSo = async () => {
  if (!newSoForm.soNumber.trim()) {
    ElMessage.warning('Please enter a Sale Order Number');
    return;
  }
  submittingSo.value = true;
  try {
    const res = await fetch('/api/plugins/device-traceability/so', {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(newSoForm),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.message || `HTTP ${res.status}`);
    }
    ElMessage.success('Sale Order created successfully');
    createSoVisible.value = false;
    loadSoTreeData();
  } catch (err: any) {
    ElMessage.error(`Error creating SO: ${err.message}`);
  } finally {
    submittingSo.value = false;
  }
};

const handleCreateSoSubmit = async (form: any) => {
  newSoForm.soNumber = form.soNumber;
  newSoForm.customerName = form.customerName;
  newSoForm.customerCode = form.customerCode;
  newSoForm.notes = form.notes;
  await submitCreateSo();
};

const openCreateWaDialog = (so: any) => {
  targetSoForWa.value = so;
  newWaForm.soNumber = so?.soNumber || '';
  newWaForm.waNumber = '';
  newWaForm.itemCode = '';
  newWaForm.plannedQuantity = 100;
  newWaForm.notes = '';
  createWaVisible.value = true;
};

const submitCreateWa = async () => {
  if (!newWaForm.waNumber.trim()) {
    ElMessage.warning('Please enter a Work Authorization (WA) Number');
    return;
  }
  if (!targetSoForWa.value?.id) {
    ElMessage.error('Target Sale Order not found');
    return;
  }

  submittingWa.value = true;
  try {
    const targetSoId = targetSoForWa.value.id;
    const payload = {
      waNumber: newWaForm.waNumber,
      itemCode: newWaForm.itemCode ? newWaForm.itemCode.trim() : undefined,
      plannedQuantity: newWaForm.plannedQuantity,
      notes: newWaForm.notes,
      soId: targetSoId,
    };

    const res = await fetch(`/api/plugins/device-traceability/so/${encodeURIComponent(targetSoId)}/wa`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.message || `HTTP ${res.status}`);
    }

    ElMessage.success('Work Authorization created successfully');
    createWaVisible.value = false;
    loadSoTreeData();
  } catch (err: any) {
    ElMessage.error(`Error creating WA: ${err.message}`);
  } finally {
    submittingWa.value = false;
  }
};

const handleCreateWaSubmit = async (form: any) => {
  newWaForm.waNumber = form.waNumber;
  newWaForm.itemCode = form.itemCode;
  newWaForm.plannedQuantity = form.plannedQuantity;
  newWaForm.notes = form.notes;
  await submitCreateWa();
};

const viewSoDetail = async (soId: string) => {
  loadingSoDetail.value = true;
  soDetailVisible.value = true;
  selectedSo.value = null;

  try {
    const res = await fetch(`/api/plugins/device-traceability/so/${encodeURIComponent(soId)}`, {
      headers: getAuthHeaders(),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    selectedSo.value = await res.json();
  } catch (err: any) {
    ElMessage.error(`Error loading SO details: ${err.message}`);
    soDetailVisible.value = false;
  } finally {
    loadingSoDetail.value = false;
  }
};

const fetchSoOptions = async () => {
  try {
    const res = await fetch('/api/plugins/device-traceability/so?limit=100', {
      headers: getAuthHeaders(),
    });
    if (res.ok) {
      const data = await res.json();
      const list = Array.isArray(data) ? data : (data.items || data.data || []);
      soOptions.value = list;
      saleOrdersList.value = list;
    }
  } catch (e) {
    console.warn('Could not fetch SO options', e);
  }
};

const openImportCsvDialog = async () => {
  importAssignMode.value = 'WA';
  selectedImportSoId.value = '';
  selectedImportWaId.value = '';
  availableWasForSelectedSo.value = [];
  parsedCsvDevices.value = [];
  parsedAutoSo.value = '';
  selectedFileName.value = '';
  if (csvFileInputRef.value) {
    csvFileInputRef.value.value = '';
  }
  await Promise.all([fetchSoOptions(), fetchAllWas()]);
  importCsvVisible.value = true;
};

const openImportCsvForSo = async (soId: string) => {
  await openImportCsvDialog();
  importAssignMode.value = 'SO';
  selectedImportSoId.value = soId;
  await onImportSoChanged(soId);
};

const openImportCsvForWa = async (soId: string, waId: string) => {
  await openImportCsvDialog();
  importAssignMode.value = 'WA';
  selectedImportSoId.value = soId;
  selectedImportWaId.value = waId;
  handleImportWaChanged(waId);
};

const onImportModeChange = () => {
  selectedImportSoId.value = '';
  selectedImportWaId.value = '';
  availableWasForSelectedSo.value = [];
  parsedAutoSo.value = '';
};

const onImportSoChange = () => {
  selectedImportWaId.value = '';
  if (selectedImportSoId.value) {
    onImportSoChanged(selectedImportSoId.value);
  }
};

const getSelectedSoWas = () => {
  if (!selectedImportSoId.value) return [];
  const so = soOptions.value.find((s) => s.id === selectedImportSoId.value || s.soNumber === selectedImportSoId.value);
  return so?.workAuthorizations || [];
};

const parseCsvLine = (line: string): string[] => {
  const result: string[] = [];
  let cur = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (c === '"') {
      if (inQuotes && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (c === ',' && !inQuotes) {
      result.push(cur.trim());
      cur = '';
    } else {
      cur += c;
    }
  }
  result.push(cur.trim());
  return result;
};

const handleCsvFileUpload = (file: File) => {
  const reader = new FileReader();
  reader.onload = (e) => {
    const text = e.target?.result as string;
    if (text) {
      processCsvText(text);
    }
  };
  reader.readAsText(file, 'UTF-8');
  return false;
};

const processCsvText = (csvText: string) => {
  const lines = csvText.split(/\r?\n/).filter((l) => l.trim().length > 0);
  if (lines.length < 2) {
    ElMessage.warning('CSV file has no valid data.');
    return;
  }

  const headers = parseCsvLine(lines[0]).map((h) => h.trim());
  const parsedItems: any[] = [];

  for (let i = 1; i < lines.length; i++) {
    const values = parseCsvLine(lines[i]);
    if (values.length === 0 || (values.length === 1 && !values[0])) continue;

    const rowObj: Record<string, string> = {};
    headers.forEach((h, idx) => {
      rowObj[h] = values[idx] ? values[idx].trim() : '';
    });

    const serialNumber = rowObj['serial_number'] || rowObj['serialNumber'] || rowObj['S/N'] || '';
    if (!serialNumber) continue;

    const devEui = rowObj['dev_eui'] || rowObj['device_key'] || rowObj['devEui'] || '';
    const rawResult = (rowObj['result'] || rowObj['testResult'] || '').toUpperCase();
    let testResult = 'PENDING';
    if (rawResult === 'PASS' || rawResult === 'PASSED') testResult = 'PASS';
    else if (rawResult === 'FAIL' || rawResult === 'FAILED') testResult = 'FAIL';

    parsedItems.push({
      serialNumber,
      devEui,
      testResult,
      itemCode: rowObj['item_code'] || rowObj['itemCode'] || rowObj['sku'] || '',
      hwVersion: rowObj['hw_ver'] || rowObj['hw_version'] || '',
      fwVersion: rowObj['fw_ver'] || rowObj['fw_version'] || '',
      testId: rowObj['test_id'] || '',
      testStation: rowObj['test_station'] || '',
      testPerson: rowObj['test_person'] || '',
      testedAt: rowObj['time_finish'] || rowObj['testedAt'] || '',
      testRawData: rowObj,
    });
  }

  parsedCsvDevices.value = parsedItems;
  ElMessage.success(`Parsed ${parsedItems.length} device(s) from CSV.`);
};

const submitCsvImport = async () => {
  if (parsedCsvDevices.value.length === 0) {
    ElMessage.warning('No device records to import.');
    return;
  }

  let waId: string | undefined = undefined;
  let waNumber: string | undefined = undefined;
  let soId: string | undefined = undefined;
  let soNumber: string | undefined = undefined;

  if (selectedImportWaId.value) {
    const target = selectedImportWaId.value;
    if (target && target.length >= 32) waId = target;
    else if (target) waNumber = target;
  }

  if (selectedImportSoId.value) {
    const target = selectedImportSoId.value;
    if (target && target.length >= 32) soId = target;
    else if (target) soNumber = target;
  }

  if (!soId && !soNumber && parsedAutoSo.value) {
    soNumber = parsedAutoSo.value;
  }

  submittingImport.value = true;
  try {
    const payload = {
      waId,
      waNumber,
      soId,
      soNumber,
      devices: parsedCsvDevices.value,
    };

    const res = await fetch('/api/plugins/device-traceability/devices/import-csv', {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.message || `HTTP ${res.status}`);
    }

    const resData = await res.json();
    ElMessage.success(
      `Imported successfully: ${resData.importedCount ?? resData.totalImported ?? parsedCsvDevices.value.length} device(s) (PASS: ${resData.passCount ?? 0}, FAIL: ${resData.failCount ?? 0})!`
    );

    importCsvVisible.value = false;
    await Promise.allSettled([
      loadSoTreeData(),
      loadTestingDevices(),
      loadFinalConfigDevices(),
      fetchSoOptions(),
      fetchAllWas(),
    ]);
  } catch (err: any) {
    ElMessage.error(`Import failed: ${err.message}`);
  } finally {
    submittingImport.value = false;
  }
};

// Lifecycle
onMounted(() => {
  nextTick(() => {
    onTabChange(normalizedActiveTab.value);
  });
});

onBeforeUnmount(() => {
  if (soTabulator) {
    soTabulator.destroy();
    soTabulator = null;
  }
  if (testingTabulator) {
    testingTabulator.destroy();
    testingTabulator = null;
  }
  if (configTabulator) {
    configTabulator.destroy();
    configTabulator = null;
  }
});
</script>

<style scoped>
.traceability-container {
  min-height: calc(100vh - 80px);
}

.page-header {
  margin-bottom: 1rem;
}

.isolated-header-bar {
  margin-bottom: 1rem;
}

.isolated-title {
  font-family: inherit;
  font-size: 18px;
  font-weight: 700;
  color: hsl(var(--bc));
}

.isolated-content-panel {
  border-radius: 12px;
}

.header-title h2 {
  margin: 0;
}

.header-title .subtitle {
  font-size: 13px;
  margin-top: 4px;
}

.header-actions {
  display: flex;
  gap: 8px;
}

.main-tabs {
  border-radius: 12px;
}

.trace-tab-pane {
  display: block;
}

.filter-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
}

.filter-left {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.filter-right {
  display: flex;
  align-items: center;
  gap: 12px;
}

.table-guide-hint {
  font-size: 12px;
  color: hsl(var(--bc) / 0.6);
  display: flex;
  align-items: center;
  gap: 4px;
  background: hsl(var(--b2));
  border: 1px solid hsl(var(--b3));
  padding: 4px 10px;
  border-radius: 4px;
}

.table-wrapper {
  position: relative;
  min-height: 380px;
  border: 1px solid hsl(var(--b3));
  border-radius: 8px;
  overflow: hidden;
  background: hsl(var(--b1));
}

.loading-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: hsl(var(--b1) / 0.8);
  backdrop-filter: blur(4px);
  -webkit-backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  font-weight: 500;
  color: hsl(var(--bc));
  z-index: 10;
}

.pagination-bar {
  display: flex;
}

.mono-font {
  font-family: var(--cyber-font-mono);
}

.serial-text {
  color: #409eff;
}

.session-id-text {
  color: #67c23a;
  font-size: 12px;
}

.tree-node {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-family: var(--cyber-font-body);
}

.tree-type-tag {
  font-size: 10px;
  font-weight: 600;
  padding: 1.5px 5px;
  border-radius: 4px;
  letter-spacing: 0.02em;
  font-family: var(--cyber-font-mono);
}

.tree-label {
  font-weight: 550;
  letter-spacing: -0.01em;
}

.badge-so .tree-type-tag {
  background: rgba(37, 99, 235, 0.12);
  color: #60a5fa;
  border: 1px solid rgba(59, 130, 246, 0.3);
}

.badge-item .tree-type-tag {
  background: rgba(245, 158, 11, 0.12);
  color: #fbbf24;
  border: 1px solid rgba(245, 158, 11, 0.3);
}

.badge-wa .tree-type-tag {
  background: rgba(16, 185, 129, 0.12);
  color: #34d399;
  border: 1px solid rgba(16, 185, 129, 0.3);
}

.badge-device .tree-type-tag {
  background: rgba(168, 85, 247, 0.12);
  color: #c084fc;
  border: 1px solid rgba(168, 85, 247, 0.3);
}

.badge-so-sm {
  background: rgba(37, 99, 235, 0.12);
  color: #60a5fa;
  border: 1px solid rgba(59, 130, 246, 0.25);
  padding: 2px 7px;
  border-radius: 4px;
  font-size: 11px;
  font-weight: 550;
  font-family: var(--cyber-font-mono);
}

.badge-item-sub {
  background: rgba(245, 158, 11, 0.12);
  color: #fbbf24;
  padding: 1px 7px;
  border-radius: 4px;
  font-size: 11px;
  border: 1px solid rgba(245, 158, 11, 0.25);
  margin-left: 6px;
  font-weight: 500;
}

.badge-wa-sm {
  background: rgba(16, 185, 129, 0.12);
  color: #34d399;
  border: 1px solid rgba(16, 185, 129, 0.25);
  padding: 2px 7px;
  border-radius: 4px;
  font-size: 11px;
  font-weight: 550;
  margin-left: 6px;
  font-family: var(--cyber-font-mono);
}

.badge-so-wa-count {
  background: rgba(56, 189, 248, 0.12);
  color: #38bdf8;
  border: 1px solid rgba(56, 189, 248, 0.3);
  padding: 2px 8px;
  border-radius: 9999px;
  font-size: 11px;
  font-weight: 600;
  margin-left: 6px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  transition: all 0.15s ease;
}

.badge-so-wa-count:hover {
  background: rgba(56, 189, 248, 0.22);
  border-color: #38bdf8;
}

.badge-so-wa-pill {
  background: rgba(56, 189, 248, 0.12);
  color: #38bdf8;
  border: 1px solid rgba(56, 189, 248, 0.3);
  padding: 2px 8px;
  border-radius: 9999px;
  font-size: 11px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.15s ease;
}

.badge-so-wa-pill:hover {
  background: rgba(56, 189, 248, 0.22);
  border-color: #38bdf8;
}

.customer-cell {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 4px;
}

.customer-email-badge {
  background: hsl(var(--b2));
  color: hsl(var(--bc));
  border: 1px solid hsl(var(--b3));
  padding: 1px 6px;
  border-radius: 4px;
  font-size: 11px;
  font-family: var(--cyber-font-mono);
}

.deveui-code {
  color: #38bdf8;
  font-weight: 550;
  font-family: var(--cyber-font-mono);
  font-size: 12px;
}

.quantity-badge {
  background: var(--owl-bg-card);
  color: var(--owl-text-primary);
  border: 1px solid var(--owl-border);
  padding: 2px 8px;
  border-radius: 9999px;
  font-size: 11px;
  font-weight: 500;
}

.quantity-badge.so {
  background: rgba(37, 99, 235, 0.12);
  color: #60a5fa;
  border: 1px solid rgba(59, 130, 246, 0.25);
}

.quantity-badge.item {
  background: rgba(245, 158, 11, 0.12);
  color: #fbbf24;
  border: 1px solid rgba(245, 158, 11, 0.25);
}

.quantity-badge.wa {
  background: rgba(16, 185, 129, 0.12);
  color: #34d399;
  border: 1px solid rgba(16, 185, 129, 0.25);
}

.progress-cell-wrapper {
  display: flex;
  flex-direction: column;
  gap: 4px;
  width: 100%;
}

.mini-progress-bar {
  width: 100%;
  height: 6px;
  background: rgba(255, 255, 255, 0.08);
  border-radius: 3px;
  overflow: hidden;
  position: relative;
}

.mini-progress-bar .progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #1890ff 0%, #52c41a 100%);
  border-radius: 3px;
  transition: width 0.3s ease;
}

.mini-progress-bar .progress-fill.complete {
  background: #52c41a;
}

.mini-progress-bar .progress-fill.so-fill {
  background: linear-gradient(90deg, #722ed1 0%, #1890ff 100%);
}

.mini-progress-bar .progress-fill.so-fill.complete {
  background: #52c41a;
}

.progress-labels {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
}

.pct-text {
  font-size: 11px;
  font-weight: bold;
  color: hsl(var(--p));
  min-width: 32px;
}

.count-badge.pass {
  background: rgba(16, 185, 129, 0.12);
  color: #34d399;
  padding: 2px 7px;
  border-radius: 4px;
  font-size: 11px;
  font-weight: 550;
  border: 1px solid rgba(16, 185, 129, 0.25);
  font-family: var(--cyber-font-mono);
}

.count-badge.fail {
  background: rgba(239, 68, 68, 0.12);
  color: #f87171;
  padding: 2px 7px;
  border-radius: 4px;
  font-size: 11px;
  font-weight: 550;
  border: 1px solid rgba(239, 68, 68, 0.25);
  font-family: var(--cyber-font-mono);
}

.status-pill {
  display: inline-block;
  padding: 2px 8px;
  border-radius: 9999px;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: -0.01em;
  font-family: var(--cyber-font-mono);
}

.status-pill.pass {
  background: rgba(16, 185, 129, 0.15);
  color: #34d399;
  border: 1px solid rgba(16, 185, 129, 0.3);
}

.status-pill.fail {
  background: rgba(239, 68, 68, 0.15);
  color: #f87171;
  border: 1px solid rgba(239, 68, 68, 0.3);
}

.status-pill.pending {
  background: rgba(100, 116, 139, 0.15);
  color: #94a3b8;
  border: 1px solid rgba(100, 116, 139, 0.25);
}

.sku-cell {
  color: var(--owl-text-primary);
  font-weight: 500;
}

.text-muted {
  color: var(--owl-text-muted);
}

.serial-text {
  color: #38bdf8;
  font-family: var(--cyber-font-mono);
  font-weight: 600;
  letter-spacing: -0.01em;
}

.json-code-box {
  background: #282c34;
  color: #abb2bf;
  padding: 12px;
  border-radius: 6px;
  max-height: 380px;
  overflow-y: auto;
  font-family: var(--cyber-font-mono);
  font-size: 12px;
  margin-top: 10px;
}

/* DIS Integration Modal Styles */
.dis-sync-container {
  padding: 4px;
}

.dis-status-header {
  background: rgba(255, 255, 255, 0.04);
  padding: 10px 14px;
  border-radius: 6px;
  border: 1px solid rgba(255, 255, 255, 0.08);
}

.dis-search-bar {
  background: rgba(255, 255, 255, 0.02);
  padding: 10px;
  border-radius: 6px;
}

.dis-detail-section {
  background: hsl(var(--b2) / 0.3);
  border: 1px solid hsl(var(--b3));
  border-radius: 6px;
  padding: 12px;
}

.d-flex {
  display: flex;
}

.align-items-center {
  align-items: center;
}

.justify-content-between {
  justify-content: space-between;
}

.mb-2 {
  margin-bottom: 8px;
}

.mb-3 {
  margin-bottom: 12px;
}

.mt-3 {
  margin-top: 12px;
}

.mr-2 {
  margin-right: 8px;
}

.text-sm {
  font-size: 12px;
}

/* Custom Tabulator Table Styling */
:deep(.tabulator) {
  border: none;
  font-size: 13px;
  background-color: transparent;
}

:deep(.tabulator-row .tabulator-cell .tabulator-data-tree-control) {
  border-color: hsl(var(--bc) / 0.3) !important;
  background: hsl(var(--b2)) !important;
}

:deep(.tabulator-row .tabulator-cell .tabulator-data-tree-control:hover) {
  background: hsl(var(--b3)) !important;
}

:deep(.tabulator-row .tabulator-cell .tabulator-data-tree-control .tabulator-data-tree-control-collapse:after),
:deep(.tabulator-row .tabulator-cell .tabulator-data-tree-control .tabulator-data-tree-control-expand),
:deep(.tabulator-row .tabulator-cell .tabulator-data-tree-control .tabulator-data-tree-control-expand:after) {
  background: hsl(var(--bc) / 0.8) !important;
}

:deep(.tabulator-header) {
  background-color: hsl(var(--b2)) !important;
  border-bottom: 1px solid hsl(var(--b3)) !important;
  font-weight: 600;
  color: hsl(var(--bc)) !important;
}

:deep(.tabulator-row) {
  border-bottom: 1px solid hsl(var(--b3) / 0.4);
  background-color: transparent !important;
  color: hsl(var(--bc)) !important;
}

:deep(.tabulator-row:hover) {
  background-color: hsl(var(--b2) / 0.6) !important;
  cursor: pointer;
}

:deep(.tabulator-row.tabulator-tree-level-1) {
  background-color: transparent !important;
}

:deep(.tabulator-row.tabulator-tree-level-2) {
  background-color: transparent !important;
}

:deep(.tabulator-row.tabulator-tree-level-3) {
  background-color: transparent !important;
}
</style>
