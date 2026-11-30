import type { FrontendPluginDefinition } from '@itest/frontend-sdk';
import DevicePayloadStandaloneView from './views/DevicePayloadStandaloneView.vue';

export const devicePayloadPlugin: FrontendPluginDefinition = {
  manifest: {
    id: 'device-payload',
    name: 'DEVICE PAYLOAD',
    version: '1.0.0',
    sdkVersion: '^1.0.0',
    description: 'Giám sát trực tiếp dữ liệu thô hex và payload đã giải mã từ trạm testing (phân hệ độc lập)',
    author: 'ITEST IoT Platform Team',
    features: [
      {
        id: 'device-payload:live',
        title: 'Giám Sát Payload Trực Tiếp',
        description: 'Giám sát trực tiếp dữ liệu thô hex và payload đã giải mã từ trạm testing theo thời gian thực',
        icon: 'Monitor',
        tab: 'live',
        route: '/plugins/device-payload',
        order: 1,
      },
    ],
  },

  async setup(context) {
    context.logger.info('Initializing Device Payload standalone frontend plugin');

    context.registerRoute({
      path: '/plugins/device-payload',
      name: 'device-payload-plugin',
      component: DevicePayloadStandaloneView,
      meta: {
        title: 'DEVICE PAYLOAD',
        icon: 'Monitor',
        requiresAuth: true,
      },
    });

    context.registerMenu({
      id: 'device-payload-menu',
      title: 'DEVICE PAYLOAD',
      icon: 'desktop',
      path: '/plugins/device-payload',
      order: 18,
    });
  },
};

export default devicePayloadPlugin;
export { DevicePayloadStandaloneView };
