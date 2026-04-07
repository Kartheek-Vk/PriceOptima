import { Suspense, lazy } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import AppShell from './components/layout/AppShell.jsx';
import ProtectedRoute from './components/layout/ProtectedRoute.jsx';

const DashboardPage = lazy(() => import('./pages/Dashboard.jsx'));
const LoginPage = lazy(() => import('./pages/LoginPage.jsx'));
const RegisterPage = lazy(() => import('./pages/RegisterPage.jsx'));
const ForgotPasswordPage = lazy(() => import('./pages/ForgotPasswordPage.jsx'));
const ProductsPage = lazy(() => import('./pages/ProductsPage.jsx'));
const DemandPage = lazy(() => import('./pages/DemandPage.jsx'));
const PricingPage = lazy(() => import('./pages/PricingPage.jsx'));
const InventoryPage = lazy(() => import('./pages/InventoryPage.jsx'));
const ProfitPage = lazy(() => import('./pages/ProfitPage.jsx'));
const AlertsPage = lazy(() => import('./pages/AlertsPage.jsx'));
const SettingsPage = lazy(() => import('./pages/SettingsPage.jsx'));
const DatasetsPage = lazy(() => import('./pages/DatasetsPage.jsx'));

export default function App() {
  return (
    <Suspense fallback={<div className="p-6 text-sm text-slate-400">Loading...</div>}>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <AppShell />
            </ProtectedRoute>
          }
        >
          <Route index element={<DashboardPage />} />
          <Route path="products" element={<ProductsPage />} />
          <Route path="demand" element={<DemandPage />} />
          <Route path="pricing" element={<PricingPage />} />
          <Route path="inventory" element={<InventoryPage />} />
          <Route path="profit" element={<ProfitPage />} />
          <Route path="alerts" element={<AlertsPage />} />
          <Route path="datasets" element={<DatasetsPage />} />
          <Route path="settings" element={<SettingsPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
}
