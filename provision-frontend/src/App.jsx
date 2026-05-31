import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Provider } from 'react-redux'
import { ThemeProvider, CssBaseline } from '@mui/material'
import { Toaster } from 'react-hot-toast'
import { useMemo } from 'react'
import { useSelector } from 'react-redux'
import { store } from './app/store'
import getTheme from './theme'
import { ProtectedRoute } from './routes/ProtectedRoute'
import MainLayout from './components/layout/MainLayout'

// Pages
import LoginPage from './pages/auth/LoginPage'
import DashboardPage from './pages/dashboard/DashboardPage'
import ProductListPage from './pages/products/ProductListPage'
import ProductDetailPage from './pages/products/ProductDetailPage'
import ProductFormPage from './pages/products/ProductFormPage'
import StockInPage from './pages/inventory/StockInPage'
import StockOutPage from './pages/inventory/StockOutPage'
import StockHistoryPage from './pages/inventory/StockHistoryPage'
import CategoriesPage from './pages/categories/CategoriesPage'
import MonitoringPage from './pages/monitoring/MonitoringPage'
import ReportsPage from './pages/reports/ReportsPage'
import UsersPage from './pages/users/UsersPage'

function AppContent() {
  const darkMode = useSelector((s) => s.ui.darkMode)
  const theme = useMemo(() => getTheme(darkMode ? 'dark' : 'light'), [darkMode])

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3500,
          style: {
            borderRadius: '10px',
            fontFamily: 'Inter, sans-serif',
            fontWeight: 600,
          },
        }}
      />
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/" element={
            <ProtectedRoute>
              <MainLayout><DashboardPage /></MainLayout>
            </ProtectedRoute>
          } />
          <Route path="/products" element={
            <ProtectedRoute><MainLayout><ProductListPage /></MainLayout></ProtectedRoute>
          } />
          <Route path="/products/add" element={
            <ProtectedRoute><MainLayout><ProductFormPage /></MainLayout></ProtectedRoute>
          } />
          <Route path="/products/:id" element={
            <ProtectedRoute><MainLayout><ProductDetailPage /></MainLayout></ProtectedRoute>
          } />
          <Route path="/products/:id/edit" element={
            <ProtectedRoute><MainLayout><ProductFormPage /></MainLayout></ProtectedRoute>
          } />
          <Route path="/inventory/stock-in" element={
            <ProtectedRoute><MainLayout><StockInPage /></MainLayout></ProtectedRoute>
          } />
          <Route path="/inventory/stock-out" element={
            <ProtectedRoute><MainLayout><StockOutPage /></MainLayout></ProtectedRoute>
          } />
          <Route path="/inventory/history" element={
            <ProtectedRoute><MainLayout><StockHistoryPage /></MainLayout></ProtectedRoute>
          } />
          <Route path="/categories" element={
            <ProtectedRoute><MainLayout><CategoriesPage /></MainLayout></ProtectedRoute>
          } />
          <Route path="/suppliers" element={
            <ProtectedRoute><MainLayout><CategoriesPage /></MainLayout></ProtectedRoute>
          } />
          <Route path="/monitoring" element={
            <ProtectedRoute><MainLayout><MonitoringPage /></MainLayout></ProtectedRoute>
          } />
          <Route path="/reports" element={
            <ProtectedRoute><MainLayout><ReportsPage /></MainLayout></ProtectedRoute>
          } />
          <Route path="/users" element={
            <ProtectedRoute adminOnly><MainLayout><UsersPage /></MainLayout></ProtectedRoute>
          } />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  )
}

export default function App() {
  return (
    <Provider store={store}>
      <AppContent />
    </Provider>
  )
}
