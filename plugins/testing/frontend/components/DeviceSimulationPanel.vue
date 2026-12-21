<template>
  <div class="simulation-create-view space-y-4">
    <!-- Header: Unified Simulation Flow & Auto Check -->
    <div class="card bg-base-200 border border-base-content/10 rounded-box shadow-sm p-4">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div class="flex items-center gap-3">
          <div class="w-9 h-9 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center text-primary">
            <Cpu class="w-5 h-5" />
          </div>
          <div>
            <div class="flex items-center gap-2">
              <h2 class="text-sm font-bold tracking-wide uppercase text-base-content">
                CREATE SIMULATION FLOW
              </h2>
            </div>
          </div>
        </div>

        <div class="flex items-center gap-2">
          <button
            type="button"
            class="btn btn-sm btn-ghost gap-1.5"
            @click="handleNavigation('list-flow-simulation')"
          >
            <List class="w-3.5 h-3.5" />
            <span>Flow List</span>
          </button>

          <button
            type="button"
            class="btn btn-sm btn-ghost gap-1"
            @click="handleResetFormWithConfirm"
          >
            <RotateCcw class="w-3.5 h-3.5" />
            Reset
          </button>

          <button
            type="button"
            class="btn btn-sm btn-primary gap-1.5 shadow-sm"
            :disabled="savingProfile"
            @click="saveSimulationProfile"
          >
            <span v-if="savingProfile" class="loading loading-spinner loading-xs"></span>
            <Save v-else class="w-3.5 h-3.5" />
            Save Unified Profile
          </button>
        </div>
      </div>
    </div>

    <!-- Edit profile banner from Flow Simulation List -->
    <div
      v-if="editingFlowId"
      class="p-3 bg-info/15 border border-info/40 rounded-xl flex items-center justify-between flex-wrap gap-2 shadow-sm"
    >
      <div class="flex items-center gap-2">
        <Edit3 class="w-4 h-4 text-info flex-shrink-0" />
        <span class="text-xs font-semibold text-base-content">
          Editing profile: <b class="font-mono text-info">{{ editingFlowId }}</b> — {{ profileForm.name || 'Untitled' }}
        </span>
      </div>
      <button
        type="button"
        class="btn btn-xs btn-outline btn-neutral"
        @click="handleCancelEditWithConfirm"
      >
        Create New Profile
      </button>
    </div>

    <!-- Section 1: Configure Device Under Test (DUT) -->
    <div class="card bg-base-200 border border-base-content/10 rounded-box shadow-sm p-4 space-y-3">
      <div class="flex items-center justify-between border-b border-base-content/10 pb-2">
        <div class="flex items-center gap-2">
          <span class="badge badge-sm badge-accent font-mono font-bold">1. DEVICE UNDER TEST (DUT)</span>
        </div>
        <div v-if="dutFields.length > 0" class="badge badge-sm badge-success font-mono font-bold">
          {{ dutFields.length }} decoded fields
        </div>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
        <!-- Profile Name -->
        <div class="form-control lg:col-span-2">
          <label class="label py-1">
            <span class="label-text text-xs font-semibold">PROFILE_NAME</span>
          </label>
          <input
            v-model="profileForm.name"
            type="text"
            class="input input-bordered input-sm w-full text-xs"
            placeholder=""
          />
        </div>

        <!-- ITEM_CODE & FW_VERSION -->
        <div class="col-span-1 sm:col-span-2 lg:col-span-2">
          <ItemCodeFwInput
            v-model:model-item-code="profileForm.itemCode"
            v-model:model-fw-version="profileForm.fwVersion"
            item-label="ITEM CODE DUT *"
            fw-label="FW DUT *"
            size="sm"
            @change="onDutInputChanged"
          />
        </div>

        <!-- Sensor connectivity -->
        <div class="form-control">
          <label class="label py-1">
            <span class="label-text text-xs font-semibold">CONNECTIVITY</span>
          </label>
          <select
            v-model="profileForm.sensorConnectivity"
            class="select select-bordered select-sm w-full text-xs font-medium"
          >
            <option value="LoRaWAN">LoRaWAN</option>
            <option value="Sigfox">Sigfox</option>
          </select>
        </div>

        <!-- SIMU ID -->
        <div class="form-control">
          <label class="label py-1 flex items-center justify-between">
            <span class="label-text text-xs font-semibold">SIMU ID</span>
          </label>
          <input
            :value="generatedSimuId"
            type="text"
            readonly
            disabled
            class="input input-bordered input-sm w-full font-mono text-xs text-primary font-bold bg-base-300/60 cursor-not-allowed"
            placeholder=""
          />
        </div>
      </div>

      <!-- Action to fetch field data for DUT -->
      <div class="flex items-center justify-between pt-1 flex-wrap gap-2">
        <button
          type="button"
          class="btn btn-sm btn-primary gap-1.5"
          :disabled="loadingDutFields || (!profileForm.itemCode.trim() && !profileForm.fwVersion.trim())"
          @click="fetchDutFields"
        >
          <span v-if="loadingDutFields" class="loading loading-spinner loading-xs"></span>
          <RefreshCw v-else class="w-3.5 h-3.5" />
          <span>{{ loadingDutFields ? 'Loading field data...' : 'Fetch Field Data from Decoder' }}</span>
        </button>

        <p v-if="dutFieldsError" class="text-error text-xs font-semibold bg-error/10 px-2.5 py-1 rounded">
          {{ dutFieldsError }}
        </p>

        <!-- Preview chips for decoded fields -->
        <div v-if="dutFields.length > 0" class="flex flex-wrap gap-1 items-center">
          <span class="text-[11px] text-base-content/60 font-semibold mr-1">Fields:</span>
          <span
            v-for="f in dutFields.slice(0, 8)"
            :key="f.name"
            class="badge badge-xs badge-outline font-mono text-[10px]"
          >
            {{ f.name }}<span v-if="f.unit" class="text-primary ml-0.5">({{ f.unit }})</span>
          </span>
          <span v-if="dutFields.length > 8" class="badge badge-xs badge-neutral font-mono text-[9px]">
            +{{ dutFields.length - 8 }} more
          </span>
        </div>
      </div>
    </div>

    <!-- Section 2: Configure Reference / Simulator Devices -->
    <div class="card bg-base-200 border border-base-content/10 rounded-box shadow-sm p-4 space-y-3">
      <div class="flex items-center justify-between border-b border-base-content/10 pb-2">
        <div class="flex items-center gap-2">
          <span class="badge badge-sm badge-warning font-mono font-bold">REF / SIMULATOR DEVICE</span>
          <span class="text-xs text-base-content/70">Declare reference / simulated devices</span>
        </div>
        <button
          type="button"
          class="btn btn-sm btn-primary gap-1.5"
          @click="addReferenceDevice"
        >
          <Plus class="w-4 h-4" />
          <span>Add Device</span>
        </button>
      </div>

      <!-- Reference Devices list -->
      <div v-if="referenceDevices.length === 0" class="p-3 bg-base-100/60 rounded-lg border border-dashed border-base-300 text-center text-xs text-base-content/50 italic">
        No reference / simulated devices yet.
      </div>

      <div v-else class="space-y-2">
        <div
          v-for="(refDev, idx) in referenceDevices"
          :key="refDev.id"
          class="p-3 bg-base-100 rounded-lg border border-base-300 space-y-2"
        >
          <div class="flex items-center justify-between">
            <span class="text-xs font-bold text-warning flex items-center gap-1.5 font-mono">
              ⭐ REFERENCE / SIMULATOR DEVICE #{{ idx + 1 }}
            </span>
            <div class="flex items-center gap-2">
              <span v-if="refDev.fields?.length" class="badge badge-xs badge-success font-mono">
                {{ refDev.fields.length }} fields
              </span>
              <button
                type="button"
                class="btn btn-xs btn-ghost text-error"
                @click="removeReferenceDevice(idx)"
              >
                <Trash2 class="w-3 h-3 mr-0.5" />
                Remove
              </button>
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-4 gap-2">
            <div class="form-control">
              <label class="label py-0.5">
                <span class="label-text text-[11px] font-semibold">REFERENCE_NAME</span>
              </label>
              <input
                v-model="refDev.reference_name"
                type="text"
                class="input input-bordered input-xs w-full text-xs"
                placeholder=""
              />
            </div>
            <div class="sm:col-span-2">
              <ItemCodeFwInput
                v-model:model-item-code="refDev.item_code"
                v-model:model-fw-version="refDev.fw_version"
                item-label="ITEM CODE Reference"
                fw-label="FW Reference"
                size="xs"
                @change="onRefInputChanged(refDev)"
              />
            </div>
            <div class="form-control flex justify-end pb-0.5">
              <button
                type="button"
                class="btn btn-sm btn-primary w-full gap-1.5"
                :disabled="refDev.loading || (!refDev.item_code.trim() && !refDev.fw_version.trim())"
                @click="fetchRefDeviceFields(refDev)"
              >
                <span v-if="refDev.loading" class="loading loading-spinner loading-xs"></span>
                <span v-else>{{ refDev.fields && refDev.fields.length > 0 ? `${refDev.fields.length} fields` : 'Fetch Field Data' }}</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Simulator Device (optional) -->
      <div class="p-3 bg-base-100/60 rounded-lg border border-base-300">
        <div class="flex items-center justify-between pb-1 mb-1">
          <label class="label cursor-pointer gap-2 p-0">
            <input
              v-model="simulatorEnabled"
              type="checkbox"
              class="checkbox checkbox-xs checkbox-primary"
            />
            <span class="text-xs font-semibold text-base-content/80">Configure Simulator Device</span>
          </label>
          <span class="text-[11px] text-base-content/50 italic">Can be left blank or share a physical device with REF</span>
        </div>

        <div v-if="simulatorEnabled" class="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2">
          <div class="form-control">
            <label class="label py-0.5">
              <span class="label-text text-[11px] font-semibold">Simulator Device Name</span>
            </label>
            <input
              v-model="simulatorForm.name"
              type="text"
              class="input input-bordered input-xs w-full text-xs"
              placeholder=""
            />
          </div>
          <div class="form-control">
            <label class="label py-0.5 flex items-center justify-between">
              <span class="label-text text-[11px] font-semibold">ITEM CODE Simulator</span>
              <span v-if="simulatorForm.fields.length > 0" class="badge badge-xs badge-info font-mono text-[9px]">
                {{ simulatorForm.fields.length }} fields
              </span>
            </label>
            <input
              v-model="simulatorForm.item_code"
              type="text"
              class="input input-bordered input-xs w-full font-mono text-xs uppercase"
              placeholder=""
              @input="onSimulatorInputChanged"
            />
          </div>
          <div class="form-control">
            <label class="label py-0.5">
              <span class="label-text text-[11px] font-semibold">DevEUI / Network ID</span>
            </label>
            <input
              v-model="simulatorForm.dev_eui"
              type="text"
              class="input input-bordered input-xs w-full font-mono text-xs uppercase"
              placeholder=""
            />
          </div>
        </div>
      </div>
    </div>

    <!-- Section 3: Function Blocks Flow (Flow Simulation) -->
    <div class="space-y-2">
      <SimulationFlowBuilder
        v-model="flowBlocks"
        :devices="allSimulationDeviceItems"
        :reference-devices="referenceDevices"
        :dut-name="profileForm.name || profileForm.itemCode || 'DUT'"
        :dut-fields="dutFields"
      />
    </div>

    <!-- Section 4: Auto Check Criteria (merged with Simulation Flow) -->
    <div class="card bg-base-200 border border-base-content/10 rounded-box shadow-sm p-4 space-y-3">
      <div class="flex items-center justify-between border-b border-base-content/10 pb-2">
        <div class="flex items-center gap-2">
          <span class="badge badge-sm badge-success font-mono font-bold">AUTO CHECK</span>
        </div>
        <div class="flex items-center gap-2">
          <button
            type="button"
            class="btn btn-sm btn-primary gap-1.5"
            @click="() => addDutRule()"
          >
            <Plus class="w-4 h-4" />
            <span>Add Rule</span>
          </button>
          <button
            v-if="referenceDevices.length > 0"
            type="button"
            class="btn btn-sm btn-primary gap-1.5"
            @click="() => addComparisonRule()"
          >
            <Plus class="w-4 h-4" />
            <span>Add Reference Comparison</span>
          </button>
        </div>
      </div>

      <!-- Variables available in Flow Simulation -->
      <div class="p-3 bg-base-100 rounded-xl border border-primary/20 space-y-2">
        <div class="flex items-center justify-between flex-wrap gap-2">
          <div class="flex items-center gap-2">
            <Variable class="w-4 h-4 text-primary" />
            <span class="text-xs font-bold uppercase tracking-wide text-primary">
              VARIABLE IN FLOW SIMULATION
            </span>
            <span class="badge badge-xs badge-primary font-mono font-bold">
              {{ simulationVariables.length }} VARIABLES
            </span>
          </div>
        </div>

        <!-- No-variable state -->
        <div
          v-if="simulationVariables.length === 0"
          class="p-2.5 bg-base-200/50 rounded-lg border border-dashed border-base-300 text-xs text-base-content/60 flex items-center gap-2"
        >
          <Info class="w-4 h-4 text-info shrink-0" />
          <span>No variables in the flow yet.</span>
        </div>

        <!-- Variables as chips / cards -->
        <div v-else class="flex flex-wrap gap-1.5">
          <div
            v-for="v in simulationVariables"
            :key="v.name"
            class="group inline-flex items-center gap-1.5 px-2.5 py-1 bg-base-200/90 hover:bg-primary/10 border border-base-300 hover:border-primary/50 rounded-lg transition-all text-xs cursor-pointer shadow-xs"
            title="Click to quickly add an Auto Check rule for this variable"
            @click="addRuleForVariable(v.name)"
          >
            <span class="badge badge-xs font-mono font-bold" :class="getVariableBadgeClass(v.sourceType)">
              {{ v.sourceType.toUpperCase() }}
            </span>
            <span class="font-mono font-bold text-primary group-hover:underline">
              {{ v.name }}
            </span>
            <span class="text-[11px] text-base-content/60">
              ({{ v.details }})
            </span>
            <span class="badge badge-ghost badge-xs text-[10px] text-base-content/50 font-mono">
              {{ v.sourceBlock }}
            </span>
            <Plus class="w-3 h-3 text-primary opacity-0 group-hover:opacity-100 transition-opacity" />
          </div>
        </div>
      </div>

      <!-- Validation Rules (DUT, REF & Simulation Variables) -->
      <div class="space-y-2">
        <h4 class="text-xs font-bold uppercase tracking-wide text-base-content/70">
          Evaluation Rules
        </h4>

        <div v-if="dutRules.length === 0" class="p-3 bg-base-100/60 rounded-lg border border-dashed border-base-300 text-center text-xs text-base-content/50 italic">
          No Auto Check rules yet. Click "+ Add Rule" or a simulation variable above to create one.
        </div>

        <div
          v-for="(rule, rIdx) in dutRules"
          :key="rIdx"
          class="p-3 bg-base-100 rounded-lg border border-base-300 space-y-2"
        >
          <div class="flex items-center justify-between border-b border-base-200 pb-1.5">
            <span class="text-xs font-mono font-bold text-primary">#{{ rIdx + 1 }} {{ rule.function_name }}</span>
            <button
              type="button"
              class="btn btn-xs btn-ghost text-error"
              @click="dutRules.splice(rIdx, 1)"
            >
              <Trash2 class="w-3 h-3" />
            </button>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-4 gap-2">
            <!-- Check Function Type -->
            <div class="form-control">
              <label class="label py-0.5">
                <span class="label-text text-[11px] font-semibold">FUNCTION_NAME</span>
              </label>
              <select
                v-model="rule.function_name"
                class="select select-bordered select-xs w-full font-sans text-xs"
              >
                <option value="CHECKVALUE">CHECKVALUE (Min &lt;= Value &lt;= Max)</option>
                <option value="CHECKCOUNT">CHECKCOUNT (Check packet count)</option>
                <option value="MEASUREMENT_WINDOW">MEASUREMENT_WINDOW (Counter_End - Counter_Start)</option>
                <option value="AVERAGE">AVERAGE (Standalone average function)</option>
              </select>
            </div>

            <!-- Parameter Field / Simulation Variable -->
            <div class="form-control">
              <label class="label py-0.5 flex justify-between">
                <span class="label-text text-[11px] font-semibold">PARAMETER_NAME</span>
                <span v-if="rule.parameter_name" class="text-[10px] text-primary cursor-pointer hover:underline" @click="rule.parameter_name = ''">Remove</span>
              </label>
              <input
                v-model="rule.parameter_name"
                :list="'param-datalist-' + rIdx"
                type="text"
                class="input input-bordered input-xs w-full font-mono text-xs text-primary font-semibold"
                placeholder=""
              />
              <datalist :id="'param-datalist-' + rIdx">
                <!-- 1. Simulation Variable Flow -->
                <option v-for="v in simulationVariables" :key="'var-' + v.name" :value="v.name">
                  [Simulation Variable] {{ v.name }} - {{ v.details }}
                </option>
                <!-- 2. DUT Fields (decoder fields plus DUT RSSI, SNR, FCnt, FREQ when fetched) -->
                <option v-for="f in dutFieldNames" :key="'dut-' + f" :value="f">
                  [DUT Field] {{ f }}
                </option>
                <!-- 3. Reference Device Fields (decoder fields plus REF RSSI, SNR, FCnt, FREQ when fetched) -->
                <option v-for="rf in allRefFields" :key="'ref-' + rf.label" :value="rf.fieldName">
                  [{{ rf.refName }}] {{ rf.fieldName }}
                </option>
              </datalist>

              <!-- Mini source tag below input -->
              <div v-if="rule.parameter_name" class="flex items-center gap-1 mt-0.5">
                <span
                  v-if="isSimulationVar(rule.parameter_name)"
                  class="badge badge-xs badge-info font-mono text-[9px] gap-0.5"
                >
                  <Variable class="w-2.5 h-2.5" />
                  Simulation Variable
                </span>
                <span
                  v-else-if="isDutField(rule.parameter_name)"
                  class="badge badge-xs badge-accent font-mono text-[9px] gap-0.5"
                >
                  <Cpu class="w-2.5 h-2.5" />
                  DUT Field
                </span>
                <span
                  v-else-if="isRefField(rule.parameter_name)"
                  class="badge badge-xs badge-warning font-mono text-[9px] gap-0.5"
                >
                  <Cpu class="w-2.5 h-2.5" />
                  REF Field
                </span>
                <span
                  v-else
                  class="badge badge-xs badge-ghost font-mono text-[9px]"
                >
                  Custom
                </span>
              </div>
            </div>

            <!-- Fields by function type -->
            <template v-if="rule.function_name === 'CHECKVALUE'">
              <div class="form-control">
                <label class="label py-0.5">
                  <span class="label-text text-[11px] font-semibold">LOW_THRESHOLD</span>
                </label>
                <input
                  v-model.number="rule.low_threshold"
                  type="number"
                  step="any"
                  class="input input-bordered input-xs w-full font-mono text-xs"
                  placeholder=""
                />
              </div>
              <div class="form-control">
                <label class="label py-0.5">
                  <span class="label-text text-[11px] font-semibold">HIGH_THRESHOLD</span>
                </label>
                <input
                  v-model.number="rule.high_threshold"
                  type="number"
                  step="any"
                  class="input input-bordered input-xs w-full font-mono text-xs"
                  placeholder=""
                />
              </div>
            </template>

            <template v-else-if="rule.function_name === 'MEASUREMENT_WINDOW'">
              <div class="form-control">
                <label class="label py-0.5">
                  <span class="label-text text-[11px] font-semibold">WINDOW_ID</span>
                </label>
                <input
                  v-model="rule.measurement_window_id"
                  type="text"
                  list="autocheck-flow-windows"
                  class="input input-bordered input-xs w-full font-mono text-xs uppercase"
                  placeholder=""
                  @input="onAutoCheckWindowInput(rule)"
                />
              </div>
              <div class="form-control">
                <label class="label py-0.5">
                  <span class="label-text text-[11px] font-semibold">MIN_COUNT</span>
                </label>
                <input
                  v-model.number="rule.min_count"
                  type="number"
                  min="1"
                  class="input input-bordered input-xs w-full font-mono text-xs"
                  placeholder=""
                />
              </div>
            </template>

            <template v-else-if="rule.function_name === 'AVERAGE'">
              <div class="form-control">
                <label class="label py-0.5">
                  <span class="label-text text-[11px] font-semibold">AVERAGE_MODE</span>
                </label>
                <select
                  v-model="rule.average_mode"
                  class="select select-bordered select-xs w-full font-sans text-xs"
                >
                  <option value="MEASUREMENT_WINDOW">MEASUREMENT_WINDOW</option>
                  <option value="SAMPLE_COUNT">SAMPLE_COUNT</option>
                  <option value="TIME_WINDOW">TIME_WINDOW</option>
                </select>
              </div>
              <div class="form-control">
                <label class="label py-0.5">
                  <span class="label-text text-[11px] font-semibold">SAMPLE_COUNT / WINDOW_ID</span>
                </label>
                <input
                  v-if="rule.average_mode === 'SAMPLE_COUNT'"
                  v-model.number="rule.sample_count"
                  type="number"
                  min="1"
                  class="input input-bordered input-xs w-full font-mono text-xs"
                  placeholder=""
                />
                <input
                  v-else
                  v-model="rule.measurement_window_id"
                  type="text"
                  list="autocheck-flow-windows"
                  class="input input-bordered input-xs w-full font-mono text-xs uppercase"
                  placeholder="Window ID..."
                  @input="onAutoCheckWindowInput(rule)"
                />
              </div>
            </template>

            <template v-else>
              <div class="form-control">
                <label class="label py-0.5">
                  <span class="label-text text-[11px] font-semibold">MIN_COUNT</span>
                </label>
                <input
                  v-model.number="rule.min_count"
                  type="number"
                  min="1"
                  class="input input-bordered input-xs w-full font-mono text-xs"
                  placeholder=""
                />
              </div>
              <div class="form-control">
                <label class="label py-0.5">
                  <span class="label-text text-[11px] font-semibold">MAX_COUNT</span>
                </label>
                <input
                  v-model.number="rule.max_count"
                  type="number"
                  min="1"
                  class="input input-bordered input-xs w-full font-mono text-xs"
                  placeholder=""
                />
              </div>
            </template>
          </div>
        </div>

        <datalist id="autocheck-flow-windows">
          <option
            v-for="w in availableFlowWindows"
            :key="w.windowId"
            :value="w.windowId"
          >
            {{ w.windowId }} ({{ w.targetDevice }} · {{ w.metric || 'Measurement' }})
          </option>
        </datalist>
      </div>

      <!-- DUT vs Reference Device Tolerance Comparisons -->
      <div v-if="referenceDevices.length > 0" class="space-y-2 pt-2 border-t border-base-200">
        <h4 class="text-xs font-bold uppercase tracking-wide text-warning">
          Reference Comparison
        </h4>

        <div v-if="comparisons.length === 0" class="p-3 bg-base-100/60 rounded-lg border border-dashed border-base-300 text-center text-xs text-base-content/50 italic">
          No reference comparison rules yet. Click "+ Add Reference Comparison" to set one up.
        </div>

        <div
          v-for="(comp, cIdx) in comparisons"
          :key="cIdx"
          class="p-2.5 bg-base-100 rounded-lg border border-base-300 grid grid-cols-1 sm:grid-cols-4 gap-2 items-center"
        >
          <div class="form-control">
            <label class="label py-0.5">
              <span class="label-text text-[11px] font-semibold">DUT_FIELD</span>
            </label>
            <input
              v-model="comp.dut_field"
              :list="'comp-dut-list-' + cIdx"
              type="text"
              class="input input-bordered input-xs w-full font-mono text-xs text-accent font-semibold"
              placeholder=""
            />
            <datalist :id="'comp-dut-list-' + cIdx">
              <option v-for="f in dutFieldNames" :key="'dut-comp-' + f" :value="f">
                [DUT Field] {{ f }}
              </option>
              <option v-for="v in simulationVariables" :key="'var-comp-' + v.name" :value="v.name">
                [Simulation Variable] {{ v.name }} - {{ v.details }}
              </option>
            </datalist>
          </div>
          <div class="form-control">
            <label class="label py-0.5">
              <span class="label-text text-[11px] font-semibold">REFERENCE_FIELD</span>
            </label>
            <input
              v-model="comp.reference_field"
              :list="'comp-ref-list-' + cIdx"
              type="text"
              class="input input-bordered input-xs w-full font-mono text-xs text-warning font-semibold"
              placeholder=""
            />
            <datalist :id="'comp-ref-list-' + cIdx">
              <option v-for="rf in allRefFields" :key="'ref-comp-' + rf.label" :value="rf.fieldName">
                [{{ rf.refName }}] {{ rf.fieldName }}
              </option>
              <option v-for="v in simulationVariables" :key="'var-ref-comp-' + v.name" :value="v.name">
                [Simulation Variable] {{ v.name }} - {{ v.details }}
              </option>
            </datalist>
          </div>
          <div class="form-control">
            <label class="label py-0.5">
              <span class="label-text text-[11px] font-semibold">TOLERANCE</span>
            </label>
            <input
              v-model.number="comp.tolerance"
              type="number"
              step="any"
              class="input input-bordered input-xs w-full font-mono text-xs"
              placeholder=""
            />
          </div>
          <div class="flex justify-end pt-4">
            <button
              type="button"
              class="btn btn-xs btn-ghost text-error"
              @click="comparisons.splice(cIdx, 1)"
            >
              <Trash2 class="w-3.5 h-3.5 mr-1" />
              Remove
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Unsaved-changes confirmation modal -->
    <dialog class="modal" :class="{ 'modal-open': showUnsavedModal }">
      <div class="modal-box max-w-md bg-base-100 border border-base-content/10 shadow-2xl rounded-2xl p-6">
        <div class="flex items-center gap-3 text-warning pb-3 border-b border-base-content/10">
          <div class="w-10 h-10 rounded-xl bg-warning/15 border border-warning/30 flex items-center justify-center text-warning text-lg shrink-0">
            ⚠️
          </div>
          <div>
            <h3 class="font-bold text-base text-base-content">Unsaved changes warning</h3>
            <p class="text-xs text-base-content/60">Your test profile has unsaved changes!</p>
          </div>
        </div>

        <p class="py-4 text-xs text-base-content/80 leading-relaxed">
          You have unsaved profile configuration data (Flow blocks, device parameters). If you leave or refresh without saving, your changes will be lost permanently.
        </p>

        <div class="modal-action flex items-center justify-end gap-2 pt-2 border-t border-base-content/10">
          <button
            type="button"
            class="btn btn-sm btn-ghost font-semibold text-xs"
            @click="cancelLeave"
          >
            Keep editing
          </button>
          <button
            type="button"
            class="btn btn-sm btn-error font-bold text-xs gap-1 shadow-sm"
            @click="confirmLeave"
          >
            <span>Discard &amp; Leave</span>
          </button>
        </div>
      </div>
      <form method="dialog" class="modal-backdrop">
        <button type="button" @click="cancelLeave">Close</button>
      </form>
    </dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, watch, onMounted } from 'vue';
