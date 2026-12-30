<template>
  <dialog class="modal" :class="{ 'modal-open': visible }">
    <div class="modal-box max-w-4xl bg-base-100 border border-base-300 shadow-2xl p-0 overflow-hidden text-base-content">
      <!-- 1. Modal Header -->
      <div class="px-5 py-4 bg-base-200/80 border-b border-base-300 flex items-center justify-between gap-3">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 rounded-xl bg-primary/20 border border-primary/30 flex items-center justify-center text-primary font-bold">
            <Activity class="w-5 h-5" />
          </div>
          <div>
            <div class="flex items-center gap-2">
              <span class="text-xs font-mono font-bold text-primary uppercase tracking-wider">Device Test Metrics Report</span>
              <span
                class="badge badge-xs font-mono font-bold"
                :class="isPass ? 'badge-success text-success-content' : isFail ? 'badge-error text-error-content' : 'badge-ghost'"
              >
                {{ testVerdict }}
              </span>
            </div>
            <h3 class="font-bold text-lg text-base-content flex items-center gap-2 mt-0.5">
              <span>{{ device?.serialNumber || device?.code || 'Device' }}</span>
              <span v-if="device?.devEui" class="text-xs font-mono font-normal text-base-content/60">({{ device.devEui }})</span>
            </h3>
          </div>
        </div>
        <button class="btn btn-sm btn-circle btn-ghost" @click="emit('close')">
          <X class="w-4 h-4" />
        </button>
      </div>

      <!-- 2. Modal Body -->
      <div class="p-5 space-y-4 max-h-[80vh] overflow-y-auto">
        <!-- Metadata Overview Card -->
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-2.5 p-3 rounded-xl bg-base-200/50 border border-base-300 text-xs font-mono">
          <div>
            <span class="text-base-content/60 block text-[11px]">SO NUMBER:</span>
            <span class="font-bold text-primary">{{ device?.soNumber || device?.so?.so_number || '—' }}</span>
          </div>
          <div>
            <span class="text-base-content/60 block text-[11px]">WA NUMBER:</span>
            <span class="font-bold text-base-content">{{ device?.waNumber || device?.wa?.wa_number || '—' }}</span>
          </div>
          <div>
            <span class="text-base-content/60 block text-[11px]">ITEM CODE:</span>
            <span class="font-bold text-base-content">{{ device?.itemCode || device?.sku || '—' }}</span>
          </div>
          <div>
            <span class="text-base-content/60 block text-[11px]">HW / FW VER:</span>
            <span class="font-bold text-base-content">{{ device?.hwVersion || device?.hw_version || rawMetrics?.hwVersion || '—' }} / {{ device?.fwVersion || device?.fw_version || rawMetrics?.fwVersion || '—' }}</span>
          </div>
          <div>
            <span class="text-base-content/60 block text-[11px]">TESTED BY:</span>
            <span class="font-bold text-base-content">{{ testPerson || '—' }}</span>
          </div>
          <div>
            <span class="text-base-content/60 block text-[11px]">TIME TEST:</span>
            <span class="font-bold text-base-content">{{ formattedTestTime }}</span>
          </div>
          <div>
            <span class="text-base-content/60 block text-[11px]">TEST BATCH ID:</span>
            <span class="font-bold text-primary">{{ device?.testBatchId || device?.test_batch_id || '—' }}</span>
          </div>
          <div>
            <span class="text-base-content/60 block text-[11px]">BATCH CODE:</span>
            <span class="font-bold text-info">{{ rawMetrics?.batchCode || '—' }}</span>
          </div>
          <div>
            <span class="text-base-content/60 block text-[11px]">TOTAL UPLINKS:</span>
            <span class="font-bold text-success">{{ totalUplinks }} packets</span>
          </div>
        </div>

        <!-- 3 RF Metric KPI Tiles -->
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <!-- AVG_CYCLE -->
          <div class="card bg-base-200/70 border border-base-300 p-3 rounded-xl space-y-1">
            <div class="flex items-center justify-between text-base-content/70 text-xs font-semibold">
              <span class="flex items-center gap-1.5 text-info">
                <Clock class="w-3.5 h-3.5" />
                AVG_CYCLE
              </span>
              <span class="badge badge-xs badge-info font-mono">Cycle</span>
            </div>
            <div class="text-xl font-bold font-mono text-base-content mt-1">
              {{ avgCycleDisplay }}
            </div>
            <div class="text-[11px] text-base-content/60">
              Average interval between packets
            </div>
          </div>

          <!-- AVG_RSSI -->
          <div class="card bg-base-200/70 border border-base-300 p-3 rounded-xl space-y-1">
            <div class="flex items-center justify-between text-base-content/70 text-xs font-semibold">
              <span class="flex items-center gap-1.5 text-primary">
                <Radio class="w-3.5 h-3.5" />
                AVG_RSSI
              </span>
              <span class="badge badge-xs badge-primary font-mono">Signal</span>
            </div>
            <div class="text-xl font-bold font-mono text-base-content mt-1">
              {{ avgRssiDisplay }}
            </div>
            <div class="text-[11px] text-base-content/60">
              Average RF received power level
            </div>
          </div>

          <!-- AVG_SNR -->
          <div class="card bg-base-200/70 border border-base-300 p-3 rounded-xl space-y-1">
            <div class="flex items-center justify-between text-base-content/70 text-xs font-semibold">
              <span class="flex items-center gap-1.5 text-success">
                <Zap class="w-3.5 h-3.5" />
                AVG_SNR
              </span>
              <span class="badge badge-xs badge-success font-mono">S/N ratio</span>
            </div>
            <div class="text-xl font-bold font-mono text-base-content mt-1">
              {{ avgSnrDisplay }}
            </div>
            <div class="text-[11px] text-base-content/60">
              Average signal-to-noise ratio
            </div>
          </div>
        </div>

        <!-- Tabs for comparison, separate DUT/REF timelines, charts and raw data -->
        <div class="tabs tabs-boxed bg-base-200/60 p-1 rounded-xl">
          <button
            v-if="hasComparison && referenceDevices.length > 0"
            class="tab tab-sm font-bold text-xs"
            :class="{ 'tab-active !bg-primary !text-primary-content': activeTab === 'tolerance' }"
            @click="activeTab = 'tolerance'"
          >
            Golden Reference Comparison
          </button>
          <button
            class="tab tab-sm font-bold text-xs"
            :class="{ 'tab-active !bg-primary !text-primary-content': activeTab === 'timeline-dut' }"
            @click="activeTab = 'timeline-dut'"
          >
            DUT Timeline ({{ dutPackets.length }})
          </button>
          <button
            class="tab tab-sm font-bold text-xs"
            :class="{ 'tab-active !bg-primary !text-primary-content': activeTab === 'timeline-ref' }"
            @click="activeTab = 'timeline-ref'"
          >
            REF Timeline ({{ referencePackets.length }})
          </button>
          <button
            class="tab tab-sm font-bold text-xs"
            :class="{ 'tab-active !bg-primary !text-primary-content': activeTab === 'charts' }"
            @click="activeTab = 'charts'"
          >
            DUT Charts ({{ dutFieldCharts.length }})
          </button>
          <button
            class="tab tab-sm font-bold text-xs"
            :class="{ 'tab-active !bg-primary !text-primary-content': activeTab === 'variables' }"
            @click="activeTab = 'variables'"
          >
            Simulation Variables ({{ flowVariablesList.length }})
          </button>
          <button
            class="tab tab-sm font-bold text-xs"
            :class="{ 'tab-active !bg-primary !text-primary-content': activeTab === 'raw' }"
            @click="activeTab = 'raw'"
          >
            JSON Data
          </button>
        </div>

        <!-- PANEL 1: Golden Reference Comparison (Golden Reference Tolerance) -->
        <div v-show="activeTab === 'tolerance' && hasComparison && referenceDevices.length > 0" class="space-y-3">
          <div v-if="referenceDevices.length" class="space-y-2">
            <div v-for="(reference, index) in referenceDevices" :key="reference.devEui || index" class="card bg-base-200/50 border border-base-300 p-3">
              <div class="font-bold text-primary">{{ reference.name || reference.serialNumber || reference.devEui || `Reference device ${index + 1}` }}</div>
              <div class="text-xs font-mono text-base-content/70">{{ reference.serialNumber || '—' }} · {{ reference.devEui || '—' }} · {{ reference.packets?.length || 0 }} packets</div>
              <pre class="text-xs font-mono whitespace-pre-wrap break-all mt-2">{{ JSON.stringify(reference.values || {}, null, 2) }}</pre>
            </div>
          </div>
          <div v-if="comparisonData" class="space-y-3">
            <div class="flex items-center justify-between text-xs">
              <div class="text-base-content/80">
                Comparison reference device:
                <span class="font-mono font-bold text-primary">
                  {{ rawMetrics?.referenceSerialNumber || rawMetrics?.referenceDevEui || comparisonData?.ref_device || '—' }}
                </span>
              </div>
              <div
                class="badge badge-sm font-mono font-bold"
                :class="comparisonData.tolerance_pass == null ? 'badge-ghost' : comparisonData.tolerance_pass ? 'badge-success' : 'badge-error'"
              >
                Tolerance: {{ comparisonData.tolerance_pass == null ? 'NO DATA' : comparisonData.tolerance_pass ? 'PASSED (PASS)' : 'FAILED (FAIL)' }}
              </div>
            </div>

            <!-- Tolerance Comparison Table -->
            <div class="overflow-x-auto rounded-xl border border-base-300">
              <table class="table table-xs w-full">
                <thead>
                  <tr class="bg-base-200 text-xs">
                    <th>Parameter</th>
                    <th class="text-center">DUT Value</th>
                    <th class="text-center">Reference Value (Ref)</th>
                    <th class="text-center">Delta</th>
                    <th class="text-center">Reference Threshold</th>
                    <th class="text-center">Result</th>
                  </tr>
                </thead>
                <tbody class="font-mono text-xs">
                  <!-- Temperature -->
                  <tr>
                    <td class="font-bold text-base-content">Temperature (°C)</td>
                    <td class="text-center font-bold text-primary">{{ comparisonData.dut_temp != null ? `${comparisonData.dut_temp}°C` : '—' }}</td>
                    <td class="text-center font-bold text-info">{{ comparisonData.ref_temp != null ? `${comparisonData.ref_temp}°C` : '—' }}</td>
                    <td class="text-center font-bold">{{ comparisonData.temp_delta != null ? `±${comparisonData.temp_delta}°C` : '—' }}</td>
                    <td class="text-center text-base-content/60">≤ 1.0°C</td>
                    <td class="text-center">
                      <span
                        class="badge badge-xs font-bold"
                        :class="comparisonData.temp_pass == null ? 'badge-ghost' : comparisonData.temp_pass ? 'badge-success' : 'badge-error'"
                      >
                        {{ comparisonData.temp_pass == null ? '—' : comparisonData.temp_pass ? 'PASS' : 'FAIL' }}
                      </span>
                    </td>
                  </tr>

                  <!-- Humidity -->
                  <tr>
                    <td class="font-bold text-base-content">Humidity (%RH)</td>
                    <td class="text-center font-bold text-primary">{{ comparisonData.dut_hum != null ? `${comparisonData.dut_hum}%` : '—' }}</td>
                    <td class="text-center font-bold text-info">{{ comparisonData.ref_hum != null ? `${comparisonData.ref_hum}%` : '—' }}</td>
                    <td class="text-center font-bold">{{ comparisonData.hum_delta != null ? `±${comparisonData.hum_delta}%` : '—' }}</td>
                    <td class="text-center text-base-content/60">≤ 5.0%</td>
                    <td class="text-center">
                      <span
                        class="badge badge-xs font-bold"
                        :class="comparisonData.hum_pass == null ? 'badge-ghost' : comparisonData.hum_pass ? 'badge-success' : 'badge-error'"
                      >
                        {{ comparisonData.hum_pass == null ? '—' : comparisonData.hum_pass ? 'PASS' : 'FAIL' }}
                      </span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
          <div v-else-if="!referenceDevices.length" class="text-center py-6 text-xs text-base-content/50">
            No golden-reference comparison data for this device.
          </div>
        </div>

        <!-- Separate DUT and reference packet timelines -->
        <div v-for="source in (['DUT', 'REF'] as const)" :key="source" v-show="activeTab === (source === 'DUT' ? 'timeline-dut' : 'timeline-ref')" class="space-y-2">
          <div v-if="(source === 'DUT' ? dutPackets : referencePackets).length > 0" class="overflow-x-auto rounded-xl border border-base-300 max-h-[300px]">
            <table class="table table-xs w-full table-pin-rows">
              <thead>
                <tr class="bg-base-200 text-xs">
                  <th class="w-12 text-center">No.</th>
                  <th>Time (Timestamp)</th>
                  <th>Source</th>
                  <th class="text-center">FCnt</th>
                  <th class="text-center">RSSI</th>
                  <th class="text-center">SNR</th>
                  <th>Decoder data</th>
                </tr>
              </thead>
              <tbody class="font-mono text-xs">
                <tr v-for="(pkt, idx) in (source === 'DUT' ? dutTimelinePackets : referencePackets)" :key="idx" class="hover:bg-base-200/50">
                  <td class="text-center text-base-content/50">{{ idx + 1 }}</td>
                  <td class="font-bold text-base-content whitespace-nowrap">{{ formatPacketTime(pkt.timestamp || pkt.createdAt || pkt.created_at) }}</td>
                  <td>
                    <span
                      class="badge badge-xs font-bold font-mono"
                      :class="pkt.source === 'REF' ? 'badge-warning text-warning-content' : 'badge-primary text-primary-content'"
                    >
                      {{ pkt.source === 'REF' ? `REFERENCE ${pkt.referenceLabel || ''}` : 'DUT' }}
                    </span>
                  </td>
                  <td class="text-center">{{ pkt.fCnt ?? pkt.fcnt ?? pkt.f_cnt ?? '—' }}</td>
                  <td class="text-center text-primary font-bold">{{ pkt.rssi != null ? `${pkt.rssi} dBm` : '—' }}</td>
                  <td class="text-center text-success font-bold">{{ pkt.snr != null ? `${pkt.snr} dB` : '—' }}</td>
                  <td class="whitespace-pre-wrap break-all">{{ formatDecodedData(pkt.data) }}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <div v-else class="text-center py-6 text-xs text-base-content/50">
            No {{ source }} packets recorded in this test session.
          </div>
        </div>

        <!-- Numeric telemetry from DUT packets only; one chart per decoded field. -->
        <div v-show="activeTab === 'charts'" class="space-y-3">
          <div v-if="dutFieldCharts.length" class="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div v-for="chart in dutFieldCharts" :key="chart.name" class="card bg-base-200/50 border border-base-300 p-3 space-y-2 min-w-0">
              <h4 class="font-semibold text-sm text-base-content break-all">{{ chart.name }}</h4>
              <svg viewBox="0 0 360 150" class="w-full h-40" role="img" :aria-label="`Chart of ${chart.name} over time, ${chart.points.length} packets DUT`">
                <line x1="38" y1="12" x2="38" y2="124" stroke="currentColor" class="text-base-content/50" />
                <line x1="38" y1="124" x2="350" y2="124" stroke="currentColor" class="text-base-content/50" />
                <text x="34" y="15" text-anchor="end" class="fill-base-content text-[10px]">{{ chart.max }}</text>
                <text x="34" y="124" text-anchor="end" class="fill-base-content text-[10px]">{{ chart.min }}</text>
                <polyline v-if="chart.points.length > 1" :points="chart.line" fill="none" stroke="currentColor" stroke-width="2" class="text-primary" />
                <circle v-for="(point, index) in chart.points" :key="index" :cx="point.x" :cy="point.y" r="3" fill="currentColor" class="text-primary">
                  <title>{{ formatPacketTime(point.timestamp) }}: {{ point.value }}</title>
                </circle>
                <text x="38" y="143" class="fill-base-content text-[10px]">{{ formatPacketTime(chart.firstTime) }}</text>
                <text x="350" y="143" text-anchor="end" class="fill-base-content text-[10px]">{{ formatPacketTime(chart.lastTime) }}</text>
              </svg>
              <div class="text-xs text-base-content">{{ chart.points.length }} DUT packets · Latest value: {{ chart.points[chart.points.length - 1]?.value }}</div>
            </div>
          </div>
          <p v-else class="text-center py-6 text-sm text-base-content">No numeric field in DUT packets to chart.</p>
        </div>

        <!-- PANEL: Simulation Variables (Simulation Flow Variables & Metadata) -->
        <div v-show="activeTab === 'variables'" class="space-y-3">
          <div v-if="flowVariablesList.length > 0" class="overflow-x-auto rounded-xl border border-base-300">
            <table class="table table-xs w-full">
              <thead>
                <tr class="bg-base-200 text-xs">
                  <th>Variable Name</th>
                  <th class="text-center">Source Block</th>
                  <th class="text-center">Data Type</th>
                  <th class="text-right">Stored Value</th>
                </tr>
              </thead>
              <tbody class="font-mono text-xs">
                <tr v-for="(v, idx) in flowVariablesList" :key="idx" class="hover:bg-base-200/50">
                  <td class="font-bold text-primary">{{ v.name }}</td>
                  <td class="text-center">
                    <span class="badge badge-xs font-mono font-semibold badge-outline">
                      {{ v.sourceBlock || 'Flow Step' }}
                    </span>
                  </td>
                  <td class="text-center text-base-content/70">
                    {{ v.dataType || 'string' }}
                  </td>
                  <td class="text-right font-bold text-success font-mono">
                    {{ v.value != null ? v.value : '—' }}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <div v-else class="text-center py-6 text-xs text-base-content/50">
            No simulation variable information stored for this test run.
          </div>
        </div>

        <!-- PANEL 3: Raw JSON Data -->
        <div v-show="activeTab === 'raw'" class="space-y-2">
          <div class="flex items-center justify-between text-xs pb-1">
            <span class="text-base-content/60">Raw JSON data stored in traceability:</span>
            <button class="btn btn-xs btn-outline" @click="copyJson">
              Copy JSON
            </button>
          </div>
          <div class="bg-base-300/50 p-3 rounded-xl border border-base-300 font-mono text-xs overflow-auto max-h-[300px]">
            <pre>{{ formattedJson }}</pre>
          </div>
        </div>
      </div>

      <!-- 3. Modal Footer -->
      <div class="px-5 py-3 bg-base-200/60 border-t border-base-300 flex items-center justify-between">
        <div class="text-xs text-base-content/60 font-mono">
          Storage status: <span class="text-success font-semibold">Synced to Traceability</span>
        </div>
        <button class="btn btn-sm btn-ghost" @click="emit('close')">
          Close
        </button>
      </div>
    </div>
  </dialog>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import {
  Activity,
  X,
  Clock,
  Radio,
  Zap,
} from 'lucide-vue-next';
import { cyberToast } from '@/services/cyberToast';

