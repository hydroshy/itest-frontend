import type { FrontendPluginDefinition } from '@itest/frontend-sdk';
import RdTestingView from './views/RdTestingView.vue';

export const rdTestingPlugin: FrontendPluginDefinition = {
  manifest: {
    id: 'rd-testing',
    name: 'RD TESTING',
    version: '1.0.0',
    sdkVersion: '^1.0.0',
    description: 'Phân hệ kiểm thử sản phẩm R&D linh hoạt (LoRaWAN & Sigfox, cắm cáp đọc thông tin, tự động đăng ký Network Server)',
    author: 'ITEST IoT Platform Team',
    features: [
      {
        id: 'rd-testing:register',
        title: 'RD Create Device',
        description: 'Đăng ký thiết bị R&D',
        icon: 'Cpu',
        tab: 'register',
        route: '/plugins/rd-testing?tab=register',
        order: 1,
      },
      {
        id: 'rd-testing:devices',
        title: 'RD List Device',
        description: 'Danh sách thiết bị R&D đã đăng ký',
        icon: 'List',
        tab: 'devices',
        route: '/plugins/rd-testing?tab=devices',
        order: 2,
      },
      {
        id: 'rd-testing:troubleshoot',
        title: 'RD Decode Uplink',
        description: 'Decode uplink của thiết bị R&D',
        icon: 'Activity',
        tab: 'troubleshoot',
        route: '/plugins/rd-testing?tab=troubleshoot',
        order: 3,
      },
    ],
  },

  async setup(context) {
    context.logger.info('Initializing RD Testing frontend plugin');

    context.registerRoute({
      path: '/plugins/rd-testing',
      name: 'rd-testing-plugin',
      component: RdTestingView,
      meta: {
        title: 'RD TESTING',
        icon: 'Cpu',
        requiresAuth: true,
      },
    });

    context.registerMenu({
      id: 'rd-testing-menu',
      title: 'RD TESTING',
      icon: 'microchip',
      path: '/plugins/rd-testing',
      order: 17,
      children: [
        {
          id: 'rd-testing-menu-register',
          title: 'RD Create Device',
          icon: 'circle-plus',
          path: '/plugins/rd-testing?tab=register',
        },
        {
          id: 'rd-testing-menu-devices',
          title: 'RD List Device',
          icon: 'list-check',
          path: '/plugins/rd-testing?tab=devices',
        },
        {
          id: 'rd-testing-menu-troubleshoot',
          title: 'RD Decode Uplink',
          icon: 'chart-line',
          path: '/plugins/rd-testing?tab=troubleshoot',
        },
      ],
    });
  },
};

export default rdTestingPlugin;
export { RdTestingView };
