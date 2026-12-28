<template>
  <div class="layout-container flex h-screen w-screen overflow-hidden bg-[var(--owl-bg-canvas)] text-[var(--owl-text-primary)] transition-colors duration-250">
    <!-- Sidebar Modular Component (Ẩn khi ở /menu hoặc launcher mode) -->
    <LayoutSidebar
      v-if="showSidebar"
      :is-collapse="isCollapse"
      :active-route="activeRoute"
      :can-access-dashboard="canAccessDashboard"
      :can-access-admin="canAccessAdmin"
      :filtered-plugin-menus="filteredPluginMenus"
      @toggle-collapse="toggleSidebar"
    />

    <!-- Main Content Wrapper -->
    <div class="layout-main-wrapper flex flex-col flex-1 min-w-0 h-full overflow-hidden bg-[var(--owl-bg-canvas)]">
      <!-- Navbar Modular Component -->
      <LayoutNavbar
        :show-sidebar="showSidebar"
        :is-collapse="isCollapse"
        :current-route-title="currentRouteTitle"
        :can-access-admin="canAccessAdmin"
        @toggle-sidebar="toggleSidebar"
        @command="handleUserCommand"
      />

      <!-- Content Area protected by CModuleBoundary -->
      <main
        class="layout-content relative flex-1 overflow-y-auto p-4 sm:p-6"
        :class="{
          '!overflow-hidden !p-2 sm:!p-3 flex flex-col': route.path === '/menu',
          'from-menu': route.query.from === 'menu' || isFromMenu
        }"
      >
        <CModuleBoundary moduleName="AppContent">
          <router-view v-slot="{ Component }">
            <transition name="fade-transform" mode="out-in">
              <component :is="Component" />
            </transition>
          </router-view>
        </CModuleBoundary>
      </main>
    </div>

    <!-- User Profile & Password Modal -->
    <UserProfileModal v-model="profileModalVisible" />
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import { usePluginStore } from '@/stores/plugin';
import CModuleBoundary from '@/components/shared/CModuleBoundary.vue';
import UserProfileModal from '@/components/shared/UserProfileModal.vue';
import LayoutSidebar from './components/LayoutSidebar.vue';
import LayoutNavbar from './components/LayoutNavbar.vue';

const route = useRoute();
const router = useRouter();
const authStore = useAuthStore();
const pluginStore = usePluginStore();

const isCollapse = ref(false);
const profileModalVisible = ref(false);

const activeRoute = computed(() => route.path);

const isFromMenu = computed(() => {
  return route.query.from === 'menu' || Boolean((route.meta as Record<string, unknown>)?.isFromMenu);
});

const showSidebar = computed(() => {
  return route.path !== '/menu' && !isFromMenu.value;
});

const currentRouteTitle = computed(() => {
  if (route.query.tab) {
    const tab = String(route.query.tab);
    const tabMap: Record<string, string> = {
      'device-payload': 'DEVICE PAYLOAD',
      'create-device-testing': 'CREATE DEVICE TESTING',
      'list-device-testing': 'LIST DEVICE TESTING',
      'list-test-batch': 'LIST TEST BATCH',
      'list-flow-simulation': 'LIST FLOW SIMULATION',
      'list-device-simulation': 'LIST DEVICE SIMULATION',
      'simulation-devices': 'LIST DEVICE SIMULATION',
      'so-test-batch': 'SO TEST BATCH',
      'create-test-batch': 'CREATE TEST BATCH',
      'device-simulation': 'CREATE SIMULATION FLOW',
      'test-batch': 'Device Test Batch',
      'device-test-batch': 'Device Test Batch',
      'tool': 'Final Config Tool',
      'manager': 'Final Config Manager',
      'create': 'Create Final Config',
      'so': 'Sales Orders & Work Orders',
      'devices': 'Device Traceability List',
      'scripts': 'Payload Decoder Scripts',
      'network': 'ChirpStack Network Server',
      'memmaps': 'MemMap Payload Map',
      'rules': 'Auto Check Rules Engine',
    };
    if (tabMap[tab]) {
      return tabMap[tab];
    }
  }

  if (route.path === '/plugins/testing') {
    return 'LORAWAN TESTING';
  }
  if (route.path === '/plugins/rd-testing') {
    return 'RD TESTING';
  }
  if (route.path === '/plugins/device-payload') {
    return 'DEVICE PAYLOAD';
  }
  if (route.path === '/plugins/decoder') {
    return 'DECODER';
  }
  if (route.path === '/plugins/device') {
    return 'Devices';
  }
  if (route.path === '/plugins/lorawan-chirpstack') {
    return 'CHIRPSTACK';
  }

  if (route.meta?.title) {
    const t = String(route.meta.title);
    if (t === 'LoRaWAN Testing' || t === 'LoRaWan Testing') {
      return 'LORAWAN TESTING';
    }
    if (t === 'Bộ Giải Mã (Decoder)' || t === 'Bộ giải mã (decoder)') {
      return 'DECODER';
    }
    if (t === 'ChirpStack LoRaWAN' || t === 'Chirpstack lorawan' || t === 'ChirpStack Integration' || t === 'Network Server') {
      return 'NETWORK SERVER';
    }
    return t;
  }
  return 'iTEST Testing System';
});

