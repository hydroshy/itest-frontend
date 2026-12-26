from pathlib import Path
base = Path('/opt/data/projects/itest/itest-frontend/plugins/device-traceability/frontend/')
files = [base/'views/DeviceTraceabilityView.vue'] + sorted((base/'components').glob('*.vue'))
M = [
('Quản Lý Truy Xuất Nguồn Gốc (Traceability)','Traceability Management'),
('Quản lý Sale Order, Work Authorization, Thiết Bị Kiểm Thử &amp; Cấu Hình Cuối','Manage Sale Orders, Work Authorizations, tested devices and Final Config'),
('Trở về Menu','Back to Menu'),('Đồng bộ từ DIS (Odoo)','Sync from DIS (Odoo)'),('Tạo Sale Order Mới','Create Sale Order'),('Import CSV Thiết Bị','Import Device CSV'),('Làm mới dữ liệu','Refresh Data'),('Làm Mới','Refresh'),('Làm mới','Refresh'),
('SO &rarr; WA (Đơn Hàng &amp; Lệnh SX)','SO &rarr; WA (Orders &amp; Work Authorizations)'),
('DEVICE TESTING LIST (Danh Sách Kiểm Thử)','DEVICE TESTING LIST'),
('DEVICE FINAL CONFIG LIST (Cấu Hình Cuối)','DEVICE FINAL CONFIG LIST'),
('Tìm mã SO...','Search SO code...'),('Tìm tên khách hàng...','Search customer name...'),('Tìm kiếm','Search'),('Tìm','Search'),
('Tìm S/N hoặc DevEUI...','Search S/N or DevEUI...'),
('Tìm mã SO (VD: SO26...), khách hàng...','Search SO code (e.g. SO26...), customer...'),
('Tìm mã WA...','Search WA code...'),
('Tìm kiếm mã SO...','Search SO code...'),
('Thêm SO','Add SO'),('Thêm WA','Add WA'),('Thêm','Add'),('Thêm thiết bị','Add Device'),('Thêm Item Code','Add Item Code'),
('Tạo SO','Create SO'),('Tạo WA','Create WA'),('Tạo mới','Create New'),('Tạo Sale Order','Create Sale Order'),
('Tạo Work Authorization (WA)...','Create Work Authorization (WA)...'),
('Xóa','Delete'),('Xoá','Delete'),('Xóa ngay','Delete Now'),('Sửa','Edit'),('Chỉnh sửa','Edit'),
('Đóng','Close'),('Hủy','Cancel'),('Huỷ','Cancel'),('Xác nhận','Confirm'),('Xác Nhận','Confirm'),('Lưu','Save'),('Gửi','Submit'),
('Chọn','Select'),('Chọn tất cả','Select All'),('Bỏ chọn','Clear Selection'),
('Trạng thái','Status'),('Thao tác','Actions'),('Thao Tác','Actions'),('Mã','Code'),('Tên','Name'),('Mô tả','Description'),
('Ngày','Date'),('Ngày tạo','Created At'),('Ngày cập nhật','Updated At'),('Số lượng','Quantity'),('Kế hoạch','Plan'),('Thực tế','Actual'),
('Khách hàng','Customer'),('Đơn hàng','Order'),('Đơn Hàng','Order'),('Mặt hàng','Item'),('Mặt Hàng','Item'),(' Thiết bị',' Device'),('Thiết bị','Device'),('Thiết Bị','Device'),
('Sale Order',''), # placeholder no-op guard below
]
M = [(a,b) for a,b in M if b]  # drop no-op
for f in files:
    s = f.read_text()
    n = 0
    for a,b in M:
        if a in s: s = s.replace(a,b); n += 1
    f.write_text(s)
    print(f.name, 'replacements', n)
