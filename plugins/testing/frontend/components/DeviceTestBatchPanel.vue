<template>
  <div class="device-test-batch-panel w-full">
    <!-- UNIFIED SINGLE CONTAINER -->
    <div class="card bg-base-200/60 border border-base-300 rounded-xl p-4 md:p-5 shadow-sm space-y-4 backdrop-blur-md">
      <!-- 1. Compact header -->
      <div class="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-base-300/80">
        <div class="flex items-center gap-3">
          <div class="w-9 h-9 rounded-lg bg-primary/20 border border-primary/30 flex items-center justify-center text-primary font-bold">
            <Boxes class="w-5 h-5" />
          </div>
          <div>
            <div class="flex items-center gap-2">
              <span class="text-xs font-mono font-bold text-primary tracking-wider uppercase">LoRaWAN Test Batch</span>
              <span
                class="badge badge-xs font-mono font-bold"
                :class="isTesting ? 'badge-warning animate-pulse' : testFinished ? 'badge-success' : 'badge-ghost'"
              >
                {{ isTesting ? 'TESTING IN PROGRESS' : testFinished ? `COMPLETED (${batchVerdict || 'DONE'})` : 'NONE' }}
              </span>
            </div>
            <h3 class="font-bold text-base text-base-content mt-0.5">
              Device Test Batch
            </h3>
          </div>
        </div>

        <!-- Running Batch Quick Control -->
        <div v-if="runningBatches.length > 0 && !isTesting" class="flex items-center gap-2">
          <span class="text-xs text-warning font-medium">Running batch:</span>
          <select
            class="select select-xs select-bordered font-mono font-bold text-warning"
            @change="onSelectRunningBatch(($event.target as HTMLSelectElement).value)"
          >
            <option value="" disabled selected>Select running batch...</option>
            <option v-for="rb in runningBatches" :key="rb.id" :value="rb.id">
              {{ rb.batch_code || rb.batchCode || rb.id }} {{ rb.so_number || rb.soNumber ? `(${rb.so_number || rb.soNumber})` : '' }}
            </option>
          </select>
        </div>
      </div>

      <!-- 2. Progress bar & test controls (above SO_NUMBER selector) -->
      <div class="bg-base-100/70 p-3 rounded-lg border border-base-300/80 space-y-2">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <!-- Status & timer: hidden until a real simulation run exists -->
          <div v-if="isTesting || testFinished" class="flex flex-wrap items-center gap-3 text-xs font-mono">
            <div
              class="flex items-center gap-1.5 font-bold"
              :class="isTesting ? 'text-warning' : 'text-success'"
            >
              <Timer class="w-4 h-4" :class="{ 'animate-spin': isTesting }" />
              <span>{{ isTesting ? 'TEST RUNNING' : `RESULT: ${batchVerdict || 'DONE'}` }}</span>
            </div>
            <span>|</span>
            <span>Remaining: <b class="text-primary font-bold">{{ formattedRemaining }}</b></span>
            <span>|</span>
            <span>Elapsed: <b class="text-base-content/80">{{ formattedElapsed }}</b></span>
            <span>|</span>
            <span class="text-info font-medium">
              Progress: {{ Math.round((elapsedSeconds / Math.max(1, totalDurationSeconds)) * 100) }}%
            </span>
          </div>
          <div v-else class="flex items-center gap-2 text-xs font-mono font-bold text-base-content/60">
            <Timer class="w-4 h-4" />
            <span>NONE</span>
          </div>

          <!-- Primary test action buttons -->
          <div class="flex items-center gap-2">
            <!-- Start Test Batch button -->
            <button
              v-if="!isTesting && !testFinished"
              class="btn btn-sm btn-primary gap-1.5 px-4 font-bold shadow-sm"
              :disabled="selectedDevices.length === 0 || !selectedBatchConfig"
              @click="startBatchTest"
            >
              <Play class="w-4 h-4 fill-current" />
              Start Test Batch ({{ selectedDevices.length }})
            </button>

            <!-- Complete Test Batch button -->
            <button
              v-if="isTesting || testFinished"
              class="btn btn-sm btn-success gap-1.5 px-3 font-bold"
              :disabled="completingBatch || !selectedBatchId"
              @click="openCompleteModal"
            >
              <CheckCircle2 class="w-4 h-4" />
              {{ completingBatch ? 'Completing...' : 'Complete Test Batch' }}
            </button>

            <!-- Cancel Batch button -->
            <button
              v-if="isTesting"
              class="btn btn-sm btn-error gap-1 px-3"
              :disabled="cancellingBatch"
              @click="cancelSelectedBatch"
            >
              <Square class="w-3.5 h-3.5" />
              Cancel Batch
            </button>
          </div>
        </div>

        <!-- Progress bar always visible above SO_NUMBER -->
        <progress
          class="progress w-full h-2"
          :class="testFinished ? 'progress-success' : isTesting ? 'progress-primary' : 'progress-ghost'"
          :value="isTesting || testFinished ? elapsedSeconds : 0"
          :max="Math.max(1, totalDurationSeconds)"
        ></progress>
      </div>

      <!-- Live / final result details: PRESSURE_REF windows, rule results, DUT uplink packets -->
      <div
        v-if="(isTesting || testFinished || completionSummary) && activeResultSummary"
        class="rounded-lg border border-base-300 bg-base-100/80 p-3 space-y-3 text-xs"
      >
        <div class="flex flex-wrap items-center justify-between gap-2">
          <h3 class="font-bold text-sm text-base-content flex items-center gap-2">
            <CheckCircle2 class="w-4 h-4 text-primary" /> Uplink &amp; Rule Results
          </h3>
          <div class="flex items-center gap-2 font-mono">
            <span class="badge badge-success badge-sm">Total PASS: {{ activeResultSummary.totalPassed }}</span>
            <span class="badge badge-error badge-sm">Total FAIL: {{ activeResultSummary.totalFailed }}</span>
            <span class="badge badge-ghost badge-sm">DUT Packets: {{ activeResultSummary.dutPackets.length }}</span>
          </div>
        </div>

        <!-- Per-DUT results: serial/DevEUI keeps REF windows, rules and packets isolated -->
        <div
          v-for="dut in activeResultSummary.perDut"
          :key="dut.key"
          class="rounded border border-base-300 bg-base-100/60 p-2.5 space-y-2"
        >
          <div class="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px]">
            <span class="font-bold text-primary">{{ dut.label }}</span>
            <span class="flex items-center gap-1.5">
              <span class="badge badge-success badge-xs">PASS: {{ dut.totalPassed }}</span>
              <span class="badge badge-error badge-xs">FAIL: {{ dut.totalFailed }}</span>
              <span class="badge badge-ghost badge-xs">Packets: {{ dut.dutPackets.length }}</span>
            </span>
          </div>

          <!-- 3 PRESSURE_REF window averages for this DUT -->
          <div v-if="dut.pressureRefs.length" class="space-y-1.5">
            <div class="font-bold text-[11px] uppercase tracking-wide text-base-content/70">PRESSURE REF Windows (PPS_REF average PRESSURE)</div>
            <div class="grid grid-cols-1 md:grid-cols-3 gap-2">
              <div
                v-for="ref in dut.pressureRefs"
                :key="ref.windowId"
                class="rounded border p-2 flex flex-col gap-0.5"
                :class="ref.passed === false ? 'border-error/40 bg-error/5' : 'border-success/40 bg-success/5'"
              >
                <div class="flex items-center justify-between font-mono font-bold">
                  <span>{{ ref.windowId }}</span>
                  <span :class="ref.passed === false ? 'text-error' : 'text-success'">{{ ref.passed === false ? 'FAIL' : 'PASS' }}</span>
                </div>
                <div class="font-mono">Average PRESSURE: <strong>{{ ref.average ?? ref.actual ?? '—' }}</strong></div>
                <div class="text-[10px] text-base-content/60 truncate" :title="String(ref.expected ?? '')">Expected: {{ ref.expected ?? '—' }}</div>
              </div>
            </div>
          </div>

          <!-- Per-rule results for this DUT -->
          <div v-if="dut.ruleResults.length" class="space-y-1.5">
            <div class="font-bold text-[11px] uppercase tracking-wide text-base-content/70">Rule Results</div>
            <div class="overflow-x-auto max-h-48 overflow-y-auto rounded border border-base-300">
              <table class="table table-xs w-full">
                <thead class="text-[10px] uppercase text-base-content/60">
                  <tr><th>Status</th><th>Rule</th><th>Expected</th><th>Actual</th></tr>
                </thead>
                <tbody>
                  <tr v-for="(r, i) in dut.ruleResults" :key="i">
                    <td>
                      <span class="badge badge-xs" :class="r.passed === false ? 'badge-error' : 'badge-success'">
                        {{ r.passed === false ? 'FAIL' : 'PASS' }}
                      </span>
                    </td>
                    <td class="font-mono">{{ r.rule || r.functionName || r.parameter || 'Rule' }}</td>
                    <td class="font-mono">{{ stringifyField(r.expected) }}</td>
                    <td class="font-mono">{{ stringifyField(r.actual) }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- DUT packets by timestamp/FCnt with full decoded fields (separate from REF) -->
          <div v-if="dut.dutPackets.length" class="space-y-1.5">
            <div class="font-bold text-[11px] uppercase tracking-wide text-base-content/70">
              DUT Uplink Packets ({{ dut.dutPackets.length }}, REF excluded)
            </div>
            <div class="overflow-x-auto max-h-56 overflow-y-auto rounded border border-base-300">
              <table class="table table-xs w-full">
                <thead class="text-[10px] uppercase text-base-content/60">
                  <tr><th>Timestamp</th><th>FCnt</th><th>Decoded Fields</th></tr>
                </thead>
                <tbody>
                  <tr v-for="(pkt, i) in dut.dutPackets" :key="i" class="text-[10px]">
                    <td class="font-mono whitespace-nowrap">{{ pkt.timestamp ?? pkt.created_at ?? pkt.createdAt ?? '—' }}</td>
                    <td class="font-mono">{{ pkt.f_cnt ?? pkt.fCnt ?? '—' }}</td>
                    <td class="font-mono break-all">{{ formatDecodedPacket(pkt) }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      <!-- 3. Main controls: SO_NUMBER, ITEM_CODE, FW_VERSION, TEST BATCH -->
      <div class="grid grid-cols-1 md:grid-cols-12 gap-3 items-end bg-base-100/50 p-3 rounded-lg border border-base-300/60">
        <!-- SO_NUMBER: searchable input - 3 cols -->
        <div class="form-control md:col-span-3">
          <label class="label py-0.5">
            <span class="label-text text-xs font-bold text-primary flex items-center gap-1.5">
              <Layers class="w-3.5 h-3.5" />
              SO_NUMBER <span class="text-error">*</span>
            </span>
            <span v-if="selectedSoNumber" class="badge badge-xs badge-primary font-mono font-bold">Selected</span>
          </label>
          <div class="relative">
            <input
              v-model="selectedSoNumber"
              type="text"
              list="so-datalist"
              placeholder="Enter or select SO_NUMBER"
              class="input input-sm input-bordered w-full text-xs font-mono font-bold bg-base-100 pr-8"
              :disabled="isTesting || loadingSos"
              @change="onSoChange"
              @input="onSoInput"
            />
            <datalist id="so-datalist">
              <option v-for="so in uniqueSoNumbers" :key="so" :value="so"></option>
            </datalist>
          </div>
        </div>

        <!-- Separate ITEM_CODE - 3 cols -->
        <div class="form-control md:col-span-3">
          <label class="label py-0.5">
            <span class="label-text text-xs font-bold text-base-content">
              ITEM_CODE
            </span>
          </label>
          <select
            v-model="filterItemCode"
            class="select select-sm select-bordered w-full font-mono text-xs font-bold bg-base-100"
            :disabled="!selectedSoNumber || loadingDevices || itemCodeOptions.length === 0"
            @change="onItemCodeChange"
          >
            <option value="" disabled>{{ selectedSoNumber ? 'Select ITEM_CODE' : 'Select SO_NUMBER first' }}</option>
            <option v-for="code in itemCodeOptions" :key="code" :value="code">{{ code }}</option>
          </select>
        </div>

        <!-- Separate FW VERSION - 3 cols -->
        <div class="form-control md:col-span-3">
          <label class="label py-0.5 flex items-center justify-between">
            <span class="label-text text-xs font-bold text-base-content">
              FW_VERSION
            </span>
            <span v-if="selectedBatchConfig" class="badge badge-xs badge-info font-mono">
              Max: {{ maxAllowedDevices }}
            </span>
          </label>
          <div class="flex items-center gap-2">
            <input
              :value="filterFwVersion || '—'"
              type="text"
              readonly
              class="input input-sm input-bordered w-full font-mono text-xs font-bold bg-base-300/40 border-base-300 text-base-content cursor-not-allowed"
            />
            <button
              class="btn btn-sm btn-square btn-ghost"
              title="Reload SO & Batch data"
              :disabled="loadingSos || isTesting"
              @click="loadSosWithBatches"
            >
              <RotateCcw class="w-4 h-4" :class="{ 'animate-spin': loadingSos }" />
            </button>
          </div>
        </div>

        <!-- TEST BATCH - 3 cols -->
        <div class="form-control md:col-span-3">
          <label class="label py-0.5 flex items-center justify-between">
            <span class="label-text text-xs font-bold flex items-center gap-1.5 text-base-content">
              <Cpu class="w-3.5 h-3.5 text-info" />
              TEST BATCH
            </span>
          </label>
          <input
            :value="activeBatchDisplayName"
            type="text"
            readonly
            class="input input-sm input-bordered w-full font-mono text-xs font-bold bg-base-300/40 border-base-300 text-base-content cursor-not-allowed select-all"
            title="Auto-detected from SO"
          />
        </div>
      </div>

      <!-- Warning when SO is not configured -->
      <div
        v-if="selectedSoNumber && !selectedBatchConfig && !loadingSos"
        class="alert alert-warning py-2 px-3 text-xs flex items-center gap-2 rounded-lg font-medium"
      >
        <AlertCircle class="w-4 h-4 flex-shrink-0" />
        <div>
          <b>{{ selectedSoNumber }}</b> is not configured, please contact ENGINEERING.
        </div>
      </div>

      <!-- 4. Two tabulators & middle transfer controls -->
      <div class="flex flex-col lg:flex-row gap-3 items-stretch justify-center">
        <!-- COLUMN 1: TABULATOR 1 - Devices in SO (untested) -->
        <div class="flex-1 flex flex-col bg-base-100/40 p-3 rounded-xl border border-base-300 space-y-2 min-w-0">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="flex items-center gap-2">
              <span class="text-xs font-bold uppercase tracking-wide text-base-content flex items-center gap-1.5">
                <Layers class="w-3.5 h-3.5 text-primary" />
                DEVICE REGISTER TEST BATCH
              </span>
              <span v-if="loadingDevices" class="loading loading-spinner loading-xs text-primary"></span>
            </div>

            <div class="relative w-44 sm:w-52">
              <Search class="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-base-content/50" />
              <input
                v-model="searchDeviceText"
                type="text"
                placeholder="Search Serial, DevEUI..."
                class="input input-xs input-bordered w-full pl-8 font-mono text-xs"
                @input="applyAvailableFilter"
              />
            </div>
          </div>

          <!-- Khung Tabulator 1 -->
          <div class="overflow-hidden rounded-lg border border-base-300 flex-1">
            <div ref="availableTableRef" class="w-full text-xs h-[350px]"></div>
          </div>
          <div v-if="selectedAvailableRows.length > 0" class="text-[11px] text-base-content/60 flex items-center justify-end pt-1">
            <span class="text-primary font-bold">Selected: {{ selectedAvailableRows.length }} devices</span>
          </div>
        </div>

        <!-- MIDDLE COLUMN: transfer buttons between the two tabulators -->
        <div class="flex flex-row lg:flex-col items-center justify-center gap-3 p-2 self-center">
          <button
            type="button"
            class="btn btn-sm btn-primary shadow-sm gap-1 w-12 h-10 lg:w-10 lg:h-12 flex items-center justify-center p-0"
            :disabled="
              availableDevices.length === 0 ||
              selectedAvailableRows.length === 0 ||
              isTesting ||
              selectedDevices.length >= maxAllowedDevices
            "
            title="Move selected devices from SO to Batch"
            @click="addSelectedAvailableRowsToBatch"
          >
            <ArrowRight class="hidden lg:block w-4 h-4 opacity-70" />
            <ArrowDown class="lg:hidden w-3.5 h-3.5 opacity-70" />
          </button>

          <button
            type="button"
            class="btn btn-sm btn-neutral shadow-sm gap-1 w-12 h-10 lg:w-10 lg:h-12 flex items-center justify-center p-0"
            :disabled="
              selectedDevices.length === 0 ||
              selectedBatchRows.length === 0 ||
              isTesting
            "
            title="Return selected devices from Batch to SO"
            @click="removeSelectedBatchRows"
          >
            <ArrowLeft class="hidden lg:block w-4 h-4" />
            <ArrowUp class="lg:hidden w-3.5 h-3.5" />
          </button>
        </div>

        <!-- COLUMN 2: TABULATOR 2 - Devices in Test Batch -->
        <div class="flex-1 flex flex-col bg-base-100/40 p-3 rounded-xl border border-base-300 space-y-2 min-w-0">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="flex items-center gap-2">
              <span class="text-xs font-bold uppercase tracking-wide text-primary flex items-center gap-1.5">
                <Cpu class="w-3.5 h-3.5 text-primary" />
                DEVICE IN TESTING
              </span>
              <span
                v-if="selectedDevices.length >= maxAllowedDevices"
                class="badge badge-xs badge-info font-mono font-bold"
              >
                MAX
              </span>
            </div>

            <div class="flex items-center gap-2">
              <button
                v-if="requiresReferenceDevice"
                class="btn btn-xs btn-outline btn-success gap-1"
                :disabled="selectedDevices.length === 0 || isTesting"
                @click="autoAssignReferenceDevices"
                title="Auto-assign reference device"
              >
                <Sparkles class="w-3 h-3" />
                Assign Ref
              </button>
              <button
                class="btn btn-xs btn-ghost text-error gap-1"
                :disabled="selectedDevices.length === 0 || isTesting"
                @click="clearBatchDevices"
                title="Return all devices to SO list"
              >
                <Trash2 class="w-3 h-3" />
                Delete All
              </button>
            </div>
          </div>

          <!-- Khung Tabulator 2 -->
          <div class="overflow-hidden rounded-lg border border-base-300 flex-1">
            <div ref="batchTableRef" class="w-full text-xs h-[350px]"></div>
          </div>
          <div v-if="isTesting" class="text-[11px] text-base-content/60 flex items-center justify-end pt-1">
            <span class="text-info font-bold animate-pulse">Measuring telemetry...</span>
          </div>
        </div>
      </div>
    </div>

    <!-- ========================================================================= -->
    <!-- MODAL: CLASSIFY TEST BATCH RESULTS (FAIL / PASS) & CONFIRM COMPLETION -->
    <!-- ========================================================================= -->
    <div class="modal" :class="{ 'modal-open': showCompleteModal }">
      <div class="modal-box max-w-4xl bg-base-200 border border-base-300 p-6 flex flex-col max-h-[90vh]">
        <!-- Header -->
        <div class="flex items-center justify-between border-b border-base-300 pb-3 mb-4">
          <div class="flex items-center gap-2">
            <CheckCircle2 class="w-5 h-5 text-primary" />
            <h3 class="text-base font-bold text-base-content uppercase">
              Classify Test Batch Results & Confirm Completion
            </h3>
          </div>
          <button
            class="btn btn-sm btn-ghost btn-circle"
            :disabled="completingBatch"
            @click="closeCompleteModal"
          >
            ✕
          </button>
        </div>

        <!-- Description / Instructions -->
        <div class="text-xs text-base-content/70 mb-3 flex items-center justify-between">
          <span>
            Please review and classify devices by test result.
          </span>
          <div class="flex items-center gap-2">
            <span class="badge badge-sm badge-neutral">Total: {{ failClassifiedDevices.length + passClassifiedDevices.length }} devices</span>
          </div>
        </div>

        <!-- Warning if testing is still active -->
        <div v-if="isTesting" class="alert alert-warning py-2 px-3 text-xs mb-3">
          <AlertCircle class="w-4 h-4 shrink-0" />
          <span>The test run is still running. Confirming completion will end the run, sync results to Traceability and remove devices from the measurement system.</span>
        </div>

        <!-- 2 columns: FAIL and PASS -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4 flex-1 min-h-0 overflow-hidden mb-4">
          <!-- COLUMN 1: FAIL (cannot move to PASS) -->
          <div class="flex flex-col rounded-lg border border-error/30 bg-base-300/40 p-3 overflow-hidden">
            <div class="flex items-center justify-between border-b border-error/20 pb-2 mb-2">
              <div class="flex items-center gap-1.5">
                <span class="badge badge-error badge-sm font-bold text-white">FAIL</span>
                <span class="text-xs font-bold text-error">FAILED DEVICES ({{ failClassifiedDevices.length }})</span>
              </div>
            </div>

            <!-- FAIL devices -->
            <div class="flex-1 overflow-y-auto space-y-2 pr-1 min-h-[180px] max-h-[300px]">
              <div
                v-if="failClassifiedDevices.length === 0"
                class="h-full flex flex-col items-center justify-center text-xs text-base-content/40 py-8"
              >
                <span>No  devices FAIL</span>
              </div>

              <div
                v-for="item in failClassifiedDevices"
                :key="getDeviceKey(item)"
                class="p-2.5 rounded bg-base-100 border border-error/20 hover:border-error/50 transition-colors flex items-center justify-between gap-2 shadow-sm"
              >
                <div class="min-w-0 flex-1">
                  <div class="flex items-center gap-1.5 font-mono text-xs font-bold text-error truncate">
                    <span>{{ item.serialNumber || item.devEui || 'N/A' }}</span>
                  </div>
                  <div class="text-[11px] text-base-content/60 truncate">
                    {{ item.name || item.itemCode || 'Device test' }}
                  </div>
                  <div class="text-[10px] text-base-content/50 flex items-center gap-2 mt-0.5">
                    <span v-if="item.avgRssi != null">RSSI: {{ item.avgRssi }}</span>
                    <span v-if="item.avgSnr != null">SNR: {{ item.avgSnr }}</span>
                  </div>
                  <ul
                    v-if="Array.isArray(item.comparisonResult?.failed_rules) && item.comparisonResult.failed_rules.length"
                    class="text-[10px] text-error/80 mt-1 space-y-0.5"
                  >
                    <li v-for="(rule, i) in item.comparisonResult.failed_rules" :key="i" class="truncate">
                      {{ rule.rule || rule.functionName || rule.parameter }}: expected {{ rule.expected ?? '—' }}, actual {{ rule.actual ?? '—' }}
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>

          <!-- COLUMN 2: PASS -->
          <div class="flex flex-col rounded-lg border border-success/30 bg-base-300/40 p-3 overflow-hidden">
            <div class="flex items-center justify-between border-b border-success/20 pb-2 mb-2">
              <div class="flex items-center gap-1.5">
                <span class="badge badge-success badge-sm font-bold text-white">PASS</span>
                <span class="text-xs font-bold text-success">PASSED DEVICES ({{ passClassifiedDevices.length }})</span>
              </div>
              <button
                v-if="passClassifiedDevices.length > 0"
                class="btn btn-ghost btn-xs text-error hover:bg-error/10 gap-1 text-[11px]"
                @click="moveAllToFail"
                title="Move all to FAIL"
              >
                <ArrowLeft class="w-3 h-3" />
                Move all to FAIL
              </button>
            </div>

            <!-- PASS devices -->
            <div class="flex-1 overflow-y-auto space-y-2 pr-1 min-h-[180px] max-h-[300px]">
              <div
                v-if="passClassifiedDevices.length === 0"
                class="h-full flex flex-col items-center justify-center text-xs text-base-content/40 py-8"
              >
                <span>No  devices PASS</span>
              </div>

              <div
                v-for="item in passClassifiedDevices"
                :key="getDeviceKey(item)"
                class="p-2.5 rounded bg-base-100 border border-success/20 hover:border-success/50 transition-colors flex items-center justify-between gap-2 shadow-sm"
              >
                <button
                  class="btn btn-xs btn-outline btn-error gap-1 shrink-0 font-medium"
                  @click="moveToFail(item)"
                  title="Move to FAIL"
                >
                  <ArrowLeft class="w-3 h-3" />
                  <span>FAIL</span>
                </button>

                <div class="min-w-0 flex-1 text-right">
                  <div class="flex items-center justify-end gap-1.5 font-mono text-xs font-bold text-success truncate">
                    <span>{{ item.serialNumber || item.devEui || 'N/A' }}</span>
                  </div>
                  <div class="text-[11px] text-base-content/60 truncate">
                    {{ item.name || item.itemCode || 'Device test' }}
                  </div>
                  <div class="text-[10px] text-base-content/50 flex items-center justify-end gap-2 mt-0.5">
                    <span v-if="item.avgRssi != null">RSSI: {{ item.avgRssi }}</span>
                    <span v-if="item.avgSnr != null">SNR: {{ item.avgSnr }}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- OK input field: empty placeholder, auto-uppercase on typing -->
        <div class="bg-base-100 border border-base-300 rounded-lg p-3 mb-4">
          <div class="text-xs font-semibold text-base-content mb-2 flex items-center justify-between">
            <span>Confirm completion (type <strong class="text-primary font-mono text-sm">OK</strong> to enable the confirm button):</span>
            <span v-if="confirmOkText.trim() === 'OK'" class="badge badge-success badge-sm font-bold gap-1">
              <CheckCircle2 class="w-3 h-3" /> VALID
            </span>
            <span v-else class="text-[11px] text-warning font-medium">OK not entered correctly</span>
          </div>
          <div class="flex items-center gap-2">
            <input
              type="text"
              :value="confirmOkText"
              placeholder=""
              autocomplete="off"
              class="input input-bordered input-sm flex-1 font-mono font-bold tracking-widest text-base uppercase text-center"
              style="text-transform: uppercase;"
              @input="onConfirmOkInput"
            />
          </div>
        </div>

        <!-- Footer Actions -->
        <div class="modal-action mt-0 pt-2 border-t border-base-300 flex items-center justify-end gap-2">
          <button
            class="btn btn-sm btn-ghost"
            :disabled="completingBatch"
            @click="closeCompleteModal"
          >
            Cancel
          </button>

          <button
            class="btn btn-sm btn-success font-bold gap-1.5 px-4"
            :disabled="confirmOkText.trim() !== 'OK' || completingBatch"
            @click="confirmCompleteBatch"
          >
            <CheckCircle2 class="w-4 h-4" />
            {{ completingBatch ? 'Completing...' : 'Confirm Completion' }}
          </button>
        </div>
      </div>
      <div class="modal-backdrop bg-black/60" @click="closeCompleteModal"></div>
    </div>

    <!-- ========================================================================= -->
    <!-- MODAL: FAIL REASON BY RULE (failed_rules from comparisonResult) -->
    <!-- ========================================================================= -->
    <div class="modal" :class="{ 'modal-open': showFailReasonModal }">
      <div class="modal-box max-w-2xl bg-base-200 border border-base-300 p-5">
        <div class="flex items-center justify-between border-b border-base-300 pb-3 mb-3">
          <div class="min-w-0">
            <h3 class="text-sm font-bold text-error uppercase">FAIL Reason by Rule</h3>
            <p class="text-xs text-base-content/60 font-mono truncate mt-0.5">
              {{ failReasonDevice.serialNumber || failReasonDevice.devEui || 'N/A' }}
              <span v-if="failReasonDevice.itemCode"> · {{ failReasonDevice.itemCode }}</span>
            </p>
          </div>
          <button class="btn btn-sm btn-ghost btn-circle" @click="closeFailReasonModal">✕</button>
        </div>

        <div v-if="failReasonRules.length === 0" class="text-xs text-base-content/60 py-4">
          Device FAILED but the API returned no rule details (no failed_rules or failing rule_results).
        </div>

        <div v-else class="overflow-x-auto">
          <table class="table table-xs table-zebra">
            <thead>
              <tr class="text-[11px] uppercase">
                <th>Parameter</th>
                <th>Expected</th>
                <th>Actual</th>
                <th>Rule</th>
              </tr>
            </thead>
            <tbody class="font-mono text-xs">
              <tr v-for="(rule, idx) in failReasonRules" :key="idx">
                <td class="font-bold">{{ formatRuleValue(rule.parameter || rule.rule || rule.functionName) }}</td>
                <td class="text-success">{{ formatRuleValue(rule.expected) }}</td>
                <td class="text-error">{{ formatRuleValue(rule.actual) }}</td>
                <td class="text-base-content/60">{{ formatRuleValue(rule.rule || rule.functionName) }}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="modal-action mt-3 pt-2 border-t border-base-300">
          <button class="btn btn-sm btn-ghost" @click="closeFailReasonModal">Close</button>
        </div>
      </div>
      <div class="modal-backdrop bg-black/60" @click="closeFailReasonModal"></div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onBeforeUnmount, nextTick } from 'vue';
import { TabulatorFull as Tabulator } from 'tabulator-tables';
import 'tabulator-tables/dist/css/tabulator.min.css';
import {
  Boxes,
  Play,
  Square,
  Timer,
  Cpu,
  Layers,
  Sparkles,
  Trash2,
  Search,
  RotateCcw,
  AlertCircle,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  ArrowDown,
  ArrowUp,
} from 'lucide-vue-next';
import { httpClient } from '@/api/client';
import { cyberToast } from '@/services/cyberToast';
import { useAuthStore } from '@/stores/auth';

const emit = defineEmits<{
  (e: 'switch-tab', tab: string): void;
}>();

const props = defineProps<{
  initialBatchPayload?: any;
}>();

const authStore = useAuthStore();

// ============================================================================
// STATE & SELECTIONS
// ============================================================================
const loadingSos = ref(false);
const loadingDevices = ref(false);
const sosList = ref<any[]>([]);

const selectedSoNumber = ref('');
const selectedBatchConfig = ref<any>(null);
const selectedBatchId = ref('');
const filterItemCode = ref('');
const filterFwVersion = ref('');
const maxAllowedDevices = ref(5);

// Available Devices in SO
const availableDevices = ref<any[]>([]);
const searchDeviceText = ref('');
const selectedAvailableRows = ref<any[]>([]);
const availableDevicesDisplayCount = computed(() => getFilteredAvailableDevices().length);

// Selected Batch Devices

// Preserve auto-completion results after manual confirmation so totals never become 0/0.
const completionSummary = ref<any>(null);

function stringifyField(v: any): string {
  if (v === null || v === undefined) return '—';
  if (typeof v === 'object') {
    try { return JSON.stringify(v); } catch { return String(v); }
  }
  return String(v);
}

function formatDecodedPacket(pkt: any): string {
  // Schema thật từ backend: { timestamp, f_cnt, data: {EVENT_ID:3, ...}, snr, rssi }
  const decoded = pkt?.data || pkt?.decoded_payload || pkt?.decodedPayload || pkt?.decoded || pkt?.fields;
  if (!decoded || typeof decoded !== 'object') return '—';
  const entries = Object.entries(decoded).filter(([k]) => !/^(created_at|createdAt|timestamp|f_cnt|fCnt|raw_payload|rawPayload)$/i.test(k));
  return entries.length ? entries.map(([k, v]) => `${k}=${stringifyField(v)}`).join(' · ') : '—';
}

function buildResultSummary(devices: any[]) {
  const perDut: Array<{
    key: string; label: string; serialNumber: string; devEui: string;
    ruleResults: any[]; dutPackets: any[]; pressureRefs: any[];
    totalPassed: number; totalFailed: number;
  }> = [];

  for (const d of devices || []) {
    const comp = d?.comparisonResult || d?.comparison_result || {};
    const rules = Array.isArray(comp.rule_results) ? comp.rule_results : [];
    const packets = Array.isArray(comp.dut_packets) ? comp.dut_packets : [];
    const serialNumber = String(d?.serialNumber || d?.serial_number || '');
    const devEui = String(d?.devEui || d?.dev_eui || d?.networkId || d?.network_id || '');
    // Stable sort by timestamp/FCnt for display only; never mutate packets_received.
    const sortedPackets = [...packets].sort((a, b) => {
      const t = String(a?.created_at ?? a?.timestamp ?? a?.createdAt ?? '').localeCompare(String(b?.created_at ?? b?.timestamp ?? b?.createdAt ?? ''));
      return t || Number(a?.f_cnt ?? a?.fCnt ?? 0) - Number(b?.f_cnt ?? b?.fCnt ?? 0);
    });
    const pressureRefs = ['PRESSURE_REF_1', 'PRESSURE_REF_2', 'PRESSURE_REF_3'].map((windowId) => {
      const match = rules.find((r) =>
        String(r?.window_id || '').toUpperCase() === windowId ||
        String(r?.rule || '').toUpperCase().includes(windowId) ||
        String(r?.parameter || '').toUpperCase() === windowId
      );
      const numericActual = typeof match?.actual === 'number' ? match.actual : Number(match?.actual);
      const average = Number.isFinite(numericActual) ? numericActual : (match?.average ?? null);
      return {
        windowId,
        average,
        passed: match?.passed,
        expected: match?.expected,
        actual: match?.actual,
        rule: match?.rule,
      };
    }).filter((r) => r.rule || r.average != null || r.expected != null);
    const totalPassed = rules.filter((r: any) => r?.passed !== false).length;
    const totalFailed = rules.filter((r: any) => r?.passed === false).length;
    perDut.push({
      key: serialNumber || devEui || `DUT-${perDut.length + 1}`,
      label: [serialNumber, devEui].filter(Boolean).join(' · ') || `DUT-${perDut.length + 1}`,
      serialNumber, devEui,
      ruleResults: rules, dutPackets: sortedPackets, pressureRefs,
      totalPassed, totalFailed,
    });
  }

  const ruleResults = perDut.flatMap((d) => d.ruleResults.map((r) => ({ ...r, dut: d.label })));
  const dutPackets = perDut.flatMap((d) => d.dutPackets.map((p) => ({ ...p, dut: d.label })));
  const pressureRefs = perDut.flatMap((d) => d.pressureRefs.map((r) => ({ ...r, dut: d.label })));
  const totalPassed = perDut.reduce((n, d) => n + d.totalPassed, 0);
  const totalFailed = perDut.reduce((n, d) => n + d.totalFailed, 0);
  return { perDut, ruleResults, dutPackets, pressureRefs, totalPassed, totalFailed };
}

const activeResultSummary = computed(() => {
  const source = completionSummary.value && selectedDevices.value.length === 0
    ? completionSummary.value.devices
    : selectedDevices.value;
  return buildResultSummary(source);
});
const selectedDevices = ref<any[]>([]);
const selectedBatchRows = ref<any[]>([]);
const goldenReferenceDevices = ref<any[]>([]);

// Running Batches
const runningBatches = ref<any[]>([]);
const cancellingBatch = ref(false);
const completingBatch = ref(false);

// Modal: classify results (FAIL/PASS) & confirm completion
const showCompleteModal = ref(false);
const failClassifiedDevices = ref<any[]>([]);
const passClassifiedDevices = ref<any[]>([]);
const confirmOkText = ref('');

// Test Execution State
const isTesting = ref(false);
const testFinished = ref(false);
const totalDurationSeconds = ref(300);
const remainingSeconds = ref(300);
const elapsedSeconds = ref(0);
const batchStartedAt = ref('');
const batchFinishedAt = ref('');
const batchVerdict = ref('');

// FAIL reason modal (failed_rules from API comparisonResult)
const showFailReasonModal = ref(false);
const failReasonDevice = ref<any>({});
const failReasonRules = computed<any[]>(() => {
  const comp = failReasonDevice.value?.comparisonResult || {};
  const failed = Array.isArray(comp.failed_rules) ? comp.failed_rules : [];
  if (failed.length) return failed;
  const all = Array.isArray(comp.rule_results) ? comp.rule_results : [];
  return all.filter((r: any) => r && r.passed === false);
});

function formatRuleValue(value: any): string {
  if (value == null || value === '') return '—';
  return typeof value === 'object' ? JSON.stringify(value) : String(value);
}

function openFailReasonModal(row: any) {
  failReasonDevice.value = row || {};
  showFailReasonModal.value = true;
}

function closeFailReasonModal() {
  showFailReasonModal.value = false;
}

function onFailReasonKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape' && showFailReasonModal.value) closeFailReasonModal();
}

