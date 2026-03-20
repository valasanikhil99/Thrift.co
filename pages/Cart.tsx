
import React from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { Trash2, Plus, Minus, ArrowRight } from 'lucide-react';

const Cart = () => {
  const { items, removeFromCart, updateQuantity, totalAmount } = useCart();

  if (items.length === 0) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center text-center">
        <h2 className="text-3xl font-black uppercase tracking-tighter mb-4 text-primary">Your bag is empty</h2>
        <p className="text-gray-500 mb-8 font-medium">Looks like you haven't found your grail yet.</p>
        <Link to="/" className="px-8 py-4 bg-primary text-white rounded-full font-black text-xs uppercase tracking-[0.2em] hover:bg-accent transition-all shadow-xl shadow-primary/10">
          Explore Archive
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white pt-32 pb-20">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <h1 className="text-4xl font-black uppercase tracking-tighter mb-12 border-b border-gray-100 pb-8">Shopping Bag <span className="text-gray-300 text-2xl ml-2">({items.length})</span></h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-16">
          
          {/* Cart Items List */}
          <div className="lg:col-span-2 space-y-8">
            {items.map((item) => (
              <div key={`${item.productId}-${item.size}`} className="flex gap-6 pb-8 border-b border-gray-100 last:border-0">
                <div className="w-32 aspect-[3/4] bg-gray-50 rounded-xl overflow-hidden flex-shrink-0 border border-gray-100">
                  <img src={item.image || "https://images.unsplash.com/photo-1550614000-4b95d415d86c?auto=format&fit=crop&w=1200&q=80"} alt={item.name} className="w-full h-full object-cover" />
                </div>
                
                <div className="flex-1 flex flex-col justify-between py-1">
                  <div>
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="font-bold text-lg uppercase tracking-tight text-gray-900">{item.name}</h3>
                      <p className="font-black text-lg">₹{(item.price * item.quantity).toLocaleString()}</p>
                    </div>
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Size: {item.size}</p>
                  </div>

                  <div className="flex justify-between items-end">
                    <div className="flex items-center gap-4 bg-gray-50 rounded-lg p-1">
                      <button 
                        onClick={() => updateQuantity(item.productId, item.size, item.quantity - 1)}
                        className="w-8 h-8 flex items-center justify-center bg-white rounded shadow-sm text-gray-600 hover:text-black transition disabled:opacity-50"
                        disabled={item.quantity <= 1}
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="w-4 text-center text-sm font-bold">{item.quantity}</span>
                      <button 
                        onClick={() => updateQuantity(item.productId, item.size, item.quantity + 1)}
                        className="w-8 h-8 flex items-center justify-center bg-white rounded shadow-sm text-gray-600 hover:text-black transition"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                    
                    <button 
                      onClick={() => removeFromCart(item.productId, item.size)}
                      className="text-xs font-bold text-gray-400 hover:text-red-500 transition uppercase tracking-wider underline decoration-gray-200 underline-offset-4"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Summary Sticky Card */}
          <div className="lg:col-span-1">
            <div className="bg-gray-50 p-8 rounded-[2rem] border border-gray-100 sticky top-32">
              <h3 className="text-lg font-black uppercase tracking-wider mb-8">Order Summary</h3>
              
              <div className="space-y-4 mb-8">
                <div className="flex justify-between text-sm font-medium text-gray-600">
                  <span>Subtotal</span>
                  <span className="text-gray-900 font-bold">₹{totalAmount.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-sm font-medium text-gray-600">
                  <span>Shipping</span>
                  <span className="text-emerald-600 font-bold uppercase text-xs">Free Express</span>
                </div>
                <div className="pt-4 border-t border-gray-200 flex justify-between items-center">
                  <span className="font-black uppercase tracking-wider">Total</span>
                  <span className="text-2xl font-black tracking-tight">₹{totalAmount.toLocaleString()}</span>
                </div>
              </div>

              <Link 
                to="/checkout"
                className="w-full bg-primary text-white h-14 rounded-xl font-black uppercase tracking-[0.15em] hover:bg-gray-800 transition-all shadow-xl shadow-primary/20 flex items-center justify-center gap-2 group active:scale-[0.98]"
              >
                Checkout <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
              
              <p className="text-[10px] text-gray-400 text-center mt-6 font-medium leading-relaxed">
                Secure checkout powered by Razorpay. <br/> All archival pieces are final sale.
              </p>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default Cart;
