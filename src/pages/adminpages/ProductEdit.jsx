// src/pages/adminpages/ProductEdit.jsx
import React, { useState, useEffect } from "react"; 
import { useProducts } from "../../utils/ProductContext"; 
import toast from "react-hot-toast"; 
import { useParams, useNavigate } from "react-router-dom"; 
import { useQuery } from "@tanstack/react-query"; 

export default function ProductEdit() { 
    const { id } = useParams(); 
    // updateProduct sekarang adalah objek mutasi
    const { updateProduct, getProductById, getCategories } = useProducts(); 
    
    const [formData, setFormData] = useState({ 
        name: "", 
        price: "", 
        stock: "", 
        category_id: "", 
        description: "", 
        img: null, // File baru
        img_url_existing: null, // Path gambar lama (HANYA untuk data awal)
    }); 
    const [errors, setErrors] = useState({}); 
    const [loadingInitial, setLoadingInitial] = useState(true); 
    const [imagePreviewUrl, setImagePreviewUrl] = useState(null); 
    const navigate = useNavigate(); 
    
    // --------------------- FETCH CATEGORIES & PRODUCT DATA ---------------------
    const { data: categories = [], isLoading: categoriesLoading } = useQuery({
        queryKey: ["categories"],
        queryFn: getCategories,
        select: (data) => data.data || data, 
    });

    useEffect(() => { 
        const fetchProduct = async () => { 
            try { 
                setLoadingInitial(true); 
                const res = await getProductById(id); 
                
                // Atur state awal dengan data dari API
                setFormData({ 
                    name: res.name || "", 
                    price: res.price || "", 
                    stock: res.stock || "", 
                    description: res.description || "", 
                    category_id: String(res.category_id) || "", 
                    img: null, 
                    img_url_existing: res.img_url || null, 
                }); 

                // 🚀 KOREKSI GAMBAR: Gunakan res.img_url yang sudah berupa URL LENGKAP dari API
                // Hapus manual building URL "http://localhost:8000/storage/..."
                if (res.img_url) {
                    setImagePreviewUrl(res.img_url);
                } else {
                    setImagePreviewUrl(null);
                }
            } catch (err) { 
                toast.error("Gagal memuat data produk."); 
                console.error(err);
            } finally {
                setLoadingInitial(false); 
            }
        }; 
        fetchProduct(); 
    }, [id, getProductById]); 

    // --------------------- HANDLE INPUT CHANGES ---------------------
    const handleChange = (e) => { 
        const { name, value, files } = e.target; 
        
        if (name === 'img' && files && files[0]) {
            setFormData({ ...formData, img: files[0] });
            // Preview file baru menggunakan Blob URL
            setImagePreviewUrl(URL.createObjectURL(files[0])); 
        } else {
            setFormData({ 
                ...formData, 
                [name]: value 
            }); 
        }
    }; 

    // --------------------- HANDLE SUBMISSION ---------------------
    const handleSubmit = async (e) => { 
        e.preventDefault(); 
        setErrors({}); 
        
        const data = new FormData(); 
        
        Object.entries(formData).forEach(([key, value]) => { 
            // PENTING: JANGAN kirim img_url_existing atau null value
            if (key !== 'img_url_existing' && value !== null) { 
                data.append(key, value); 
            }
        }); 
        
        if (!formData.category_id) {
            setErrors(prev => ({ ...prev, category_id: ["Kolom kategori wajib diisi."] }));
            toast.error("⚠ Pilih kategori produk.");
            return;
        }

        try { 
            // 🚀 KOREKSI MUTASI: Menggunakan updateProduct.mutateAsync({})
            await updateProduct.mutateAsync({ id, formData: data }); 
            
            toast.success("Produk berhasil diperbarui!"); 
            // Redirect ke dashboard untuk melihat perubahan
            navigate("/admin/dashboard"); 
        } catch (error) { 
            if (error.response?.status === 422) { 
                setErrors(error.response.data.errors); 
                toast.error("⚠ Periksa kembali data yang dimasukkan."); 
            } else { 
                toast.error("❌ Gagal menyimpan produk."); 
                console.error("Update Error:", error);
            } 
        } 
    }; 
    
    // --------------------- RENDER STATES ---------------------
    if (loadingInitial || categoriesLoading) {
        return <div className="p-6 text-center text-blue-600">Memuat data produk...</div>;
    }

    return ( 
        <form 
          onSubmit={handleSubmit} 
          className="max-w-md mx-auto bg-white shadow-md rounded-2xl p-6 space-y-4" 
        > 
            <h2 className="text-2xl font-semibold text-gray-700 mb-4 border-b pb-2"> 
                Edit Produk ID: {id}
            </h2> 
            
            {/* ... (Field Input lainnya tetap sama) */}
            
            {/* Nama Produk */}
            <div className="flex flex-col"> 
                <label className="text-sm font-medium text-gray-600 mb-1">Nama Produk</label> 
                <input 
                    name="name" 
                    placeholder="Nama Produk" 
                    onChange={handleChange} 
                    value={formData.name} 
                    className={`border rounded-lg p-2 w-full ${ errors.name ? "border-red-500" : "" }`} 
                /> 
                {errors.name && (<p className="text-red-500 text-sm mt-1">{errors.name[0]}</p>)} 
            </div> 
            
            {/* KATEGORI (SELECT BOX) */}
            <div className="flex flex-col">
                <label className="text-sm font-medium text-gray-600 mb-1">
                    Pilih Kategori
                </label>
                <select
                    name="category_id"
                    onChange={handleChange}
                    value={formData.category_id} 
                    className={`border rounded-lg p-2 w-full ${ errors.category_id ? "border-red-500" : "" }`}
                >
                    <option value="" disabled>-- Pilih Kategori --</option>
                    {categories.map((cat) => (
                        <option key={cat.category_id} value={cat.category_id}> 
                            {cat.category} 
                        </option>
                    ))}
                </select>
                {errors.category_id && (<p className="text-red-500 text-sm mt-1">{errors.category_id[0]}</p>)}
            </div>
            
            {/* Harga */}
            <div className="flex flex-col"> 
                <label className="text-sm font-medium text-gray-600 mb-1">Harga</label> 
                <input 
                    name="price" 
                    type="number" 
                    placeholder="Harga Produk" 
                    onChange={handleChange} 
                    value={formData.price} 
                    className={`border rounded-lg p-2 w-full ${ errors.price ? "border-red-500" : "" }`} 
                /> 
                {errors.price && (<p className="text-red-500 text-sm mt-1">{errors.price[0]}</p>)} 
            </div> 
            
            {/* Stok */}
            <div className="flex flex-col"> 
                <label className="text-sm font-medium text-gray-600 mb-1">Stok</label> 
                <input 
                    name="stock" 
                    type="number" 
                    placeholder="Jumlah Stok" 
                    onChange={handleChange} 
                    value={formData.stock} 
                    className={`border rounded-lg p-2 w-full ${ errors.stock ? "border-red-500" : "" }`} 
                /> 
                {errors.stock && (<p className="text-red-500 text-sm mt-1">{errors.stock[0]}</p>)} 
            </div> 
            
            {/* Deskripsi */}
            <div className="flex flex-col"> 
                <label className="text-sm font-medium text-gray-600 mb-1">Deskripsi</label> 
                <textarea 
                    name="description" 
                    placeholder="Tuliskan deskripsi produk" 
                    onChange={handleChange} 
                    value={formData.description} 
                    rows="3" 
                    className="border border-gray-300 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-blue-400 resize-none" 
                /> 
            </div> 
            
            {/* PREVIEW GAMBAR (LAMA/BARU) */}
            <div className="flex flex-col"> 
                <label className="text-sm font-medium text-gray-600 mb-1">Preview Gambar Lama/Baru</label>
                <div className="border border-gray-300 rounded-lg p-2 h-40 flex items-center justify-center bg-gray-50">
                    {imagePreviewUrl ? (
                        <img 
                            src={imagePreviewUrl} 
                            alt="Product Preview" 
                            className="max-h-full max-w-full object-contain"
                        />
                    ) : (
                        <p className="text-gray-500 text-sm">Tidak ada gambar</p>
                    )}
                </div>
            </div> 
            
            {/* Input Gambar Produk */}
            <div className="flex flex-col"> 
                <label className="text-sm font-medium text-gray-600 mb-1">Ganti Gambar Produk</label> 
                <input 
                    name="img" 
                    type="file" 
                    accept="image/*" 
                    onChange={handleChange} 
                    className="border border-gray-300 rounded-lg p-2 bg-gray-50 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-100 file:text-blue-600 hover:file:bg-blue-200" 
                /> 
                {errors.img && (<p className="text-red-500 text-sm mt-1">{errors.img[0]}</p>)} 
            </div> 
            
            <button 
                type="submit" 
                className="w-full cursor-pointer bg-blue-600 hover:bg-blue-700 text-white 
font-semibold py-2 rounded-lg transition duration-200" 
            > 
                Simpan Perubahan
            </button> 
        </form> 
    ); 
}