onMounted(() => document.addEventListener('keydown', onFailReasonKeydown));
onBeforeUnmount(() => document.removeEventListener('keydown', onFailReasonKeydown));

let timerInterval: any = null;
let simulationInterval: any = null;
let runningBatchesInterval: any = null;
let sseSource: EventSource | null = null;

// Tabulator Instance Refs
const availableTableRef = ref<HTMLDivElement | null>(null);
let availableTabulator: Tabulator | null = null;

const batchTableRef = ref<HTMLDivElement | null>(null);
let batchTabulator: Tabulator | null = null;

// ============================================================================
// COMPUTED VALUES
// ============================================================================
const uniqueSoNumbers = computed(() => {
  const set = new Set<string>();
  sosList.value.forEach((s) => {
    if (s.soNumber && s.soNumber.trim()) set.add(s.soNumber.trim());
  });
  return Array.from(set);
});

const itemCodeOptions = computed(() => {
  const so = sosList.value.find((s) => (s.soNumber || '').trim().toLowerCase() === selectedSoNumber.value.trim().toLowerCase());
  const batches = Array.isArray(so?.testBatches) ? so.testBatches : [];
  const codes = new Set<string>();
  for (const batch of batches) {
    const code = String(batch.itemCode || batch.item_code || '').trim();
    if (code) codes.add(code);
  }
  for (const device of availableDevices.value) {
    const code = String(device.itemCode || device.raw?.itemCode || device.raw?.item_code || '').trim();
    if (code && code !== '—') codes.add(code);
  }
  if (filterItemCode.value && !codes.has(filterItemCode.value)) codes.add(filterItemCode.value);
  return Array.from(codes);
});

