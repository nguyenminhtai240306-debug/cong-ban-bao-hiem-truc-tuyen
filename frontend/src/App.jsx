import React, { useCallback, useEffect, useLayoutEffect, useState } from 'react';
import { DEFAULT_SCREEN, SCREEN_META } from './config/screens';
import { useAuth } from './context/AuthContext';

// Customer pages (KH1–KH6 + Auth)
import MainPage from './pages/customer/MainPage';
import TinhPhiPage from './pages/customer/TinhPhiPage';
import DatMuaPage from './pages/customer/DatMuaPage';
import FakePayPage from './pages/customer/FakePayPage';
import KetQuaPage from './pages/customer/KetQuaPage';
import TraCuuPage from './pages/customer/TraCuuPage';
import TaiKhoanPage from './pages/customer/TaiKhoanPage';
import AuthPage from './pages/customer/AuthPage';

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
import fakePayCss from './styles/customer/FakePay.css?raw';
import ketQuaCss from './styles/customer/KetQua.css?raw';
import traCuuCss from './styles/customer/TraCuu.css?raw';
import taiKhoanCss from './styles/customer/TaiKhoan.css?raw';
import authCss from './styles/customer/Auth.css?raw';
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
  ThanhToanGia: { Component: FakePayPage, css: fakePayCss },
  KetQua: { Component: KetQuaPage, css: ketQuaCss },
  TraCuu: { Component: TraCuuPage, css: traCuuCss },
  TaiKhoan: { Component: TaiKhoanPage, css: taiKhoanCss },
  DangNhap: { Component: (props) => <AuthPage {...props} initialMode="login" />, css: authCss },
  DangKy: { Component: (props) => <AuthPage {...props} initialMode="register" />, css: authCss },
  AdminDashboard: { Component: AdminDashboardPage, css: adminDashboardCss },
  AdminDonHang: { Component: AdminDonHangPage, css: adminDonHangCss },
  AdminChiTietDon: { Component: AdminChiTietDonPage, css: adminChiTietDonCss },
  AdminDoiSoat: { Component: AdminDoiSoatPage, css: adminDoiSoatCss },
  AdminBieuPhi: { Component: AdminBieuPhiPage, css: adminBieuPhiCss },
  AdminNoiDung: { Component: AdminNoiDungPage, css: adminNoiDungCss },
  AdminBaoCao: { Component: AdminBaoCaoPage, css: adminBaoCaoCss }
};

