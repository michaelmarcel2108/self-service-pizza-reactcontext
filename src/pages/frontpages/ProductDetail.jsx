import React, { useState } from "react";
import { useParams, Link } from "react-router-dom";
// Perubahan PENTING: Import useProducts
import { useProducts } from "../../utils/ProductContext";

export default function ProductDetail() {
  const { id } = useParams();
  
  // PERUBAHAN: Ambil data produk, loading, dan error dari ProductContext
  const { products, isLoading, isError } = useProducts(); 

  // --- Penanganan Loading dan Error dari Context ---
  if (isLoading) {
    return <div className="p-6 text-center text-blue-600">🔄 Memuat detail produk...</div>;
  }

  if (isError) {
    return (
      <div className="p-6 text-center text-red-600">
        ❌ Gagal memuat data produk. Periksa koneksi API.
      </div>
    );
  }
  
  // Konversi ID dari string ke Number untuk pencarian
  // Menggunakan products dari context (yang diharapkan sudah berupa array)
  const product = products?.find((p) => p.id === Number(id)); 

  // --- Penanganan Produk Tidak Ditemukan ---
  if (!product) {
    return (
      <div className="p-6 text-center">
        <h2 className="text-xl font-bold mb-4">Produk dengan ID: {id} tidak ditemukan</h2>
        <Link to="/" className="text-blue-600 hover:underline">
          ← Kembali ke Dashboard
        </Link>
      </div>
    );
  }

  // State untuk komentar dan rating (Logika lokal tetap sama)
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  // Contoh struktur review: { rating: number, comment: string, date: string }
  const [reviews, setReviews] = useState([]); 

  const handleSubmit = (e) => {
    e.preventDefault();
    if (rating === 0 || comment.trim() === "") return;
    const newReview = { rating, comment, date: new Date().toLocaleString() };
    setReviews([newReview, ...reviews]);
    setRating(0);
    setComment("");
  };

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <Link to="/" className="text-blue-600 hover:underline text-sm">
        ← Kembali
      </Link>

      <div className="bg-white rounded-md shadow p-6 mt-4 max-w-3xl mx-auto">
        <div className="flex flex-col md:flex-row gap-6">
          <img
            // PERBAIKAN: Menggunakan p.img_url agar konsisten dengan data API/Context
            src={product.img_url || product.image} 
            alt={product.name}
            className="w-full md:w-1/3 h-60 object-contain border rounded"
          />
          <div className="flex-1">
            <h1 className="text-2xl font-bold mb-2">{product.name}</h1>
            
            {/* Menggunakan field 'description' yang lebih mungkin ada di API */}
            <p className="text-gray-600 mb-2">{product.description || product.desc || "Tidak ada deskripsi tersedia."}</p>
            
            <p className="text-lg font-semibold mb-4">Rp {product.price}</p>
          </div>
        </div>

        {/* Form input rating & komentar */}
        <div className="mt-6">
          <h2 className="text-lg font-semibold mb-2">Tulis Ulasan Anda</h2>
          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="flex items-center space-x-1">
              {[...Array(5)].map((_, index) => (
                <svg
                  key={index}
                  onClick={() => setRating(index + 1)}
                  className={`w-6 h-6 cursor-pointer ${
                    index < rating ? "text-yellow-400" : "text-gray-300"
                  }`}
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.286 3.955a1 1 0 00.95.69h4.163c.969 0 1.371 1.24.588 1.81l-3.37 2.448a1 1 0 00-.364 1.118l1.287 3.955c.3.922-.755 1.688-1.54 1.118l-3.37-2.448a1 1 0 00-1.175 0l-3.37 2.448c-.784.57-1.838-.196-1.539-1.118l1.287-3.955a1 1 0 00-.364-1.118L2.063 9.382c-.783-.57-.38-1.81.588-1.81h4.163a1 1 0 00.95-.69l1.286-3.955z" />
                </svg>
              ))}
              <span className="ml-2 text-sm text-gray-500">{rating}/5</span>
            </div>
            <textarea
              className="w-full border border-gray-300 rounded p-2 text-sm"
              rows="3"
              placeholder="Tulis komentar anda di sini..."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
            />
            {/* tombol hitam */}
            <button
              type="submit"
              className="px-4 py-2 bg-black text-white rounded hover:bg-gray-800 text-sm"
            >
              Kirim Ulasan
            </button>
          </form>
        </div>

        {/* List ulasan */}
        <div className="mt-6">
          <h2 className="text-lg font-semibold mb-2">Ulasan Pembeli</h2>
          {reviews.length === 0 ? (
            <p className="text-sm text-gray-500">Belum ada ulasan.</p>
          ) : (
            <ul className="space-y-3">
              {reviews.map((r, idx) => (
                <li
                  key={idx}
                  className="border border-gray-200 rounded-md p-3 bg-gray-50"
                >
                  <div className="flex items-center mb-1">
                    {[...Array(5)].map((_, i) => (
                      <svg
                        key={i}
                        className={`w-4 h-4 ${
                          i < r.rating ? "text-yellow-400" : "text-gray-300"
                        }`}
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.286 3.955a1 1 0 00.95.69h4.163c.969 0 1.371 1.24.588 1.81l-3.37 2.448a1 1 0 00-.364 1.118l1.287 3.955c.3.922-.755 1.688-1.54 1.118l-3.37-2.448a1 1 0 00-1.175 0l-3.37 2.448c-.784.57-1.838-.196-1.539-1.118l1.287-3.955a1 1 0 00-.364-1.118L2.063 9.382c-.783-.57-.38-1.81.588-1.81h4.163a1 1 0 00.95-.69l1.286-3.955z" />
                      </svg>
                    ))}
                    <span className="ml-2 text-xs text-gray-500">
                      {r.rating}/5 - {r.date}
                    </span>
                  </div>
                  <p className="text-sm text-gray-700">{r.comment}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}