const activeBatchDisplayName = computed(() => {
  if (!selectedSoNumber.value) return 'Please enter/select SO_NUMBER';
  if (!selectedBatchConfig.value) return 'Not configured';
  const code = selectedBatchConfig.value.batchCode || selectedBatchConfig.value.code || '';
  const name = selectedBatchConfig.value.batchName || selectedBatchConfig.value.name || '';
  return code ? (name ? `[${code}] ${name}` : code) : (name || 'Test Batch');
});

const requiresReferenceDevice = computed(() => {
  const b = selectedBatchConfig.value;
  if (!b) return false;
  if (b.requiresReferenceDevice === true) return true;
  if (Array.isArray(b.referenceDevices) && b.referenceDevices.length > 0) return true;
  if (Array.isArray(b.reference_devices) && b.reference_devices.length > 0) return true;
  if (b.simulationFlow?.requiresGoldenReference === true) return true;
  if (Array.isArray(b.simulationFlow?.referenceDevices) && b.simulationFlow.referenceDevices.length > 0) return true;
  if (Array.isArray(b.simulationFlow?.reference_devices) && b.simulationFlow.reference_devices.length > 0) return true;

  const blocks = Array.isArray(b.simulationFlow)
    ? b.simulationFlow
    : (Array.isArray(b.simulationFlow?.flowBlocks) ? b.simulationFlow.flowBlocks : []);
  if (blocks.some((bl: any) => {
    const t = (bl.targetDevice || bl.target || '').toUpperCase();
    return t === 'REF' || t === 'REFERENCE' || t === 'SIMU' || t === 'SIMULATOR' || t.startsWith('REF');
  })) {
    return true;
  }
  return false;
});

