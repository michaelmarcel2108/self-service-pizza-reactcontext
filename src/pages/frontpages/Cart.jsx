// src/pages/frontpages/Cart.jsx
import React, { useState } from "react";
// Pastikan useCart sekarang menyediakan updateToppings
import { useCart } from "../../utils/CartContext"; 
import { useNavigate } from "react-router-dom";

// Konstanta Harga Topping
const TOPPING_PRICE = 5000; // Harga setiap topping adalah Rp 5.000
const AVAILABLE_TOPPINGS = [
    "Keju", "Sosis", "Paprika", "Pepperoni", "Bombay", "Jalapeno"
];

// Fungsi utilitas untuk mengkonversi harga string/number ke angka murni
const getNumericPrice = (price) => {
    const priceAsString = String(price || '0');
    const angka = parseInt(priceAsString.replace(/[^0-9]/g, "")); 
    return isNaN(angka) ? 0 : angka;
};

// Fungsi untuk menghitung total biaya topping suatu item
const getToppingsCost = (toppings) => {
    return (toppings ? toppings.length : 0) * TOPPING_PRICE;
};

// Komponen untuk memilih topping 
const ToppingSelector = React.memo(({ itemId, initialToppings, updateToppings }) => {
    const [selectedToppings, setSelectedToppings] = useState(initialToppings || []);

    const toggleTopping = (topping) => {
        let newToppings;
        if (selectedToppings.includes(topping)) {
            newToppings = selectedToppings.filter((t) => t !== topping);
        } else {
            newToppings = [...selectedToppings, topping];
        }
        setSelectedToppings(newToppings);
        updateToppings(itemId, newToppings); 
    };

    return (
        <div className="mt-4 pt-3 border-t">
            <h4 className="font-semibold text-sm mb-2 text-gray-700">
                Topping Tambahan (Rp {TOPPING_PRICE.toLocaleString("id-ID")} / Topping):
            </h4>
            <div className="flex flex-wrap gap-2">
                {AVAILABLE_TOPPINGS.map((topping) => (
                    <button
                        key={topping}
                        onClick={() => toggleTopping(topping)}
                        className={`text-xs py-1 px-2 rounded-full border transition ${
                            selectedToppings.includes(topping) 
                                ? "bg-green-500 text-white border-green-500 font-bold" 
                                : "bg-white text-gray-700 border-gray-300 hover:bg-gray-100"
                        }`}
                    >
                        {topping}
                    </button>
                ))}
            </div>
        </div>
    );
});

// -------------------------------------------------------------------

