// src/pages/frontpages/ReviewPage.jsx
import React, { useState } from "react";
import { useLocation, Link, useNavigate } from "react-router-dom";
import toast, { Toaster } from 'react-hot-toast';

// --- Asumsi: Utilitas yang diperlukan (harus ada di file ini atau diimpor) ---
const SERVICE_FEE = 5000;
const TOPPING_PRICE = 5000;

const getNumericPrice = (price) => {
    const priceAsString = String(price || '0');
    const angka = parseInt(priceAsString.replace(/[^0-9]/g, ""));
    return isNaN(angka) ? 0 : angka;
};

const getToppingsCost = (toppings) => {
    return (toppings ? toppings.length : 0) * TOPPING_PRICE;
};
// --- End Utilitas ---

export default function ReviewPage() {
    const location = useLocation();
    const selectedItems = location.state?.selectedItems || []; 

    const navigate = useNavigate(); 

    const [paymentMethod, setPaymentMethod] = useState("QRIS"); 
    // State Kontak
    const [customerName, setCustomerName] = useState(''); 
    const [customerPhone, setCustomerPhone] = useState(''); 

    // Logika perhitungan harga
    const subtotalHarga = selectedItems.reduce((acc, item) => {
        const hargaSatuan = getNumericPrice(item.price);
        const biayaTopping = getToppingsCost(item.toppings); 
        const hargaPerUnitDenganTopping = hargaSatuan + biayaTopping;
        return acc + hargaPerUnitDenganTopping * (item.quantity || 1);
    }, 0);
    const totalTagihanAkhir = subtotalHarga + SERVICE_FEE;

    // Fungsi Validasi dan Navigasi ke Halaman Pembayaran
    const handleProcessPayment = () => {
        if (subtotalHarga === 0) {
            toast.error("Keranjang kosong. Tidak ada yang perlu dibayar.", { position: 'top-center' });
            return;
        }
        
        // Validasi Lokal Input Kontak
        if (!customerName.trim()) {
            toast.error("Nama Pelanggan wajib diisi.", { position: 'top-center' });
            return;
        }
        if (!customerPhone.trim()) {
            toast.error("Nomor Telepon wajib diisi.", { position: 'top-center' });
            return;
        }
        
        // NAVIGASI KRUSIAL KE FASILITAS PEMBAYARAN (PaymentPage)
        navigate("/checkout/payment", { 
            state: { 
                selectedItems, 
                paymentMethod,
                customerName,
                customerPhone,
                subtotalHarga,
                totalTagihanAkhir
            } 
        });
    };

    if (selectedItems.length === 0) {
        return (
            <div className="p-10 bg-white min-h-[80vh] text-center">
                <h1 className="text-3xl font-bold text-red-500 mb-4">Keranjang Kosong</h1>
                <p className="text-gray-600">Tidak ada barang dipilih untuk checkout.</p>
                <Link to="/cart" className="mt-4 inline-block bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700">Kembali ke Keranjang</Link>
            </div>
        );
    }
    
    // --- Tampilan Review dan Input Kontak ---
    return (
        <div className="p-6 bg-gray-100 min-h-[80vh] flex justify-center">
            <Toaster position="top-center" reverseOrder={false} /> 
            
            <div className="w-full max-w-5xl">
                <h1 className="text-3xl font-bold mb-8 text-gray-800 text-center">Finalisasi Pesanan</h1>
                
                {/* BLOK INPUT KONTAK */}
                <div className="mb-8 p-6 bg-white rounded-xl shadow-lg lg:col-span-3">
                    <h2 className="text-xl font-bold mb-4 border-b pb-2">Informasi Kontak Pelanggan</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label htmlFor="customerName" className="block text-sm font-medium text-gray-700">Nama Pelanggan (Wajib)</label>
                            <input
                                type="text"
                                id="customerName"
                                value={customerName}
                                onChange={(e) => setCustomerName(e.target.value)}
                                placeholder="Masukkan nama lengkap Anda"
                                required
                                className="mt-1 block w-full p-2 border border-gray-300 rounded-md shadow-sm"
                            />
                        </div>
                        <div>
                            <label htmlFor="customerPhone" className="block text-sm font-medium text-gray-700">Nomor Telepon (Wajib)</label>
                            <input
                                type="tel"
                                id="customerPhone"
                                value={customerPhone}
                                onChange={(e) => setCustomerPhone(e.target.value)}
                                placeholder="Cth: 0812345678"
                                required
                                className="mt-1 block w-full p-2 border border-gray-300 rounded-md shadow-sm"
                            />
                        </div>
                    </div>
                </div>
                
                {/* BLOK DETAIL BARANG DAN RINGKASAN */}
                <div className="lg:grid lg:grid-cols-3 lg:gap-8">
                    
                    {/* Kolom Kiri: Detail Pesanan (lg:col-span-2) */}
                    <div className="lg:col-span-2 space-y-4 p-6 bg-white rounded-xl shadow-lg">
                         <h2 className="text-xl font-semibold border-b pb-2">Detail Barang ({selectedItems.length} Item)</h2>
                         
                         {/* PERBAIKAN: Menampilkan detail item secara terperinci */}
                         <div className="space-y-4 max-h-96 overflow-y-auto pr-2">
                            {selectedItems.map((item) => {
                                const hargaSatuan = getNumericPrice(item.price);
                                const biayaTopping = getToppingsCost(item.toppings); 
                                const hargaPerUnit = hargaSatuan + biayaTopping;
                                const subTotal = hargaPerUnit * (item.quantity || 1);
                                
                                return (
                                <div key={item.id} className="flex items-start justify-between border-b py-3">
                                    <div className="flex items-center space-x-4">
                                        {/* Gambar */}
                                        <img src={item.img_url} alt={item.name} className="w-12 h-12 object-contain border rounded"/>
                                        
                                        <div>
                                            <h3 className="font-bold text-gray-800">{item.name}</h3>
                                            <p className="text-sm text-gray-600">
                                                Rp {hargaSatuan.toLocaleString("id-ID")} x {item.quantity} Unit
                                            </p>
                                            {/* Detail Topping */}
                                            {item.toppings && item.toppings.length > 0 && (
                                                <p className="text-xs text-green-600 font-medium">
                                                    + Topping: {item.toppings.join(', ')} 
                                                </p>
                                            )}
                                            {/* Detail Harga Topping */}
                                            {biayaTopping > 0 && (
                                                <p className="text-xs text-gray-500">
                                                    (Biaya Topping: +Rp {biayaTopping.toLocaleString("id-ID")})
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                    
                                    <p className="font-semibold text-lg text-blue-700 whitespace-nowrap">
                                        Rp {subTotal.toLocaleString("id-ID")}
                                    </p>
                                </div>
                                );
                            })}
                         </div>
                    </div>

                    {/* Kolom Kanan: Ringkasan Total & Metode Pembayaran */}
                    <div className="lg:col-span-1 border p-6 rounded-xl shadow-xl bg-white sticky top-4 mt-8 lg:mt-0 h-fit">
                        <h2 className="text-2xl font-bold border-b pb-3 mb-4 text-gray-800">Ringkasan Pembayaran</h2>
                        
                        {/* Ringkasan Biaya */}
                        <div className="space-y-2 mb-6">
                            <div className="flex justify-between text-gray-600">
                                <span>Subtotal Barang:</span>
                                <span>Rp {subtotalHarga.toLocaleString("id-ID")}</span>
                            </div>
                            <div className="flex justify-between text-gray-600">
                                <span>Biaya Layanan:</span>
                                <span>Rp {SERVICE_FEE.toLocaleString("id-ID")}</span>
                            </div>
                        </div>
                        
                        {/* Total Final */}
                        <div className="border-t pt-4">
                            <div className="flex justify-between font-bold text-2xl text-gray-900">
                                <span>Total Tagihan:</span>
                                <span>Rp {totalTagihanAkhir.toLocaleString("id-ID")}</span>
                            </div>
                        </div>

                        {/* Pilihan Metode Pembayaran */}
                        <div className="mt-8">
                            <h3 className="font-bold mb-3 text-lg">Pilih Metode Pembayaran</h3>
                            <div className="space-y-3">
                                <button onClick={() => setPaymentMethod("QRIS")} 
                                        className={`w-full py-3 border-2 rounded-lg font-semibold transition ${paymentMethod === "QRIS" ? "bg-green-100 border-green-600 text-green-700" : "bg-white border-gray-300"}`}>
                                    💰 QRIS
                                </button>
                                <button onClick={() => setPaymentMethod("Pay-Later")} 
                                        className={`w-full py-3 border-2 rounded-lg font-semibold transition ${paymentMethod === "Pay-Later" ? "bg-blue-100 border-blue-600 text-blue-700" : "bg-white border-gray-300"}`}>
                                    📅 Pay-Later
                                </button>
                            </div>
                        </div>

                        <button
                            type="button"
                            onClick={handleProcessPayment} 
                            className="w-full mt-6 px-4 py-3 bg-blue-600 text-white rounded-lg font-bold hover:bg-blue-700 transition shadow-lg text-xl"
                        >
                            Proses Pembayaran ({paymentMethod})
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}   