const isSharedRefBatch = computed(() => {
  const b = selectedBatchConfig.value;
  if (!b) return false;
  // Only share REF when the batch config requires it; do not infer from simulationDevices.
  return Boolean(
    b.shareReferenceDevice ||
    b.sharedReferenceDevEui ||
    b.autoCheckCriteria?.shareReferenceDevice ||
    b.autoCheckCriteria?.sharedReferenceDevEui ||
    b.metadata?.shareReferenceDevice ||
    b.config?.shareReferenceDevice
  );
});

const sharedReferenceDevEui = computed(() => {
  const b = selectedBatchConfig.value;
  return (
    b?.sharedReferenceDevEui ||
    b?.autoCheckCriteria?.sharedReferenceDevEui ||
    b?.metadata?.sharedReferenceDevEui ||
    ''
  ).toUpperCase();
});

const configuredFlowReferenceDevices = computed<Array<{ id?: string; name: string; key: string; index: number }>>(() => {
  const b = selectedBatchConfig.value;
  if (!b) return [];

  let list: any[] = [];
  if (Array.isArray(b.referenceDevices) && b.referenceDevices.length > 0) {
    list = b.referenceDevices;
  } else if (typeof b.referenceDevices === 'string') {
    try { list = JSON.parse(b.referenceDevices); } catch {}
  } else if (Array.isArray(b.reference_devices) && b.reference_devices.length > 0) {
    list = b.reference_devices;
  } else if (typeof b.reference_devices === 'string') {
    try { list = JSON.parse(b.reference_devices); } catch {}
  } else if (Array.isArray(b.simulationFlow?.referenceDevices) && b.simulationFlow.referenceDevices.length > 0) {
    list = b.simulationFlow.referenceDevices;
  } else if (Array.isArray(b.simulationFlow?.reference_devices) && b.simulationFlow.reference_devices.length > 0) {
    list = b.simulationFlow.reference_devices;
  } else if (Array.isArray(b.autoCheckCriteria?.reference_devices) && b.autoCheckCriteria.reference_devices.length > 0) {
    list = b.autoCheckCriteria.reference_devices;
  }

  if (list.length > 0) {
    return list.map((item, idx) => {
      const name = item.reference_name || item.referenceName || item.name || `REF ${idx + 1}`;
      const id = item.devEui || item.dev_eui || item.id || '';
      return {
        id,
        name,
        key: `ref_${idx}_${name.replace(/[^a-zA-Z0-9]/g, '_').toLowerCase()}`,
        index: idx,
      };
    });
  }

  // Check flowBlocks
  const blocks = Array.isArray(b.simulationFlow)
    ? b.simulationFlow
    : (Array.isArray(b.simulationFlow?.flowBlocks) ? b.simulationFlow.flowBlocks : []);

  const refNames = new Set<string>();
  blocks.forEach((bl: any) => {
    const target = (bl.targetDevice || bl.target || '').trim();
    if (target && target.toUpperCase() !== 'DUT' && !target.toUpperCase().startsWith('ALL')) {
      if (['REF', 'REFERENCE', 'SIMU', 'SIMULATOR'].includes(target.toUpperCase()) || target.toUpperCase().startsWith('REF')) {
        refNames.add(target);
      }
    }
  });

  if (refNames.size > 0) {
    return Array.from(refNames).map((name, idx) => ({
      name,
      key: `ref_${idx}_${name.replace(/[^a-zA-Z0-9]/g, '_').toLowerCase()}`,
      index: idx,
    }));
  }

  if (requiresReferenceDevice.value) {
    return [{
      name: 'REF',
      key: 'ref_0_default',
      index: 0,
    }];
  }

  return [];
});

const flowReferenceCount = computed(() => {
  return configuredFlowReferenceDevices.value.length;
});

const availableRefDevices = computed(() => {
  return goldenReferenceDevices.value || [];
});

function configuredReferenceDevice(refDef: { name: string; id?: string }) {
  const configuredId = (refDef.id || '').trim().toUpperCase();
  if (!configuredId) return null;
  return availableRefDevices.value.find((device) =>
    [device.devEui, device.id].some((value) => String(value || '').trim().toUpperCase() === configuredId)
  ) || (/^[0-9A-F]{16}$/.test(configuredId) ? {
    id: refDef.id,
    devEui: configuredId,
    serialNumber: refDef.name,
    name: refDef.name,
  } : null);
}

function assignConfiguredReferenceDevices(item: any) {
  if (!requiresReferenceDevice.value) return;
  if (!item.referenceDevicesMap) item.referenceDevicesMap = {};
  configuredFlowReferenceDevices.value.forEach((refDef, index) => {
    const refDevice = configuredReferenceDevice(refDef);
    if (!refDevice) return;
    item.referenceDevicesMap[refDef.name] = {
      id: refDevice.id,
      devEui: refDevice.devEui,
      serialNumber: refDevice.serialNumber,
      device: refDevice,
      name: refDef.name,
    };
    if (index === 0) {
      item.referenceDeviceId = refDevice.id;
      item.referenceDevEui = refDevice.devEui;
      item.referenceSerialNumber = refDevice.serialNumber;
      item.referenceDevice = refDevice;
    }
  });
}

const isSharedReferenceDevice = isSharedRefBatch;

watch([requiresReferenceDevice, () => configuredFlowReferenceDevices.value.length], () => {
  nextTick(() => {
    initBatchTabulator();
  });
});

const formattedRemaining = computed(() => {
  const m = Math.floor(remainingSeconds.value / 60);
  const s = remainingSeconds.value % 60;
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
});

const formattedElapsed = computed(() => {
  const m = Math.floor(elapsedSeconds.value / 60);
  const s = elapsedSeconds.value % 60;
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
});

// ============================================================================
// HELPERS
// ============================================================================
function getDeviceIdentifier(dev: any): string {
  if (!dev) return '';
  return dev.serialNumber || dev.serial_number || dev.devEui || dev.dev_eui || dev.id || '';
}

function isDeviceSelected(dev: any): boolean {
  const id = getDeviceIdentifier(dev);
  return selectedDevices.value.some((s) => getDeviceIdentifier(s.device || s) === id);
}

// ============================================================================
// 1. LOAD SOs WITH TEST BATCHES
// ============================================================================
async function loadSosWithBatches() {
  loadingSos.value = true;
  try {
    let res: any;
    try {
      res = await httpClient.get('/plugins/so-test-batch/sos');
    } catch {
      res = await httpClient.get('/plugins/testing/so-test-batch/sos');
    }
    const data = res?.data || res;
    const items = Array.isArray(data) ? data : (Array.isArray(data?.items) ? data.items : []);
    sosList.value = items;

    // Auto-select if initial payload provided or only 1 SO exists
    if (props.initialBatchPayload?.soNumber) {
      selectedSoNumber.value = props.initialBatchPayload.soNumber;
      onSoChange();
    } else if (!selectedSoNumber.value && items.length > 0) {
      const withBatch = items.find((s: any) =>
        Array.isArray(s.testBatches) && s.testBatches.some(isActiveBatch)
      );
      if (withBatch) {
        selectedSoNumber.value = withBatch.soNumber;
        onSoChange();
      }
    }
  } catch (err: any) {
    console.warn('[DeviceTestBatchPanel] Error loading SOs:', err.message);
  } finally {
    loadingSos.value = false;
  }
}

// ============================================================================
// 2. ON SO CHANGE: auto-map Test Batch & load devices
// ============================================================================
let soInputTimeout: any = null;
function onSoInput() {
  clearTimeout(soInputTimeout);
  soInputTimeout = setTimeout(() => {
    onSoChange();
  }, 400);
}

const COMPLETED_BATCH_STATUSES = new Set(['COMPLETED', 'DONE', 'CANCELLED', 'STOPPED']);
function isActiveBatch(b: any): boolean {
  const status = String(b?.status || b?.batchStatus || '').toUpperCase().trim();
  return !!b && !COMPLETED_BATCH_STATUSES.has(status);
}

async function onSoChange() {
  if (!selectedSoNumber.value || !selectedSoNumber.value.trim()) {
    selectedBatchConfig.value = null;
    selectedBatchId.value = '';
    filterItemCode.value = '';
    filterFwVersion.value = '';
    availableDevices.value = [];
    selectedDevices.value = [];
    updateTabulatorData();
    return;
  }

  const cleanSo = selectedSoNumber.value.trim();
  const so = sosList.value.find((s) => (s.soNumber || '').trim().toLowerCase() === cleanSo.toLowerCase());
  const batches = (Array.isArray(so?.testBatches) ? so.testBatches : []).filter(isActiveBatch);

  if (batches.length > 0) {
    const b = batches[0];
    selectedBatchConfig.value = b;
    selectedBatchId.value = b.batchId || b.id || '';
    filterItemCode.value = b.itemCode || '';
    filterFwVersion.value = b.fwVersion || '';
    maxAllowedDevices.value = b.deviceCount || b.maxDevices || 5;
    if (b.flowDurationSeconds) {
      totalDurationSeconds.value = b.flowDurationSeconds;
      remainingSeconds.value = b.flowDurationSeconds;
    }
    fetchBatchDetail(selectedBatchId.value);
  } else {
    selectedBatchConfig.value = null;
    selectedBatchId.value = '';
    filterItemCode.value = '';
    filterFwVersion.value = '';
    maxAllowedDevices.value = 5;
  }

  // Load candidate devices for this SO
  await loadAvailableDevicesForSo(cleanSo);
}

async function onItemCodeChange() {
  if (isTesting.value) return;
  const cleanSo = selectedSoNumber.value.trim();
  const so = sosList.value.find((s) => (s.soNumber || '').trim().toLowerCase() === cleanSo.toLowerCase());
  const batches = (Array.isArray(so?.testBatches) ? so.testBatches : []).filter(isActiveBatch);
  const itemCode = filterItemCode.value.trim().toUpperCase();
  const batch = batches.find((candidate: any) =>
    String(candidate.itemCode || candidate.item_code || '').trim().toUpperCase() === itemCode
  ) || batches[0];

  selectedBatchId.value = batch?.batchId || batch?.id || '';
  selectedBatchConfig.value = batch || null;
  selectedDevices.value = [];
  selectedAvailableRows.value = [];
  filterFwVersion.value = batch?.fwVersion || batch?.fw_version || '';
  maxAllowedDevices.value = batch?.deviceCount || batch?.maxDevices || 5;
  if (batch?.flowDurationSeconds) {
    totalDurationSeconds.value = batch.flowDurationSeconds;
    remainingSeconds.value = batch.flowDurationSeconds;
  }
  updateTabulatorData();
  if (selectedBatchId.value) fetchBatchDetail(selectedBatchId.value);
  await loadAvailableDevicesForSo(cleanSo);
}

