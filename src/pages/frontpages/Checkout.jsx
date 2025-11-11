// src/pages/frontpages/Checkout.jsx
import React, { useState } from "react";
// Import hooks penting
import { useLocation, Link, useNavigate } from "react-router-dom"; 
import { useCart } from "../../utils/CartContext"; 
import apiClient from "../../utils/apiClient"; 
import toast, { Toaster } from 'react-hot-toast'; 

// URL API Laravel Anda (Base URL ada di apiClient)
const API_TRANSACTION_URL = "/transactions"; 

// Biaya & Konstanta
const SERVICE_FEE = 5000;
const TOPPING_PRICE = 5000; 

// --- Fungsi Utilitas ---
const calculateRemainingDays = (billingDate) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0); 
    billingDate.setHours(0, 0, 0, 0);
    const timeDifference = billingDate.getTime() - today.getTime();
    const dayDifference = Math.ceil(timeDifference / (1000 * 60 * 60 * 24));
    return dayDifference > 0 ? dayDifference : 0;
};

const getNumericPrice = (price) => {
    const priceAsString = String(price || '0');
    const angka = parseInt(priceAsString.replace(/[^0-9]/g, ""));
    return isNaN(angka) ? 0 : angka;
};

const getToppingsCost = (toppings) => {
    return (toppings ? toppings.length : 0) * TOPPING_PRICE;
};
// --- End Fungsi Utilitas ---


// ===================================================================
// KOMPONEN CUSTOM TOAST PENGALIHAN (REDIRECT)
// ===================================================================
const SuccessRedirectToast = ({ t, transactionId, finalTotal, title, bgColor, icon, onConfirm }) => (
    <div 
        className={`${t.visible ? 'animate-enter' : 'animate-leave'} 
            max-w-md w-full text-white ${bgColor} shadow-lg rounded-lg pointer-events-auto flex ring-1 ring-black ring-opacity-5`}
    >
        <div className="flex-1 w-0 p-4">
            <div className="flex items-start">
                <div className="flex-shrink-0 pt-0.5 text-3xl">{icon}</div>
                <div className="ml-3 flex-1">
                    <p className="text-sm font-medium">{title}</p>
                    <p className="mt-1 text-xs">Total Tagihan: Rp {finalTotal.toLocaleString("id-ID")}</p>
                </div>
            </div>
        </div>
        <div className="flex border-l border-white/20">
            <button
                onClick={() => {
                    toast.dismiss(t.id); // Hapus toast
                    onConfirm(transactionId); // Lanjutkan proses (clear cart & redirect ke Dashboard)
                }}
                className="w-full border border-transparent rounded-none rounded-r-lg p-4 flex items-center justify-center text-sm font-bold text-white hover:bg-white/10 transition"
            >
                Lanjutkan
            </button>
        </div>
    </div>
);


