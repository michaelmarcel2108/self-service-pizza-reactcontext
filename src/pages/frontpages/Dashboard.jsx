import React, { useState } from "react";
import { useCart } from "../../utils/CartContext";
import { Link } from "react-router-dom";
import { useProducts } from "../../utils/ProductContext"; 
import toast, { Toaster } from 'react-hot-toast'; 

import ProductCard from "../../component/ProductCard"; // Perbaikan asumsi path

// Biaya Layanan Ditetapkan (SERVICE_FEE hanya untuk referensi, tidak digunakan di sini)
const SERVICE_FEE = 5000; 

// --- Komponen Utama: Dashboard ---
export default function Dashboard() {
    const { addToCart } = useCart();
    const { products, isLoading, isError } = useProducts();
    
    // ✅ STATE BARU: Untuk menyimpan keyword pencarian
    const [searchTerm, setSearchTerm] = useState("");

    const handleAddToCart = (product) => {
        addToCart(product);
        
        toast.success(
            <span className="font-semibold">{product.name} berhasil dimasukkan ke keranjang!</span>,
            { duration: 1500, style: { background: '#22C55E', color: 'white' } }
        );
    };

    // LOGIKA FILTER: Hanya ambil produk dengan Category ID 1 (Pizza)
    const mainFoodItems = products?.filter(product => {
        let categoryId = product.category_id;
        
        if (!categoryId && product.category && product.category.id) {
            categoryId = product.category.id;
        }
        if (!categoryId && product.category && product.category.category_id) {
            categoryId = product.category.category_id;
        }
        
        return Number(categoryId) === 1; 
    }) || [];

    // ✅ LOGIKA SEARCH: Memfilter produk berdasarkan searchTerm
    const filteredMainFoodItems = mainFoodItems.filter(product => {
        const keyword = searchTerm.toLowerCase();
        
        // Membandingkan keyword dengan nama produk atau deskripsi (jika ada)
        const matchesName = product.name?.toLowerCase().includes(keyword);
        const matchesDescription = product.description?.toLowerCase().includes(keyword) || 
                                   product.description_short?.toLowerCase().includes(keyword);
        
        return matchesName || matchesDescription;
    });


    // --- Penanganan Status (Loading dan Error) ---
    if (isLoading) {
        return <div className="p-6 text-center text-purple-600">🔄 Memuat daftar Menu Utama...</div>;
    }

    if (isError) {
        return (
            <div className="p-6 text-center text-red-600">
                ❌ Gagal memuat data produk. Periksa konsol dan pastikan server API berjalan.
            </div>
        );
    }
    
    // --- Struktur Tampilan Dashboard ---
    return (
        <div className="p-6 bg-white min-h-screen">
            
            <Toaster position="top-center" reverseOrder={false} /> 
            
            {/* Header dan Search Bar */}
            <div className="mb-8">
                <div className="flex space-x-4 items-center mb-4">
                    {/* Input Cari Produk */}
                    <input 
                        type="text"
                        placeholder="Cari menu utama..."
                        className="p-2 border border-gray-300 rounded-md w-full max-w-sm"
                        value={searchTerm}
                        // ✅ Memicu fungsi filter saat input berubah
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                <h1 className="text-3xl font-bold mt-6">Dashboard Menu Utama 🍕</h1>
                <p className="text-gray-500 mt-2"></p>
            </div>

            {/* Jika tidak ada produk yang cocok dengan filter */}
            {filteredMainFoodItems.length === 0 ? (
                <div className="p-6 text-center text-gray-500">
                    {mainFoodItems.length > 0 ? "Menu utama tidak ditemukan berdasarkan pencarian Anda." : "Tidak ada menu utama yang tersedia (Pastikan produk memiliki Category ID 1)."}
                </div>
            ) : (
                // Tampilan Grid untuk Kartu Produk
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                    {filteredMainFoodItems.map((p) => (
                        <ProductCard
                            key={p.id} 
                            product={p} 
                            onAddToCart={handleAddToCart} 
                        />
                    ))}
                </div>
            )}
        </div>
    );
}