const props = defineProps<{
  visible: boolean;
  device?: any;
}>();

const emit = defineEmits<{
  (e: 'close'): void;
}>();

const activeTab = ref<'tolerance' | 'timeline-dut' | 'timeline-ref' | 'charts' | 'variables' | 'raw'>('timeline-dut');

// Raw parsed test metrics
const rawMetrics = computed(() => {
  if (!props.device) return null;
  const raw = props.device.testRawData || props.device.test_raw_data || props.device.metadata?.testRawData;
  if (!raw) return null;
  if (typeof raw === 'string') {
    try {
      return JSON.parse(raw);
    } catch {
      return null;
    }
  }
  return raw;
});

// Simulation variables stored in Traceability
const flowVariablesList = computed(() => {
  const vars =
    [rawMetrics.value?.variables, rawMetrics.value?.flowVariables,
      rawMetrics.value?.simulationVariables, rawMetrics.value?.simulationVars,
      rawMetrics.value?.simulation_vars, props.device?.variables]
      .find((value) => value && typeof value === 'object' && Object.keys(value).length > 0) || [];

  if (Array.isArray(vars)) {
    return vars.map((v: any) => ({
      name: v.name || v.key || v.varName || 'var',
      value: v.value ?? v.val ?? v.hex ?? '',
      sourceBlock: v.sourceBlock || v.sourceType || v.source || v.functionType || 'Flow Step',
      dataType: v.dataType || v.data_type || v.type || 'string',
    }));
  }
  if (vars && typeof vars === 'object') {
    return Object.entries(vars).map(([name, val]: [string, any]) => {
      if (val && typeof val === 'object') {
        return {
          name,
          value: val.value ?? val.val ?? val.hex ?? JSON.stringify(val),
          sourceBlock: val.sourceBlock || val.sourceType || val.source || val.functionType || 'Flow Step',
          dataType: val.dataType || val.data_type || typeof (val.value ?? val),
        };
      }
      return {
        name,
        value: val,
        sourceBlock: 'Flow Step',
        dataType: typeof val,
      };
    });
  }
  return [];
});