// ===================================================================
// KOMPONEN QRIS DISPLAY (Menangani Pengiriman Data)
// ===================================================================
const QrisDisplay = ({ finalTotal, subtotalHarga, serviceFee, selectedItems, onTransactionSuccess, customerName, customerPhone }) => {
    
    const [isSubmitting, setIsSubmitting] = useState(false);
    
    const handleSubmitQris = async () => {
        setIsSubmitting(true);

        const orderData = {
            total_amount: finalTotal,
            subtotal_items: subtotalHarga, 
            service_fee: serviceFee, 
            payment_method: "QRIS",
            customer_name: customerName,    // ✅ BARU: Data Kontak
            customer_phone: customerPhone,  // ✅ BARU: Data Kontak
            
            items: selectedItems.map(item => ({
                product_name: item.name,
                item_id: item.id.split('-')[0], 
                quantity: item.quantity,
                base_price: getNumericPrice(item.price), 
                toppings: item.toppings,
                topping_cost: getToppingsCost(item.toppings),
            }))
        };
        
        try {
            const response = await apiClient.post(API_TRANSACTION_URL, orderData);
            const result = response.data;
            
            toast.custom((t) => (
                <SuccessRedirectToast 
                    t={t}
                    transactionId={result.transactionId} 
                    finalTotal={finalTotal}
                    title="Pesanan QRIS berhasil! (Completed)"
                    bgColor="bg-green-600"
                    icon="✅"
                    onConfirm={onTransactionSuccess}
                />
            ), { duration: Infinity, position: 'top-center' });

        } catch (error) {
            console.error("Error saat checkout QRIS:", error.response ? error.response.data : error.message);
            toast.error(`Gagal membuat pesanan: ${error.response?.data?.message || 'Kesalahan Server. Cek konsol.'}`, { position: 'top-center' });
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
        <div className="bg-white p-6 rounded-xl border border-green-500 shadow-lg text-center">
            <h3 className="text-2xl font-bold text-green-600 mb-4">Scan QRIS untuk Pembayaran</h3>
            <img 
                src="https://i.pinimg.com/736x/a7/24/0b/a7240b50431abbad26d6a28b44852b3d.jpg" 
                alt="QRIS Code" 
                className="w-48 h-48 mx-auto border-4 border-gray-200 rounded-lg mb-4"
            />
            <p className="text-gray-700 font-semibold text-xl">
                Total: Rp {finalTotal.toLocaleString("id-ID")}
            </p>
             <button
                onClick={handleSubmitQris}
                disabled={isSubmitting}
                className="w-full mt-4 px-4 py-3 bg-green-600 text-white font-bold rounded-lg hover:bg-green-700 transition shadow-lg disabled:bg-green-300"
            >
                {isSubmitting ? 'Mengirim Pesanan...' : 'Simulasi Bayar QRIS (Kirim ke DB)'}
            </button>
        </div>
    );
};


// ===================================================================
// KOMPONEN KONFIRMASI PAY-LATER (Menangani Pengiriman Data)
// ===================================================================
const PayLaterConfirmation = ({ finalTotal, subtotalHarga, serviceFee, selectedItems, onTransactionSuccess, customerName, customerPhone }) => {
    
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Tentukan tanggal jatuh tempo
    const nextBillingDate = new Date();
    nextBillingDate.setMonth(nextBillingDate.getMonth() + 1);
    const remainingDays = calculateRemainingDays(nextBillingDate);
    
    // FUNGSI UTAMA: Mengirim data ke API Laravel
    const handleSubmitPayLater = async () => {
        setIsSubmitting(true);

        const orderData = {
            total_amount: finalTotal,
            subtotal_items: subtotalHarga, 
            service_fee: serviceFee, 
            payment_method: "Pay-Later",
            due_date: nextBillingDate.toISOString().split('T')[0], // YYYY-MM-DD
            customer_name: customerName,    // ✅ BARU: Data Kontak
            customer_phone: customerPhone,  // ✅ BARU: Data Kontak
            
            items: selectedItems.map(item => ({
                product_name: item.name,
                item_id: item.id.split('-')[0], 
                quantity: item.quantity,
                base_price: getNumericPrice(item.price), 
                toppings: item.toppings,
                topping_cost: getToppingsCost(item.toppings),
            }))
        };
        
        try {
            const response = await apiClient.post(API_TRANSACTION_URL, orderData);
            
            const result = response.data;
            
            toast.custom((t) => (
                <SuccessRedirectToast 
                    t={t}
                    transactionId={result.transactionId} 
                    finalTotal={finalTotal}
                    title="✅ Pesanan Pay-Later Berhasil Disimpan!"
                    bgColor="bg-blue-600"
                    icon="💳"
                    onConfirm={onTransactionSuccess}
                />
            ), { duration: Infinity, position: 'top-center' });
            
        } catch (error) {
            console.error("Error saat checkout:", error.response ? error.response.data : error.message);
            toast.error(`Gagal menyelesaikan pesanan: ${error.response?.data?.message || 'Kesalahan Server. Cek konsol.'}`, { position: 'top-center' });
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="bg-white p-6 rounded-xl border border-blue-500 shadow-lg">
            <h3 className="text-2xl font-bold text-blue-600 mb-4">Konfirmasi Pembayaran Pay-Later</h3>
            <div className="space-y-3">
                
                {/* Countdown Sisa Hari & Ringkasan Tagihan */}
                <div className="p-3 bg-blue-50 border-l-4 border-blue-400">
                    <p className="text-sm text-blue-800 font-bold">
                        Tagihan akan jatuh tempo dalam: 
                        <span className="text-2xl ml-2">{remainingDays} Hari</span>
                    </p>
                </div>
                
                <div className="flex justify-between border-b pb-2">
                    <span className="text-gray-700">Jumlah Tagihan</span>
                    <span className="font-bold text-xl text-blue-800">Rp {finalTotal.toLocaleString("id-ID")}</span>
                </div>
                <div className="flex justify-between border-b pb-2">
                    <span className="text-gray-700">Tanggal Jatuh Tempo</span>
                    <span className="font-bold">
                        {nextBillingDate.toLocaleDateString("id-ID", { year: 'numeric', month: 'long', day: 'numeric' })}
                    </span>
                </div>
                <p className="text-sm text-red-500 pt-2">
                    Anda setuju bahwa tagihan ini akan ditambahkan ke saldo Pay-Later bulanan Anda.
                </p>

                <button
                    onClick={handleSubmitPayLater}
                    disabled={isSubmitting}
                    className="w-full mt-4 px-4 py-3 bg-blue-600 text-white font-bold rounded-lg hover:bg-blue-700 transition shadow-lg disabled:bg-blue-300"
                >
                    {isSubmitting ? 'Memproses...' : 'Konfirmasi & Selesaikan Pesanan'}
                </button>
            </div>
        </div>
    );
};


// ===================================================================
// KOMPONEN UTAMA CHECKOUT
// ===================================================================
export default function Checkout() {
    const location = useLocation();
    const selectedItems = location.state?.selectedItems || []; 

    const { clearCart } = useCart();
    const navigate = useNavigate(); 

    const [paymentMethod, setPaymentMethod] = useState("QRIS"); 
    const [isProcessing, setIsProcessing] = useState(false); 
    
    // ✅ STATE BARU UNTUK INPUT KONTAK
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
    
    // Fungsi yang dipanggil saat API sukses (Mengganti redirect ke /order-success)
    const handleTransactionSuccess = (transactionId) => {
        clearCart(); 
        setIsProcessing(false);
        // PERUBAHAN KRUSIAL: Redirect ke Dashboard awal
        navigate(`/`); 
    };

    const handleProcessPayment = () => {
        if (subtotalHarga === 0) {
            toast.error("Keranjang kosong. Tidak ada yang perlu dibayar.", { position: 'top-center' });
            return;
        }
        // ✅ VALIDASI LOKAL INPUT KONTAK
        if (!customerName.trim()) {
            toast.error("Nama Pelanggan wajib diisi.", { position: 'top-center' });
            return;
        }
        if (!customerPhone.trim()) {
            toast.error("Nomor Telepon wajib diisi.", { position: 'top-center' });
            return;
        }
        
        setIsProcessing(true);
    };

    if (selectedItems.length === 0) {
        return (
            <div className="p-10 bg-white min-h-[80vh] text-center">
                <h1 className="text-3xl font-bold text-red-500 mb-4">Keranjang Kosong</h1>
                <p className="text-gray-600">Tidak ada barang dipilih untuk checkout. Silakan kembali ke keranjang untuk memilih item.</p>
                <Link to="/cart" className="mt-4 inline-block bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700">
                    Kembali ke Keranjang
                </Link>
            </div>
        );
    }
    
    // --- Tampilan Pembayaran (QRIS/PayLater) ---
    if (isProcessing) {
        return (
            <div className="p-6 bg-gray-100 min-h-[80vh] flex flex-col items-center justify-center">
                <h1 className="text-3xl font-bold mb-8 text-gray-800">Pembayaran Pesanan Anda</h1>
                
                <Toaster position="top-center" reverseOrder={false} /> 
                
                <div className="w-full max-w-lg">
                    {paymentMethod === "QRIS" && 
                        <QrisDisplay 
                            finalTotal={totalTagihanAkhir} 
                            subtotalHarga={subtotalHarga}
                            serviceFee={SERVICE_FEE}
                            selectedItems={selectedItems}
                            onTransactionSuccess={handleTransactionSuccess}
                            customerName={customerName}   // ✅ PROPS BARU
                            customerPhone={customerPhone} // ✅ PROPS BARU
                        />}
                    
                    {paymentMethod === "Pay-Later" && 
                        <PayLaterConfirmation 
                            finalTotal={totalTagihanAkhir} 
                            subtotalHarga={subtotalHarga}
                            serviceFee={SERVICE_FEE}
                            selectedItems={selectedItems}
                            onTransactionSuccess={handleTransactionSuccess} 
                            customerName={customerName}   // ✅ PROPS BARU
                            customerPhone={customerPhone} // ✅ PROPS BARU
                        />}
                </div>
                <button 
                    onClick={() => setIsProcessing(false)} 
                    className="mt-6 text-blue-600 hover:text-blue-800 font-medium"
                >
                    &lt; Kembali Pilih Metode
                </button>
            </div>
        );
    }

    // --- Tampilan Konfirmasi Pesanan Awal ---
    return (
        <div className="p-6 bg-gray-100 min-h-[80vh] flex justify-center">
            
            <Toaster position="top-center" reverseOrder={false} /> 
            
            <div className="w-full max-w-5xl">
                <h1 className="text-3xl font-bold mb-8 text-gray-800 text-center">Finalisasi Pesanan</h1>
                
                {/* ✅ BLOK INPUT BARU DITEMPATKAN DI SINI */}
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
                {/* --- END BLOK INPUT BARU --- */}
                
                <div className="lg:grid lg:grid-cols-3 lg:gap-8">
                    
                    {/* Kolom Kiri: Detail Pesanan (lg:col-span-2) */}
                    <div className="lg:col-span-2 space-y-4 p-6 bg-white rounded-xl shadow-lg">
                         <h2 className="text-xl font-semibold border-b pb-2">Detail Barang ({selectedItems.length} Item)</h2>
                         <div className="space-y-4 max-h-96 overflow-y-auto pr-2">
                             {selectedItems.map((item) => {
                                 const hargaSatuan = getNumericPrice(item.price);
                                 const biayaTopping = getToppingsCost(item.toppings); 
                                 const hargaPerUnit = hargaSatuan + biayaTopping;
                                 const subTotal = hargaPerUnit * (item.quantity || 1);
                                 
                                 return (
                                 <div
                                     key={item.id}
                                     className="flex items-center justify-between border-b py-3"
                                 >
                                     <div className="flex items-center space-x-4">
                                         <img
                                             src={item.img_url} 
                                             alt={item.name}
                                             className="w-16 h-16 object-contain border rounded"
                                         />
                                         <div>
                                             <h2 className="font-bold text-gray-800">{item.name}</h2>
                                             <p className="text-sm text-gray-600">
                                                 @ Rp {hargaSatuan.toLocaleString("id-ID")} x {item.quantity}
                                             </p>
                                             {item.toppings && item.toppings.length > 0 && (
                                                 <p className="text-sm text-green-600 font-medium">
                                                     Topping: {item.toppings.join(', ')} 
                                                     <span className="ml-1 text-xs"> (+Rp {biayaTopping.toLocaleString("id-ID")})</span>
                                                 </p>
                                             )}
                                         </div>
                                     </div>
                                     
                                     <p className="font-semibold text-xl text-blue-700 whitespace-nowrap">
                                         Rp {subTotal.toLocaleString("id-ID")}
                                     </p>
                                 </div>
                                 );
                             })}
                         </div>
                    </div>

                    {/* Kolom Kanan: Ringkasan Total & Pembayaran */}
                    <div className="lg:col-span-1 border p-6 rounded-xl shadow-xl bg-white sticky top-4 mt-8 lg:mt-0 h-fit">
                        <h2 className="text-2xl font-bold border-b pb-3 mb-4 text-gray-800">Ringkasan Pembayaran</h2>
                        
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
                        
                        <div className="border-t pt-4">
                            <div className="flex justify-between font-bold text-2xl text-gray-900">
                                <span>Total Tagihan:</span>
                                <span>Rp {totalTagihanAkhir.toLocaleString("id-ID")}</span>
                            </div>
                        </div>

                        <div className="mt-8">
                            <h3 className="font-bold mb-3 text-lg">Pilih Metode Pembayaran</h3>
                            <div className="space-y-3">
                                <button
                                    type="button"
                                    onClick={() => setPaymentMethod("QRIS")}
                                    className={`w-full py-3 border-2 rounded-lg font-semibold transition ${
                                        paymentMethod === "QRIS"
                                            ? "bg-green-100 border-green-600 text-green-700 shadow-md"
                                            : "bg-white border-gray-300 text-gray-700 hover:bg-gray-50"
                                    }`}
                                >
                                    💰 QRIS
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setPaymentMethod("Pay-Later")}
                                    className={`w-full py-3 border-2 rounded-lg font-semibold transition ${
                                        paymentMethod === "Pay-Later"
                                            ? "bg-blue-100 border-blue-600 text-blue-700 shadow-md"
                                            : "bg-white border-gray-300 text-gray-700 hover:bg-gray-50"
                                    }`}
                                >
                                    📅 Pay-Later
                                </button>
                            </div>
                        </div>

                        <button
                            type="button"
                            onClick={handleProcessPayment}
                            className="w-full mt-6 px-4 py-3 bg-blue-600 text-white font-bold rounded-lg hover:bg-blue-700 transition shadow-lg text-xl"
                        >
                            Proses Pembayaran ({paymentMethod})
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}