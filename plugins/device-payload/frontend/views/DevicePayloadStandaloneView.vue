<template>
  <div class="device-payload-standalone p-4 max-w-[1720px] mx-auto space-y-4 font-sans">
    <!-- Standalone View Header -->
    <header class="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-base-content/10 pb-4">
      <div class="flex items-center gap-3">
        <div class="w-11 h-11 rounded-2xl bg-accent/10 border border-accent/20 text-accent flex items-center justify-center shadow-inner shrink-0">
          <Monitor class="w-6 h-6" />
        </div>
        <div>
          <div class="flex items-center gap-2">
            <span class="text-xs font-mono font-bold text-accent uppercase tracking-wider">Device Telemetry</span>
            <span class="badge badge-sm badge-outline font-mono">STANDALONE VIEW</span>
          </div>
          <h1 class="text-xl font-bold tracking-tight text-base-content">
            Giám Sát Device Payload Trực Tiếp
          </h1>
          <p class="text-xs text-base-content/70">
            Giám sát trực tiếp dữ liệu thô Hex/Base64 và payload cảm biến đã giải mã từ trạm đo kiểm theo thời gian thực (phân hệ độc lập).
          </p>
        </div>
      </div>

      <div class="flex items-center gap-2">
        <router-link to="/plugins/rd-testing" class="btn btn-sm btn-ghost gap-1.5 font-mono text-xs">
          <Cpu class="w-4 h-4 text-primary" />
          <span>RD Testing</span>
        </router-link>
        <router-link to="/plugins/testing" class="btn btn-sm btn-ghost gap-1.5 font-mono text-xs">
          <Gauge class="w-4 h-4 text-info" />
          <span>Testing Suite</span>
        </router-link>
      </div>
    </header>

    <!-- Core Device Payload Ingestion & Telemetry Panel -->
    <DevicePayloadPanel />
  </div>
</template>

<script setup lang="ts">
import { Monitor, Cpu, Gauge } from 'lucide-vue-next';
import DevicePayloadPanel from '../../../testing/frontend/components/DevicePayloadPanel.vue';
</script>

<style scoped>
.device-payload-standalone {
  min-height: calc(100vh - 4.5rem);
}
</style>
