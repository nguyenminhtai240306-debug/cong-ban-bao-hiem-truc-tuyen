export const DEFAULT_SCREEN = 'TrangChu';

export const SCREEN_ORDER = [
  'TrangChu',
  'TinhPhi',
  'DatMua',
  'ThanhToanGia',
  'KetQua',
  'TraCuu',
  'TaiKhoan',
  'DangNhap',
  'DangKy',
  'AdminDashboard',
  'AdminDonHang',
  'AdminChiTietDon',
  'AdminDoiSoat',
  'AdminBieuPhi',
  'AdminNoiDung',
  'AdminBaoCao'
];

export const SCREEN_META = {
  TrangChu: {
    title: 'Trang chủ',
    code: 'KH1',
    label: 'Trang chủ',
    group: 'kh',
    ext: false,
    access: 'public',
    desc: 'Tính phí nhanh, mua trong 3 bước, tra cứu GCN, câu hỏi thường gặp'
  },
  TinhPhi: {
    title: 'Tính phí bảo hiểm xe máy',
    code: 'KH2',
    label: 'Tính phí xe máy',
    group: 'kh',
    ext: false,
    access: 'public',
    desc: 'Chọn loại xe và thời hạn; chi tiết phí, VAT'
  },
  DatMua: {
    title: 'Thông tin và thanh toán',
    code: 'KH3',
    label: 'Thông tin và thanh toán',
    group: 'kh',
    ext: false,
    access: 'auth',
    desc: 'Thông tin chủ xe, chọn cách thanh toán, đồng ý quy tắc'
  },
  ThanhToanGia: {
    title: 'Cổng thanh toán MoMo (thử)',
    code: 'PAY',
    label: 'Thanh toán giả lập',
    group: 'kh',
    ext: false,
    access: 'auth',
    desc: 'Trang giả lập cổng thanh toán MoMo (chế độ PAYMENT_DRIVER=fake)'
  },
  KetQua: {
    title: 'Thanh toán thành công',
    code: 'KH4',
    label: 'Thanh toán thành công',
    group: 'kh',
    ext: false,
    access: 'auth',
    desc: 'Kết quả thanh toán, xem trước GCN có mã QR, tải PDF'
  },
  TraCuu: {
    title: 'Tra cứu giấy chứng nhận',
    code: 'KH5',
    label: 'Tra cứu GCN',
    group: 'kh',
    ext: false,
    access: 'public',
    desc: 'Tra theo số GCN hoặc mã QR; trạng thái hiệu lực'
  },
  TaiKhoan: {
    title: 'Hợp đồng của tôi',
    code: 'KH6',
    label: 'Hợp đồng của tôi',
    group: 'kh',
    ext: false,
    access: 'auth',
    desc: 'Danh sách hợp đồng, tải lại GCN'
  },
  DangNhap: {
    title: 'Đăng nhập',
    code: 'AUTH',
    label: 'Đăng nhập',
    group: 'kh',
    ext: false,
    access: 'public',
    desc: 'Đăng nhập tài khoản Bảo hiểm ABC'
  },
  DangKy: {
    title: 'Đăng ký tài khoản',
    code: 'AUTH',
    label: 'Đăng ký',
    group: 'kh',
    ext: false,
    access: 'public',
    desc: 'Tạo tài khoản khách hàng mới'
  },
  AdminDashboard: {
    title: 'Dashboard tổng quan',
    code: 'QT1',
    label: 'Dashboard',
    group: 'qt',
    ext: false,
    access: 'admin',
    desc: 'Số đơn, doanh thu theo ngày, đơn mới nhất'
  },
  AdminDonHang: {
    title: 'Quản lý đơn hàng',
    code: 'QT2',
    label: 'Đơn hàng',
    group: 'qt',
    ext: false,
    access: 'admin',
    desc: 'Lọc theo trạng thái, tìm kiếm đơn'
  },
  AdminChiTietDon: {
    title: 'Chi tiết đơn hàng',
    code: 'QT3',
    label: 'Chi tiết đơn',
    group: 'qt',
    ext: false,
    access: 'admin',
    desc: 'Thông tin đơn, nhật ký thanh toán, gửi lại GCN'
  },
  AdminDoiSoat: {
    title: 'Đối soát thanh toán',
    code: 'QT4',
    label: 'Đối soát thanh toán',
    group: 'qt',
    ext: true,
    access: 'admin',
    desc: 'Kết quả đối soát theo ngày, giao dịch lệch'
  },
  AdminBieuPhi: {
    title: 'Sản phẩm và biểu phí',
    code: 'QT5',
    label: 'Sản phẩm và biểu phí',
    group: 'qt',
    ext: false,
    access: 'admin',
    desc: 'Sửa bảng phí theo loại xe và VAT'
  },
  AdminNoiDung: {
    title: 'Quản lý nội dung',
    code: 'QT6',
    label: 'Nội dung (CMS)',
    group: 'qt',
    ext: true,
    access: 'admin',
    desc: 'Sửa nội dung trang sản phẩm, banner'
  },
  AdminBaoCao: {
    title: 'Thống kê và báo cáo',
    code: 'QT7',
    label: 'Thống kê và báo cáo',
    group: 'qt',
    ext: true,
    access: 'admin',
    desc: 'Doanh thu theo tháng, so sánh theo sản phẩm'
  }
};
