
import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { fetchProductById } from '../services/api';
import { useCart } from '../context/CartContext';
import { Product } from '../types';
import { Star, ShieldCheck, Truck, ArrowRight, Share2, Heart } from 'lucide-react';

const ProductDetails = () => {
  const { id } = useParams<{ id: string }>();
  const [product, setProduct] = useState<Product | null>(null);
  const [selectedSize, setSelectedSize] = useState<string>('');
  const { addToCart } = useCart();
  const navigate = useNavigate();

  useEffect(() => {
    if (id) {
      fetchProductById(id).then((data) => {
        if (data) {
          setProduct(data);
          if (data.sizes.length > 0) setSelectedSize(data.sizes[0]);
        }
      });
    }
  }, [id]);

  if (!product) return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-white">
        <div className="w-16 h-1 bg-gray-100 overflow-hidden rounded-full">
            <div className="w-full h-full bg-primary animate-pulse origin-left"></div>
        </div>
    </div>
  );

  const handleAddToCart = () => {
    if (!selectedSize) return alert('Please select a size');
    addToCart(product, selectedSize);
    navigate('/cart');
  };

  return (
    <div className="min-h-screen bg-white pt-32 pb-20">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 xl:gap-24">
          
          {/* Image Section - Sticky on Desktop */}
          <div className="relative">
            <div className="sticky top-28 h-fit space-y-4">
                <div className="aspect-[4/5] bg-gray-50 rounded-[2rem] overflow-hidden shadow-sm border border-gray-100 group">
                    <img 
                        src={product.images[0]} 
                        alt={product.name} 
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute top-4 right-4 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                        <button className="p-3 bg-white/90 backdrop-blur rounded-full shadow-lg hover:bg-white text-gray-700 transition">
                            <Heart className="w-5 h-5" />
                        </button>
                        <button className="p-3 bg-white/90 backdrop-blur rounded-full shadow-lg hover:bg-white text-gray-700 transition">
                            <Share2 className="w-5 h-5" />
                        </button>
                    </div>
                </div>
                {/* Thumbnails Placeholder - If multiple images existed */}
                <div className="grid grid-cols-4 gap-4 opacity-50 grayscale hover:grayscale-0 transition-all duration-500">
                   {[1,2,3].map(i => (
                       <div key={i} className="aspect-square bg-gray-50 rounded-xl border border-gray-100 overflow-hidden cursor-pointer hover:border-gray-300 transition">
                          <img src={product.images[0]} className="w-full h-full object-cover" />
                       </div>
                   ))}
                </div>
            </div>
          </div>

          {/* Info Section */}
          <div className="flex flex-col pt-4">
            <div className="flex items-center justify-between mb-6">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-accent/30 bg-accent/5 text-accent text-[10px] font-black uppercase tracking-widest">
                    <Star className="w-3 h-3 fill-current" /> Verified Authentic
                </span>
                <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">{product.category}</span>
            </div>

            <h1 className="text-4xl md:text-5xl font-black text-primary mb-4 leading-[1.1] tracking-tighter uppercase">
                {product.name}
            </h1>
            
            <div className="flex items-baseline gap-4 mb-8 border-b border-gray-100 pb-8">
                <p className="text-3xl font-bold text-primary">₹{product.price.toLocaleString()}</p>
                {product.discountPrice && (
                    <p className="text-lg text-gray-400 line-through decoration-1">₹{product.discountPrice.toLocaleString()}</p>
                )}
            </div>
            
            <div className="space-y-6 mb-10">
                <h3 className="text-xs font-black text-gray-900 uppercase tracking-widest">Description</h3>
                <p className="text-base text-gray-600 leading-7 font-medium max-w-xl">
                    {product.description}
                </p>
                
                <div className="grid grid-cols-2 gap-4 py-4">
                    <div className="flex items-start gap-3">
                        <ShieldCheck className="w-5 h-5 text-gray-400 flex-shrink-0" />
                        <div>
                            <p className="text-xs font-bold text-gray-900 uppercase">Condition Check</p>
                            <p className="text-[10px] text-gray-500 leading-relaxed mt-0.5">Passed 12-point archival inspection. No visible flaws.</p>
                        </div>
                    </div>
                    <div className="flex items-start gap-3">
                        <Truck className="w-5 h-5 text-gray-400 flex-shrink-0" />
                        <div>
                            <p className="text-xs font-bold text-gray-900 uppercase">Global Shipping</p>
                            <p className="text-[10px] text-gray-500 leading-relaxed mt-0.5">Express delivery available. Ships within 24 hours.</p>
                        </div>
                    </div>
                </div>
            </div>

            <div className="mb-10">
              <div className="flex justify-between items-end mb-4">
                  <h3 className="text-xs font-black text-gray-900 uppercase tracking-widest">Select Size</h3>
                  <button className="text-[10px] font-bold text-gray-400 underline decoration-gray-300 underline-offset-4 hover:text-primary transition">Size Guide</button>
              </div>
              <div className="flex flex-wrap gap-3">
                {product.sizes.map(size => (
                  <button
                    key={size}
                    onClick={() => setSelectedSize(size)}
                    className={`w-14 h-14 rounded-xl flex items-center justify-center text-sm font-bold border-2 transition-all duration-200
                      ${selectedSize === size 
                        ? 'border-primary bg-primary text-white shadow-lg shadow-primary/25 scale-105' 
                        : 'border-gray-100 text-gray-600 hover:border-gray-300 hover:text-primary'
                      }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex gap-4 mt-auto">
                <button
                    onClick={handleAddToCart}
                    className="flex-1 bg-primary text-white h-16 rounded-2xl font-black uppercase tracking-[0.15em] hover:bg-gray-800 transition-all shadow-xl shadow-primary/20 active:scale-[0.98] flex items-center justify-center gap-3 group"
                >
                    Add to Bag <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </button>
            </div>
            
            <p className="text-[10px] text-gray-400 text-center mt-6 font-medium uppercase tracking-wider">
                Free Returns on all domestic orders within 7 days.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetails;
