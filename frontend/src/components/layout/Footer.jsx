import React from 'react';
import { useCompany } from '../../context/CompanyContext';
import { getPolicyRulesPdfUrl } from '../../services/productService';

export default function Footer() {
  const { company } = useCompany();
  const rulesPdfUrl = getPolicyRulesPdfUrl();
  return (
    <footer style={{ fontFamily: 'Roboto, Arial, sans-serif', background: '#2F2E33', color: '#D9D6D2', fontSize: '14px', lineHeight: 1.6 }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '48px 24px 32px', boxSizing: 'border-box', display: 'flex', flexWrap: 'wrap', gap: '32px 48px' }}>
        <div style={{ flex: '2 1 280px' }}>
          <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
            <span style={{ width: '40px', height: '40px', borderRadius: '11px', background: '#F4763F', color: '#FFFFFF', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                <path d="M9 12l2 2 4-4" />
              </svg>
            </span>
            <span style={{ fontFamily: 'Montserrat, Arial, sans-serif', fontWeight: 800, fontSize: '17px', color: '#FFFFFF', letterSpacing: '0.02em' }}>{company.short_name}</span>
          </div>
          <p style={{ margin: '16px 0 0', maxWidth: '360px', color: '#BDB9B4' }}>
            Tính phí, thanh toán và nhận giấy chứng nhận điện tử trong vài phút, ngay trên điện thoại.
          </p>
          <p style={{ margin: '16px 0 0', display: 'inline-block', padding: '6px 12px', border: '1px solid #5A5860', borderRadius: '8px', color: '#E9E7E4', fontSize: '13px' }}>
            Sản phẩm đồ án thực tập · môi trường thử nghiệm
          </p>
        </div>

        <div style={{ flex: '1 1 160px' }}>
          <h2 style={{ fontFamily: 'Montserrat, Arial, sans-serif', fontSize: '13px', fontWeight: 700, color: '#FFFFFF', margin: '0 0 12px', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Sản phẩm</h2>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <li><a href="/TinhPhi" style={{ color: '#D9D6D2', textDecoration: 'none' }}>Bảo hiểm xe máy</a></li>
            <li><a href="/TrangChu#san-pham" style={{ color: '#D9D6D2', textDecoration: 'none' }}>Bảo hiểm du lịch trong nước</a></li>
          </ul>
        </div>

        <div style={{ flex: '1 1 180px' }}>
          <h2 style={{ fontFamily: 'Montserrat, Arial, sans-serif', fontSize: '13px', fontWeight: 700, color: '#FFFFFF', margin: '0 0 12px', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Hỗ trợ</h2>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <li><a href="/TraCuu" style={{ color: '#D9D6D2', textDecoration: 'none' }}>Tra cứu giấy chứng nhận</a></li>
            <li><a href="/TrangChu#hoi-dap" style={{ color: '#D9D6D2', textDecoration: 'none' }}>Câu hỏi thường gặp</a></li>
            <li><a href={rulesPdfUrl} target="_blank" rel="noreferrer" style={{ color: '#D9D6D2', textDecoration: 'none' }}>Quy tắc bảo hiểm</a></li>
            <li><a href="#" style={{ color: '#D9D6D2', textDecoration: 'none' }}>Chính sách xử lý dữ liệu cá nhân</a></li>
          </ul>
        </div>

        <div style={{ flex: '1 1 200px' }}>
          <h2 style={{ fontFamily: 'Montserrat, Arial, sans-serif', fontSize: '13px', fontWeight: 700, color: '#FFFFFF', margin: '0 0 12px', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Liên hệ</h2>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <li>Hotline <strong style={{ color: '#FFFFFF' }}>{company.hotline}</strong> (24/7)</li>
            <li>Email: {company.support_email || '[email hỗ trợ]'}</li>
            <li>Địa chỉ: {company.address || '[địa chỉ trụ sở]'}</li>
          </ul>
        </div>
      </div>

      <div style={{ borderTop: '1px solid #45434A' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '16px 24px', boxSizing: 'border-box', display: 'flex', flexWrap: 'wrap', gap: '8px 24px', justifyContent: 'space-between', color: '#A9A6A2', fontSize: '13px' }}>
          <span>© 2027 Bảo hiểm ABC. Bản thử nghiệm, không phát hành hợp đồng thật.</span>
          <span>Thanh toán: Ví MoMo · VNPay (môi trường thử)</span>
        </div>
      </div>
    </footer>
  );
}
