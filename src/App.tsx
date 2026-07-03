import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { PaymentProvider } from './context/PaymentContext'
import { AdminLayout } from './components/layout/AdminLayout'
import { Dashboard } from './pages/Dashboard'
import { ManualPayment } from './pages/ManualPayment'
import { PaymentHistory } from './pages/PaymentHistory'
import { BatchPayment } from './pages/BatchPayment'
import { BatchDetails } from './pages/BatchDetails'
import { Employees } from './pages/Employees'
import { Integrations } from './pages/Integrations'

export default function App() {
  return (
    <PaymentProvider>
      <BrowserRouter>
        <AdminLayout>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/payments" element={<PaymentHistory />} />
            <Route path="/payments/new" element={<ManualPayment />} />
            <Route path="/payments/batch/new" element={<BatchPayment />} />
            <Route path="/payments/batch/:id" element={<BatchDetails />} />
            <Route path="/employees" element={<Employees />} />
            <Route path="/integrations" element={<Integrations />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AdminLayout>
      </BrowserRouter>
    </PaymentProvider>
  )
}