const referenceDevices = computed<any[]>(() =>
  Array.isArray(rawMetrics.value?.referenceDevices) ? rawMetrics.value.referenceDevices : []
);

function asObject(value: any): any {
  if (!value) return null;
  if (typeof value === 'string') {
    try { return JSON.parse(value); } catch { return null; }
  }
  return typeof value === 'object' ? value : null;
}

const comparisonData = computed(() => {
  // DB thật lưu snake_case trong test_raw_data.comparison_result (có thể là JSON string).
  // Hỗ trợ cả camelCase và snake_case ở rawMetrics lẫn props.device, không lẫn REF.
  const sources = [
    rawMetrics.value?.comparisonResult,
    rawMetrics.value?.comparison_result,
    props.device?.comparisonResult,
    props.device?.comparison_result,
    props.device?.metadata?.comparisonResult,
    props.device?.metadata?.comparison_result,
  ];
  for (const s of sources) {
    const obj = asObject(s);
    if (obj && typeof obj === 'object') return obj;
  }
  return null;
});

// Only show the legacy tolerance panel when an actual comparison result exists.
const hasComparison = computed(() => {
  const result = comparisonData.value;
  return !!result && ['tolerance_pass', 'temp_pass', 'hum_pass', 'temp_delta', 'hum_delta']
    .some((key) => result[key] != null);
});
watch(hasComparison, (available) => {
  if (!available && activeTab.value === 'tolerance') activeTab.value = 'timeline-dut';
});