async function fetchBatchDetail(batchId: string) {
  if (!batchId) return;
  try {
    const res: any = await httpClient.get(`/plugins/testing/test-batches/${batchId}`);
    const data = res?.data || res;
    if (data) {
      if (selectedBatchId.value !== batchId) return;
      selectedBatchConfig.value = { ...selectedBatchConfig.value, ...data };
      if (data.maxDevices) maxAllowedDevices.value = data.maxDevices;
      if (data.flowDurationSeconds) {
        totalDurationSeconds.value = data.flowDurationSeconds;
        remainingSeconds.value = data.flowDurationSeconds;
      }
    }
  } catch (err: any) {
    console.debug('[DeviceTestBatchPanel] Error fetching full batch detail:', err.message);
  }
}

// ============================================================================
// 3. LOAD DEVICES IN SO
// ============================================================================
async function loadAvailableDevicesForSo(soNumber: string) {
  if (!soNumber) {
    availableDevices.value = [];
    updateTabulatorData();
    return;
  }

  loadingDevices.value = true;
  try {
    const res: any = await httpClient.get('/plugins/testing/test-batches/available-devices', {
      params: {
        soNumber: soNumber.trim(),
        batchId: selectedBatchId.value || undefined,
        itemCode: filterItemCode.value || undefined,
        limit: 200,
      },
    });

    const rawList = res?.data || res?.items || [];
    availableDevices.value = (Array.isArray(rawList) ? rawList : []).map((d: any) => ({
      id: d.id,
      serialNumber: d.serialNumber || d.serial_number || d.registrationCode || d.registration_code || d.networkId || d.id,
      devEui: d.devEui || d.dev_eui || d.networkId || d.network_id || '—',
      itemCode: d.itemCode || d.item_code || d.raw?.itemCode || d.raw?.item_code || '—',
      fwVersion: d.fwVersion || d.fw_version || d.longFw || d.long_fw || filterFwVersion.value || '—',
      hwVersion: d.hwVersion ?? d.hw_version ?? d.HW_VER ?? null,
      status: d.status || 'READY',
      isRunningBatch: d.isRunningBatch === true || d.isTestingInBatch === true || d.status === 'RUNNING_BATCH',
      runningBatchCode: d.runningBatchCode || null,
      createdAt: d.createdAt || d.created_at || '',
      raw: d,
    }));

    selectedAvailableRows.value = [];
    updateTabulatorData();
    refreshDeviceOnlineStatus();
  } catch (err: any) {
    console.warn('[DeviceTestBatchPanel] Error loading devices for SO:', err.message);
    availableDevices.value = [];
    updateTabulatorData();
  } finally {
    loadingDevices.value = false;
  }
}

// ============================================================================
// 4. TABULATOR MANAGEMENT
// ============================================================================
function initAvailableTabulator() {
  if (!availableTableRef.value) return;
  if (availableTabulator) {
    availableTabulator.destroy();
    availableTabulator = null;
  }

  availableTabulator = new Tabulator(availableTableRef.value, {
    data: getFilteredAvailableDevices(),
    layout: 'fitColumns',
    placeholder: 'No untested devices in SO.',
    height: '350px',
    selectableRows: true,
    selectableRowsCheck: (row) => {
      const data = row.getData();
      return !data.isRunningBatch;
    },
    columns: [
      {
        formatter: 'rowSelection',
        titleFormatter: 'rowSelection',
        width: 38,
        hozAlign: 'center',
        headerHozAlign: 'center',
        headerSort: false,
      },
      {
        title: 'No.',
        formatter: 'rownum',
        width: 45,
        hozAlign: 'center',
        headerHozAlign: 'center',
        headerSort: false,
      },
      {
        title: 'STATUS',
        field: 'isOnline',
        width: 80,
        hozAlign: 'center',
        headerHozAlign: 'center',
        headerSort: true,
        formatter: (cell: any) => {
          const val = cell.getValue();
          if (val === true) {
            return '<span class="inline-flex items-center gap-1.5 text-success font-semibold text-xs"><span class="w-2 h-2 rounded-full bg-success animate-pulse"></span>ON</span>';
          }
          return '<span class="inline-flex items-center gap-1.5 text-base-content/40 text-xs"><span class="w-2 h-2 rounded-full bg-base-content/30"></span>OFF</span>';
        },
      },
      {
        title: 'Serial Number',
        field: 'serialNumber',
        widthGrow: 1.8,
        minWidth: 120,
        headerSort: true,
        formatter: (cell) => {
          const val = cell.getValue();
          return `<span class="font-mono font-bold text-xs text-primary">${val || '—'}</span>`;
        },
      },
      {
        title: 'DevEUI',
        field: 'devEui',
        widthGrow: 1.8,
        minWidth: 120,
        headerSort: true,
        formatter: (cell) => `<span class="font-mono text-xs text-base-content/80">${cell.getValue() || '—'}</span>`,
      },
      {
        title: 'Item Code',
        field: 'itemCode',
        width: 100,
        formatter: (cell) => `<span class="badge badge-xs badge-outline font-mono">${cell.getValue() || '—'}</span>`,
      },
      {
        title: 'HW_VER',
        field: 'hwVersion',
        width: 90,
        hozAlign: 'center',
        headerHozAlign: 'center',
        formatter: 'plaintext',
      },
      {
        title: 'FW',
        field: 'fwVersion',
        width: 75,
        hozAlign: 'center',
        headerHozAlign: 'center',
        formatter: (cell) => `<span class="font-mono text-xs">${cell.getValue() || '—'}</span>`,
      },
    ],
    rowDblClick: (_e, row) => {
      const rowData = row.getData();
      if (!rowData.isRunningBatch) {
        addSingleDeviceToBatch(rowData);
      }
    },
  });

  availableTabulator.on('rowSelectionChanged', (data: any[]) => {
    selectedAvailableRows.value = data.filter((d) => !d.isRunningBatch);
  });
}

function buildReferenceDeviceColumns(): any[] {
  const refList = configuredFlowReferenceDevices.value;
  if (!requiresReferenceDevice.value || refList.length === 0) return [];

  return refList.map((refDef, refIndex) => {
    const isMultiple = refList.length > 1;
    const title = refDef.name || 'REF';
    const fieldKey = `refDevEui_${refDef.name.replace(/[^a-zA-Z0-9]/g, '_')}`;

    return {
      title,
      field: fieldKey,
      widthGrow: 2.2,
      minWidth: 195,
      headerSort: false,
      formatter: (cell: any) => {
        const row = cell.getRow().getData();
        if (!row.referenceDevicesMap) {
          row.referenceDevicesMap = {};
        }

        let assigned = row.referenceDevicesMap[refDef.name];
        if (!assigned && refIndex === 0 && row.referenceDevEui) {
          assigned = {
            id: row.referenceDeviceId,
            devEui: row.referenceDevEui,
            serialNumber: row.referenceSerialNumber,
            name: refDef.name,
          };
          row.referenceDevicesMap[refDef.name] = assigned;
        }

        const curEui = (assigned?.devEui || (refIndex === 0 ? row.referenceDevEui : '') || '').toUpperCase();
        const curId = assigned?.id || (refIndex === 0 ? row.referenceDeviceId : '') || '';
        const refListOptions = availableRefDevices.value;

        const wrapper = document.createElement('div');
        wrapper.className = 'w-full flex items-center gap-1';

        const select = document.createElement('select');
        select.className = 'select select-bordered select-xs w-full font-mono text-xs';
        if (isTesting.value) select.disabled = true;

        const defaultOpt = document.createElement('option');
        defaultOpt.value = '';
        defaultOpt.textContent = `-- Select ${refDef.name} --`;
        select.appendChild(defaultOpt);

        refListOptions.forEach((ref) => {
          const opt = document.createElement('option');
          opt.value = ref.devEui || ref.id;
          opt.textContent = `${ref.serialNumber ? ref.serialNumber + ' - ' : ''}${ref.devEui}`;
          if (curEui === ref.devEui || (curId && curId === ref.id)) {
            opt.selected = true;
          }
          select.appendChild(opt);
        });
        if (curEui && !refListOptions.some((ref) => ref.devEui === curEui)) {
          const configuredOpt = document.createElement('option');
          configuredOpt.value = curEui;
          configuredOpt.textContent = `${assigned?.serialNumber || refDef.name} - ${curEui}`;
          configuredOpt.selected = true;
          select.appendChild(configuredOpt);
        }

        select.addEventListener('change', (e) => {
          e.stopPropagation();
          const chosenVal = select.value;
          const chosen = refListOptions.find((r) => r.devEui === chosenVal || r.id === chosenVal);

          const newAssigned = chosen
            ? {
                id: chosen.id,
                devEui: chosen.devEui,
                serialNumber: chosen.serialNumber,
                device: chosen,
                name: refDef.name,
              }
            : null;

          if (isSharedRefBatch.value) {
            selectedDevices.value.forEach((targetItem) => {
              if (!targetItem.referenceDevicesMap) targetItem.referenceDevicesMap = {};
              if (newAssigned) {
                targetItem.referenceDevicesMap[refDef.name] = { ...newAssigned };
              } else {
                delete targetItem.referenceDevicesMap[refDef.name];
              }

              if (refIndex === 0) {
                targetItem.referenceDeviceId = chosen?.id || null;
                targetItem.referenceDevEui = chosen?.devEui || '';
                targetItem.referenceSerialNumber = chosen?.serialNumber || '';
                targetItem.referenceDevice = chosen || null;
              }
            });
            updateTabulatorData();
            if (chosen?.devEui) {
              cyberToast.info(`Assigned ${refDef.name}: ${chosen.devEui} to all ${selectedDevices.value.length} devices.`);
            }
          } else {
            const dutId = getDeviceIdentifier(row.device || row);
            const targetItem = selectedDevices.value.find(
              (d) => getDeviceIdentifier(d.device || d) === dutId
            );
            if (targetItem) {
              if (!targetItem.referenceDevicesMap) targetItem.referenceDevicesMap = {};
              if (newAssigned) {
                targetItem.referenceDevicesMap[refDef.name] = { ...newAssigned };
              } else {
                delete targetItem.referenceDevicesMap[refDef.name];
              }

              if (refIndex === 0) {
                targetItem.referenceDeviceId = chosen?.id || null;
                targetItem.referenceDevEui = chosen?.devEui || '';
                targetItem.referenceSerialNumber = chosen?.serialNumber || '';
                targetItem.referenceDevice = chosen || null;
                row.referenceDeviceId = targetItem.referenceDeviceId;
                row.referenceDevEui = targetItem.referenceDevEui;
                row.referenceSerialNumber = targetItem.referenceSerialNumber;
                row.referenceDevice = targetItem.referenceDevice;
              }
              row.referenceDevicesMap = targetItem.referenceDevicesMap;
            }
          }
        });

        wrapper.appendChild(select);
        return wrapper;
      },
    };
  });
}

