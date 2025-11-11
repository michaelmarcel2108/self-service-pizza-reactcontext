// src/components/SearchFilterPanel.jsx

import React, { useState } from 'react';
import { useProducts } from '../utils/ProductContext'; // Sesuaikan path jika berbeda

// Komponen Search & Filter Panel (Menggantikan ProductSearchBar)
export default function SearchFilterPanel() {
    const { categories, paginationParams, updatePaginationParams } = useProducts();
    
    // State lokal untuk input form (agar tidak setiap ketikan memicu API call)
    const [localKeyword, setLocalKeyword] = useState(paginationParams.keyword);
    const [localCategory, setLocalCategory] = useState(paginationParams.category_id);

    const handleSubmit = (e) => {
        e.preventDefault();
        
        // Memastikan parameter dikirimkan ke context
        // Penting: Reset ke halaman 1 saat filter/cari baru diterapkan
        updatePaginationParams({ 
            keyword: localKeyword, 
            category_id: localCategory, 
            page: 1, 
        });
    };

    return (
        // Menggunakan div flex agar sejajar dengan tombol 'Tambah Produk' di Dashboard
        <div className="flex">
            {/* Form untuk Filter dan Search */}
            <form onSubmit={handleSubmit} className="flex gap-2 items-center">
                
                {/* 1. Select Kategori */}
                <select
                    value={localCategory}
                    onChange={(e) => setLocalCategory(e.target.value)}
                    className="p-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                    <option value="">Semua Kategori</option>
                    {/* Data kategori diambil dari useProducts (ProductContext) */}
                    {categories.map(cat => (
                        <option key={cat.id} value={cat.id}>{cat.name}</option>
                    ))}
                </select>

                {/* 2. Input Kata Kunci */}
                <input
                    type="text"
                    value={localKeyword}
                    onChange={(e) => setLocalKeyword(e.target.value)}
                    placeholder="Cari produk..."
                    className="p-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 w-60" 
                />

                {/* 3. Tombol Cari */}
                <button
                    type="submit"
                    className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition duration-150"
                >
                    Cari
                </button>
            </form>
        </div>
    );
}