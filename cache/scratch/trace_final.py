from pathlib import Path
base = Path('/opt/data/projects/itest/itest-frontend/plugins/device-traceability/frontend/')
view = base/'views/DeviceTraceabilityView.vue'
s = view.read_text()
m = [
('Quản lý Sale Order, Work Authorization, Thiết Bị Kiểm Thử &amp; Cấu Hình Cuối','Manage Sale Orders, Work Authorizations, Tested Devices &amp; Final Configuration'),
('records devices được đọc từ file','device records read from file'),
('(Hiển thị 5 / {{ parsedCsvDevices.length }} records)','(Showing 5 / {{ parsedCsvDevices.length }} records)'),
('Status Bảo Hành','Warranty Status'),
("Đơn hàng này trên DIS chưa liên kết lệnh sản xuất/bảo hành (wa: []). Khi bấm 'Sync to Traceability Database', hệ thống sẽ tự động bóc tách từng dòng sản phẩm (lines) bên dưới để sinh WA tương ứng (định dạng WA/&lt;NĂM&gt;/&lt;MÃ_SO&gt;-&lt;STT&gt;) cho từng mặt hàng để sẵn sàng gán devices tested.","This order has no production/warranty order linked on DIS (wa: []). When clicking 'Sync to Traceability Database', the system automatically splits each product line below to generate the corresponding WA (format WA/&lt;YEAR&gt;/&lt;SO_NUMBER&gt;-&lt;SEQ&gt;) for each item, ready for tested-device assignment."),
("'Không tìm thấy thông tin định danh devices'","'No device identifier found'"),
('`Định dạng JSON Dữ liệu Raw Test không hợp lệ: ${e.message}`','`Invalid Raw Test Data JSON format: ${e.message}`'),
('`Cập nhật thông tin devices ${editingDeviceForm.serialNumber} thành công!`','`Device ${editingDeviceForm.serialNumber} updated successfully!`'),
('`Lỗi cập nhật chi tiết devices: ${err.message}`','`Error updating device details: ${err.message}`'),
("'Customer / Diễn Giải / SKU'","'Customer / Description / SKU'"),
("'Tiến Độ / Status Test'","'Test Progress / Status'"),
('`Số lượng devices đã cấu hình đạt`','`Number of devices successfully configured`'),
("'📥 Import Device CSV vào SO này...'","'📥 Import Device CSV into this SO...'"),
("'📥 Import Device CSV vào Sản Ph phẩm này...'","'📥 Import Device CSV into this product...'"),
("'❌ Xóa ITEM CODE thuộc SO...'","'❌ Delete ITEM CODE from this SO...'"),
("'📥 Import Device CSV vào WA này...'","'📥 Import Device CSV into this WA...'"),
("'🗑️ Xóa devices này'","'🗑️ Delete this device'"),
('`Xóa devices ${data.serialNumber || data.code}`','`Delete device ${data.serialNumber || data.code}`'),
("'Không có dữ liệu devices kiểm thử'","'No tested device data'"),
('`Xóa devices ${data.serialNumber}`','`Delete device ${data.serialNumber}`'),
("'Không có dữ liệu devices cấu hình cuối'","'No final-config device data'"),
("'Status Cấu Hình'","'Config Status'"),
("'Time Cập Nhật'","'Updated At'"),
("'Verification Password không đúng!'","'Incorrect verification password!'"),
("'Cập nhật trạng thái devices thành công!'","'Device status updated successfully!'"),
('`Bạn có chắc chắn muốn xóa devices \\"${identifier}\\" không? Thao tác này không thể hoàn tác.`','`Are you sure you want to delete device "${identifier}"? This action cannot be undone.`'),
("'Confirm xóa devices'","'Confirm Device Deletion'"),
("'Cancel bỏ'","'Cancel'"),
('`Đã xóa devices ${identifier} thành công.`','`Device ${identifier} deleted successfully.`'),
('`Lỗi khi xóa devices: ${err.message}`','`Error deleting device: ${err.message}`'),
('`Bạn có chắc chắn muốn xóa SO \\"${soNumber}\\" và tất cả WA/devices liên quan không? Thao tác này không thể hoàn tác.`','`Are you sure you want to delete SO "${soNumber}" and all related WA/devices? This action cannot be undone.`'),
("'Confirm xóa SO'","'Confirm SO Deletion'"),
('`Bạn có chắc chắn muốn xóa WA \\"${waNumber}\\" và tất cả devices liên quan không?`','`Are you sure you want to delete WA "${waNumber}" and all related devices?`'),
("'Confirm xóa WA'","'Confirm WA Deletion'"),
('`Bạn có chắc chắn muốn xóa tất cả devices có ITEM CODE \\"${itemCode}\\" thuộc SO này không?`','`Are you sure you want to delete all devices with ITEM CODE "${itemCode}" in this SO?`'),
("'Confirm xóa ITEM CODE'","'Confirm ITEM CODE Deletion'"),
('`Đã xóa ITEM CODE ${itemCode} thành công.`','`ITEM CODE ${itemCode} deleted successfully.`'),
('`Lỗi khi xóa ITEM CODE: ${err.message}`','`Error deleting ITEM CODE: ${err.message}`'),
('`Đã phân tích ${parsedItems.length} devices từ CSV.`','`Parsed ${parsedItems.length} device(s) from CSV.`'),
("'Không có records devices nào để import.'","'No device records to import.'"),
('`Đã import thành công: ${resData.importedCount ?? resData.totalImported ?? parsedCsvDevices.value.length} devices (PASS: ${resData.passCount ?? 0}, FAIL: ${resData.failCount ?? 0})!`','`Imported successfully: ${resData.importedCount ?? resData.totalImported ?? parsedCsvDevices.value.length} device(s) (PASS: ${resData.passCount ?? 0}, FAIL: ${resData.failCount ?? 0})!`'),
]
done=miss=0
for a,b in m:
    if a in s: s=s.replace(a,b); done+=1
    else: miss+=1
view.write_text(s)
print('view applied',done,'miss',miss)

cm = {
'DisSyncModal.vue': [('Tra Cứu &amp; Đồng Bộ Sales Order Từ DIS (Odoo ERP)','Search &amp; Sync Sales Orders from DIS (Odoo ERP)')],
'SessionAuditModal.vue': [('Bảng MemMap &amp; Chi Tiết Read-Back','MemMap Table &amp; Read-Back Details')],
'EditDeviceModal.vue': [('Chi Tiết &amp; Chỉnh Sửa Thông Tin Thiết Bị','Device Details &amp; Edit')],
'DeviceTestMetricsModal.vue': [
('Khoảng cách trung bình giữa các packets tin','Average interval between packets'),
('Đối Soát Device Chuẩn','Golden Reference Comparison'),
('Reference device đối chiếu:','Comparison reference device:'),
('Chưa có packets tin {{ source }} packets recorded in this test session.','No {{ source }} packets recorded in this test session.'),
('{{ chart.points.length }} packets DUT · Giá trị gần nhất:','{{ chart.points.length }} DUT packets · Latest value:'),
('Chưa có field số trong packets DUT để vẽ biểu đồ.','No numeric field in DUT packets to chart.'),
('Source Tạo (Source Block)','Source Block'),
('// Danh sách các biến mô phỏng lưu trong Traceability','// Simulation variables stored in Traceability'),
],
}
for fname, ps in cm.items():
    p=base/'components'/fname; t=p.read_text(); d=mi=0
    for a,b in ps:
        if a in t: t=t.replace(a,b); d+=1
        else: mi+=1
    p.write_text(t); print(fname,'applied',d,'miss',mi)