function initBatchTabulator() {
  if (!batchTableRef.value) return;
  if (batchTabulator) {
    batchTabulator.destroy();
    batchTabulator = null;
  }

  batchTabulator = new Tabulator(batchTableRef.value, {
    data: selectedDevices.value,
    layout: 'fitColumns',
    placeholder: 'No devices in Test Batch yet. Select from the left table and click the transfer button.',
    height: '350px',
    selectableRows: true,
    columns: [
      {
        formatter: 'rowSelection',
        titleFormatter: 'rowSelection',
        hozAlign: 'center',
        headerHozAlign: 'center',
        width: 40,
        headerSort: false,
      },
      {
        title: 'No.',
        formatter: 'rownum',
        width: 45,
        hozAlign: 'center',
        headerHozAlign: 'center',
        headerSort: false,
      },
      {
        title: 'Serial Number',
        field: 'serialNumber',
        widthGrow: 1.5,
        minWidth: 115,
        formatter: (cell) => `<span class="font-mono font-bold text-xs text-primary">${cell.getValue() || '—'}</span>`,
      },
      {
        title: 'DevEUI',
        field: 'devEui',
        widthGrow: 1.5,
        minWidth: 115,
        formatter: (cell) => `<span class="font-mono text-xs text-base-content/80">${cell.getValue() || '—'}</span>`,
      },
      {
        title: 'RESULT',
        field: 'verdict',
        minWidth: 150,
        formatter: (cell) => {
          const row = cell.getRow().getData();
          const comparison = row.comparisonResult || {};
          const verdict = row.verdict;
          const label = verdict === 'PASS' && comparison.autocheck_reason === 'NO_RULES_CONFIGURED'
            ? 'No Autocheck' : (verdict || (testFinished.value ? 'DONE' : '—'));
          const failedRules = Array.isArray(comparison.failed_rules) ? comparison.failed_rules : [];
          const allRuleResults = Array.isArray(comparison.rule_results) ? comparison.rule_results : [];
          const failingResults = allRuleResults.filter((r: any) => r && r.passed === false);
          const detailRules = failedRules.length ? failedRules : failingResults;
          const format = (value: any) => value == null ? '—' : typeof value === 'object' ? JSON.stringify(value) : String(value);
          const ruleLines = detailRules.map(
            (rule: any) => `${format(rule.parameter || rule.rule || rule.functionName || rule.parameter_name)}: expected ${format(rule.expected)}, actual ${format(rule.actual)}`
          );

          const container = document.createElement('div');
          container.className = 'flex items-center gap-1.5';

          const badge = document.createElement('span');
          badge.className = `badge badge-sm ${label === 'PASS' ? 'badge-success' : label === 'FAIL' ? 'badge-error' : 'badge-ghost'}`;
          badge.textContent = label;
          if (ruleLines.length) badge.title = ruleLines.join('\n');
          container.appendChild(badge);

          if (verdict === 'FAIL') {
            const link = document.createElement('button');
            link.type = 'button';
            link.className = 'link link-error text-xs font-bold whitespace-nowrap';
            link.textContent = ruleLines.length ? `Reason (${ruleLines.length})` : 'Details';
            if (ruleLines.length) link.title = ruleLines.join('\n');
            link.onclick = (event) => {
              event.stopPropagation();
              openFailReasonModal(row);
            };
            container.appendChild(link);
          }

          return container;
        },
      },
      {
        title: 'PACKETS',
        field: 'packetsCount',
        width: 50,
        hozAlign: 'center',
        headerHozAlign: 'center',
        formatter: (cell) => `<span class="badge badge-ghost badge-xs font-mono">${cell.getValue() || 0}</span>`,
      },
      {
        title: 'AVG_CYCLE',
        field: 'avgCycle',
        width: 85,
        hozAlign: 'center',
        headerHozAlign: 'center',
        formatter: (cell) => {
          const val = cell.getValue();
          if (val != null && val !== '') {
            return `<span class="font-mono font-bold text-xs text-info">${Number(val).toFixed(1)}s</span>`;
          }
          return '<span class="text-xs text-base-content/40 font-mono">—</span>';
        },
      },
      {
        title: 'AVG_RSSI',
        field: 'avgRssi',
        width: 85,
        hozAlign: 'center',
        headerHozAlign: 'center',
        formatter: (cell) => {
          const val = cell.getValue();
          if (val != null && val !== '') {
            return `<span class="font-mono font-bold text-xs text-primary">${val}</span>`;
          }
          return '<span class="text-xs text-base-content/40 font-mono">—</span>';
        },
      },
      {
        title: 'AVG_SNR',
        field: 'avgSnr',
        width: 80,
        hozAlign: 'center',
        headerHozAlign: 'center',
        formatter: (cell) => {
          const val = cell.getValue();
          if (val != null && val !== '') {
            return `<span class="font-mono font-bold text-xs text-success">${val}</span>`;
          }
          return '<span class="text-xs text-base-content/40 font-mono">—</span>';
        },
      },
      ...buildReferenceDeviceColumns(),
    ],
    rowDblClick: (_e, row) => {
      if (isTesting.value) {
        cyberToast.warning('Batch is running a test!');
        return;
      }
      const rowData = row.getData();
      removeDeviceFromBatch(getDeviceIdentifier(rowData.device || rowData));
    },
  });

  batchTabulator.on('rowSelectionChanged', (data: any[]) => {
    selectedBatchRows.value = data;
  });
}

function getFilteredAvailableDevices() {
  let list = availableDevices.value || [];
  // 0. Chi hien thi thiet bi khop ITEM_CODE cua Test Batch da chon
  if (filterItemCode.value && filterItemCode.value.trim() && filterItemCode.value !== '—') {
    const expectedItem = filterItemCode.value.trim().toUpperCase();
    list = list.filter((d) => {
      const it = (d.itemCode || d.raw?.itemCode || d.raw?.item_code || '').trim().toUpperCase();
      return !it || it === '—' || it === expectedItem;
    });
  }

  // 1. Only show untested devices
  list = list.filter((d) => {
    const st = (d.status || '').toUpperCase();
    const tr = (d.testResult || d.raw?.testResult || d.raw?.test_result || d.raw?.status || '').toUpperCase();
    if (st === 'PASS' || st === 'FAIL' || st === 'TESTED_PASS' || st === 'TESTED_FAIL') return false;
    if (tr === 'PASS' || tr === 'FAIL' || tr === 'TESTED_PASS' || tr === 'TESTED_FAIL') return false;
    return true;
  });

  // 2. When switching to Tabulator 2, devices leave Tabulator 1
  const selectedIdentifiers = new Set(
    selectedDevices.value.map((s) => getDeviceIdentifier(s.device || s))
  );
  list = list.filter((d) => !selectedIdentifiers.has(getDeviceIdentifier(d.raw || d)));

  // 3. Apply search filter if present
  if (searchDeviceText.value.trim()) {
    const q = searchDeviceText.value.trim().toLowerCase();
    list = list.filter((d) => {
      const s = (d.serialNumber || '').toLowerCase();
      const e = (d.devEui || '').toLowerCase();
      const it = (d.itemCode || '').toLowerCase();
      return s.includes(q) || e.includes(q) || it.includes(q);
    });
  }
  return list;
}

function applyAvailableFilter() {
  if (availableTabulator) {
    availableTabulator.replaceData(getFilteredAvailableDevices());
  }
}

function updateTabulatorData() {
  nextTick(() => {
    if (availableTabulator) {
      availableTabulator.replaceData(getFilteredAvailableDevices());
    }
    if (batchTabulator) {
      batchTabulator.replaceData(selectedDevices.value);
    }
  });
  refreshDeviceOnlineStatus();
}

// ============================================================================
// 5. BATCH DEVICE OPERATIONS
// ============================================================================
function addSingleDeviceToBatch(deviceRow: any) {
  if (filterItemCode.value && filterItemCode.value.trim() && filterItemCode.value !== '—') {
    const devItem = (deviceRow.itemCode || deviceRow.raw?.itemCode || deviceRow.raw?.item_code || '').trim().toUpperCase();
    const batchItem = filterItemCode.value.trim().toUpperCase();
    if (devItem && devItem !== '—' && devItem !== batchItem) {
      cyberToast.error('Device with item code ' + devItem + ' does not match Test Batch ITEM CODE (' + batchItem + ')!');
      return;
    }
  }
  if (isTesting.value) {
    cyberToast.warning('Batch is running a test!');
    return;
  }
  if (deviceRow.isRunningBatch) {
    cyberToast.warning(`Device ${deviceRow.serialNumber} is running in another test batch and cannot be added!`);
    return;
  }
  if (selectedDevices.value.length >= maxAllowedDevices.value) {
    cyberToast.warning(`This batch allows a maximum of ${maxAllowedDevices.value} devices!`);
    return;
  }

  const rawDev = deviceRow.raw || deviceRow;
  const devId = getDeviceIdentifier(rawDev);
  if (selectedDevices.value.some((s) => getDeviceIdentifier(s.device || s) === devId)) {
    return;
  }

  selectedDevices.value.push({
    serialNumber: deviceRow.serialNumber,
    devEui: deviceRow.devEui,
    itemCode: deviceRow.itemCode,
    fwVersion: deviceRow.fwVersion,
    hwVersion: deviceRow.hwVersion,
    device: rawDev,
    referenceDeviceId: '',
    referenceDevEui: '',
    referenceSerialNumber: '',
    referenceDevice: null,
    status: 'PENDING',
    packetsCount: 0,
    avgCycle: null,
    avgRssi: null,
    avgSnr: null,
  });

  assignConfiguredReferenceDevices(selectedDevices.value[selectedDevices.value.length - 1]);

  selectedAvailableRows.value = selectedAvailableRows.value.filter(
    (r) => getDeviceIdentifier(r.raw || r) !== devId
  );

  cyberToast.success(`Moved ${deviceRow.serialNumber} into Test Batch`);
  updateTabulatorData();
}

function addSelectedAvailableRowsToBatch() {
  if (isTesting.value) {
    cyberToast.warning('Batch is running a test!');
    return;
  }
  if (selectedAvailableRows.value.length === 0) return;

  let addedCount = 0;
  for (const row of selectedAvailableRows.value) {
    if (row.isRunningBatch) continue;
    if (filterItemCode.value && filterItemCode.value.trim() && filterItemCode.value !== '—') {
      const devItem = (row.itemCode || row.raw?.itemCode || row.raw?.item_code || '').trim().toUpperCase();
      const batchItem = filterItemCode.value.trim().toUpperCase();
      if (devItem && devItem !== '—' && devItem !== batchItem) {
        cyberToast.error('Device ' + row.serialNumber + ' (' + devItem + ') does not match Test Batch ITEM CODE (' + batchItem + ')!');
        continue;
      }
    }
    if (selectedDevices.value.length >= maxAllowedDevices.value) {
      cyberToast.warning(`Reached the maximum limit of ${maxAllowedDevices.value} devices for this test run!`);
      break;
    }
    const rawDev = row.raw || row;
    const devId = getDeviceIdentifier(rawDev);
    if (!selectedDevices.value.some((s) => getDeviceIdentifier(s.device || s) === devId)) {
      selectedDevices.value.push({
        serialNumber: row.serialNumber,
        devEui: row.devEui,
        itemCode: row.itemCode,
        fwVersion: row.fwVersion,
        hwVersion: row.hwVersion,
        device: rawDev,
        referenceDeviceId: '',
        referenceDevEui: '',
        referenceSerialNumber: '',
        referenceDevice: null,
        status: 'PENDING',
        packetsCount: 0,
        avgCycle: null,
        avgRssi: null,
        avgSnr: null,
      });
      addedCount++;
    }
  }

  selectedDevices.value.forEach((item) => {
    if (!item.referenceDevicesMap || Object.keys(item.referenceDevicesMap).length === 0) {
      assignConfiguredReferenceDevices(item);
    }
  });

  selectedAvailableRows.value = [];
  updateTabulatorData();
  if (addedCount > 0) {
    cyberToast.success(`Moved ${addedCount} devices into Test Batch.`);
  }
}

function removeDeviceFromBatch(deviceId: string) {
  if (isTesting.value) {
    cyberToast.warning('Batch is running a test!');
    return;
  }
  const removed = selectedDevices.value.find((s) => getDeviceIdentifier(s.device || s) === deviceId);
  selectedDevices.value = selectedDevices.value.filter((s) => {
    const id = getDeviceIdentifier(s.device || s);
    return id !== deviceId;
  });
  updateTabulatorData();
  if (removed) {
    cyberToast.info(`Returned device ${removed.serialNumber} to the SO list`);
  }
}

function removeSelectedBatchRows() {
  if (isTesting.value) {
    cyberToast.warning('Batch is running a test!');
    return;
  }
  if (selectedBatchRows.value.length === 0) return;

  const removeIds = new Set(selectedBatchRows.value.map((r) => getDeviceIdentifier(r.device || r)));
  selectedDevices.value = selectedDevices.value.filter(
    (s) => !removeIds.has(getDeviceIdentifier(s.device || s))
  );
  selectedBatchRows.value = [];
  updateTabulatorData();
  cyberToast.info(`Returned ${removeIds.size} devices to the SO list`);
}

function clearBatchDevices() {
  if (isTesting.value) {
    cyberToast.warning('Batch is running a test!');
    return;
  }
  selectedDevices.value = [];
  updateTabulatorData();
  cyberToast.info('Returned all devices to the SO list');
}