import {
  Cpu,
  RotateCcw,
  Save,
  List,
  RefreshCw,
  Plus,
  Trash2,
  Variable,
  Info,
  Edit3,
} from 'lucide-vue-next';
import { httpClient } from '@/api/client';
import { cyberToast } from '@/services/cyberToast';
import SimulationFlowBuilder, {
  type FlowBlock,
  type SimulationDeviceItem,
} from './SimulationFlowBuilder.vue';
import ItemCodeFwInput from './ItemCodeFwInput.vue';

const props = defineProps<{
  editFlowData?: any;
}>();

const emit = defineEmits<{
  (e: 'packet-emitted', packet: any): void;
  (e: 'switch-tab', tab: string, payload?: any): void;
  (e: 'clear-edit-flow'): void;
}>();

const editingFlowId = ref<string>('');

// DUT Form state
const profileForm = reactive({
  name: '',
  sensorConnectivity: 'LoRaWAN',
  skuSuffix: '',
  fwVersion: '',
  itemCode: '',
});

// Sku prefix reacts to sensor connectivity
const skuPrefix = computed(() => {
  return profileForm.sensorConnectivity === 'Sigfox' ? 'WSSFC-' : 'WSLRW-';
});

const fullSku = computed(() => {
  const suffix = profileForm.skuSuffix.trim();
  return suffix ? `${skuPrefix.value}${suffix}` : '';
});