const canAccessDashboard = computed(() => {
  return authStore.isAdmin || authStore.roles.some((r: string) => ['ADMIN', 'SUPER_ADMIN', 'TESTER', 'VIEWER', 'OPERATOR', 'END_USER'].includes(r));
});

const canAccessAdmin = computed(() => {
  return authStore.isAdmin || authStore.roles.some((r: string) => ['ADMIN', 'SUPER_ADMIN'].includes(r));
});

function toTitleCase(str: string): string {
  if (!str) return '';
  const raw = String(str).trim();
  if (raw.toUpperCase() === 'RD TESTING' || raw.toLowerCase() === 'rd testing') {
    return 'RD TESTING';
  }
  if (/^RD\s/i.test(raw)) {
    return `RD ${raw.slice(3)}`;
  }
  const hasMultipleUpper = (raw.match(/[A-Z]/g) || []).length > 3;
  if (!hasMultipleUpper) {
    return raw.charAt(0).toUpperCase() + raw.slice(1);
  }
  return raw
    .toLowerCase()
    .split(' ')
    .filter(Boolean)
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

const filteredPluginMenus = computed(() => {
  let list = (pluginStore.menus || []).map((m: any) => ({
    ...m,
    title: toTitleCase(m.title || m.label || m.id),
    path: m.path || m.route || '',
    children: Array.isArray(m.children)
      ? m.children.map((c: any) => ({
          ...c,
          title: toTitleCase(c.title || c.label || c.id),
          path: c.path || c.route || '',
          icon: c.icon,
        }))
      : undefined,
  }));

  // Loại bỏ hoàn toàn phần Devices khỏi thanh sidebar bên trái
  list = list.filter((m: any) => {
    const id = (m.id || '').toLowerCase();
    const path = (m.path || '').toLowerCase();
    const title = (m.title || '').toLowerCase();
    const isDeviceMenu =
      id === 'menu-device' ||
      id === 'device:manage' ||
      path === '/plugins/device' ||
      title === 'thiết bị (devices)';
    if (isDeviceMenu) return false;
    return true;
  });

  // Đảm bảo DIS Odoo Integration luôn hiển thị trên sidebar
  const hasDisMenu = list.some((m: any) => m.id === 'menu-dis-manager' || m.id === 'dis-manager:main' || m.path === '/plugins/dis-manager');
  if (!hasDisMenu) {
    list.push({
      id: 'menu-dis-manager',
      title: 'DIS Odoo Integration',
      icon: 'network-wired',
      path: '/plugins/dis-manager',
      order: 25,
      children: [
        {
          id: 'dis-menu-diagnostics',
          title: 'Connection Check',
          icon: 'circle-check',
          path: '/plugins/dis-manager?tab=diagnostics',
        },
        {
          id: 'dis-menu-orders',
          title: 'Sales Orders (DIS Odoo)',
          icon: 'list-check',
          path: '/plugins/dis-manager?tab=orders',
        },
        {
          id: 'dis-menu-sandbox',
          title: 'Test Sandbox',
          icon: 'vial',
          path: '/plugins/dis-manager?tab=sandbox',
        },
      ],
    });
  }

  // Đảm bảo RD TESTING hiển thị cùng ba Menu View trên sidebar
  const rdItems = list.filter((m: any) => m.pluginId === 'rd-testing' || String(m.path || '').startsWith('/plugins/rd-testing'));
  const rdChildren = [
    { id: 'rd-testing:register', title: 'RD Create Device', icon: 'circle-plus', path: '/plugins/rd-testing?tab=register' },
    { id: 'rd-testing:devices', title: 'RD List Device', icon: 'list-check', path: '/plugins/rd-testing?tab=devices' },
    { id: 'rd-testing:troubleshoot', title: 'RD Decode Uplink', icon: 'chart-line', path: '/plugins/rd-testing?tab=troubleshoot' },
  ];
  list = list.filter((m: any) => !(m.pluginId === 'rd-testing' || String(m.path || '').startsWith('/plugins/rd-testing')));
  list.push({
    ...(rdItems[0] || {}),
    id: 'rd-testing:main',
    title: 'RD TESTING',
    icon: 'microchip',
    path: '/plugins/rd-testing',
    order: 17,
    children: rdChildren,
  });

  // Gộp mọi menu con Testing còn sót lại thành đúng 2 mục theo vai trò.
  // Link ?tab=... cũ vẫn mở được qua thanh điều hướng bên trong TestingView.
  // Legacy JWT tokens issued before migration 037 may lack the testing menu keys.
  // Fall back to the role menu matrix only when the key is absent from the token.
  const roleFallbackPermissions: Record<string, string[]> = {
    'MENU:TESTING-OPERATION:VIEW': ['SUPER_ADMIN', 'ADMIN', 'SUB_ADMIN', 'ENGINEERING', 'OPERATOR', 'QC'],
    'MENU:TESTING-DEV:VIEW': ['SUPER_ADMIN', 'ADMIN', 'SUB_ADMIN', 'ENGINEERING'],
    'MENU:DEVICE-PAYLOAD:VIEW': ['SUPER_ADMIN', 'ADMIN', 'SUB_ADMIN', 'ENGINEERING', 'OPERATOR', 'QC'],
  };
  const canTesting = (permission: string) => {
    if (authStore.isAdmin || authStore.hasPermission(permission)) return true;
    if (authStore.permissions.includes(permission)) return false;
    const upperRoles = authStore.roles.map((r: string) => String(r).toUpperCase().trim());
    const allowed = roleFallbackPermissions[permission.toUpperCase()] || [];
    return upperRoles.some((r) => allowed.includes(r));
  };
  list = list.filter((m: any) => {
    const id = String(m.id || '').toLowerCase();
    const path = String(m.path || '').toLowerCase();
    return !(id.startsWith('testing:') || path.startsWith('/plugins/testing'));
  });

  if (canTesting('menu:testing-operation:view')) {
    list.push({
      id: 'testing:operation',
      title: 'LoRaWAN Testing — Operation',
      icon: 'boxes-stacked',
      path: '/plugins/testing?tab=test-batch',
      order: 17,
    });
  }
  if (canTesting('menu:testing-dev:view')) {
    list.push({
      id: 'testing:dev',
      title: 'LoRaWAN Testing — Dev',
      icon: 'diagram-project',
      path: '/plugins/testing?tab=list-preconfig',
      order: 18,
    });
  }

  const hasPayloadMenu = list.some((m: any) => m.id === 'device-payload:main' || m.path === '/plugins/device-payload');
  if (!canTesting('menu:device-payload:view')) {
    list = list.filter((m: any) => !(m.id === 'device-payload:main' || m.path === '/plugins/device-payload'));
  } else if (!hasPayloadMenu) {
    list.push({
      id: 'device-payload:main',
      title: 'Device Payload',
      icon: 'desktop',
      path: '/plugins/device-payload',
      order: 19,
    });
  } else {
    const dp = list.find((m: any) => m.id === 'device-payload:main' || m.path === '/plugins/device-payload');
    if (dp) {
      dp.title = 'Device Payload';
      dp.order = 19;
    }
  }

  return list.sort((a: any, b: any) => (a.order || 100) - (b.order || 100));
});

function toggleSidebar() {
  isCollapse.value = !isCollapse.value;
}

async function handleUserCommand(cmd: string) {
  if (cmd === 'logout') {
    await authStore.logout();
    await router.replace('/auth/login');
  } else if (cmd === 'dashboard') {
    router.push('/dashboard');
  } else if (cmd === 'roles') {
    router.push('/roles');
  } else if (cmd === 'profile') {
    profileModalVisible.value = true;
  }
}
</script>

<style scoped>
.layout-container {
  font-family: var(--cyber-font-body);
}

.layout-content:has(.launcher-view) {
  overflow: hidden !important;
  padding: 8px 16px !important;
}

.fade-transform-enter-active,
.fade-transform-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}

.fade-transform-enter-from {
  opacity: 0;
  transform: translateY(4px);
}

.fade-transform-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}
</style>