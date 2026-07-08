import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import Footer from './components/Footer.jsx';
import SellYourCarWidget from './components/SellYourCarWidget.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';

import Home from './pages/Home.jsx';
import Inventory from './pages/Inventory.jsx';
import CarDetail from './pages/CarDetail.jsx';
import About from './pages/About.jsx';
import Contact from './pages/Contact.jsx';
import AdminLogin from './pages/AdminLogin.jsx';
import AdminDashboard from './pages/AdminDashboard.jsx';

function PublicLayout({ children }) {
  return (
    <div className="min-h-screen flex flex-col bg-obsidian-950">
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
      <SellYourCarWidget />
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<PublicLayout><Home /></PublicLayout>} />
      <Route path="/inventory" element={<PublicLayout><Inventory /></PublicLayout>} />
      <Route path="/inventory/:id" element={<PublicLayout><CarDetail /></PublicLayout>} />
      <Route path="/about" element={<PublicLayout><About /></PublicLayout>} />
      <Route path="/contact" element={<PublicLayout><Contact /></PublicLayout>} />

      <Route path="/admin/login" element={<AdminLogin />} />
      <Route
        path="/admin"
        element={
          <ProtectedRoute>
            <AdminDashboard />
          </ProtectedRoute>
        }
      />
    </Routes>
  );
}
