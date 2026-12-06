/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { RepositoryProvider, useRepository } from './context/RepositoryContext';
import { AdminLayout } from './layouts/AdminLayout';
import { PublicLayout } from './layouts/PublicLayout';
import { AdminCategoriesPage } from './pages/admin/AdminCategoriesPage';
import { AdminCustomersPage } from './pages/admin/AdminCustomersPage';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { AdminDiscountsPage } from './pages/admin/AdminDiscountsPage';
import { AdminLoginPage } from './pages/admin/AdminLoginPage';
import { AdminOrdersPage } from './pages/admin/AdminOrdersPage';
import { AdminProductEditorPage } from './pages/admin/AdminProductEditorPage';
import { AdminProductsPage } from './pages/admin/AdminProductsPage';
import { AdminSettingsPage } from './pages/admin/AdminSettingsPage';
import { AdminSiteContentPage } from './pages/admin/AdminSiteContentPage';
import { AuthPage } from './pages/public/AuthPage';
import { CartPage } from './pages/public/CartPage';
import { CatalogPage } from './pages/public/CatalogPage';
import { CheckoutPage } from './pages/public/CheckoutPage';
import { HomePage } from './pages/public/HomePage';
import { ProductDetailPage } from './pages/public/ProductDetailPage';
import { ProfilePage } from './pages/public/ProfilePage';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function AdminProtectedRoute() {
  const { adminAuth } = useRepository();
  const location = useLocation();

  if (!adminAuth.isAuthenticated) {
    return <Navigate to="/admin/login" state={{ from: location.pathname }} replace />;
  }

  return <AdminLayout />;
}

function GlobalToast() {
  const { toast } = useRepository();
  if (!toast) return null;

  return (
    <div
      key={toast.id}
      role="status"
      aria-live="polite"
      className={`fixed bottom-6 end-6 z-[60] flex items-center gap-space-sm px-space-lg py-3 rounded-full shadow-xl transition-all no-print ${
        toast.type === 'error'
          ? 'bg-error text-on-error'
          : 'bg-primary text-on-primary'
      }`}
    >
      <span
        className={`material-symbols-outlined text-[20px] ${
          toast.type === 'error'
            ? 'text-on-error'
            : toast.type === 'info'
            ? 'text-secondary-fixed'
            : 'text-luxury-gold'
        }`}
      >
        {toast.type === 'error'
          ? 'error'
          : toast.type === 'info'
          ? 'info'
          : 'check_circle'}
      </span>
      <span className="font-label-lg text-label-lg">{toast.message}</span>
    </div>
  );
}

export default function App() {
  return (
    <RepositoryProvider>
      <BrowserRouter>
        <ScrollToTop />
        <Routes>
          {/* Public Storefront Route Tree */}
          <Route element={<PublicLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/catalog" element={<CatalogPage />} />
            <Route path="/search" element={<CatalogPage autofocusSearch />} />
            <Route path="/product/:id" element={<ProductDetailPage />} />
            <Route path="/cart" element={<CartPage />} />
            <Route path="/checkout" element={<CheckoutPage />} />
            <Route path="/profile" element={<ProfilePage />} />
          </Route>

          {/* Standalone User Auth Route */}
          <Route path="/auth" element={<AuthPage />} />
          <Route path="/account" element={<Navigate to="/profile" replace />} />

          {/* Demo Admin Authentication & Protected Route Tree (NOT production-grade security) */}
          <Route path="/admin/login" element={<AdminLoginPage />} />
          <Route path="/admin" element={<AdminProtectedRoute />}>
            <Route index element={<AdminDashboardPage />} />
            <Route path="products" element={<AdminProductsPage />} />
            <Route path="products/new" element={<AdminProductEditorPage />} />
            <Route path="products/:id" element={<AdminProductEditorPage />} />
            <Route path="categories" element={<AdminCategoriesPage />} />
            <Route path="orders" element={<AdminOrdersPage />} />
            <Route path="customers" element={<AdminCustomersPage />} />
            <Route path="discounts" element={<AdminDiscountsPage />} />
            <Route path="site-content" element={<AdminSiteContentPage />} />
            <Route path="settings" element={<AdminSettingsPage initialTab="general" />} />
            <Route path="seo" element={<AdminSettingsPage initialTab="seo" />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <GlobalToast />
      </BrowserRouter>
    </RepositoryProvider>
  );
}
