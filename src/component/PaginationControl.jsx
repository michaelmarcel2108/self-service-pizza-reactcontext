// src/components/PaginationControl.jsx

import React from 'react';
import { useProducts } from '../utils/ProductContext'; // Sesuaikan path jika berbeda

export default function PaginationControl() {
    const { 
        paginationMeta, // Metadata: { currentPage, totalPages, totalItems, limit }
        paginationParams, // Parameter saat ini: { page, limit, ... }
        updatePaginationParams, // Fungsi untuk mengubah parameter
        isLoading // Status loading dari context
    } = useProducts();

    // Pastikan paginationMeta memiliki nilai default yang aman
    const { 
        currentPage = 1, 
        totalPages = 1, 
        totalItems = 0 
    } = paginationMeta || {}; 

    const { limit = 10 } = paginationParams; // Ambil limit dari parameter

    // Sembunyikan kontrol jika hanya ada 1 halaman atau tidak ada item
    if (totalPages <= 1 && totalItems === 0) return null; 

    // Fungsi untuk berpindah halaman
    const goToPage = (pageNumber) => {
        // Hanya pindah jika nomor halaman valid dan berbeda dari halaman saat ini
        if (pageNumber >= 1 && pageNumber <= totalPages && pageNumber !== currentPage) {
            updatePaginationParams({ page: pageNumber });
        }
    };

    // Kalkulasi rentang item yang ditampilkan
    const startItem = (currentPage - 1) * limit + 1;
    const endItem = Math.min(currentPage * limit, totalItems);

    // Style yang digunakan di sini adalah Tailwind CSS, disesuaikan dengan gambar Anda
    return (
        <div className="flex justify-between items-center mt-4 p-2 border-t pt-4">
            
            {/* Info Item Count */}
            <span className="text-sm text-gray-700">
                Menampilkan **{startItem}** hingga **{endItem}** dari **{totalItems}** produk
            </span>

            {/* Kontrol Pagination */}
            <div className="flex space-x-2 items-center">
                
                {/* Tombol Sebelumnya */}
                <button
                    onClick={() => goToPage(currentPage - 1)}
                    disabled={currentPage === 1 || isLoading}
                    className={`px-3 py-1 text-sm rounded transition duration-150 
                        ${currentPage === 1 || isLoading 
                            ? 'bg-gray-200 text-gray-500 cursor-not-allowed' 
                            : 'bg-gray-100 text-gray-700 hover:bg-gray-300'}`
                    }
                >
                    Sebelumnya
                </button>

                {/* Tampilkan Nomor Halaman Aktif (Contoh Sederhana: Hanya 5 halaman di sekitar) */}
                {[...Array(totalPages)].map((_, index) => {
                    const pageNumber = index + 1;
                    // Logika sederhana untuk menampilkan tombol angka 1 2 3 4 5
                    if (pageNumber <= totalPages) {
                        return (
                            <button
                                key={pageNumber}
                                onClick={() => goToPage(pageNumber)}
                                disabled={isLoading}
                                className={`w-8 h-8 rounded text-sm font-semibold transition duration-150 
                                    ${pageNumber === currentPage 
                                        ? 'bg-blue-600 text-white' // Warna biru untuk halaman aktif
                                        : 'bg-gray-100 text-gray-700 hover:bg-gray-300'
                                    }`
                                }
                            >
                                {pageNumber}
                            </button>
                        );
                    }
                    return null;
                })}

                {/* Tombol Berikutnya */}
                <button
                    onClick={() => goToPage(currentPage + 1)}
                    disabled={currentPage === totalPages || isLoading}
                    className={`px-3 py-1 text-sm rounded transition duration-150 
                        ${currentPage === totalPages || isLoading 
                            ? 'bg-gray-200 text-gray-500 cursor-not-allowed' 
                            : 'bg-blue-600 text-white hover:bg-blue-700'}`
                    }
                >
                    Berikutnya
                </button>
            </div>
        </div>
    );
}