function autoAssignReferenceDevices() {
  if (availableRefDevices.value.length === 0) {
    cyberToast.warning('No suitable reference device found in LIST DEVICE SIMULATION.');
    return;
  }

  const refDefs = configuredFlowReferenceDevices.value;
  let commonRef = null;
  if (isSharedRefBatch.value && sharedReferenceDevEui.value) {
    commonRef = availableRefDevices.value.find((r) => r.devEui?.toUpperCase() === sharedReferenceDevEui.value) || null;
  }

  selectedDevices.value.forEach((item) => {
    if (!item.referenceDevicesMap) item.referenceDevicesMap = {};

    refDefs.forEach((refDef, rIdx) => {
      const refDev = configuredReferenceDevice(refDef) || commonRef;
      if (refDev) {
        item.referenceDevicesMap[refDef.name] = {
          id: refDev.id,
          devEui: refDev.devEui,
          serialNumber: refDev.serialNumber,
          device: refDev,
          name: refDef.name,
        };

        if (rIdx === 0) {
          item.referenceDeviceId = refDev.id;
          item.referenceDevEui = refDev.devEui;
          item.referenceSerialNumber = refDev.serialNumber;
          item.referenceDevice = refDev;
        }
      }
    });
  });
  updateTabulatorData();
  cyberToast.success('Auto-assigned reference devices to devices in the batch');
}

// ============================================================================
// 6. TEST EXECUTION & TELEMETRY
// ============================================================================
async function startBatchTest() {
  if (selectedDevices.value.length === 0) {
    cyberToast.warning('Please add at least 1 device to the Test Batch!');
    return;
  }
  if (!selectedBatchId.value) {
    cyberToast.warning('No Test Batch configuration found!');
    return;
  }

  // If the flow requires reference devices (REF), each DUT must select one with a valid DevEUI
  if (requiresReferenceDevice.value) {
    const refDefs = configuredFlowReferenceDevices.value;
    if (refDefs.length > 0) {
      for (const refDef of refDefs) {
        const invalidDev = selectedDevices.value.find((d) => {
          const assigned = d.referenceDevicesMap?.[refDef.name];
          const eui = assigned?.devEui || (refDef.index === 0 ? d.referenceDevEui : '');
          return !/^[0-9a-fA-F]{16}$/.test((eui || '').trim());
        });
        if (invalidDev) {
          cyberToast.warning(
            `Device ${invalidDev.serialNumber} has no valid reference device [${refDef.name}] with a DevEUI (16 HEX chars)!`
          );
          return;
        }
      }
    } else {
      const invalidRefDev = selectedDevices.value.find(
        (d) => !/^[0-9a-fA-F]{16}$/.test((d.referenceDevEui || '').trim())
      );
      if (invalidRefDev) {
        cyberToast.warning(
          `Device ${invalidRefDev.serialNumber} has no reference device with a valid DevEUI (16 HEX chars)!`
        );
        return;
      }
    }
  }

  isTesting.value = true;
  testFinished.value = false;
  batchVerdict.value = '';
  elapsedSeconds.value = 0;
  remainingSeconds.value = totalDurationSeconds.value;

  selectedDevices.value.forEach((d) => {
    d.status = 'RUNNING';
    d.packetsCount = 0;
    d.verdict = null;
    d.comparisonResult = null;
  });
  updateTabulatorData();

  const testerName = authStore.user?.fullName || authStore.user?.username || 'Tester';
  const startPayload = {
    testerName,
    testPerson: testerName,
    testedBy: testerName,
    soNumber: selectedSoNumber.value,
    waNumber: selectedBatchConfig.value?.waNumber || '',
    requiresReferenceDevice: requiresReferenceDevice.value,
    devices: selectedDevices.value.map((item) => {
      const refDefs = configuredFlowReferenceDevices.value;
      const refData = refDefs.map((refDef) => {
        const assigned = item.referenceDevicesMap?.[refDef.name];
        return {
          referenceName: refDef.name,
          reference_name: refDef.name,
          devEui: (assigned?.devEui || (refDef.index === 0 ? item.referenceDevEui : '') || '').trim().toUpperCase(),
          serialNumber: assigned?.serialNumber || (refDef.index === 0 ? item.referenceSerialNumber : '') || '',
          id: assigned?.id || (refDef.index === 0 ? item.referenceDeviceId : null),
        };
      });

      return {
        serialNumber: item.serialNumber,
        devEui: item.devEui,
        itemCode: item.itemCode,
        fwVersion: item.fwVersion,
        hwVersion: item.hwVersion ?? null,
        soNumber: selectedSoNumber.value,
        referenceDeviceId: item.referenceDeviceId || null,
        referenceDevEui: (item.referenceDevEui || '').trim() || null,
        referenceSerialNumber: item.referenceSerialNumber || item.referenceDevEui || null,
        referenceDeviceName: item.referenceDeviceName || null,
        referenceDevicesData: refData,
        simulationDevicesData: refData,
      };
    }),
  };

  try {
    const res: any = await httpClient.post(
      `/plugins/testing/test-batches/${selectedBatchId.value}/start`,
      startPayload
    );
    batchStartedAt.value = res?.data?.startedAt || new Date().toISOString();
    cyberToast.success(`Started Test Batch with ${selectedDevices.value.length} devices in parallel`);

    // Timer Interval
    clearInterval(timerInterval);
    timerInterval = setInterval(() => {
      elapsedSeconds.value++;
      remainingSeconds.value = Math.max(0, totalDurationSeconds.value - elapsedSeconds.value);
      if (remainingSeconds.value <= 0) {
        pollBatchStatus();
      }
    }, 1000);

    // Status Polling Interval
    clearInterval(simulationInterval);
    pollBatchStatus();
    simulationInterval = setInterval(() => {
      pollBatchStatus();
    }, 3000);

    await loadRunningBatches();
  } catch (err: any) {
    cyberToast.error(err?.response?.data?.message || 'Unable to start Test Batch');
    isTesting.value = false;
    selectedDevices.value.forEach((d) => {
      d.status = 'PENDING';
    });
    updateTabulatorData();
  }
}

async function pollBatchStatus() {
  const id = selectedBatchId.value;
  if (!id) return;
  try {
    const res: any = await httpClient.get(`/plugins/testing/test-batches/${id}/status`);
    const statusData = res?.data || res;
    if (!statusData) return;

    if (typeof statusData.elapsedSeconds === 'number') {
      elapsedSeconds.value = statusData.elapsedSeconds;
    }
    if (typeof statusData.remainingSeconds === 'number') {
      remainingSeconds.value = statusData.remainingSeconds;
    }

    if (Array.isArray(statusData.devices) && statusData.devices.length > 0) {
      statusData.devices.forEach((dev: any) => {
        const item = selectedDevices.value.find(
          (s) => s.serialNumber === dev.serialNumber || s.devEui === dev.devEui
        );
        if (item) {
          item.verdict = dev.verdict ?? dev.comparisonResult?.autocheck_verdict ?? null;
          item.comparisonResult = dev.comparisonResult ?? dev.comparison_result ?? null;
          item.status = dev.status || item.status;
          item.packetsCount = dev.packetsReceived ?? dev.packets_received ?? (Array.isArray(dev.dutPackets) ? dev.dutPackets.length : item.packetsCount);
          if (dev.avgCycle != null) item.avgCycle = dev.avgCycle;
          else if (dev.comparisonResult?.avg_cycle != null) item.avgCycle = dev.comparisonResult.avg_cycle;
          if (dev.avgRssi != null) item.avgRssi = dev.avgRssi;
          else if (dev.comparisonResult?.avg_rssi != null) item.avgRssi = dev.comparisonResult.avg_rssi;
          if (dev.avgSnr != null) item.avgSnr = dev.avgSnr;
          else if (dev.comparisonResult?.avg_snr != null) item.avgSnr = dev.comparisonResult.avg_snr;
        }
      });
      updateTabulatorData();
    }

    if (statusData.status === 'COMPLETED' || statusData.status === 'STOPPED' || remainingSeconds.value <= 0) {
      finishBatchTest(statusData);
    }
  } catch (err: any) {
    console.debug('[DeviceTestBatchPanel] Polling error:', err.message);
  }
}

function finishBatchTest(statusData?: any) {
  clearInterval(timerInterval);
  clearInterval(simulationInterval);
  isTesting.value = false;
  testFinished.value = true;
  batchFinishedAt.value = statusData?.finishedAt || new Date().toISOString();
  // Batch-level is a completion marker only; per-device PASS/FAIL lives on the item rows.
  batchVerdict.value = statusData?.status === 'STOPPED' ? 'STOPPED' : 'DONE';
  updateTabulatorData();
  loadRunningBatches();
  cyberToast.success(`Test Batch completed! Result: ${batchVerdict.value}`);
}

function getDeviceKey(item: any): string {
  return getDeviceIdentifier(item.device || item) || item.id || item.serialNumber || item.devEui || String(Math.random());
}

function openCompleteModal() {
  const id = selectedBatchId.value;
  if (!id) {
    cyberToast.warning('Please select or start a Test Batch first.');
    return;
  }
  if (selectedDevices.value.length === 0) {
    cyberToast.warning('Test Batch has no devices to complete.');
    return;
  }

  if (selectedDevices.value.some((d) => d.verdict !== 'PASS' && d.verdict !== 'FAIL')) {
    cyberToast.warning('No API results for all devices yet. Please wait or check again.');
    return;
  }

  const failList: any[] = [];
  const passList: any[] = [];

  selectedDevices.value.forEach((d) => {
    const isPass = d.verdict === 'PASS';

    const itemCopy = {
      ...d,
      identifier: getDeviceIdentifier(d.device || d),
      serialNumber: d.serialNumber || d.device?.serialNumber || '',
      devEui: d.devEui || d.device?.devEui || '',
      name: d.name || d.device?.name || '',
      packetsCount: d.packetsCount || 0,
      avgRssi: d.avgRssi ?? d.comparisonResult?.avg_rssi ?? null,
      avgSnr: d.avgSnr ?? d.comparisonResult?.avg_snr ?? null,
    };

    if (isPass) {
      passList.push(itemCopy);
    } else {
      failList.push(itemCopy);
    }
  });

  failClassifiedDevices.value = failList;
  passClassifiedDevices.value = passList;
  confirmOkText.value = '';
  showCompleteModal.value = true;
}

function moveToPass(item: any) {
  const key = getDeviceKey(item);
  const idx = failClassifiedDevices.value.findIndex((d) => getDeviceKey(d) === key);
  if (idx !== -1) {
    const [moved] = failClassifiedDevices.value.splice(idx, 1);
    passClassifiedDevices.value.push(moved);
  }
}

function moveToFail(item: any) {
  const key = getDeviceKey(item);
  const idx = passClassifiedDevices.value.findIndex((d) => getDeviceKey(d) === key);
  if (idx !== -1) {
    const [moved] = passClassifiedDevices.value.splice(idx, 1);
    failClassifiedDevices.value.push(moved);
  }
}

function moveAllToPass() {
  passClassifiedDevices.value.push(...failClassifiedDevices.value);
  failClassifiedDevices.value = [];
}

function moveAllToFail() {
  failClassifiedDevices.value.push(...passClassifiedDevices.value);
  passClassifiedDevices.value = [];
}

function onConfirmOkInput(e: Event) {
  const target = e.target as HTMLInputElement;
  confirmOkText.value = (target.value || '').toUpperCase();
  target.value = confirmOkText.value;
}

function closeCompleteModal() {
  if (completingBatch.value) return;
  showCompleteModal.value = false;
  confirmOkText.value = '';
}

async function confirmCompleteBatch() {
  if (confirmOkText.value.trim() !== 'OK') {
    cyberToast.warning('Please enter exactly "OK" to confirm completion.');
    return;
  }
  const id = selectedBatchId.value;
  if (!id) return;

  completingBatch.value = true;
  try {
    const classifications: Record<string, 'PASS' | 'FAIL'> = {};
    const passDeviceIds: string[] = [];
    const failDeviceIds: string[] = [];

    passClassifiedDevices.value.forEach((d) => {
      const key = d.id || d.serialNumber || d.devEui || d.identifier;
      if (key) {
        classifications[key] = 'PASS';
        passDeviceIds.push(key);
      }
      if (d.serialNumber) classifications[d.serialNumber] = 'PASS';
      if (d.devEui) classifications[d.devEui] = 'PASS';
    });

    failClassifiedDevices.value.forEach((d) => {
      const key = d.id || d.serialNumber || d.devEui || d.identifier;
      if (key) {
        classifications[key] = 'FAIL';
        failDeviceIds.push(key);
      }
      if (d.serialNumber) classifications[d.serialNumber] = 'FAIL';
      if (d.devEui) classifications[d.devEui] = 'FAIL';
    });

    // Snapshot live/auto results before clearing so totals stay visible after confirmation.
    const autoResultSnapshot = [...selectedDevices.value];

    // Auto-completion already persisted session.result; calling /complete again would
    // overwrite it with an empty items array. Only POST when the run is still active.
    if (isTesting.value) {
      await httpClient.post(`/plugins/testing/test-batches/${id}/complete`, {
        classifications,
        passDeviceIds,
        failDeviceIds,
      });
    }

    cyberToast.success('Test batch confirmation completed.');

    showCompleteModal.value = false;
    confirmOkText.value = '';

    const completedSo = selectedSoNumber.value;
    resetBatchInterface();
    completionSummary.value = { devices: autoResultSnapshot };
    await loadRunningBatches();
    await loadSosWithBatches();
    // Force fresh device list after completion; selectedBatchId is already cleared.
    if (completedSo) await loadAvailableDevicesForSo(completedSo);
  } catch (err: any) {
    cyberToast.error(err?.response?.data?.message || 'Unable to complete Test Batch');
  } finally {
    completingBatch.value = false;
  }
}

