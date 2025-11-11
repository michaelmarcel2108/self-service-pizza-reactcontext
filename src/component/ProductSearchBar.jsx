import React, { useState, useEffect } from 'react';
import { useQuery } from "@tanstack/react-query";
import apiClient from "../utils/apiClient";

export default function ProductSearchBar({ onSearch }) {
    
    // State untuk mengelola input
    const [keyword, setKeyword] = useState('');
    const [category, setCategory] = useState('');

    // --- Ambil Data Kategori menggunakan React Query ---
    const { data: categories = [], isLoading: isCatLoading, isError: isCatError } = useQuery({
        queryKey: ["categories"],
        queryFn: async () => {
            const res = await apiClient.get("/categories");
            // Asumsi API mengembalikan array objek dengan properti 'category' dan 'category_id' atau 'name'
            // Kita akan mencari properti 'name' atau 'category' untuk nama kategori.
            return res.data.data || res.data;
        },
        staleTime: Infinity, 
    });

    // --- SINKRONISASI PENCARIAN & FILTER ---
    useEffect(() => {
        const delaySearch = setTimeout(() => {
            onSearch({ keyword, category });
        }, 300); 
        
        return () => clearTimeout(delaySearch); 
    }, [keyword, category, onSearch]); 
    
    // Fungsi utilitas untuk mendapatkan nama kategori yang benar
    const getCategoryName = (c) => c.name || c.category; 


    return (
        <div className="flex flex-wrap gap-4 mb-4 p-4 border rounded-lg bg-gray-50">
            {/* Input Pencarian */}
            <input
                type="text"
                placeholder="Cari nama atau deskripsi produk..."
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                className="p-2 border rounded shadow-sm w-full md:w-64"
            />

            {/* Filter Kategori */}
            <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                disabled={isCatLoading}
                className="p-2 border rounded shadow-sm md:w-40 bg-white"
            >
                <option value="">Semua Kategori</option>
                
                {isCatLoading && <option disabled>Memuat Kategori...</option>}
                
                {isCatError && <option disabled>Error Memuat</option>}

                {/* ✅ PERBAIKAN: Menambahkan 'key' dan menggunakan data categories */}
                {categories.map((c) => (
                    <option 
                        key={c.id || getCategoryName(c)} // Menggunakan ID sebagai key utama atau nama sebagai fallback
                        value={getCategoryName(c)} // Menggunakan nama kategori sebagai nilai filter
                    >
                        {getCategoryName(c)}
                    </option>
                ))}
            </select>
        </div>
    );
}