// SIMU ID auto-generated from ITEM_CODE and FW, or preserved when editing
const generatedSimuId = computed(() => {
  if (editingFlowId.value) return editingFlowId.value;
  const item = profileForm.itemCode.trim();
  const fw = profileForm.fwVersion.trim();
  if (!item && !fw) return '';
  if (item && fw) return `SIMU-${item}-${fw}`;
  if (item) return `SIMU-${item}`;
  return `SIMU-${fw}`;
});

// DUT Fields State
const dutFields = ref<Array<{ name: string; label: string; unit?: string }>>([]);
const loadingDutFields = ref(false);
const dutFieldsError = ref('');

async function fetchDutFields() {
  const itemCode = profileForm.itemCode.trim();
  const fwVersion = profileForm.fwVersion.trim();
  if (!itemCode && !fwVersion) return;

  loadingDutFields.value = true;
  dutFieldsError.value = '';
  try {
    const res: any = await httpClient.get('/plugins/testing/autocheck/fields', {
      params: {
        itemCode,
        fwVersion,
        longFw: fwVersion,
      },
    });
    const payload = res?.data?.fields !== undefined ? res.data : (res?.fields !== undefined ? res : res?.data || {});
    let fields: Array<{ name: string; label: string; unit?: string }> = payload.fields ?? payload.data?.fields ?? [];
    if (Array.isArray(fields) && fields.length > 0) {
      const standardMetrics = [
        { name: 'RSSI', label: 'RSSI (Signal strength dBm)', unit: 'dBm' },
        { name: 'SNR', label: 'SNR (Signal-to-noise ratio dB)', unit: 'dB' },
        { name: 'FCNT', label: 'FCnt (Uplink packet counter)' },
        { name: 'FREQ', label: 'FREQ (Radio frequency MHz)', unit: 'MHz' },
      ];
      for (const sm of standardMetrics) {
        if (!fields.some((f: any) => (f.name || f).toUpperCase() === sm.name)) {
          fields.push(sm);
        }
      }
      dutFields.value = fields;
      cyberToast.success(`Loaded ${fields.length} fields (including decoder, RSSI, SNR, FCnt, FREQ) for DUT`);
    } else {
      dutFields.value = [];
    }
  } catch (err: any) {
    dutFieldsError.value = 'Could not fetch field data for DUT from decoder';
  } finally {
    loadingDutFields.value = false;
  }
}

