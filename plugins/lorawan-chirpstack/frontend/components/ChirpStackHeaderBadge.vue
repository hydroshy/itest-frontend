<template>
  <div class="header-cs-badge" title="ChirpStack LoRaWAN Network Server v4" @click="$router.push('/plugins/lorawan-chirpstack')">
    <span class="badge-tag">
      <span class="dot"></span>
      ChirpStack: 2 GW | 2 Dev
    </span>
  </div>
</template>

<style scoped>
.header-cs-badge {
  display: inline-flex;
  align-items: center;
  cursor: pointer;
  margin: 0 4px;
}

.badge-tag {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 11px;
  font-weight: 500;
  border-radius: 4px;
  padding: 2px 8px;
  color: var(--owl-teal, #14b8a6);
  border: 1px solid rgba(20, 184, 166, 0.4);
}

.dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background-color: #10b981;
  display: inline-block;
  box-shadow: 0 0 4px rgba(16, 185, 129, 0.6);
}
</style>
