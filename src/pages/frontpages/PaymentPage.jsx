// src/pages/frontpages/PaymentPage.jsx
import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useCart } from "../../utils/CartContext"; 
import apiClient from "../../utils/apiClient"; 
import toast, { Toaster } from 'react-hot-toast';

// URL API dan Konstanta lainnya
const API_TRANSACTION_URL = "/transactions"; 
const SERVICE_FEE = 5000;
const TOPPING_PRICE = 5000;

// --- Impor/Definisikan Fungsi Utilitas (Disalin dari ReviewPage) ---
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
// --- End Utilitas ---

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
                    toast.dismiss(t.id);
                    onConfirm(transactionId);
                }}
                className="w-full border border-transparent rounded-none rounded-r-lg p-4 flex items-center justify-center text-sm font-bold text-white hover:bg-white/10 transition"
            >
                Lanjutkan
            </button>
        </div>
    </div>
);


// ===================================================================
// KOMPONEN QRIS DISPLAY (API CALL)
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
            customer_name: customerName,
            customer_phone: customerPhone,
            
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
            await apiClient.post(API_TRANSACTION_URL, orderData);
            
            toast.custom((t) => (
                <SuccessRedirectToast 
                    t={t}
                    transactionId={1} // ID placeholder karena kita tidak menggunakan result.transactionId di sini
                    finalTotal={finalTotal}
                    title="Pesanan QRIS berhasil! (Completed)"
                    bgColor="bg-green-600"
                    icon="✅"
                    onConfirm={onTransactionSuccess}
                />
            ), { duration: Infinity, position: 'top-center' });

        } catch (error) {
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
            <p className="text-gray-700 font-semibold text-xl">Total: Rp {finalTotal.toLocaleString("id-ID")}</p>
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
// KOMPONEN KONFIRMASI PAY-LATER (API CALL)
// ===================================================================
const PayLaterConfirmation = ({ finalTotal, subtotalHarga, serviceFee, selectedItems, onTransactionSuccess, customerName, customerPhone }) => {
    
    const [isSubmitting, setIsSubmitting] = useState(false);
    const nextBillingDate = new Date();
    nextBillingDate.setMonth(nextBillingDate.getMonth() + 1);
    const remainingDays = calculateRemainingDays(nextBillingDate);
    
    const handleSubmitPayLater = async () => {
        setIsSubmitting(true);

        const orderData = {
            total_amount: finalTotal,
            subtotal_items: subtotalHarga, 
            service_fee: serviceFee, 
            payment_method: "Pay-Later",
            due_date: nextBillingDate.toISOString().split('T')[0],
            customer_name: customerName,
            customer_phone: customerPhone,
            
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
            await apiClient.post(API_TRANSACTION_URL, orderData);
            
            toast.custom((t) => (
                <SuccessRedirectToast 
                    t={t}
                    transactionId={1} 
                    finalTotal={finalTotal}
                    title="✅ Pesanan Pay-Later Berhasil Disimpan!"
                    bgColor="bg-blue-600"
                    icon="💳"
                    onConfirm={onTransactionSuccess}
                />
            ), { duration: Infinity, position: 'top-center' });
            
        } catch (error) {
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
// KOMPONEN UTAMA PaymentPage
// ===================================================================
export default function PaymentPage() {
    const location = useLocation();
    const navigate = useNavigate();
    const { clearCart } = useCart();
    
    // Menerima SEMUA data dari ReviewPage melalui state
    const { selectedItems, paymentMethod, customerName, customerPhone, subtotalHarga, totalTagihanAkhir } = location.state || {};

    // Fungsi Sukses (Dipanggil oleh QrisDisplay/PayLaterConfirmation)
    const handleTransactionSuccess = (transactionId) => {
        clearCart(); 
        navigate(`/`); 
    };

    if (!selectedItems || selectedItems.length === 0) {
        return <div className="p-10 text-center">Data pesanan tidak ditemukan. Kembali ke <Link to="/cart" className="text-blue-600 underline">Keranjang</Link>.</div>;
    }

    return (
        <div className="p-6 bg-gray-100 min-h-[80vh] flex flex-col items-center justify-center">
            <h1 className="text-3xl font-bold mb-8 text-gray-800">Pembayaran Pesanan Anda</h1>
            <Toaster position="top-center" reverseOrder={false} /> 
            
            <div className="w-full max-w-lg">
                {/* Kondisi Rendering berdasarkan paymentMethod yang dipilih di ReviewPage */}
                {paymentMethod === "QRIS" && 
                    <QrisDisplay 
                        finalTotal={totalTagihanAkhir} 
                        subtotalHarga={subtotalHarga}
                        serviceFee={SERVICE_FEE}
                        selectedItems={selectedItems}
                        onTransactionSuccess={handleTransactionSuccess}
                        customerName={customerName}
                        customerPhone={customerPhone}
                    />}
                
                {paymentMethod === "Pay-Later" && 
                    <PayLaterConfirmation 
                        finalTotal={totalTagihanAkhir} 
                        subtotalHarga={subtotalHarga}
                        serviceFee={SERVICE_FEE}
                        selectedItems={selectedItems}
                        onTransactionSuccess={handleTransactionSuccess} 
                        customerName={customerName}
                        customerPhone={customerPhone}
                    />}
            </div>
            {/* Tombol kembali ke fasa review */}
            <button onClick={() => navigate('/checkout')} 
                    className="mt-6 text-blue-600 hover:text-blue-800 font-medium">
                &lt; Kembali Pilih Metode
            </button>
        </div>
    );
}