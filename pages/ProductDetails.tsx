import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { fetchProductById } from '../services/api';
import { useCart } from '../context/CartContext';
import { Product } from '../types';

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

  if (!product) return <div className="text-center py-20">Loading product...</div>;

  const handleAddToCart = () => {
    if (!selectedSize) return alert('Please select a size');
    addToCart(product, selectedSize);
    navigate('/cart');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
        {/* Image Section */}
        <div className="bg-gray-100 rounded-2xl overflow-hidden aspect-[4/5]">
          <img 
            src={product.images[0]} 
            alt={product.name} 
            className="w-full h-full object-cover"
          />
        </div>

        {/* Info Section */}
        <div className="flex flex-col justify-center">
          <h2 className="text-sm text-accent font-bold uppercase tracking-wider mb-2">{product.category}</h2>
          <h1 className="text-3xl font-bold text-gray-900 mb-4">{product.name}</h1>
          <p className="text-2xl text-gray-700 mb-6">₹{product.price.toLocaleString()}</p>
          
          <p className="text-gray-600 mb-8 leading-relaxed">
            {product.description}
          </p>

          <div className="mb-8">
            <h3 className="text-sm font-medium text-gray-900 mb-3">Select Size</h3>
            <div className="flex gap-3">
              {product.sizes.map(size => (
                <button
                  key={size}
                  onClick={() => setSelectedSize(size)}
                  className={`w-12 h-12 rounded-lg flex items-center justify-center border transition
                    ${selectedSize === size 
                      ? 'border-primary bg-primary text-white' 
                      : 'border-gray-300 text-gray-600 hover:border-primary'
                    }`}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={handleAddToCart}
            className="w-full bg-primary text-white py-4 rounded-xl font-semibold hover:bg-gray-800 transition shadow-lg active:scale-95"
          >
            Add to Bag
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductDetails;