function resolveRoute(pathname, search, hash) {
  const cleanSearch = search || '';

  // Support legacy hash routes like #/Main, #/Main/hoi-dap, #/TinhPhi
  const hashMatch = (hash || '').match(/^#\/([A-Za-z0-9_]+)(?:\/(.+))?$/);
  if (hashMatch) {
    let key = hashMatch[1];
    if (key === 'Main') key = DEFAULT_SCREEN;
    if (key.toLowerCase() === 'admin') key = 'AdminDashboard';
    if (key.toLowerCase() === 'login' || key.toLowerCase() === 'dangnhap') key = 'DangNhap';
    if (key.toLowerCase() === 'register' || key.toLowerCase() === 'dangky') key = 'DangKy';
    const anchor = hashMatch[2] ? decodeURIComponent(hashMatch[2]) : null;
    if (SCREEN_META[key]) {
      return { name: key, anchor, canonicalUrl: `/${key}${cleanSearch}${anchor ? `#${anchor}` : ''}` };
    }
  }

  const cleanPath = (pathname || '/').replace(/\/+$/, '') || '/';
  const segments = cleanPath.slice(1).split('/').filter(Boolean);
  let key = segments[0] || DEFAULT_SCREEN;
  let anchor = segments[1] ? decodeURIComponent(segments[1]) : null;

  if (!anchor && hash && hash.startsWith('#') && !hash.startsWith('#/')) {
    anchor = decodeURIComponent(hash.slice(1));
  }

  const lower = key.toLowerCase();
  if (key === 'Main' || lower === 'trangchu') key = DEFAULT_SCREEN;
  if (lower === 'admin') key = 'AdminDashboard';
  if (lower === 'login' || lower === 'dangnhap') key = 'DangNhap';
  if (lower === 'register' || lower === 'dangky') key = 'DangKy';

  if (!SCREEN_META[key]) {
    key = DEFAULT_SCREEN;
    anchor = null;
  }

  return { name: key, anchor, canonicalUrl: `/${key}${cleanSearch}${anchor ? `#${anchor}` : ''}` };
}

function getCurrentRoute() {
  return resolveRoute(window.location.pathname, window.location.search, window.location.hash);
}

export default function App() {
  const { loading, isAuthenticated, isAdmin } = useAuth();
  const [routeState, setRouteState] = useState(getCurrentRoute);

  const navigate = useCallback((targetUrl, options = {}) => {
    const [pathAndSearch, hashPart] = targetUrl.split('#');
    const [pathPart, searchPart] = pathAndSearch.split('?');
    const resolved = resolveRoute(
      pathPart || '/',
      searchPart ? `?${searchPart}` : '',
      hashPart ? `#${hashPart}` : ''
    );
    if (options.replace) {
      window.history.replaceState(null, '', resolved.canonicalUrl);
    } else {
      window.history.pushState(null, '', resolved.canonicalUrl);
    }
    setRouteState({ ...resolved, _ts: Date.now() });
  }, []);

  useEffect(() => {
    const syncRoute = () => {
      const next = getCurrentRoute();
      const currentFull = `${window.location.pathname}${window.location.search}${window.location.hash}`;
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
          if (node.getAttribute('data-nav-locked') === 'true') {
            e.preventDefault();
            return;
          }
          const href = node.getAttribute('href');
          if (!href) return;

          if (href === '#') {
            e.preventDefault();
            return;
          }

          if (href.startsWith('#') && !href.startsWith('#/')) {
            e.preventDefault();
            const target = document.getElementById(href.slice(1));
            if (target) target.scrollIntoView({ behavior: 'smooth' });
            return;
          }

          if (href.startsWith('/') || href.startsWith('#/')) {
            e.preventDefault();
            if (href.startsWith('#/')) {
              const url = resolveRoute('/', '', href);
              window.history.pushState(null, '', url.canonicalUrl);
              setRouteState({ ...url, _ts: Date.now() });
            } else {
              navigate(href);
            }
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
  }, [navigate]);

  // Route guard theo 3 vai tro (Guest / Customer / Admin)
  const meta = SCREEN_META[routeState.name] || SCREEN_META[DEFAULT_SCREEN];
  const requiresAuth = meta.access === 'auth' || meta.access === 'admin';
  const requiresAdmin = meta.access === 'admin';

  useEffect(() => {
    if (loading) return;

    if (requiresAuth && !isAuthenticated) {
      const target = encodeURIComponent(`/${routeState.name}`);
      const reason = requiresAdmin ? 'admin_required' : 'auth_required';
      navigate(`/DangNhap?redirect=${target}&reason=${reason}`, { replace: true });
      return;
    }

    if (requiresAdmin && isAuthenticated && !isAdmin) {
      navigate('/TaiKhoan', { replace: true });
    }
  }, [loading, requiresAuth, requiresAdmin, isAuthenticated, isAdmin, routeState.name, navigate]);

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
    document.title = `${meta.title} – Bảo hiểm ABC`;
  }, [routeState.name, activeEntry.css, meta.title]);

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

  if (requiresAuth && (loading || !isAuthenticated || (requiresAdmin && !isAdmin))) {
    return (
      <div style={{ fontFamily: 'Roboto, Arial, sans-serif', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#F5F5F5', color: '#3F3E43' }}>
        Đang kiểm tra phiên đăng nhập...
      </div>
    );
  }

  return <ActiveScreen navigate={navigate} />;
}
