// src/App.jsx
import React from "react";
import { Routes, Route } from "react-router-dom";

// Context Providers
import { ProductProvider } from './utils/ProductContext';
import { CartProvider } from './utils/CartContext'; 
import { AuthProvider } from './utils/AuthContext'; 

// Layouts
import MainLayout from "./layouts/MainLayout";
import AdminLayout from "./layouts/AdminLayout";

// Components & Utility
import ProtectedRoute from "./component/ProtectedRoute"; // Pastikan ini di folder 'components'
// Import pages Admin baru
import UnpaidBillsPage from "./pages/adminpages/UnpaidBillsPage";
import SalesHistoryPage from "./pages/adminpages/SalesHistoryPage"; 

// Front Pages
import Dashboard from "./pages/frontpages/Dashboard";
import ProductDetail from "./pages/frontpages/ProductDetail";
import Cart from "./pages/frontpages/Cart";
import AdditionalItemsPage from './pages/frontpages/AdditionalItemsPage'; 
import ReviewPage from "./pages/frontpages/ReviewPage"; 
import PaymentPage from "./pages/frontpages/PaymentPage"; 
import LoginPage from "./pages/auth/LoginPage"; 

// Admin Pages
import AdminDashboard from "./pages/adminpages/AdminDashboard";
import ProductForm from "./pages/adminpages/ProductForm";
import ProductEdit from "./pages/adminpages/ProductEdit";


export default function App() {
    return (
        // BUNGKUS SELURUH APLIKASI DENGAN AUTH PROVIDER
        <AuthProvider> 
            <ProductProvider>
                <CartProvider>
                    <Routes>
                        
                        {/* ================== FRONT SITE (PUBLIK) ================== */}
                        <Route path="/" element={<MainLayout />}>
                            <Route index element={<Dashboard />} />
                            <Route path="product/:id" element={<ProductDetail />} />
                            <Route path="cart" element={<Cart />} />
                            <Route path="checkout" element={<ReviewPage />} /> 
                            <Route path="checkout/payment" element={<PaymentPage />} />
                            <Route path="add-ons" element={<AdditionalItemsPage />} /> 
                        </Route>

                        {/* RUTE LOGIN (PUBLIK) */}
                        <Route path="/login" element={<LoginPage />} />

                        {/* ================== ADMIN AREA (PROTECTED) ================== */}
                        {/* Protection Route ini akan mengecek status login user */}
                        <Route path="/admin" element={<ProtectedRoute />}> 
                            {/* Semua child route di sini hanya bisa diakses jika isAuthenticated=true */}
                            <Route element={<AdminLayout />}>
                                <Route path="dashboard" element={<AdminDashboard />} />
                                
                                {/* ✅ RUTE BARU DITAMBAHKAN DI SINI */}
                                <Route path="billing/unpaid" element={<UnpaidBillsPage />} />  
                                <Route path="sales/history" element={<SalesHistoryPage />} /> 
                                
                                <Route path="add" element={<ProductForm />} />
                                <Route path="edit-product/:id" element={<ProductEdit />} />
                            </Route>
                        </Route>

                        {/* Catch-all Route untuk 404 */}
                        <Route path="*" element={<div>404 | Halaman Tidak Ditemukan</div>} />
                    </Routes>
                </CartProvider>
            </ProductProvider>
        </AuthProvider>
    );
}