export default function Cart() {
    const { cart, removeFromCart, updateToppings } = useCart(); 
    const [selectedIds, setSelectedIds] = useState([]);
    const navigate = useNavigate();

    // Hitung Total Item Terpilih (untuk checkout)
    const totalItemTerpilih = cart.reduce((acc, item) => {
        if (selectedIds.includes(item.id)) {
            const hargaSatuan = getNumericPrice(item.price);
            const biayaTopping = getToppingsCost(item.toppings);
            const hargaPerItemUnit = hargaSatuan + biayaTopping;
            return acc + hargaPerItemUnit * (item.quantity || 1);
        }
        return acc;
    }, 0);

    const toggleSelect = (id) => {
        setSelectedIds((prev) =>
            prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
        );
    };

    const toggleSelectAll = () => {
        if (selectedIds.length === cart.length) {
            setSelectedIds([]); // Deselect semua
        } else {
            setSelectedIds(cart.map(item => item.id)); // Select semua
        }
    };

    const handleCheckoutSelected = () => {
        const selectedItems = cart.filter((item) => selectedIds.includes(item.id));
        if (selectedItems.length > 0) {
              navigate("/checkout", { state: { selectedItems } });
        } else {
              alert("Pilih setidaknya satu barang untuk checkout!");
        }
    };

    return (
        <div className="p-6 bg-white min-h-[80vh]">
            <h1 className="text-3xl font-bold mb-6 text-gray-800">Keranjang Belanja</h1>
            
            {cart.length === 0 ? (
                <p className="text-gray-600">Keranjang kosong. Ayo tambahkan beberapa item!</p>
            ) : (
                <div className="space-y-6">
                    
                    {/* Header Keranjang & Pilih Semua */}
                    <div className="flex items-center justify-between border-b pb-3">
                            <div className="flex items-center space-x-2">
                                <input
                                    type="checkbox"
                                    checked={selectedIds.length === cart.length}
                                    onChange={toggleSelectAll}
                                    className="w-5 h-5 accent-blue-600"
                                />
                                <span className="font-semibold text-lg">Pilih Semua ({cart.length} item)</span>
                            </div>
                            <span className="font-semibold text-lg hidden md:block">Subtotal</span>
                    </div>

                    {/* Daftar Item Keranjang */}
                    <div className="space-y-4">
                        {cart.map((item) => {
                            const hargaSatuan = getNumericPrice(item.price);
                            const biayaTopping = getToppingsCost(item.toppings);
                            const hargaPerItemUnit = hargaSatuan + biayaTopping;
                            const subTotalItem = hargaPerItemUnit * (item.quantity || 1);
                            
                            // 💡 LOGIKA PIZZA: Cek nama atau category_id
                            const originalProductId = item.id.split('-')[0];
                            const isPizza = item.name.toLowerCase().includes('pizza') || 
                                            Number(item.category_id) === 1 || 
                                            Number(originalProductId) === 1;

                            const itemCategory = Number(item.category_id) === 2 ? 'Minuman' : 
                                                 Number(item.category_id) === 3 ? 'Sidedish' : 
                                                 'Item Tambahan';

                            return (
                                <div
                                    key={item.id}
                                    className="flex flex-col border p-4 rounded-lg shadow-md bg-gray-50"
                                >
                                    <div className="flex items-start justify-between">
                                        
                                        {/* Kiri: Checkbox, Gambar, Detail */}
                                        <div className="flex items-start space-x-4 w-3/4">
                                            
                                            {/* Checkbox */}
                                            <input
                                                type="checkbox"
                                                checked={selectedIds.includes(item.id)}
                                                onChange={() => toggleSelect(item.id)}
                                                className="w-5 h-5 mt-1 flex-shrink-0 accent-blue-600"
                                            />
                                            
                                            {/* Gambar */}
                                            <img
                                                src={item.img_url}
                                                alt={item.name}
                                                className="w-16 h-16 object-contain border rounded flex-shrink-0"
                                            />
                                            
                                            {/* Detail */}
                                            <div className="flex-grow">
                                                <h2 className="font-bold text-gray-800">{item.name}</h2>
                                                <p className="text-sm text-gray-600">
                                                    Jumlah: <span className="font-semibold">{item.quantity}</span> Unit
                                                </p>
                                                <p className="text-sm text-gray-600">
                                                    Harga: Rp {item.price}
                                                </p>
                                            </div>
                                        </div>
                                        
                                        {/* Kanan Atas: Subtotal & Hapus */}
                                        <div className="flex flex-col items-end space-y-2 w-1/4">
                                            <p className="font-bold text-lg text-blue-600 whitespace-nowrap">
                                                Rp {subTotalItem.toLocaleString("id-ID")}
                                            </p>
                                            <button
                                                onClick={() => removeFromCart(item.id)}
                                                className="text-sm text-red-600 hover:underline"
                                            >
                                                Hapus
                                            </button>
                                        </div>
                                    </div>

                                    {/* Baris Bawah: Conditional Topping Selector */}
                                    {isPizza ? (
                                        <div className="mt-4 pl-9">
                                            {/* Menampilkan Topping yang Sudah Dipilih */}
                                            {item.toppings && item.toppings.length > 0 && (
                                                <p className="text-sm text-green-600 font-medium mb-1">
                                                    Topping Terpilih: {item.toppings.join(', ')} 
                                                    <span className="ml-1 text-xs font-normal">(+Rp {biayaTopping.toLocaleString("id-ID")})</span>
                                                </p>
                                            )}

                                            <ToppingSelector
                                                itemId={item.id}
                                                initialToppings={item.toppings}
                                                updateToppings={updateToppings}
                                            />
                                        </div>
                                    ) : (
                                        <div className="mt-2 pl-9 text-xs text-gray-500 italic">
                                            
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                    
                    {/* Footer Keranjang: Ringkasan Total & Checkout */}
                    <div className="border-t pt-4 flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
                        <div className="text-lg font-semibold">
                            Total Harga Item Terpilih: 
                            <span className="text-blue-600 ml-2">Rp {totalItemTerpilih.toLocaleString("id-ID")}</span>
                        </div>
                        
                        <button
                            onClick={handleCheckoutSelected}
                            disabled={selectedIds.length === 0}
                            className="w-full md:w-auto px-6 py-3 bg-blue-600 text-white rounded-lg font-bold hover:bg-blue-700 disabled:opacity-50 transition"
                        >
                            Checkout ({selectedIds.length} Barang)
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}