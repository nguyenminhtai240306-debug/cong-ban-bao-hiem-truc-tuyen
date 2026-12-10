import React, { useEffect, useLayoutEffect, useState } from 'react';
import { DEFAULT_SCREEN, SCREEN_META } from './config/screens';

// Customer pages (KH1–KH6)
import MainPage from './pages/customer/MainPage';
import TinhPhiPage from './pages/customer/TinhPhiPage';
import DatMuaPage from './pages/customer/DatMuaPage';
import KetQuaPage from './pages/customer/KetQuaPage';
import TraCuuPage from './pages/customer/TraCuuPage';
import TaiKhoanPage from './pages/customer/TaiKhoanPage';

// Admin pages (QT1–QT7)
import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import AdminDonHangPage from './pages/admin/AdminDonHangPage';
import AdminChiTietDonPage from './pages/admin/AdminChiTietDonPage';
import AdminDoiSoatPage from './pages/admin/AdminDoiSoatPage';
import AdminBieuPhiPage from './pages/admin/AdminBieuPhiPage';
import AdminNoiDungPage from './pages/admin/AdminNoiDungPage';
import AdminBaoCaoPage from './pages/admin/AdminBaoCaoPage';

// Isolated per-screen stylesheets (injected into <style id="screen-style"> identically to original HTML)
import mainCss from './styles/customer/Main.css?raw';
import tinhPhiCss from './styles/customer/TinhPhi.css?raw';
import datMuaCss from './styles/customer/DatMua.css?raw';
import ketQuaCss from './styles/customer/KetQua.css?raw';
import traCuuCss from './styles/customer/TraCuu.css?raw';
import taiKhoanCss from './styles/customer/TaiKhoan.css?raw';
import adminDashboardCss from './styles/admin/AdminDashboard.css?raw';
import adminDonHangCss from './styles/admin/AdminDonHang.css?raw';
import adminChiTietDonCss from './styles/admin/AdminChiTietDon.css?raw';
import adminDoiSoatCss from './styles/admin/AdminDoiSoat.css?raw';
import adminBieuPhiCss from './styles/admin/AdminBieuPhi.css?raw';
import adminNoiDungCss from './styles/admin/AdminNoiDung.css?raw';
import adminBaoCaoCss from './styles/admin/AdminBaoCao.css?raw';

const SCREEN_REGISTRY = {
  TrangChu: { Component: MainPage, css: mainCss },
  TinhPhi: { Component: TinhPhiPage, css: tinhPhiCss },
  DatMua: { Component: DatMuaPage, css: datMuaCss },
  KetQua: { Component: KetQuaPage, css: ketQuaCss },
  TraCuu: { Component: TraCuuPage, css: traCuuCss },
  TaiKhoan: { Component: TaiKhoanPage, css: taiKhoanCss },
  AdminDashboard: { Component: AdminDashboardPage, css: adminDashboardCss },
  AdminDonHang: { Component: AdminDonHangPage, css: adminDonHangCss },
  AdminChiTietDon: { Component: AdminChiTietDonPage, css: adminChiTietDonCss },
  AdminDoiSoat: { Component: AdminDoiSoatPage, css: adminDoiSoatCss },
  AdminBieuPhi: { Component: AdminBieuPhiPage, css: adminBieuPhiCss },
  AdminNoiDung: { Component: AdminNoiDungPage, css: adminNoiDungCss },
  AdminBaoCao: { Component: AdminBaoCaoPage, css: adminBaoCaoCss }
};

