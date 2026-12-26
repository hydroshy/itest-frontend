from pathlib import Path
p = Path('/opt/data/projects/itest/itest-frontend/plugins/device-traceability/frontend/views/DeviceTraceabilityView.vue')
s = p.read_text()
# (4) remove 3 header buttons in both header blocks, keep Refresh + child Import CSV button
blocks = [
'''        <button v-if="isSoTreeTab" class="btn btn-warning btn-sm gap-1" @click="openDisSyncDialog">
          <Download class="w-4 h-4" /> Đồng bộ từ DIS (Odoo)
        </button>
        <button v-if="isSoTreeTab" class="btn btn-primary btn-sm gap-1" @click="openCreateSoDialog">
          <Plus class="w-4 h-4" /> Tạo Sale Order Mới
        </button>
        <button v-if="isSoTreeTab" class="btn btn-success btn-sm gap-1" @click="openImportCsvDialog">
          <Upload class="w-4 h-4" /> Import CSV Thiết Bị
        </button>
''',
'''        <button class="btn btn-warning btn-sm gap-1" @click="openDisSyncDialog">
          <Download class="w-4 h-4" /> Đồng bộ từ DIS (Odoo)
        </button>
        <button class="btn btn-primary btn-sm gap-1" @click="openCreateSoDialog">
          <Plus class="w-4 h-4" /> Tạo Sale Order Mới
        </button>
        <button class="btn btn-success btn-sm gap-1" @click="openImportCsvDialog">
          <Upload class="w-4 h-4" /> Import CSV Thiết Bị
        </button>
''']
for b in blocks:
    print('HEADER BLOCK', 'OK' if b in s else 'MISS')
    s = s.replace(b, '')
# (3) AppEUI - prefer value read from device (test_raw_data.app_eui), fallback 00000000
s = s.replace(
 "const val = cell.getValue() || row.APP_EUI || row.app_eui || row.test_raw_data?.app_eui || row.testRawData?.app_eui || '-';",
 "const val = cell.getValue() || row.test_raw_data?.app_eui || row.testRawData?.app_eui || row.APP_EUI || row.app_eui || '00000000';")
s = s.replace(
 "const val = cell.getValue() || row.app_eui || row.test_raw_data?.app_eui || row.testRawData?.app_eui || '-';",
 "const val = cell.getValue() || row.test_raw_data?.app_eui || row.testRawData?.app_eui || row.app_eui || '00000000';")
print('APPEUI 1', "row.APP_EUI || row.app_eui || '00000000'" in s)
# (2) tab cache: load each tab only once, redraw afterwards
old = '''const onTabChange = (tabName: any) => {
  nextTick(() => {
    if (tabName === 'sale-orders' || tabName === 'so-item-device') {
      if (!soTabulator) {
        initSoTreeTable();
      } else {
        soTabulator.redraw(true);
      }
      loadSoTreeData();
    } else if (tabName === 'device-testing') {
      if (!testingTabulator) {
        initTestingTable();
      } else {
        testingTabulator.redraw(true);
      }
      loadTestingDevices();
    } else if (tabName === 'device-final-config') {
      if (!configTabulator) {
        initConfigTable();
      } else {
        configTabulator.redraw(true);
      }
      loadFinalConfigDevices();
    }
  });
};'''
new = '''const loadedTabs = new Set<string>();
const onTabChange = (tabName: any) => {
  nextTick(() => {
    if (tabName === 'sale-orders' || tabName === 'so-item-device') {
      const first = !soTabulator;
      if (first) initSoTreeTable(); else soTabulator.redraw(true);
      if (first || !loadedTabs.has('so')) { loadSoTreeData(); loadedTabs.add('so'); }
    } else if (tabName === 'device-testing') {
      const first = !testingTabulator;
      if (first) initTestingTable(); else testingTabulator.redraw(true);
      if (first || !loadedTabs.has('testing')) { loadTestingDevices(); loadedTabs.add('testing'); }
    } else if (tabName === 'device-final-config') {
      const first = !configTabulator;
      if (first) initConfigTable(); else configTabulator.redraw(true);
      if (first || !loadedTabs.has('config')) { loadFinalConfigDevices(); loadedTabs.add('config'); }
    }
  });
};'''
print('TAB CACHE', 'OK' if old in s else 'MISS')
s = s.replace(old, new)
p.write_text(s)
print('done')