function formatDecodedData(data: unknown): string {
  if (data == null) return '—';
  if (typeof data === 'object' && Object.keys(data).length === 0) return '—';
  return typeof data === 'string' ? data : JSON.stringify(data, null, 2);
}

const testVerdict = computed(() => {
  const v = (props.device?.testResult || props.device?.test_result || rawMetrics.value?.itemVerdict || '').toUpperCase();
  return v || 'NONE';
});

const isPass = computed(() => testVerdict.value === 'PASS');
const isFail = computed(() => testVerdict.value === 'FAIL');

const testPerson = computed(() => {
  return props.device?.testPerson || props.device?.test_person || rawMetrics.value?.testPerson || '—';
});

const formattedTestTime = computed(() => {
  const t = props.device?.testedAt || props.device?.tested_at || rawMetrics.value?.testedAt || props.device?.createdAt;
  if (!t) return '—';
  try {
    const d = new Date(t);
    return d.toLocaleDateString('vi-VN') + ' ' + d.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
  } catch {
    return String(t);
  }
});

// RF KPIs
const avgCycleDisplay = computed(() => {
  const c = rawMetrics.value?.avgCycle ?? comparisonData.value?.avg_cycle ?? props.device?.avgCycle ?? props.device?.avg_cycle;
  if (c != null && c !== '') return `${Number(c).toFixed(1)}s`;
  return '—';
});

