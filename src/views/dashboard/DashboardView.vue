<template>
  <div class="dashboard-container flex flex-col gap-6 text-[var(--owl-text-primary)] transition-colors duration-250">
    <!-- Hero Header Modular Component -->
    <DashboardHero
      :refreshing="refreshing"
      :current-role-label="currentRoleLabel"
      :user="authStore.user"
      @refresh="handleRefresh"
      @launch="router.push('/menu')"
    />

    <!-- KPI Metrics Strip Modular Component -->
    <DashboardStats :roles-count="rolesList.length" />

    <!-- Main Workspace Section: Tabs & Dynamic Subviews -->
    <div class="bg-[var(--owl-bg-surface)] border border-[var(--owl-border)] rounded-3xl overflow-hidden shadow-sm transition-colors duration-250">
      <!-- Tab Header Strip -->
      <div class="flex items-center gap-2 p-3 border-b border-[var(--owl-border)] bg-[var(--owl-bg-aside)] overflow-x-auto">
        <button
          type="button"
          class="px-5 py-2.5 text-xs md:text-sm font-bold font-display rounded-2xl transition-all duration-200 cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--owl-border-focus)]"
          :class="activeTab === 'widgets'
            ? 'bg-[var(--owl-primary)] text-[var(--owl-text-bright)] shadow-md shadow-blue-500/20'
            : 'bg-[var(--owl-bg-surface)] text-[var(--owl-text-secondary)] hover:bg-[var(--owl-bg-card-hover)] hover:text-[var(--owl-text-primary)]'"
          @click="activeTab = 'widgets'"
        >
          <font-awesome-icon :icon="['fas', 'cubes']" class="mr-2" />
          System Widgets
        </button>

        <button
          v-if="authStore.isAdmin"
          type="button"
          class="px-5 py-2.5 text-xs md:text-sm font-bold font-display rounded-2xl transition-all duration-200 cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--owl-border-focus)]"
          :class="activeTab === 'folders'
            ? 'bg-[var(--owl-primary)] text-[var(--owl-text-bright)] shadow-md shadow-blue-500/20'
            : 'bg-[var(--owl-bg-surface)] text-[var(--owl-text-secondary)] hover:bg-[var(--owl-bg-card-hover)] hover:text-[var(--owl-text-primary)]'"
          @click="activeTab = 'folders'"
        >
          <font-awesome-icon :icon="['fas', 'folder-open']" class="mr-2" />
          Folder Launcher
        </button>

        <button
          type="button"
          class="px-5 py-2.5 text-xs md:text-sm font-bold font-display rounded-2xl transition-all duration-200 cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--owl-border-focus)]"
          :class="activeTab === 'menu-permission'
            ? 'bg-[var(--owl-primary)] text-[var(--owl-text-bright)] shadow-md shadow-blue-500/20'
            : 'bg-[var(--owl-bg-surface)] text-[var(--owl-text-secondary)] hover:bg-[var(--owl-bg-card-hover)] hover:text-[var(--owl-text-primary)]'"
          @click="activeTab = 'menu-permission'"
        >
          <font-awesome-icon :icon="['fas', 'shield-halved']" class="mr-2" />
          Menu Permissions
        </button>
      </div>

      <!-- Tab Content Area -->
      <div class="p-5 md:p-6">
        <!-- Tab 1: Plugin Widgets -->
        <DashboardWidgetsTab v-show="activeTab === 'widgets'" />

        <!-- Tab 3: Launcher folders (admin only) -->
        <DashboardFolderTab v-if="authStore.isAdmin && activeTab === 'folders'" />

        <!-- Tab 2: Menu Permission Matrix -->
        <DashboardMenuPermsTab
          v-show="activeTab === 'menu-permission'"
          :selected-role="selectedRole"
          :roles-list="rolesList"
          :menu-items-list="menuItemsList"
          :allowed-menu-ids="checkedIds"
          :loading-perms="loadingPerms"
          :saving-perms="savingPerms"
          @role-change="handleRoleChange"
          @refresh="loadData"
          @save="saveMenuPermissions"
          @toggle-menu="toggleMenuItem"
        />
      </div>
    </div>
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
import DashboardWidgetsTab from './components/DashboardWidgetsTab.vue';
import DashboardMenuPermsTab from './components/DashboardMenuPermsTab.vue';
import DashboardFolderTab from './components/DashboardFolderTab.vue';

const router = useRouter();
const pluginStore = usePluginStore();
const authStore = useAuthStore();

const refreshing = ref(false);
const activeTab = ref('widgets');
const selectedRole = ref('END_USER');
const loadingPerms = ref(false);
const savingPerms = ref(false);