function resolveRoute(pathname, hash) {
  // Support legacy hash routes like #/Main, #/Main/hoi-dap, #/TinhPhi
  const hashMatch = (hash || '').match(/^#\/([A-Za-z0-9_]+)(?:\/(.+))?$/);
  if (hashMatch) {
    let key = hashMatch[1];
    if (key === 'Main') key = DEFAULT_SCREEN;
    if (key.toLowerCase() === 'admin') key = 'AdminDashboard';
    const anchor = hashMatch[2] ? decodeURIComponent(hashMatch[2]) : null;
    if (SCREEN_META[key]) {
      return { name: key, anchor, canonicalUrl: `/${key}${anchor ? `#${anchor}` : ''}` };
    }
  }

  const cleanPath = (pathname || '/').replace(/\/+$/, '') || '/';
  const segments = cleanPath.slice(1).split('/').filter(Boolean);
  let key = segments[0] || DEFAULT_SCREEN;
  let anchor = segments[1] ? decodeURIComponent(segments[1]) : null;

  if (!anchor && hash && hash.startsWith('#') && !hash.startsWith('#/')) {
    anchor = decodeURIComponent(hash.slice(1));
  }

  if (key === 'Main' || key.toLowerCase() === 'trangchu') key = DEFAULT_SCREEN;
  if (key.toLowerCase() === 'admin') key = 'AdminDashboard';

  if (!SCREEN_META[key]) {
    key = DEFAULT_SCREEN;
    anchor = null;
  }

  return { name: key, anchor, canonicalUrl: `/${key}${anchor ? `#${anchor}` : ''}` };
}

function getCurrentRoute() {
  return resolveRoute(window.location.pathname, window.location.hash);
}

export default function App() {
  const [routeState, setRouteState] = useState(getCurrentRoute);

  useEffect(() => {
    const syncRoute = () => {
      const next = getCurrentRoute();
      const currentFull = `${window.location.pathname}${window.location.hash}`;
      if (currentFull !== next.canonicalUrl) {
        window.history.replaceState(null, '', next.canonicalUrl);
      }
      setRouteState(next);
    };

    syncRoute();

    const onPopState = () => syncRoute();
    const onHashChange = () => syncRoute();

    const onDocClick = (e) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
        return;
      }
      const path = e.composedPath ? e.composedPath() : [e.target];
      for (let i = 0; i < path.length; i++) {
        const node = path[i];
        if (node.localName === 'a' && node.hasAttribute && node.hasAttribute('href')) {
          const href = node.getAttribute('href');
          if (!href) return;

          if (href === '#') {
            e.preventDefault();
            return;
          }

          // In-page anchor link like #san-pham
          if (href.startsWith('#') && !href.startsWith('#/')) {
            e.preventDefault();
            const target = document.getElementById(href.slice(1));
            if (target) target.scrollIntoView({ behavior: 'smooth' });
            return;
          }

          // Internal route link (/TrangChu, /TinhPhi, /TrangChu#hoi-dap, or legacy #/...)
          if (href.startsWith('/') || href.startsWith('#/')) {
            e.preventDefault();
            const url = href.startsWith('#/')
              ? resolveRoute('/', href)
              : resolveRoute(href.split('#')[0], href.includes('#') ? `#${href.split('#')[1]}` : '');

            window.history.pushState(null, '', url.canonicalUrl);
            setRouteState({ ...url, _ts: Date.now() });
            return;
          }
          return;
        }
      }
    };

    window.addEventListener('popstate', onPopState);
    window.addEventListener('hashchange', onHashChange);
    document.addEventListener('click', onDocClick);

    return () => {
      window.removeEventListener('popstate', onPopState);
      window.removeEventListener('hashchange', onHashChange);
      document.removeEventListener('click', onDocClick);
    };
  }, []);

  const activeEntry = SCREEN_REGISTRY[routeState.name] || SCREEN_REGISTRY[DEFAULT_SCREEN];
  const ActiveScreen = activeEntry.Component;

  useLayoutEffect(() => {
    let styleEl = document.getElementById('screen-style');
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = 'screen-style';
      document.head.appendChild(styleEl);
    }
    styleEl.textContent = activeEntry.css;

    const meta = SCREEN_META[routeState.name] || SCREEN_META[DEFAULT_SCREEN];
    document.title = `${meta.title} – Bảo hiểm ABC`;
  }, [routeState.name, activeEntry.css]);

  useEffect(() => {
    if (routeState.anchor) {
      const target = document.getElementById(routeState.anchor);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    window.scrollTo(0, 0);
  }, [routeState]);

  return <ActiveScreen />;
}