let dutFetchTimeout: any = null;
function onDutInputChanged() {
  clearTimeout(dutFetchTimeout);
  if (profileForm.itemCode.trim() && profileForm.fwVersion.trim()) {
    dutFetchTimeout = setTimeout(() => {
      fetchDutFields();
    }, 600);
  }
}

// Reference Devices State (Multi-reference support)
export interface ReferenceDeviceFormItem {
  id: string;
  reference_name: string;
  item_code: string;
  fw_version: string;
  fields?: Array<{ name: string; label?: string; unit?: string }>;
  loading?: boolean;
}

const referenceDevices = ref<ReferenceDeviceFormItem[]>([]);

function addReferenceDevice() {
  referenceDevices.value.push({
    id: `ref-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
    reference_name: `Reference Device ${referenceDevices.value.length + 1}`,
    item_code: '',
    fw_version: '',
    fields: [],
    loading: false,
  });
}

function removeReferenceDevice(index: number) {
  referenceDevices.value.splice(index, 1);
}

async function fetchRefDeviceFields(refDev: ReferenceDeviceFormItem) {
  const code = refDev.item_code.trim();
  const fw = refDev.fw_version.trim();
  if (!code && !fw) return;

  refDev.loading = true;
  try {
    const res: any = await httpClient.get('/plugins/testing/autocheck/fields', {
      params: { itemCode: code, fwVersion: fw, longFw: fw },
    });
    const payload = res?.data?.fields !== undefined ? res.data : (res?.fields !== undefined ? res : res?.data || {});
    let fields: Array<{ name: string; label?: string; unit?: string }> = payload.fields ?? payload.data?.fields ?? [];
    if (Array.isArray(fields) && fields.length > 0) {
      const standardMetrics = [
        { name: 'RSSI', label: 'RSSI (Signal strength dBm)', unit: 'dBm' },
        { name: 'SNR', label: 'SNR (Signal-to-noise ratio dB)', unit: 'dB' },
        { name: 'FCNT', label: 'FCnt (Uplink packet counter)' },
        { name: 'FREQ', label: 'FREQ (Radio frequency MHz)', unit: 'MHz' },
      ];
      for (const sm of standardMetrics) {
        if (!fields.some((f: any) => (f.name || f).toUpperCase() === sm.name)) {
          fields.push(sm);
        }
      }
      refDev.fields = fields;
      cyberToast.success(`Loaded ${fields.length} fields (including decoder, RSSI, SNR, FCnt, FREQ) for ${refDev.reference_name || 'reference device'}`);
    } else {
      refDev.fields = [];
    }
  } catch {
    cyberToast.warning(`No decoder found for reference device ${code}`);
  } finally {
    refDev.loading = false;
  }
}

const refFetchTimeouts = new Map<string, any>();
function onRefInputChanged(refDev: ReferenceDeviceFormItem) {
  if (refFetchTimeouts.has(refDev.id)) {
    clearTimeout(refFetchTimeouts.get(refDev.id));
  }
  if (refDev.item_code.trim()) {
    const t = setTimeout(() => {
      fetchRefDeviceFields(refDev);
    }, 600);
    refFetchTimeouts.set(refDev.id, t);
  }
}

// Simulator Device State
const simulatorEnabled = ref(false);
const simulatorForm = reactive({
  name: '',
  item_code: '',
  fw_version: '',
  dev_eui: '',
  fields: [] as Array<{ name: string; label?: string; unit?: string }>,
  loading: false,
});

let simuFetchTimeout: any = null;
function onSimulatorInputChanged() {
  clearTimeout(simuFetchTimeout);
  if (simulatorForm.item_code.trim()) {
    simuFetchTimeout = setTimeout(() => {
      fetchSimulatorFields();
    }, 600);
  }
}

async function fetchSimulatorFields() {
  const code = simulatorForm.item_code.trim();
  const fw = simulatorForm.fw_version.trim();
  if (!code && !fw) return;

  simulatorForm.loading = true;
  try {
    const res: any = await httpClient.get('/plugins/testing/autocheck/fields', {
      params: { itemCode: code, fwVersion: fw, longFw: fw },
    });
    const payload = res?.data?.fields !== undefined ? res.data : (res?.fields !== undefined ? res : res?.data || {});
    let fields: Array<{ name: string; label?: string; unit?: string }> = payload.fields ?? payload.data?.fields ?? [];
    const standardMetrics = [
      { name: 'RSSI', label: 'RSSI (Signal strength dBm)', unit: 'dBm' },
      { name: 'SNR', label: 'SNR (Signal-to-noise ratio dB)', unit: 'dB' },
      { name: 'FCNT', label: 'FCnt (Uplink packet counter)' },
      { name: 'FREQ', label: 'FREQ (Radio frequency MHz)', unit: 'MHz' },
    ];
    const merged = Array.isArray(fields) ? [...fields] : [];
    for (const sm of standardMetrics) {
      if (!merged.some((f: any) => (f.name || f).toUpperCase() === sm.name)) {
        merged.push(sm);
      }
    }
    simulatorForm.fields = merged;
    cyberToast.success(`Auto-loaded ${merged.length} fields for simulator device`);
  } catch {
    simulatorForm.fields = [
      { name: 'RSSI', label: 'RSSI (Signal strength dBm)', unit: 'dBm' },
      { name: 'SNR', label: 'SNR (Signal-to-noise ratio dB)', unit: 'dB' },
      { name: 'FCNT', label: 'FCnt (Uplink packet counter)' },
      { name: 'FREQ', label: 'FREQ (Radio frequency MHz)', unit: 'MHz' },
    ];
  } finally {
    simulatorForm.loading = false;
  }
}

// Flow Blocks state
const flowBlocks = ref<FlowBlock[]>([]);

const availableFlowWindows = computed(() => {
  const list: Array<{ windowId: string; metric?: string; targetDevice?: string }> = [];
  const seen = new Set<string>();
  flowBlocks.value.forEach((b: FlowBlock) => {
    if (b.functionType === 'start_measurement' && b.windowId && b.windowId.trim()) {
      const w = b.windowId.trim();
      if (!seen.has(w.toUpperCase())) {
        seen.add(w.toUpperCase());
        list.push({
          windowId: w,
          metric: b.metric,
          targetDevice: b.targetDevice || 'DUT',
        });
      }
    }
  });
  return list;
});

function onAutoCheckWindowInput(rule: any) {
  if (!rule.measurement_window_id) return;
  const clean = rule.measurement_window_id.trim().toUpperCase();
  const matched = availableFlowWindows.value.find((w) => w.windowId.toUpperCase() === clean);
  if (matched && matched.metric && (!rule.parameter_name || rule.parameter_name === 'metric')) {
    rule.parameter_name = matched.metric;
  }
}

// Simulation Variables Extraction
export interface SimulationVariableInfo {
  name: string;
  sourceBlock: string;
  sourceType: string;
  blockIndex: number;
  target?: string;
  details?: string;
}

const simulationVariables = computed<SimulationVariableInfo[]>(() => {
  const vars: SimulationVariableInfo[] = [];
  const seen = new Set<string>();

  flowBlocks.value.forEach((b: FlowBlock, idx: number) => {
    const fnType = b.functionType;
    if (fnType === 'average' && b.outputVar && b.outputVar.trim()) {
      const vName = b.outputVar.trim();
      if (!seen.has(vName)) {
        seen.add(vName);
        vars.push({
          name: vName,
          sourceBlock: `Block #${idx + 1}: Average`,
          sourceType: 'average',
          blockIndex: idx + 1,
          target: b.targetDevice || 'DUT',
          details: `Average [${b.averageMode || 'WINDOW'}] of '${b.metric || 'metric'}'`,
        });
      }
    } else if (fnType === 'calculate_linear') {
      if (b.coeffAVar && b.coeffAVar.trim()) {
        const vName = b.coeffAVar.trim();
        if (!seen.has(vName)) {
          seen.add(vName);
          vars.push({
            name: vName,
            sourceBlock: `Block #${idx + 1}: Linear Slope`,
            sourceType: 'calculate_linear',
            blockIndex: idx + 1,
            target: 'SIMU',
            details: `Slope coefficient a from 2 points`,
          });
        }
      }
      if (b.coeffBVar && b.coeffBVar.trim()) {
        const vName = b.coeffBVar.trim();
        if (!seen.has(vName)) {
          seen.add(vName);
          vars.push({
            name: vName,
            sourceBlock: `Block #${idx + 1}: Linear Offset`,
            sourceType: 'calculate_linear',
            blockIndex: idx + 1,
            target: 'SIMU',
            details: `Offset coefficient b from 2 points`,
          });
        }
      }
    } else if (fnType === 'convert_to_hex' && b.outputVar && b.outputVar.trim()) {
      const vName = b.outputVar.trim();
      if (!seen.has(vName)) {
        seen.add(vName);
        vars.push({
          name: vName,
          sourceBlock: b.sourceBlock || `Block #${idx + 1}: Convert to HEX`,
          sourceType: 'convert_to_hex',
          blockIndex: idx + 1,
          target: 'DUT',
          details: `HEX [${b.dataType || 'float32_be'}] of '${b.sourceVar || 'variable'}'`,
        });
      }
    } else if ((fnType === 'start_measurement' || fnType === 'stop_measurement') && b.windowId && b.windowId.trim()) {
      const vName = b.windowId.trim();
      if (!seen.has(vName)) {
        seen.add(vName);
        vars.push({
          name: vName,
          sourceBlock: `Block #${idx + 1}: ${fnType === 'start_measurement' ? 'Start' : 'Stop'} Measurement`,
          sourceType: 'window',
          blockIndex: idx + 1,
          target: b.targetDevice || 'DUT',
          details: `Measurement window FIELD_DATA [${b.metric || 'fcnt'}]`,
        });
      }
    } else if (b.outputVar && b.outputVar.trim()) {
      const vName = b.outputVar.trim();
      if (!seen.has(vName)) {
        seen.add(vName);
        vars.push({
          name: vName,
          sourceBlock: `Block #${idx + 1}: ${fnType}`,
          sourceType: fnType,
          blockIndex: idx + 1,
          target: b.targetDevice || 'DUT',
          details: `Output var from block ${fnType}`,
        });
      }
    }
  });

  return vars;
});

