import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { getCompanyConfigApi } from '../services/productService';

const DEFAULT_COMPANY = {
  company_name: 'Công ty bảo hiểm ABC',
  short_name: 'BẢO HIỂM ABC',
  logo_path: null,
  tax_code: '0300000000',
  address: '[địa chỉ trụ sở]',
  hotline: '1900 xxxx',
  support_email: '[email hỗ trợ]',
  vat_rate: 10,
  policy_rules_version: 'QT-XM-2027.1',
  watermark_text: 'BẢN THỬ NGHIỆM – KHÔNG CÓ GIÁ TRỊ'
};

const CompanyContext = createContext({
  company: DEFAULT_COMPANY,
  refreshCompany: async () => DEFAULT_COMPANY
});

export function CompanyProvider({ children }) {
  const [company, setCompany] = useState(DEFAULT_COMPANY);

  const refreshCompany = useCallback(async () => {
    try {
      const data = await getCompanyConfigApi();
      if (data) {
        setCompany((prev) => ({ ...prev, ...data }));
        return data;
      }
    } catch {
      // Giu gia tri mac dinh neu backend tam chua bat
    }
    return DEFAULT_COMPANY;
  }, []);

  useEffect(() => {
    refreshCompany();
  }, [refreshCompany]);

  return (
    <CompanyContext.Provider value={{ company, refreshCompany }}>
      {children}
    </CompanyContext.Provider>
  );
}

export function useCompany() {
  return useContext(CompanyContext);
}
