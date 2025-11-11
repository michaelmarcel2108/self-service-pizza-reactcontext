// src/components/ProductCard.jsx

import React from "react";
// import { Link } from "react-router-dom"; 

// --- Komponen Card Produk Khusus ---
const ProductCard = ({ product, onAddToCart }) => (
    <div 
        key={product.id} 
        className="border border-gray-200 rounded-lg shadow-md transition-shadow duration-300 bg-white overflow-hidden flex flex-col"
    >
        
        {/* Gambar Produk */}
        <img
            src={product.img_url}
            alt={product.name}
            className="w-full h-48 object-cover border-b"
        />
        
        <div className="p-4 flex-grow flex flex-col justify-between">
            <div>
                {/* Nama Produk */}
                <h2 className="text-xl font-semibold mb-3 truncate text-gray-800">{product.name}</h2>
                
                {/* Deskripsi Singkat yang Terpotong menjadi 2 Baris */}
                {/* MODIFIKASI: Menambahkan kelas CSS untuk membatasi 2 baris */}
                <p 
                    className="text-gray-600 text-sm mb-4 min-h-[40px]" // min-h agar tinggi tidak berubah drastis
                    style={{
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        display: '-webkit-box',
                        WebkitLineClamp: 2, // Batasi teks menjadi 2 baris
                        WebkitBoxOrient: 'vertical',
                    }}
                >
                    {product.description_short || product.description || "Deskripsi produk utama yang lengkap dan menggugah selera ini akan tampil dalam dua baris."}
                </p>
            </div>

            {/* Harga dan Stok */}
            <div className="mt-3">
                <div className="flex justify-between items-center mb-4 border-t pt-3">
                    <span className="text-xl font-bold text-blue-700">Rp {product.price?.toLocaleString("id-ID")}</span>
                    <span className="text-sm text-gray-500">Stok: {product.stock || '-'}</span>
                </div>
                
                {/* Tombol Aksi */}
                <button
                    onClick={() => onAddToCart(product)}
                    className="w-full py-2 px-4 bg-green-600 text-white rounded-md font-semibold hover:bg-green-700 transition shadow-md"
                >
                    + Tambah ke Keranjang
                </button>
            </div>
        </div>
    </div>
);

export default ProductCard;