// Normalized Field Names for DUT & Reference Devices
const dutFieldNames = computed<string[]>(() => {
  return (dutFields.value || [])
    .map((f: any) => (typeof f === 'string' ? f : (f.name || f.field || '')))
    .filter(Boolean);
});

const allRefFields = computed<Array<{ refName: string; fieldName: string; label: string }>>(() => {
  const result: Array<{ refName: string; fieldName: string; label: string }> = [];
  referenceDevices.value.forEach((r, idx) => {
    const rName = r.reference_name || `REF_${idx + 1}`;
    const fields = (r.fields || []).map((f: any) => (typeof f === 'string' ? f : (f.name || f.field || ''))).filter(Boolean);
    fields.forEach((f: string) => {
      result.push({
        refName: rName,
        fieldName: f,
        label: `${rName} -> ${f}`,
      });
    });
  });

  if (simulatorEnabled.value && simulatorForm.fields && simulatorForm.fields.length > 0) {
    const sName = simulatorForm.name || 'SIMU';
    simulatorForm.fields.forEach((f: any) => {
      const fName = typeof f === 'string' ? f : (f.name || f.field || '');
      if (fName) {
        result.push({
          refName: sName,
          fieldName: fName,
          label: `${sName} -> ${fName}`,
        });
      }
    });
  }

  return result;
});

