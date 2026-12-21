import type { FrontendPluginDefinition } from '@itest/frontend-sdk';
import DecoderView from './views/DecoderView.vue';

export const decoderPlugin: FrontendPluginDefinition = {
  manifest: {
    id: 'decoder',
    name: 'DECODER SYSTEM',
    version: '1.0.0',
    sdkVersion: '^1.0.0',
    description: 'Manage and execute LoRaWAN JS payload decoder scripts by SKU & LONG_FW from MemMap, with integrated test sandbox',
    author: 'ITEST IoT Platform Team',
    features: [
      {
        id: 'decoder:scripts',
        title: 'Payload Decoder',
        description: 'Manage LoRaWAN decoder scripts by SKU and LONG_FW',
        icon: 'Cpu',
        tab: 'list',
        route: '/plugins/decoder?tab=list',
        order: 1,
      },
      {
        id: 'decoder:memmaps',
        title: 'MemMap Lookup',
        description: 'Look up Decoder configuration status for SKUs & LONG_FW in MemMap',
        icon: 'Document',
        tab: 'memmaps',
        route: '/plugins/decoder?tab=memmaps',
        order: 2,
      },
    ],
  },

  async setup(context) {
    context.logger.info('Initializing Decoder System frontend plugin');

    context.registerRoute({
      path: '/plugins/decoder',
      name: 'decoder-plugin',
      component: DecoderView,
      meta: {
        title: 'DECODER',
        requiresAuth: true,
      },
    });

    context.registerMenu({
      id: 'decoder-menu',
      title: 'DECODER',
      icon: 'file-code',
      path: '/plugins/decoder',
      order: 16,
      children: [
        {
          id: 'decoder-menu-scripts',
          title: 'SCRIPT LIST',
          icon: 'file-code',
          path: '/plugins/decoder?tab=list',
        },
        {
          id: 'decoder-menu-memmaps',
          title: 'MEMMAP LOOKUP',
          icon: 'table-list',
          path: '/plugins/decoder?tab=memmaps',
        },
      ],
    });
  },
};

export default decoderPlugin;
