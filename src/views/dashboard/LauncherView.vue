<template>
  <div class="launcher-view-container flex flex-col gap-5 text-[var(--owl-text-primary)]">
    <div class="flex items-center gap-3">
      <font-awesome-icon :icon="['fas', 'folder-open']" class="text-[var(--owl-teal)]" />
      <h1 class="text-lg font-bold font-display">Launcher View</h1>
    </div>

    <div class="p-4 md:p-5 rounded-2xl bg-[var(--owl-bg-surface)] border border-[var(--owl-border)]">
      <DashboardFolderTab />
    </div>
  </div>
</template>

<script setup lang="ts">
import DashboardFolderTab from './components/DashboardFolderTab.vue';
</script>

<style scoped>
.launcher-view-container {
  font-family: var(--cyber-font-body);
}
</style>