interface RoleOption {
  code: string;
  name: string;
}

interface MenuItemDef {
  id: string;
  title: string;
  description?: string;
  route: string;
  category: 'system' | 'plugin';
  pluginId?: string;
  tab?: string;
  order?: number;
}

const rolesList = ref<RoleOption[]>([
  { code: 'SUPER_ADMIN', name: 'Super Admin' },
  { code: 'ADMIN', name: 'Admin' },
  { code: 'END_USER', name: 'End User' },
  { code: 'OPERATOR', name: 'Operator' }
]);

const fallbackMenuItems: MenuItemDef[] = [
  {
    id: 'dashboard',
    title: 'Dashboard',
    description: 'System overview, extensions and permission management.',
    route: '/dashboard',
    category: 'system',
    order: 1
  },
  {
    id: 'users',
    title: 'User Management',
    description: 'Manage users, activate accounts and assign roles.',
    route: '/users',
    category: 'system',
    order: 2
  },
  {
    id: 'roles',
    title: 'Role Management',
    description: 'Configure role groups and detailed system permissions.',
    route: '/roles',
    category: 'system',
    order: 3
  },
  {
    id: 'plugins',
    title: 'Plugin Store',
    description: 'View installed plugins, load status and diagnostics.',
    route: '/plugins',
    category: 'system',
    order: 4
  },
  {
    id: 'final-config:tool',
    title: 'Final Config Tool (Isolated View)',
    description: 'Isolated Web Serial view for configuration loading and device testing.',
    route: '/plugin/final-config/tool',
    category: 'plugin',
    pluginId: 'final-config',
    tab: 'tool',
    order: 10
  },
  {
    id: 'device-traceability:tool',
    title: 'Device Traceability Tool (Isolated View)',
    description: 'Isolated view for serial lookup and device test history.',
    route: '/plugin/device-traceability/tool',
    category: 'plugin',
    pluginId: 'device-traceability',
    tab: 'tool',
    order: 11
  }
];

const menuItemsList = ref<any[]>(fallbackMenuItems);
const checkedIds = ref<string[]>([]);
const roleAssignments = ref<Record<string, string[]>>({
  SUPER_ADMIN: fallbackMenuItems.map(m => m.id),
  ADMIN: fallbackMenuItems.map(m => m.id),
  END_USER: ['dashboard', 'final-config:tool', 'device-traceability:tool'],
  OPERATOR: ['dashboard', 'final-config:tool', 'device-traceability:tool']
});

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

function handleRoleChange(role: string) {
  selectedRole.value = role;
  if (selectedRole.value === 'SUPER_ADMIN') {
    checkedIds.value = menuItemsList.value.map(m => m.id);
  } else {
    checkedIds.value = [...(roleAssignments.value[selectedRole.value] || [])];
  }
}

function toggleMenuItem(id: string) {
  const idx = checkedIds.value.indexOf(id);
  if (idx > -1) {
    checkedIds.value.splice(idx, 1);
  } else {
    checkedIds.value.push(id);
  }
}

async function loadData() {
  loadingPerms.value = true;
  try {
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

    try {
      const itemsRes: any = await httpClient.get('/menu/admin/items');
      const itemsData = itemsRes?.data || itemsRes;
      if (Array.isArray(itemsData) && itemsData.length > 0) {
        menuItemsList.value = itemsData;
      }
    } catch {
      // Fallback items
    }

    try {
      const assignRes: any = await httpClient.get('/menu/admin/assignments');
      const assignData = assignRes?.data || assignRes;
      if (assignData && typeof assignData === 'object') {
        roleAssignments.value = { ...roleAssignments.value, ...assignData };
      }
    } catch {
      // Fallback assignments
    }

    handleRoleChange(selectedRole.value);
  } finally {
    loadingPerms.value = false;
  }
}

async function saveMenuPermissions() {
  if (!selectedRole.value) {
    cyberToast.warning('Please select a role');
    return;
  }
  savingPerms.value = true;
  try {
    await httpClient.post('/menu/admin/assign', {
      roleCode: selectedRole.value,
      menuItemIds: checkedIds.value
    });
    roleAssignments.value[selectedRole.value] = [...checkedIds.value];
    cyberToast.success(`Menu permissions saved for role ${selectedRole.value}!`);
  } catch {
    roleAssignments.value[selectedRole.value] = [...checkedIds.value];
    cyberToast.success(`Local permissions updated for role ${selectedRole.value}`);
  } finally {
    savingPerms.value = false;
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