function isSimulationVar(name: string): boolean {
  if (!name) return false;
  return simulationVariables.value.some((v) => v.name.toLowerCase() === name.trim().toLowerCase());
}

function isDutField(name: string): boolean {
  if (!name) return false;
  return dutFieldNames.value.some((f) => f.toLowerCase() === name.trim().toLowerCase());
}

function isRefField(name: string): boolean {
  if (!name) return false;
  return allRefFields.value.some((rf) => rf.fieldName.toLowerCase() === name.trim().toLowerCase());
}

function getVariableBadgeClass(type: string): string {
  switch (type) {
    case 'average':
      return 'badge-primary text-primary-content';
    case 'calculate_linear':
      return 'badge-secondary text-secondary-content';
    case 'convert_to_hex':
      return 'badge-accent text-accent-content';
    case 'window':
      return 'badge-info text-info-content';
    default:
      return 'badge-accent text-accent-content';
  }
}

// DUT AutoCheck Rules State
export interface AutoCheckRuleItem {
  function_name: string;
  parameter_name: string;
  low_threshold?: number;
  high_threshold?: number;
  min_count?: number;
  max_count?: number;
  measurement_window_id?: string;
  average_mode?: string;
  sample_count?: number;
}

const dutRules = ref<AutoCheckRuleItem[]>([]);

