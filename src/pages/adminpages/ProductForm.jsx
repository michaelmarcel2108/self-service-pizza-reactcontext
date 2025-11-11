import React, { useState } from "react"; 
import { useProducts } from "../../utils/ProductContext"; 
import toast from "react-hot-toast"; 
import { useNavigate } from "react-router-dom"; 
// Hapus import useQuery yang menyebabkan error
// import { useQuery } from "@tanstack/react-query"; 

export default function ProductForm() { 
  // ✅ AKSES DATA KATEGORI LANGSUNG DARI useProducts
  const { addProduct, categories, isCategoriesLoading } = useProducts(); 

  const [formData, setFormData] = useState({ 
    name: "", 
    price: "", 
    stock: "", 
    category_id: "", // Default value untuk select box
    description: "", 
    img: null, 
  }); 
  const [errors, setErrors] = useState({}); 
  const navigate = useNavigate(); 
  
  // Hapus semua logika useQuery yang berlebihan di sini.
  // data: categories sekarang berasal dari useProducts()

  const handleChange = (e) => { 
    const { name, value, files } = e.target; 
    setFormData({ 
      ...formData, 
      [name]: files ? files[0] : value, 
    }); 
  }; 

  const handleSubmit = async (e) => { 
    e.preventDefault(); 
    setErrors({}); 

    const data = new FormData(); 
    Object.entries(formData).forEach(([key, value]) => { 
      data.append(key, value); 
    }); 

    // Cek wajib: Validasi kategori sebelum mengirim
    if (!formData.category_id) {
        setErrors(prev => ({ ...prev, category_id: ["Kolom kategori wajib diisi."] }));
        toast.error("⚠ Pilih kategori produk.");
        return;
    }

    try { 
      await addProduct(data);  
      toast.success("✅ Produk berhasil disimpan!"); 
      setTimeout(() => navigate("/admin/dashboard"), 1000); 
    } catch (error) { 
      if (error.response?.status === 422) { 
        setErrors(error.response.data.errors); 
        toast.error("⚠ Periksa kembali data yang dimasukkan."); 
      } else { 
        toast.error("❌ Gagal menyimpan produk."); 
        console.error("Submit Error:", error.response || error.message);
      } 
    } 
  }; 

  // Tampilkan loading saat kategori sedang diambil
  if (isCategoriesLoading) {
      return <p className="p-6 text-center text-blue-600">Memuat data kategori...</p>;
  }
  
  return ( 
    <form 
      onSubmit={handleSubmit} 
      className="max-w-md mx-auto bg-white shadow-md rounded-2xl p-6 space-y-4" 
    > 
      <h2 className="text-2xl font-semibold text-gray-700 mb-4 border-b pb-2"> 
        Tambah Produk Baru
      </h2> 
      
      {/* Nama Produk */}
      <div className="flex flex-col"> 
        <label className="text-sm font-medium text-gray-600 mb-1">Nama Produk</label> 
        <input 
          name="name" 
          placeholder="Nama Produk" 
          onChange={handleChange} 
          className={`border rounded-lg p-2 w-full ${ 
            errors.name ? "border-red-500" : "" 
          }`} 
        /> 
        {errors.name && ( 
          <p className="text-red-500 text-sm mt-1">{errors.name[0]}</p> 
        )} 
      </div> 
      
      {/* FIELD KATEGORI (SELECT BOX) */}
      <div className="flex flex-col">
        <label className="text-sm font-medium text-gray-600 mb-1">
          Pilih Kategori
        </label>
        <select
          name="category_id"
          onChange={handleChange}
          value={formData.category_id}
          className={`border rounded-lg p-2 w-full ${ 
            errors.category_id ? "border-red-500" : "" 
          }`}
        >
          <option value="">-- Pilih Kategori --</option>
          {/* ✅ Menggunakan data categories yang sudah di-cache dari useProducts() */}
          {categories.map((cat) => (
            <option key={cat.category_id} value={cat.category_id}> 
              {cat.category} 
            </option>
          ))}
        </select>
        {errors.category_id && (
          <p className="text-red-500 text-sm mt-1">{errors.category_id[0]}</p>
        )}
      </div>
      
      {/* Harga */}
      <div className="flex flex-col"> 
        <label className="text-sm font-medium text-gray-600 mb-1">Harga</label> 
        <input 
          name="price" 
          type="number" 
          placeholder="Harga Produk" 
          onChange={handleChange} 
          className={`border rounded-lg p-2 w-full ${ 
            errors.price ? "border-red-500" : "" 
          }`} 
        /> 
        {errors.price && ( 
          <p className="text-red-500 text-sm mt-1">{errors.price[0]}</p> 
        )} 
      </div> 
      
      {/* Stok */}
      <div className="flex flex-col"> 
        <label className="text-sm font-medium text-gray-600 mb-1">Stok</label> 
        <input 
          name="stock" 
          type="number" 
          placeholder="Jumlah Stok" 
          onChange={handleChange} 
          className={`border rounded-lg p-2 w-full ${ 
            errors.stock ? "border-red-500" : "" 
          }`} 
        /> 
        {errors.stock && ( 
          <p className="text-red-500 text-sm mt-1">{errors.stock[0]}</p> 
        )} 
      </div> 
      
      {/* Deskripsi */}
      <div className="flex flex-col"> 
        <label className="text-sm font-medium text-gray-600 mb-1">Deskripsi</label> 
        <textarea 
          name="description" 
          placeholder="Tuliskan deskripsi produk" 
          onChange={handleChange} 
          rows="3" 
          className="border border-gray-300 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-blue-400 resize-none" 
        /> 
      </div> 
      
      {/* Gambar Produk */}
      <div className="flex flex-col"> 
        <label className="text-sm font-medium text-gray-600 mb-1">Gambar Produk</label> 
        <input 
          name="img" 
          type="file" 
          accept="image/*" 
          onChange={handleChange} 
          className="border border-gray-300 rounded-lg p-2 bg-gray-50 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-100 file:text-blue-600 hover:file:bg-blue-200" 
        /> 
        {errors.img && ( 
          <p className="text-red-500 text-sm mt-1">{errors.img[0]}</p> 
        )} 
      </div> 
      
      <button 
        type="submit" 
        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 rounded-lg transition duration-200" 
      > 
        Simpan Produk 
      </button> 
    </form> 
  ); 
}