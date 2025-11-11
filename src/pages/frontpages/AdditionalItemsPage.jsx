import React, { useState } from "react";
import { useCart } from "../../utils/CartContext";
import { Link } from "react-router-dom";
import { useProducts } from "../../utils/ProductContext"; 
import toast, { Toaster } from 'react-hot-toast'; 

import ProductCard from "../../component/ProductCard";

const SERVICE_FEE = 5000; 

// --- Komponen Utama: AdditionalItemsPage ---
export default function AdditionalItemsPage() {
    const { addToCart } = useCart();
    const { products, isLoading, isError } = useProducts();
    
    const [searchTerm, setSearchTerm] = useState("");
    // ✅ STATE BARU: Untuk filter Minuman/Sidedish (Nilai akan berupa Category ID)
    const [selectedFilter, setSelectedFilter] = useState(""); 

    const handleAddToCart = (product) => {
        addToCart(product);
        
        toast.success(
            <span className="font-semibold">{product.name} berhasil ditambahkan!</span>,
            { duration: 1500, style: { background: '#9333EA', color: 'white' } }
        );
    };

    // LOGIKA FILTER DASAR: Hanya ambil produk dengan category_id 2 (Minuman) atau 3 (Sidedish)
    const allAdditionalItems = products?.filter(product => {
        let categoryId = product.category_id;
        if (!categoryId && product.category && product.category.id) {
            categoryId = product.category.id;
        }
        if (!categoryId && product.category && product.category.category_id) {
            categoryId = product.category.category_id;
        }
        
        const numericId = Number(categoryId);
        return numericId === 2 || numericId === 3; 
    }) || [];


    // ✅ LOGIKA FILTER AKHIR: Memproses Search Term DAN Filter Pilihan
    const filteredAdditionalItems = allAdditionalItems.filter(product => {
        const keyword = searchTerm.toLowerCase();
        
        // 1. Cek Pencarian (Nama produk)
        const matchesSearch = product.name?.toLowerCase().includes(keyword);

        // 2. Cek Filter Kategori (Filter Pilihan)
        const itemCategoryId = Number(product.category_id || product.category?.id);
        const matchesFilter = !selectedFilter || itemCategoryId === Number(selectedFilter);
        
        return matchesSearch && matchesFilter;
    });


    // --- Penanganan Status (Loading dan Error) ---
    if (isLoading) {
        return <div className="p-6 text-center text-purple-600">🔄 Memuat daftar Item Tambahan...</div>;
    }

    if (isError) {
        return (
            <div className="p-6 text-center text-red-600">
                ❌ Gagal memuat data tambahan. Pastikan rute API berjalan dan token valid.
            </div>
        );
    }
    
    // --- Struktur Tampilan AdditionalItemsPage ---
    return (
        <div className="p-6 bg-gray-50 min-h-[80vh]">
            
            <Toaster position="top-center" reverseOrder={false} /> 
            
            {/* Header dan Filter Bar */}
            <div className="mb-8 max-w-7xl mx-auto">
                
                {/* ✅ BLOK SEARCH DAN FILTER BARU */}
                <div className="flex flex-wrap gap-4 items-center mb-4">
                    
                    {/* Input Cari Produk */}
                    <input 
                        type="text"
                        placeholder="Cari minuman, sidedish, atau topping..."
                        className="p-2 border border-gray-300 rounded-md max-w-sm flex-1"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                    
                    {/* Filter Dropdown */}
                    <select
                        value={selectedFilter}
                        onChange={(e) => setSelectedFilter(e.target.value)}
                        className="p-2 border border-gray-300 rounded-md shadow-sm w-40 bg-white"
                    >
                        <option value="">Semua</option>
                        <option value="2">Minuman</option>
                        <option value="3">Sidedish</option>
                    </select>

                </div>
                <h1 className="text-3xl font-bold mt-6">Item Tambahan & Pelengkap 🥤</h1>
                <p className="text-gray-500 mt-2">Pilih minuman atau sidedish favorit Anda.</p>
            </div>

            {/* Jika tidak ada produk yang cocok dengan filter */}
            <div className="max-w-7xl mx-auto">
                {filteredAdditionalItems.length === 0 ? (
                    <div className="p-6 text-center text-gray-500">
                        {allAdditionalItems.length > 0 ? "Item tambahan tidak ditemukan berdasarkan pencarian Anda." : "Tidak ada Item Tambahan yang tersedia (Pastikan produk memiliki Category ID 2 atau 3)."}
                    </div>
                ) : (   
                    // Tampilan Grid
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                        {filteredAdditionalItems.map((p) => (
                            <ProductCard
                                key={p.id} 
                                product={p} 
                                onAddToCart={handleAddToCart} 
                            />
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}