function addDutRule(defaultParam?: string | Event) {
  const param = typeof defaultParam === 'string' ? defaultParam : '';
  const initialParam = param
    || (simulationVariables.value.length > 0 ? simulationVariables.value[0].name : '')
    || (dutFieldNames.value.length > 0 ? dutFieldNames.value[0] : '');

  dutRules.value.push({
    function_name: 'CHECKVALUE',
    parameter_name: initialParam,
    low_threshold: 0,
    high_threshold: 100,
    min_count: 1,
    max_count: 100,
  });
}

function addRuleForVariable(varName: string) {
  dutRules.value.push({
    function_name: 'CHECKVALUE',
    parameter_name: varName,
    low_threshold: 0,
    high_threshold: 100,
    min_count: 1,
    max_count: 100,
  });
  cyberToast.info(`Added check rule for variable '${varName}'`);
}

// Tolerance Comparisons State
export interface ToleranceComparisonItem {
  dut_field: string;
  reference_field: string;
  tolerance: number;
}

const comparisons = ref<ToleranceComparisonItem[]>([]);

function addComparisonRule() {
  const dutParam = dutFieldNames.value.length > 0 ? dutFieldNames.value[0] : (simulationVariables.value[0]?.name || '');
  const refParam = allRefFields.value.length > 0 ? allRefFields.value[0].fieldName : '';

  comparisons.value.push({
    dut_field: dutParam,
    reference_field: refParam,
    tolerance: 5,
  });
}

const showUnsavedModal = ref(false);
const pendingAction = ref<(() => void) | null>(null);
const saved = ref(false);

function checkIsDirty(): boolean {
  if (saved.value) return false;
  if (flowBlocks.value.length > 0) return true;
  if (profileForm.name.trim() || profileForm.itemCode.trim() || profileForm.fwVersion.trim()) return true;
  if (referenceDevices.value.length > 0) return true;
  return false;
}

function handleNavigation(targetTab: string) {
  if (checkIsDirty()) {
    pendingAction.value = () => emit('switch-tab', targetTab);
    showUnsavedModal.value = true;
  } else {
    emit('switch-tab', targetTab);
  }
}

function handleResetFormWithConfirm() {
  if (checkIsDirty()) {
    pendingAction.value = () => resetForm();
    showUnsavedModal.value = true;
  } else {
    resetForm();
  }
}

function handleCancelEditWithConfirm() {
  if (checkIsDirty()) {
    pendingAction.value = () => cancelEditMode();
    showUnsavedModal.value = true;
  } else {
    cancelEditMode();
  }
}

function confirmLeave() {
  showUnsavedModal.value = false;
  if (pendingAction.value) {
    const act = pendingAction.value;
    pendingAction.value = null;
    act();
  }
}

