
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
  const [activeImage, setActiveImage] = useState<string>('');
  const { addToCart } = useCart();
  const navigate = useNavigate();

  useEffect(() => {
    if (id) {
      fetchProductById(id).then((data) => {
        if (data) {
          setProduct(data);
          setActiveImage(data.images?.[0] || 'https://images.unsplash.com/photo-1550614000-4b95d415d86c?auto=format&fit=crop&w=1200&q=80');
          if (data.sizes.length > 0) setSelectedSize(data.sizes[0]);
        }
      });
    }
  }, [id]);

  if (!product) return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-white">
        <div className="w-16 h-1 bg-gray-100 overflow-hidden">
            <div className="w-full h-full bg-black animate-pulse origin-left"></div>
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
      <div className="max-w-[1600px] mx-auto px-6 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 xl:gap-32">
          
          {/* Image Section */}
          <div className="relative">
            <div className="sticky top-28 space-y-4">
                <div className="aspect-[4/5] bg-gray-50 overflow-hidden group border border-gray-100 relative cursor-zoom-in">
                    <img 
                        src={activeImage} 
                        alt={product.name} 
                        className="w-full h-full object-cover transition-transform duration-700 ease-in-out group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"></div>
                </div>
                {product.images.length > 1 && (
                  <div className="grid grid-cols-4 gap-2">
                    {product.images.map((img, i) => (
                      <div 
                        key={i} 
                        onClick={() => setActiveImage(img)}
                        className={`aspect-square bg-gray-50 border transition cursor-pointer overflow-hidden ${activeImage === img ? 'border-black' : 'border-transparent'}`}
                      >
                        <img src={img} className="w-full h-full object-cover grayscale hover:grayscale-0 transition" alt={`Thumbnail ${i + 1}`} />
                      </div>
                    ))}
                  </div>
                )}
            </div>
          </div>

          {/* Info Section */}
          <div className="flex flex-col pt-4">
            <div className="flex items-center gap-4 mb-8">
                <span className="px-3 py-1 bg-black text-white text-[10px] font-bold uppercase tracking-widest">
                    Verified Authentic
                </span>
                <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">{product.category}</span>
            </div>

            <h1 className="text-5xl lg:text-7xl font-black text-black mb-6 leading-[0.9] tracking-tighter uppercase">
                {product.name}
            </h1>
            
            <div className="flex items-baseline gap-6 mb-10 pb-8 border-b border-gray-100">
                <p className="text-3xl font-serif italic text-black">₹{product.price.toLocaleString()}</p>
                {product.discountPrice && (
                    <p className="text-lg text-gray-400 line-through decoration-1">₹{product.discountPrice.toLocaleString()}</p>
                )}
            </div>
            
            <div className="space-y-8 mb-12">
                <p className="text-base text-gray-600 leading-7 font-medium max-w-xl">
                    {product.description}
                </p>
                
                <div className="flex gap-8 py-4">
                    <div className="flex items-center gap-3">
                        <ShieldCheck className="w-5 h-5 text-black" />
                        <span className="text-xs font-bold uppercase tracking-wider">Condition Verified</span>
                    </div>
                    <div className="flex items-center gap-3">
                        <Truck className="w-5 h-5 text-black" />
                        <span className="text-xs font-bold uppercase tracking-wider">Priority Shipping</span>
                    </div>
                </div>
            </div>

            <div className="mb-12">
              <div className="flex justify-between items-end mb-4">
                  <h3 className="text-xs font-black text-black uppercase tracking-widest">Select Size</h3>
                  <button className="text-[10px] font-bold text-gray-400 underline decoration-gray-300 underline-offset-4 hover:text-black transition">Size Guide</button>
              </div>
              <div className="flex flex-wrap gap-3">
                {product.sizes.map(size => (
                  <button
                    key={size}
                    onClick={() => setSelectedSize(size)}
                    className={`w-14 h-14 flex items-center justify-center text-sm font-bold border transition-all duration-200
                      ${selectedSize === size 
                        ? 'border-black bg-black text-white' 
                        : 'border-gray-200 text-gray-400 hover:border-black hover:text-black'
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
                    className="flex-1 bg-black text-white h-16 font-bold uppercase tracking-[0.2em] transition-all duration-300 hover:bg-gray-900 hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-3 group border border-black shadow-lg hover:shadow-xl"
                >
                    Add to Bag <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </button>
                <button className="w-16 h-16 border border-gray-200 flex items-center justify-center hover:border-black transition-colors text-gray-400 hover:text-black">
                    <Heart className="w-6 h-6" />
                </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetails;