const avgRssiDisplay = computed(() => {
  const r = rawMetrics.value?.avgRssi ?? comparisonData.value?.avg_rssi ?? props.device?.avgRssi ?? props.device?.avg_rssi;
  if (r != null && r !== '') return `${r} dBm`;
  return '—';
});

const avgSnrDisplay = computed(() => {
  const s = rawMetrics.value?.avgSnr ?? comparisonData.value?.avg_snr ?? props.device?.avgSnr ?? props.device?.avg_snr;
  if (s != null && s !== '') return `${s} dB`;
  return '—';
});

const totalUplinks = computed(() => {
  return rawMetrics.value?.packetsReceived ?? comparisonData.value?.packets_received ?? dutPackets.value.length;
});

function asArray(value: any): any[] {
  const obj = asObject(value);
  return Array.isArray(obj) ? obj : [];
}

// Packets Timeline List — CHỈ DUT, không lẫn REF (reference_packets / referenceDevices).
const dutPackets = computed<any[]>(() => {
  const candidates = [
    rawMetrics.value?.dutPackets,
    rawMetrics.value?.dut_packets,
    comparisonData.value?.dutPackets,
    comparisonData.value?.dut_packets,
    props.device?.dutPackets,
    props.device?.dut_packets,
  ];
  for (const c of candidates) {
    const arr = asArray(c);
    if (arr.length > 0) return arr;
  }
  return [];
});

