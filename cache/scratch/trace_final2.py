from pathlib import Path
p = Path('/opt/data/projects/itest/itest-frontend/plugins/device-traceability/frontend/views/DeviceTraceabilityView.vue')
s = p.read_text()
m = [
('title="Số lượng devices đã cấu hình đạt"','title="Number of devices successfully configured"'),
("'📥 Import Device CSV vào Sản Phẩm này...'","'📥 Import Device CSV into this product...'"),
('`Bạn có chắc chắn muốn xóa devices "${identifier}" không? Thao tác này không thể hoàn tác.`','`Are you sure you want to delete device "${identifier}"? This action cannot be undone.`'),
('`Bạn có chắc chắn muốn xóa SO "${soNumber}" và tất cả WA/devices liên quan không? Thao tác này không thể hoàn tác.`','`Are you sure you want to delete SO "${soNumber}" and all related WA/devices? This action cannot be undone.`'),
('`Bạn có chắc chắn muốn xóa WA "${waNumber}" và tất cả devices liên quan không?`','`Are you sure you want to delete WA "${waNumber}" and all related devices?`'),
('`Bạn có chắc chắn muốn xóa tất cả devices có ITEM CODE "${itemCode}" thuộc SO này không?`','`Are you sure you want to delete all devices with ITEM CODE "${itemCode}" in this SO?`'),
]
for a,b in m:
    print('OK' if a in s else 'MISS', a[:45]); s=s.replace(a,b)
p.write_text(s)
