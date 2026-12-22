<template>
  <div class="dashboard-container flex flex-col gap-6 text-[var(--owl-text-primary)] transition-colors duration-250">
    <DashboardHero
      :refreshing="refreshing"
      :current-role-label="currentRoleLabel"
      :user="authStore.user"
      @refresh="handleRefresh"
      @launch="router.push('/menu')"
    />

    <DashboardStats :roles-count="rolesList.length" />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { usePluginStore } from '@/stores/plugin';
import { useAuthStore } from '@/stores/auth';
import { cyberToast } from '@/services/cyberToast';
import { httpClient } from '@/api/client';
import DashboardHero from './components/DashboardHero.vue';
import DashboardStats from './components/DashboardStats.vue';

const router = useRouter();
const pluginStore = usePluginStore();
const authStore = useAuthStore();

const refreshing = ref(false);

interface RoleOption {
  code: string;
  name: string;
}

const rolesList = ref<RoleOption[]>([
  { code: 'SUPER_ADMIN', name: 'Super Admin' },
  { code: 'ADMIN', name: 'Admin' },
  { code: 'END_USER', name: 'End User' },
  { code: 'OPERATOR', name: 'Operator' }
]);

const currentRoleLabel = computed(() => {
  const upperRoles = authStore.roles.map((r: string) => String(r).toUpperCase().trim());
  if (upperRoles.includes('SUPER_ADMIN') || upperRoles.includes('QUẢN TRỊ TỐI CAO')) return 'Super Admin';
  if (upperRoles.includes('ADMIN') || upperRoles.includes('QUẢN TRỊ VIÊN') || authStore.isAdmin) return 'Admin';
  if (upperRoles.includes('OPERATOR') || upperRoles.includes('KỸ THUẬT VIÊN VẬN HÀNH') || upperRoles.includes('KỸ THUẬT VIÊN')) return 'Operator';
  return 'End User';
});

async function handleRefresh() {
  refreshing.value = true;
  try {
    pluginStore.refreshState();
    await loadData();
    cyberToast.success('System metrics refreshed!');
  } catch {
    cyberToast.error('Failed to refresh data');
  } finally {
    setTimeout(() => {
      refreshing.value = false;
    }, 350);
  }
}

async function loadData() {
  try {
    const rolesRes: any = await httpClient.get('/roles');
    const rData = Array.isArray(rolesRes?.data) ? rolesRes.data : (Array.isArray(rolesRes) ? rolesRes : []);
    if (rData.length > 0) {
      rolesList.value = rData.map((r: any) => ({
        code: r.code || r.name,
        name: r.name || r.code
      }));
    }
  } catch {
    // Fallback roles
  }
}

onMounted(() => {
  loadData();
});
</script>

<style scoped>
.dashboard-container {
  font-family: var(--cyber-font-body);
}
</style>