const dutFieldCharts = computed(() => {
  const samples = new Map<string, Array<{ timestamp: string; time: number; value: number }>>();
  dutPackets.value.forEach((packet, index) => {
    const raw = packet.data;
    const data = typeof raw === 'string' ? (() => { try { return JSON.parse(raw); } catch { return null; } })() : raw;
    const fields = data?.field_data && typeof data.field_data === 'object' ? data.field_data : data;
    if (!fields || typeof fields !== 'object' || Array.isArray(fields)) return;
    const timestamp = packet.timestamp || packet.createdAt || packet.created_at;
    const parsedTime = new Date(timestamp).getTime();
    const time = Number.isFinite(parsedTime) ? parsedTime : index;
    Object.entries(fields).forEach(([name, value]) => {
      const numeric = typeof value === 'number' ? value : typeof value === 'string' && value.trim() !== '' ? Number(value) : NaN;
      if (!Number.isFinite(numeric)) return;
      if (!samples.has(name)) samples.set(name, []);
      samples.get(name)!.push({ timestamp, time, value: numeric });
    });
  });
  return Array.from(samples, ([name, values]) => {
    values.sort((a, b) => a.time - b.time);
    const min = Math.min(...values.map((point) => point.value));
    const max = Math.max(...values.map((point) => point.value));
    const minTime = values[0].time;
    const maxTime = values[values.length - 1].time;
    const points = values.map((point, index) => ({
      ...point,
      x: maxTime === minTime ? 38 + (index / Math.max(1, values.length - 1)) * 312 : 38 + ((point.time - minTime) / (maxTime - minTime)) * 312,
      y: max === min ? 68 : 124 - ((point.value - min) / (max - min)) * 112,
    }));
    return { name, min, max, points, line: points.map((point) => `${point.x},${point.y}`).join(' '), firstTime: values[0].timestamp, lastTime: values[values.length - 1].timestamp };
  });
});