function cancelLeave() {
  showUnsavedModal.value = false;
  pendingAction.value = null;
}

function resetForm(notify = true) {
  saved.value = false;
  profileForm.name = '';
  profileForm.sensorConnectivity = 'LoRaWAN';
  profileForm.skuSuffix = '';
  profileForm.fwVersion = '';
  profileForm.itemCode = '';
  dutFields.value = [];
  referenceDevices.value = [];
  flowBlocks.value = [];
  dutRules.value = [];
  comparisons.value = [];
  if (notify) cyberToast.info('Form reset');
}

function cancelEditMode() {
  editingFlowId.value = '';
  emit('clear-edit-flow');
  resetForm();
}

function loadFlowData(flow: any) {
  if (!flow) return;
  saved.value = false;
  editingFlowId.value = flow.simuId || flow.id || '';
  profileForm.name = flow.name || flow.profileName || '';
  profileForm.sensorConnectivity = flow.sensorConnectivity || flow.protocol || 'LoRaWAN';
  profileForm.itemCode = (flow.itemCode || flow.item_code || '').toUpperCase();
  profileForm.fwVersion = (flow.fwVersion || flow.fw_version || flow.longFw || flow.long_fw || '').toUpperCase();
  profileForm.skuSuffix = flow.skuSuffix || (flow.sku ? flow.sku.replace(/^(WSSFC-|WSLRW-)/, '') : '');

  // Flow blocks
  const blocks = flow.flowBlocks || flow.blocks || flow.flow_blocks || [];
  flowBlocks.value = Array.isArray(blocks) ? JSON.parse(JSON.stringify(blocks)) : [];

  // Reference devices
  const refDevs = flow.referenceDevices || flow.reference_devices || flow.autoCheckCriteria?.reference_devices || flow.criteria?.reference_devices || [];
  if (Array.isArray(refDevs)) {
    referenceDevices.value = refDevs.map((r: any, idx: number) => ({
      id: r.id || `ref-${Date.now()}-${idx}`,
      reference_name: r.reference_name || r.name || `Reference Device ${idx + 1}`,
      item_code: r.item_code || r.itemCode || '',
      fw_version: r.fw_version || r.fwVersion || '',
      fields: r.fields || [],
      loading: false,
    }));
    referenceDevices.value.forEach((r) => {
      if (r.item_code || r.fw_version) fetchRefDeviceFields(r);
    });
  }

  // AutoCheck criteria
  const criteria = flow.autoCheckCriteria || flow.auto_check_criteria || flow.criteria;
  dutRules.value = JSON.parse(JSON.stringify(criteria?.dut?.function_rules || criteria?.rules || []));
  comparisons.value = JSON.parse(JSON.stringify(criteria?.comparisons || []));

  if (profileForm.itemCode || profileForm.fwVersion) {
    fetchDutFields();
  }
  cyberToast.info(`Loaded profile: ${profileForm.name || editingFlowId.value}`);
}

watch(
  () => props.editFlowData,
  (newVal) => {
    if (newVal) {
      loadFlowData(newVal);
    }
  },
  { immediate: true }
);

// Simulation devices for target dropdown
const simulationDevices = ref<any[]>([]);
const simulationDeviceItems = computed<SimulationDeviceItem[]>(() => {
  return simulationDevices.value.map((d) => ({
    id: d.id,
    devEui: d.devEui || d.dev_eui || '',
    name: d.name || d.device_name || '',
    itemCode: d.itemCode || d.item_code || '',
    status: d.status || '',
  }));
});

const allSimulationDeviceItems = computed<SimulationDeviceItem[]>(() => {
  const list = [...simulationDeviceItems.value];
  referenceDevices.value.forEach((r) => {
    if (r.reference_name?.trim()) {
      list.unshift({
        devEui: '',
        name: r.reference_name.trim(),
        itemCode: r.item_code,
      });
    }
  });
  return list;
});

async function fetchSimulationDevices() {
  try {
    const res: any = await httpClient
      .get('/plugins/testing/simulation/devices')
      .catch(() => httpClient.get('/plugins/testing/simulation-devices'));
    const items = res?.data?.items || res?.data || res?.items || [];
    simulationDevices.value = Array.isArray(items) ? items : [];
  } catch {
    simulationDevices.value = [];
  }
}

// Save Unified Profile
const savingProfile = ref(false);

async function saveSimulationProfile() {
  if (!profileForm.itemCode.trim() && !profileForm.name.trim()) {
    cyberToast.warning('Please enter ITEM CODE or Profile Name!');
    return;
  }

  savingProfile.value = true;
  const simuId = editingFlowId.value || generatedSimuId.value || `SIMU-${Date.now()}`;
  const profileName = profileForm.name.trim() || simuId;

  const autoCheckCriteriaPayload = {
    dut: {
      item_code: profileForm.itemCode,
      fw_version: profileForm.fwVersion,
      fields: dutFields.value.map((f) => f.name),
      function_rules: dutRules.value,
    },
    reference_devices: referenceDevices.value.map((r) => ({
      reference_name: r.reference_name,
      item_code: r.item_code,
      fw_version: r.fw_version,
      fields: (r.fields || []).map((f) => f.name),
    })),
    comparisons: comparisons.value,
  };

  const payload = {
    name: profileName,
    profileName: profileName,
    simuId,
    sensorConnectivity: profileForm.sensorConnectivity,
    sku: fullSku.value,
    longFw: profileForm.fwVersion,
    fwVersion: profileForm.fwVersion,
    itemCode: profileForm.itemCode,
    flowBlocks: flowBlocks.value,
    referenceDevices: referenceDevices.value.map((r) => ({
      reference_name: r.reference_name,
      item_code: r.item_code,
      fw_version: r.fw_version,
    })),
    simulatorDevice: referenceDevices.value.length > 0 ? {
      name: referenceDevices.value[0].reference_name,
      item_code: referenceDevices.value[0].item_code,
      fw_version: referenceDevices.value[0].fw_version,
    } : null,
    autoCheckCriteria: autoCheckCriteriaPayload,
  };

  try {
    await httpClient.post('/plugins/testing/simulation/profiles', payload);
    saved.value = true;
    cyberToast.success(editingFlowId.value ? 'Simulation Flow profile updated successfully!' : 'Unified Simulation & Auto Check profile saved successfully!');
    editingFlowId.value = '';
    emit('clear-edit-flow');
    resetForm(false);
    emit('switch-tab', 'list-flow-simulation');
  } catch (err: any) {
    const msg = err?.response?.data?.message || err?.message || 'Error saving profile';
    cyberToast.error(msg);
  } finally {
    savingProfile.value = false;
  }
}

onMounted(() => {
  fetchSimulationDevices();
});
defineExpose({
  checkIsDirty,
});
</script>
