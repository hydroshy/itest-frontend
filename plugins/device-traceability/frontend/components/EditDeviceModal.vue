<template>
  <dialog class="modal" :class="{ 'modal-open': visible }">
    <div class="modal-box max-w-2xl bg-base-100 border border-base-300">
      <div class="flex items-center justify-between pb-3 border-b border-base-300 mb-4">
        <h3 class="font-bold text-lg flex items-center gap-2">
          <font-awesome-icon :icon="['fas', 'pen-to-square']" class="text-primary text-base" />
          Device Details &amp; Edit
        </h3>
        <button class="btn btn-sm btn-circle btn-ghost" @click="emit('close')">
          <font-awesome-icon :icon="['fas', 'xmark']" />
        </button>
      </div>

      <div v-if="form" class="space-y-4">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div class="form-control">
            <label class="label py-1"><span class="label-text font-semibold">Serial Number (S/N):</span></label>
            <input :value="form.serialNumber" disabled class="input input-bordered input-sm bg-base-200 text-base-content/70 cursor-not-allowed font-mono" />
          </div>
          <div class="form-control">
            <label class="label py-1"><span class="label-text font-semibold">DevEUI:</span></label>
            <input v-model="form.devEui" placeholder="Enter DevEUI (16 hex)" class="input input-bordered input-sm font-mono font-medium" />
          </div>
        </div>

        <div class="form-control">
          <label class="label py-1"><span class="label-text font-semibold">LoRaWAN AppKey (32 hex):</span></label>
          <input v-model="form.appKey" placeholder="Enter AppKey..." class="input input-bordered input-sm font-mono font-bold text-accent" />
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div class="form-control">
            <label class="label py-1"><span class="label-text font-semibold">Product Code (Item):</span></label>
            <input v-model="form.itemCode" placeholder="Item code..." class="input input-bordered input-sm font-medium" />
          </div>
          <div class="form-control">
            <label class="label py-1"><span class="label-text font-semibold">SKU:</span></label>
            <input v-model="form.sku" placeholder="Product SKU..." class="input input-bordered input-sm font-medium" />
          </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div class="form-control">
            <label class="label py-1"><span class="label-text font-semibold">Test Result:</span></label>
            <select v-model="form.testResult" class="select select-bordered select-sm font-medium">
              <option value="PASS">PASS</option>
              <option value="FAIL">FAIL</option>
              <option value="PENDING">NONE / PENDING</option>
            </select>
          </div>
          <div class="form-control">
            <label class="label py-1"><span class="label-text font-semibold">Config Status:</span></label>
            <select v-model="form.configStatus" class="select select-bordered select-sm font-medium">
              <option value="CONFIGURED_PASS">CONFIGURED_PASS (Flashed)</option>
              <option value="CONFIG_FAILED">CONFIG_FAILED (Config error)</option>
              <option value="PENDING">PENDING / UNCONFIGURED</option>
            </select>
          </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div class="form-control">
            <label class="label py-1"><span class="label-text font-semibold">Test Station:</span></label>
            <input v-model="form.testStation" placeholder="Example: STATION_01" class="input input-bordered input-sm font-medium" />
          </div>
          <div class="form-control">
            <label class="label py-1"><span class="label-text font-semibold">Test Person:</span></label>
            <input v-model="form.testPerson" placeholder="Name or employee ID..." class="input input-bordered input-sm font-medium" />
          </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div class="form-control">
            <label class="label py-1"><span class="label-text font-semibold">HW Version:</span></label>
            <input v-model="form.hwVersion" placeholder="Hardware version..." class="input input-bordered input-sm font-medium" />
          </div>
          <div class="form-control">
            <label class="label py-1"><span class="label-text font-semibold">FW Version:</span></label>
            <input v-model="form.fwVersion" placeholder="Firmware version..." class="input input-bordered input-sm font-medium" />
          </div>
        </div>

        <div class="form-control">
          <label class="label py-1"><span class="label-text font-semibold">Raw Test Data (JSON):</span></label>
          <textarea
            v-model="form.rawJsonText"
            rows="5"
            placeholder="{ ... }"
            class="textarea textarea-bordered font-mono text-xs"
          ></textarea>
        </div>

        <div class="modal-action border-t border-base-300 pt-3 mt-4">
          <button class="btn btn-sm btn-ghost" @click="emit('close')">Cancel</button>
          <button
            class="btn btn-sm btn-primary gap-1 font-semibold"
            :disabled="isSaving"
            @click="emit('save')"
          >
            <span v-if="isSaving" class="loading loading-spinner loading-xs"></span>
            <font-awesome-icon v-else :icon="['fas', 'floppy-disk']" />
            Save Changes
          </button>
        </div>
      </div>
    </div>
    <div class="modal-backdrop bg-black/60" @click="emit('close')"></div>
  </dialog>
</template>

<script setup lang="ts">
defineProps<{
  visible: boolean;
  form?: any;
  isSaving?: boolean;
}>();

const emit = defineEmits<{
  (e: 'close'): void;
  (e: 'save'): void;
}>();
</script>