function newestFirst(packets: any[]) {
  return [...packets].sort((a, b) =>
    new Date(b.timestamp || b.createdAt || b.created_at || 0).getTime() -
    new Date(a.timestamp || a.createdAt || a.created_at || 0).getTime());
}

const dutTimelinePackets = computed(() => newestFirst(dutPackets.value.map((packet) => ({ ...packet, source: 'DUT' }))));
const referencePackets = computed(() => newestFirst(referenceDevices.value.length
  ? referenceDevices.value.flatMap((device: any) => (Array.isArray(device.packets) ? device.packets : []).map((packet: any) => ({ ...packet, source: 'REF', referenceLabel: device.name || device.serialNumber || device.devEui })))
  : Array.isArray(rawMetrics.value?.referencePackets)
    ? rawMetrics.value.referencePackets.map((packet: any) => ({ ...packet, source: 'REF' }))
    : Array.isArray(comparisonData.value?.reference_packets)
      ? comparisonData.value.reference_packets.map((packet: any) => ({ ...packet, source: 'REF' }))
      : []));

function formatPacketTime(t: any): string {
  if (!t) return '—';
  try {
    const d = new Date(t);
    return (
      d.toLocaleDateString('vi-VN') +
      ' ' +
      d.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', second: '2-digit' }) +
      '.' +
      String(d.getMilliseconds()).padStart(3, '0')
    );
  } catch {
    return String(t);
  }
}

// JSON Formatting & Copy
const formattedJson = computed(() => {
  return JSON.stringify(props.device?.testRawData || props.device?.test_raw_data || props.device || {}, null, 2);
});

async function copyJson() {
  try {
    await navigator.clipboard.writeText(formattedJson.value);
    cyberToast.success('JSON copied to clipboard');
  } catch {
    cyberToast.error('Could not copy JSON');
  }
}
</script>
