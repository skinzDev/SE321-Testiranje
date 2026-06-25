import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { CartProvider } from './context/CartContext'
import { ToastProvider } from './context/ToastContext'
import Navbar from './components/Navbar'
import Toast from './components/Toast'
import HomePage from './pages/HomePage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import CartPage from './pages/CartPage'
import CheckoutPage from './pages/CheckoutPage'
import SpecialOrderPage from './pages/SpecialOrderPage'
import EmployeeOrdersPage from './pages/EmployeeOrdersPage'
import EmployeeInventoryPage from './pages/EmployeeInventoryPage'
import AdminPage from './pages/AdminPage'
import ClientProfilePage from './pages/ClientProfilePage'

function App() {
  return (
    <Router>
      <AuthProvider>
        <CartProvider>
          <ToastProvider>
            <div className="app">
              <Navbar />
              <main className="main-content">
                <Routes>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/register" element={<RegisterPage />} />
                  <Route path="/cart" element={<CartPage />} />
                  <Route path="/checkout" element={<CheckoutPage />} />
                  <Route path="/special-order" element={<SpecialOrderPage />} />
                  <Route path="/profile" element={<ClientProfilePage />} />
                  <Route path="/employee/orders" element={<EmployeeOrdersPage />} />
                  <Route path="/employee/inventory" element={<EmployeeInventoryPage />} />
                  <Route path="/admin" element={<AdminPage />} />
                </Routes>
              </main>
              <Toast />
            </div>
          </ToastProvider>
        </CartProvider>
      </AuthProvider>
    </Router>
  )
}

export default App