async function completeSelectedBatch() {
  openCompleteModal();
}

function resetBatchInterface() {
  completionSummary.value = null;
  clearInterval(timerInterval);
  clearInterval(simulationInterval);
  timerInterval = null;
  simulationInterval = null;

  selectedBatchId.value = '';
  selectedBatchConfig.value = null;
  selectedSoNumber.value = '';
  filterItemCode.value = '';
  filterFwVersion.value = '';
  availableDevices.value = [];
  selectedDevices.value = [];
  selectedAvailableRows.value = [];
  isTesting.value = false;
  testFinished.value = false;
  batchVerdict.value = '';
  elapsedSeconds.value = 0;
  remainingSeconds.value = 0;

  try {
    const user = authStore.user?.username || 'default';
    sessionStorage.removeItem(`device_test_batch_active_${user}`);
  } catch {}

  updateTabulatorData();
}

async function cancelSelectedBatch() {
  const id = selectedBatchId.value;
  if (!id || !window.confirm('Are you sure you want to cancel the running Test Batch?')) return;
  cancellingBatch.value = true;
  try {
    await httpClient.post(`/plugins/testing/test-batches/${id}/cancel`);
    resetBatchInterface();
    await loadRunningBatches();
    cyberToast.success('Test Batch cancelled');
  } catch (err: any) {
    cyberToast.error(err?.response?.data?.message || 'Unable to cancel Test Batch');
  } finally {
    cancellingBatch.value = false;
  }
}

// ============================================================================
// 7. RUNNING BATCHES & RESTORING STATE
// ============================================================================
async function loadRunningBatches() {
  try {
    const res: any = await httpClient.get('/plugins/testing/test-batches/running');
    const items = res?.data || res?.items || [];
    runningBatches.value = Array.isArray(items) ? items : [];
  } catch {
    runningBatches.value = [];
  }
}

async function onSelectRunningBatch(id: string) {
  if (!id) return;
  try {
    // Call batch status to restore full running state and devices
    const res: any = await httpClient.get(`/plugins/testing/test-batches/${id}/status`);
    const statusData = res?.data || res;
    if (!statusData) return;

    selectedBatchId.value = id;
    selectedBatchConfig.value = {
      batchId: id,
      batchCode: statusData.batchCode,
      batchName: statusData.batchName || statusData.batchCode,
      maxDevices: statusData.devices?.length || 5,
      flowDurationSeconds: statusData.flowDurationSeconds || 300,
    };
    await fetchBatchDetail(id);
    const savedItems = selectedBatchConfig.value?.items || [];

    if (statusData.soNumber) {
      selectedSoNumber.value = statusData.soNumber;
      await loadAvailableDevicesForSo(statusData.soNumber);
    }

    totalDurationSeconds.value = statusData.flowDurationSeconds || 300;
    elapsedSeconds.value = statusData.elapsedSeconds || 0;
    remainingSeconds.value = statusData.remainingSeconds || 0;

    if (Array.isArray(statusData.devices) && statusData.devices.length > 0) {
      selectedDevices.value = statusData.devices.map((d: any) => {
        const saved = savedItems.find((item: any) => item.devEui === d.devEui) || {};
        const references = saved.referenceDevicesData || d.referenceDevicesData || [];
        return {
        referenceDevEui: saved.referenceDevEui || d.referenceDevEui || '',
        referenceDeviceId: saved.referenceDeviceId || d.referenceDeviceId || '',
        referenceSerialNumber: saved.referenceSerialNumber || d.referenceSerialNumber || '',
        referenceDevicesMap: Object.fromEntries((Array.isArray(references) ? references : []).map((ref: any) => [
          ref.referenceName || ref.reference_name,
          ref,
        ])),
        serialNumber: d.serialNumber,
        devEui: d.devEui,
        itemCode: d.itemCode || filterItemCode.value || '',
        fwVersion: d.fwVersion || filterFwVersion.value || '',
        device: d,
        status: d.status || 'RUNNING',
        verdict: d.verdict ?? d.comparisonResult?.autocheck_verdict ?? null,
        comparisonResult: d.comparisonResult ?? d.comparison_result ?? null,
        packetsCount: d.packetsReceived ?? 0,
        avgCycle: d.avgCycle ?? d.comparisonResult?.avg_cycle ?? null,
        avgRssi: d.avgRssi ?? d.comparisonResult?.avg_rssi ?? null,
        avgSnr: d.avgSnr ?? d.comparisonResult?.avg_snr ?? null,
      };
      });

      if (statusData.devices[0]?.itemCode) {
        filterItemCode.value = statusData.devices[0].itemCode;
      }
      if (statusData.devices[0]?.fwVersion) {
        filterFwVersion.value = statusData.devices[0].fwVersion;
      }
    }

    if (statusData.status === 'RUNNING') {
      isTesting.value = true;
      testFinished.value = false;

      // Start timers
      clearInterval(timerInterval);
      timerInterval = setInterval(() => {
        elapsedSeconds.value++;
        remainingSeconds.value = Math.max(0, totalDurationSeconds.value - elapsedSeconds.value);
        if (remainingSeconds.value <= 0) {
          pollBatchStatus();
        }
      }, 1000);

      clearInterval(simulationInterval);
      simulationInterval = setInterval(() => {
        pollBatchStatus();
      }, 3000);
    } else if (statusData.status === 'COMPLETED') {
      isTesting.value = false;
      testFinished.value = true;
      batchVerdict.value = 'DONE';
    }

    updateTabulatorData();
    try {
      const user = authStore.user?.username || 'default';
      sessionStorage.setItem(`device_test_batch_active_${user}`, id);
    } catch {}
    cyberToast.success(`Restored Test Batch state ${statusData.batchCode}`);
  } catch (err: any) {
    cyberToast.error(err?.response?.data?.message || 'Unable to restore Test Batch');
  }
}

async function loadReferenceDevices() {
  try {
    // Prefer loading devices from LIST DEVICE SIMULATION when required
    const res: any = await httpClient.get('/plugins/testing/devices/simulation').catch(() =>
      httpClient.get('/plugins/testing/simulation-devices')
    );
    const items = Array.isArray(res?.data)
      ? res.data
      : (res?.data?.items || (Array.isArray(res) ? res : []));
    if (Array.isArray(items) && items.length > 0) {
      goldenReferenceDevices.value = items.map((it: any) => {
        const rawEui = it.networkId || it.devEui || it.dev_eui || it.serialNumber || '';
        const cleanEui = String(rawEui).replace(/[^0-9a-fA-F]/g, '').toUpperCase();
        return {
          id: it.id,
          serialNumber: it.serialNumber || it.serial_number || cleanEui,
          devEui: cleanEui,
          name: it.deviceName || it.name || it.serialNumber || `Device ${cleanEui.slice(-4)}`,
          itemCode: it.itemCode || it.item_code,
        };
      }).filter((it: any) => it.devEui.length === 16);
    } else {
      const fallbackRes: any = await httpClient.get('/plugins/testing/test-batches/reference-devices');
      const fallbackItems = fallbackRes?.data?.items || fallbackRes?.data || [];
      goldenReferenceDevices.value = (Array.isArray(fallbackItems) ? fallbackItems : []).map((it: any) => {
        const rawEui = it.networkId || it.devEui || it.dev_eui || it.serialNumber || '';
        const cleanEui = String(rawEui).replace(/[^0-9a-fA-F]/g, '').toUpperCase();
        return {
          id: it.id,
          serialNumber: it.serialNumber || it.serial_number || cleanEui,
          devEui: cleanEui,
          name: it.deviceName || it.name || it.serialNumber || `Device ${cleanEui.slice(-4)}`,
          itemCode: it.itemCode || it.item_code,
        };
      }).filter((it: any) => it.devEui.length === 16);
    }
  } catch {
    goldenReferenceDevices.value = [];
  }
}

// ============================================================================
// LIFECYCLE
// ============================================================================
onMounted(async () => {
  nextTick(() => {
    initAvailableTabulator();
    initBatchTabulator();
  });

  await loadSosWithBatches();
  loadReferenceDevices();
  await loadRunningBatches();

  // If there is an active running batch, prioritize restoring user's saved session
  const user = authStore.user?.username || 'default';
  const savedActiveBatchId = sessionStorage.getItem(`device_test_batch_active_${user}`);
  if (savedActiveBatchId && runningBatches.value.some((b) => b.id === savedActiveBatchId)) {
    await onSelectRunningBatch(savedActiveBatchId);
  } else if (runningBatches.value.length > 0 && !selectedBatchId.value) {
    const firstRunning = runningBatches.value[0];
    if (firstRunning && firstRunning.id) {
      await onSelectRunningBatch(firstRunning.id);
    }
  }

  runningBatchesInterval = setInterval(loadRunningBatches, 5000);
  setupBatchRealtimeSse();
});

async function refreshDeviceOnlineStatus() {
  const currentAvailable = availableDevices.value || [];
  if (currentAvailable.length === 0) return;
  const euis = currentAvailable
    .map((d) => (d.devEui || d.dev_eui || '').toUpperCase())
    .filter(Boolean)
    .join(',');
  if (!euis) return;

  try {
    const res: any = await httpClient.get('/plugins/testing/devices/status', {
      params: { euis },
    });
    const statusMap = res?.data || res || {};
    let changed = false;
    currentAvailable.forEach((d) => {
      const eui = (d.devEui || d.dev_eui || '').toUpperCase();
      if (statusMap[eui]) {
        const itemStatus = statusMap[eui];
        const newOnline = Boolean(itemStatus.isOnline || itemStatus.status === 'ONLINE');
        if (d.isOnline !== newOnline) {
          d.isOnline = newOnline;
          changed = true;
        }
      }
    });
    if (changed && availableTabulator) {
      availableTabulator.replaceData(getFilteredAvailableDevices());
    }
  } catch (err) {
    console.debug('[DeviceTestBatchPanel] Error fetching devices status:', err);
  }
}

function setupBatchRealtimeSse() {
  if (typeof EventSource === 'undefined') return;
  if (sseSource) {
    sseSource.close();
    sseSource = null;
  }

  try {
    const apiBase = httpClient.defaults.baseURL || (import.meta as any).env?.VITE_API_BASE_URL || '/api/v1';
    const resolved = new URL(apiBase, window.location.origin);
    const sseUrl = `${resolved.origin}/api/realtime/stream`;

    sseSource = new EventSource(sseUrl);
    sseSource.onmessage = (event) => {
      try {
        const payload = JSON.parse(event.data);
        let incomingEui = '';
        if (payload?.type === 'plugin' && payload.data?.event === 'testing:packet:received') {
          const raw = payload.data.packet || payload.data.data || payload.data;
          incomingEui = raw?.devEui || raw?.dev_eui || raw?.deviceEui || '';
        } else if (payload?.type === 'telemetry' || payload?.type === 'unified_telemetry') {
          incomingEui = payload.data?.devEui || payload.data?.dev_eui || '';
        }

        if (incomingEui) {
          const clean = incomingEui.toUpperCase().trim();
          const target = availableDevices.value.find((d) => (d.devEui || d.dev_eui || '').toUpperCase().trim() === clean);
          if (target && !target.isOnline) {
            target.isOnline = true;
            if (availableTabulator) {
              availableTabulator.replaceData(getFilteredAvailableDevices());
            }
          }
        }
      } catch (e) {
        // ignore parse error
      }
    };
  } catch (err) {
    console.debug('[DeviceTestBatchPanel] Cannot init SSE:', err);
  }
}

onBeforeUnmount(() => {
  clearInterval(timerInterval);
  clearInterval(simulationInterval);
  clearInterval(runningBatchesInterval);
  if (sseSource) {
    sseSource.close();
    sseSource = null;
  }
  if (availableTabulator) availableTabulator.destroy();
  if (batchTabulator) batchTabulator.destroy();
});
</script>

<style scoped>
.device-test-batch-panel :deep(.tabulator) {
  border-radius: 0.5rem;
}
</style>
