// src/pages/adminpages/AdminDashboard.jsx

import React, { useState, useEffect } from "react"; // Tambahkan useEffect
import { Link } from "react-router-dom";
import { confirmDeleteToast } from "../../component/confirmDeleteToast"; 
import ProductSearchBar from "../../component/productSearchBar";
import { useProducts } from "../../utils/ProductContext";
import toast, { Toaster } from 'react-hot-toast'; 

// Konstanta
const ITEMS_PER_PAGE = 10; 

export default function AdminDashboard() {
    const { products, isLoading, isError, deleteProduct } = useProducts(); 

    // --- STATE BARU: Untuk FSP ---
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    // ----------------------

    // --- Logika Filtering, Searching, dan Pagination ---

    // 1. Logika Filtering & Searching
    const filteredProducts = products?.filter(p => {
        const keywordLower = searchTerm.toLowerCase();
        const matchesSearch = p.name?.toLowerCase().includes(keywordLower) || 
                              p.description?.toLowerCase().includes(keywordLower);
        
        const matchesCategory = !selectedCategory || 
                                p.category?.name === selectedCategory;
                                
        return matchesSearch && matchesCategory;
    }) || [];

    // 2. Logika Pagination
    const totalProducts = filteredProducts.length;
    const totalPages = Math.ceil(totalProducts / ITEMS_PER_PAGE);
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    const paginatedProducts = filteredProducts.slice(startIndex, startIndex + ITEMS_PER_PAGE);

    // ✅ FIX RESET HALAMAN: Gunakan useEffect untuk mengatur ulang halaman saat total produk berubah
    useEffect(() => {
        // Jika halaman saat ini melebihi total halaman (misal: dari 2 halaman jadi 1 halaman)
        if (currentPage > totalPages && totalPages > 0) {
            setCurrentPage(totalPages);
        } else if (totalPages === 0 && currentPage !== 1) {
             // Jika tidak ada hasil filter, reset ke halaman 1
             setCurrentPage(1);
        }
    }, [totalPages, currentPage]);


    // --- Fungsi Delete ---
    const handleDelete = (id) => {
        confirmDeleteToast(async () => {
            try {
                await deleteProduct.mutateAsync(id); 
                toast.success("Produk berhasil dihapus!");
            } catch (error) {
                toast.error("Terjadi kesalahan saat menghapus produk.");
                console.error("Delete Error:", error);
            }
        });
    };
    
    // --- Fungsi Search ---
    const handleSearch = ({ keyword, category }) => {
        setSearchTerm(keyword); 
        setSelectedCategory(category); 
        // Reset ke halaman 1 (currentPage=1) saat ada filter baru
        setCurrentPage(1); 
    };

    // --- Penanganan Loading dan Error ---
    if (isLoading) return <p className="p-4 text-blue-600">🔄 Loading data produk...</p>;
    
    if (isError) return (
        <div className="p-4 bg-red-100 border border-red-400 text-red-700 rounded">
            ❌ Error loading products. Pastikan server API (127.0.0.1:8000) berjalan!
        </div>
    );

    return (
        <div className="p-4 bg-white rounded shadow">
            <Toaster position="top-right" reverseOrder={false} />
            
            <h1 className="text-2xl font-bold mb-4">Manajemen Produk</h1>

            {/* INTEGRASI PRODUCT SEARCH BAR */}
            <ProductSearchBar 
                onSearch={handleSearch} 
            />

            <div className="my-4">
                <Link to="/admin/add" className="text-blue-600 hover:underline">Tambah Produk</Link>
            </div>

            <table className="table-auto w-full border">
                <thead>
                    <tr className="bg-gray-200 text-left text-sm">
                        <th className="p-2 border">#</th>
                        <th>Image</th>
                        <th className="p-2 border">Nama</th>
                        <th className="p-2 border">Harga</th>
                        <th className="p-2 border">Stok</th>
                        <th className="p-2 border">Aksi</th>
                    </tr>
                </thead>
                <tbody>
                    {paginatedProducts?.map((p, index) => (
                        <tr key={p.id} className="hover:bg-gray-50">
                            <td className="p-2 border text-center">{startIndex + index + 1}</td>
                            <td className="p-2 border">
                                <img 
                                    src={p.img_url} 
                                    alt={p.name}
                                    className="w-16 h-16 object-cover rounded" 
                                />
                            </td>
                            <td className="p-2 border">
                                {p.name} <br />
                                <small className="text-gray-500">#{p.category?.name}</small>
                            </td>
                            <td className="p-2 border whitespace-nowrap">Rp. {p.price}</td>
                            <td className="p-2 border text-center">{p.stock}</td>
                            <td className="p-2 border space-x-2 whitespace-nowrap">
                                <Link 
                                    to={`/admin/edit-product/${p.id}`} 
                                    className="text-blue-600 hover:underline"
                                >
                                    Edit
                                </Link>
                                <button
                                    onClick={() => handleDelete(p.id)}
                                    className="cursor-pointer text-red-600 hover:underline"
                                >
                                    Hapus
                                </button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
            
            {/* KONTROL PAGINATION */}
            {totalProducts > ITEMS_PER_PAGE && (
                <div className="mt-4 flex justify-between items-center">
                    <span className="text-sm text-gray-600">
                        Menampilkan {startIndex + 1} - {Math.min(startIndex + ITEMS_PER_PAGE, totalProducts)} dari {totalProducts} produk.
                    </span>
                    <div className="flex space-x-1">
                        <button
                            onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                            disabled={currentPage === 1}
                            className="px-3 py-1 border rounded disabled:opacity-50 hover:bg-gray-100"
                        >
                            &lt; Sebelumnya
                        </button>
                        <span className="px-3 py-1 border rounded bg-blue-600 text-white font-semibold">
                            {currentPage} / {totalPages}
                        </span>
                        <button
                            onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                            disabled={currentPage === totalPages || totalPages === 0}
                            className="px-3 py-1 border rounded disabled:opacity-50 hover:bg-gray-100"
                        >
                            Berikutnya &gt;
                        </button>
                    </div>
                </div>
            )}
            
            {/* Pesan Produk Kosong */}
            {filteredProducts.length === 0 && !isLoading && !isError && (
                 <p className="p-4 text-center text-gray-500">
                    {products?.length === 0 ? "Tidak ada produk ditemukan di database." : "Tidak ada produk yang cocok dengan kriteria pencarian/filter."}
                </p>
            )}
        </div>
    );
}