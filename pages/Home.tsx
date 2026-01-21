
import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { fetchProducts } from '../services/api';
import { Product } from '../types';
import { ArrowRight, Zap, Star, ShieldCheck, Truck, Award, X } from 'lucide-react';

const Home = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchParams] = useSearchParams();
  
  const categoryFilter = searchParams.get('category');

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        let data = await fetchProducts();
        
        if (categoryFilter) {
          const slug = categoryFilter.toLowerCase();
          data = data.filter(p => {
            const cat = p.category.toLowerCase();
            const name = p.name.toLowerCase();
            // Simple filter logic
            return cat.includes(slug) || name.includes(slug) || slug.includes(cat);
          });
        }
        
        setProducts(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [categoryFilter]);

  const categories = [
    { name: 'Trackpants', slug: 'trackpants', image: 'https://images.unsplash.com/photo-1552346154-21d32810aba3?auto=format&fit=crop&w=800&q=80' },
    { name: 'Jackets', slug: 'jackets', image: 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=800&q=80' },
    { name: 'Tees', slug: 'tees', image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=800&q=80' },
    { name: 'Shorts', slug: 'shorts', image: 'https://images.unsplash.com/photo-1591195853828-11db59a44f6b?auto=format&fit=crop&w=800&q=80' },
    { name: 'Leather', slug: 'leather-jackets', image: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=800&q=80' },
    { name: 'Sweaters', slug: 'sweaters', image: 'https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?auto=format&fit=crop&w=800&q=80' }
  ];

  if (loading) return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-black">
      <div className="w-px h-24 bg-gradient-to-b from-transparent via-white to-transparent animate-pulse"></div>
      <p className="text-white mt-8 font-serif italic text-xl tracking-widest">Loading Archive...</p>
    </div>
  );

  return (
    <div className="space-y-32 pb-32 bg-white">
      {/* Hero Drop Section - Hidden when filtered */}
      {!categoryFilter && (
        <section className="relative h-screen w-full flex items-center justify-center overflow-hidden bg-black text-white">
          {/* Background Image with Reveal Animation */}
          <div className="absolute inset-0 z-0">
             {/* LCP OPTIMIZATION: Use srcset and fetchpriority */}
             <img 
              src="https://images.unsplash.com/photo-1469334031218-e382a71b716b?auto=format&fit=crop&w=2400&q=80"
              srcSet="
                https://images.unsplash.com/photo-1469334031218-e382a71b716b?auto=format&fit=crop&w=800&q=80 800w,
                https://images.unsplash.com/photo-1469334031218-e382a71b716b?auto=format&fit=crop&w=1600&q=80 1600w,
                https://images.unsplash.com/photo-1469334031218-e382a71b716b?auto=format&fit=crop&w=2400&q=80 2400w
              "
              sizes="100vw"
              className="w-full h-full object-cover opacity-40 grayscale animate-scale-reveal"
              alt="Model wearing vintage streetwear collection in outdoor setting"
              fetchPriority="high"
              loading="eager"
             />
             <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent"></div>
          </div>
          
          <div className="relative z-10 text-center px-4 max-w-7xl mx-auto flex flex-col items-center">
            <div className="opacity-0 animate-fade-up" style={{ animationDelay: '0.2s' }}>
                <div className="inline-flex items-center gap-3 px-6 py-2 rounded-full border border-white/20 bg-white/5 backdrop-blur-md mb-8">
                <span className="w-1.5 h-1.5 bg-white rounded-full animate-pulse"></span>
                <span className="text-[10px] font-bold uppercase tracking-[0.3em]">Drop 004 Live Now</span>
                </div>
            </div>
            
            <h1 className="text-[12vw] md:text-[8vw] font-black leading-[0.85] tracking-tighter uppercase mb-8 opacity-0 animate-fade-up" style={{ animationDelay: '0.4s' }}>
              Thrift<span className="font-serif font-normal italic text-white/80">.co</span>
            </h1>

            <p className="max-w-xl text-lg md:text-xl text-gray-300 font-serif italic mb-12 opacity-0 animate-fade-up" style={{ animationDelay: '0.6s' }}>
              A curated archive of vintage streetwear, 1-of-1 grails, and luxury artifacts.
            </p>

            <div className="flex flex-col md:flex-row items-center gap-6 opacity-0 animate-fade-up" style={{ animationDelay: '0.8s' }}>
              <button 
                onClick={() => window.scrollTo({top: window.innerHeight, behavior: 'smooth'})} 
                className="px-12 py-5 bg-white text-black rounded-full font-bold text-xs uppercase tracking-[0.25em] hover:bg-gray-200 transition-colors"
                aria-label="Scroll to collection"
              >
                Enter Collection
              </button>
              <button className="px-12 py-5 border border-white/30 text-white rounded-full font-bold text-xs uppercase tracking-[0.25em] hover:bg-white hover:text-black transition-all">
                View Lookbook
              </button>
            </div>
          </div>

          {/* Marquee */}
          <div className="absolute bottom-0 left-0 w-full border-t border-white/10 py-4 overflow-hidden bg-black/80 backdrop-blur-sm z-20">
            <div className="animate-marquee whitespace-nowrap flex gap-16 items-center">
                {[...Array(6)].map((_, i) => (
                    <span key={i} className="text-xl md:text-2xl font-black uppercase tracking-tight text-transparent stroke-text" style={{ WebkitTextStroke: '1px rgba(255,255,255,0.3)' }}>
                        Premium Archive • Verified Authentic • Global Shipping • Daily Drops •
                    </span>
                ))}
            </div>
          </div>
        </section>
      )}

      {/* Categories Grid - Grayscale to Color */}
      <section className={`max-w-[1800px] mx-auto px-6 ${categoryFilter ? 'pt-32' : ''}`}>
        <div className="flex justify-between items-end mb-16 border-b border-gray-100 pb-8">
          <div>
            <span className="text-xs font-black uppercase tracking-[0.4em] text-gray-400 mb-2 block">Collections</span>
            <h3 className="text-4xl md:text-6xl font-black text-black tracking-tighter uppercase">Curated Series</h3>
          </div>
          <Link to="/" className="hidden md:flex items-center gap-2 text-xs font-bold uppercase tracking-widest border-b border-black pb-1 hover:opacity-60 transition">
             View All Series <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-2">
          {categories.map((cat, idx) => (
            <Link 
              to={`/?category=${cat.slug}`} 
              key={cat.name} 
              className="group relative aspect-[3/4] overflow-hidden bg-gray-100 opacity-0 animate-fade-up"
              style={{ animationDelay: `${idx * 100}ms` }}
              aria-label={`Shop ${cat.name}`}
            >
              <img 
                src={cat.image} 
                loading="lazy"
                className="w-full h-full object-cover transition duration-700 grayscale group-hover:grayscale-0 group-hover:scale-110" 
                alt={cat.name} 
              />
              <div className="absolute inset-0 bg-black/20 group-hover:bg-transparent transition-colors duration-500"></div>
              <div className="absolute bottom-6 left-6">
                <h4 className="text-white text-lg font-black uppercase tracking-widest translate-y-4 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-500">
                    {cat.name}
                </h4>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Highlight - Strict B&W */}
      {!categoryFilter && (
        <section className="bg-black text-white py-32 overflow-hidden">
          <div className="max-w-[1600px] mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
            <div className="order-2 lg:order-1 space-y-12">
              <div>
                <div className="inline-block px-4 py-1.5 border border-white/20 rounded-full text-[10px] font-bold uppercase tracking-widest mb-6">
                    Archive Highlight
                </div>
                <h3 className="text-[8vw] lg:text-[6vw] font-black leading-[0.85] tracking-tighter uppercase">
                  Realtree<br/>
                  <span className="font-serif italic font-normal text-gray-400">Camouflage.</span>
                </h3>
              </div>
              <div className="w-full h-px bg-white/20"></div>
              <p className="text-gray-400 text-lg leading-relaxed max-w-md font-serif italic">
                "The intersection of utility and luxury. Sourced from the early 2000s archives, featuring heavy canvas workwear and distressed details."
              </p>
              
              <div className="grid grid-cols-2 gap-12">
                 <div>
                    <span className="block text-4xl font-black">2003</span>
                    <span className="text-[10px] uppercase tracking-widest text-gray-500">Era Origin</span>
                 </div>
                 <div>
                    <span className="block text-4xl font-black">1/1</span>
                    <span className="text-[10px] uppercase tracking-widest text-gray-500">Availability</span>
                 </div>
              </div>

              <button className="px-10 py-4 bg-white text-black rounded-full font-bold text-xs uppercase tracking-[0.25em] hover:bg-gray-300 transition-colors">
                Explore The Edit
              </button>
            </div>
            
            <div className="order-1 lg:order-2 relative">
               <div className="aspect-[4/5] overflow-hidden grayscale">
                 <img 
                    src="https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=1200&q=80"
                    loading="lazy"
                    className="w-full h-full object-cover hover:scale-105 transition duration-1000"
                    alt="Realtree Camouflage Highlight"
                 />
               </div>
               <div className="absolute -bottom-6 -left-6 w-48 h-48 bg-white text-black p-6 flex flex-col justify-between z-10 hidden lg:flex">
                   <span className="text-4xl font-black">01</span>
                   <span className="text-[10px] font-bold uppercase tracking-widest text-right">Lookbook<br/>Vol. 4</span>
               </div>
            </div>
          </div>
        </section>
      )}

      {/* Product Feed */}
      <section className="max-w-[1800px] mx-auto px-6">
        <div className="flex flex-col md:flex-row items-center justify-between gap-12 mb-16">
           <div>
             <h3 className="text-4xl md:text-5xl font-black tracking-tighter uppercase mb-2">
               {categoryFilter ? 'Filtered Selection' : 'Latest Arrivals'}
             </h3>
             <p className="font-serif italic text-gray-500 text-lg">Fresh from the archive.</p>
           </div>
           
           {!categoryFilter && (
             <div className="flex gap-2">
               {['All', 'Clothing', 'Accessories', 'Curated'].map((filter, i) => (
                 <button key={filter} className={`px-6 py-2 border rounded-full text-[10px] font-bold uppercase tracking-widest transition-all ${i === 0 ? 'bg-black text-white border-black' : 'bg-white text-gray-500 border-gray-200 hover:border-black hover:text-black'}`}>
                   {filter}
                 </button>
               ))}
             </div>
           )}
        </div>

        {categoryFilter && (
          <div className="flex items-center gap-4 mb-12">
            <div className="px-6 py-3 bg-black text-white rounded-full flex items-center gap-3">
                <span className="text-[10px] font-bold uppercase tracking-widest">Filter: {categoryFilter}</span>
                <Link to="/" className="hover:text-gray-300" aria-label="Clear filter"><X className="w-4 h-4" /></Link>
            </div>
          </div>
        )}
        
        {products.length === 0 ? (
           <div className="py-32 text-center border-y border-gray-100">
             <p className="text-gray-400 font-bold uppercase tracking-widest">No pieces found in this category.</p>
             <Link to="/" className="text-black underline mt-4 block font-bold text-sm">Clear Filters</Link>
           </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-16">
            {products.map((product, idx) => (
              <Link 
                to={`/product/${product._id}`} 
                key={product._id} 
                className="group block opacity-0 animate-fade-up"
                style={{ animationDelay: `${idx * 100}ms` }}
                aria-label={`View ${product.name}`}
              >
                <div className="relative aspect-[3/4] overflow-hidden bg-gray-50 mb-6">
                  <img 
                    src={product.images[0]} 
                    loading="lazy"
                    alt={product.name}
                    className="w-full h-full object-cover transition duration-700 ease-in-out group-hover:scale-110"
                  />
                  {/* Hover Overlay */}
                  <div className="absolute inset-0 bg-black/10 backdrop-blur-[2px] opacity-0 group-hover:opacity-100 transition-opacity duration-500 flex items-center justify-center">
                      <div className="bg-white text-black px-6 py-3 rounded-full text-[10px] font-black uppercase tracking-widest transform translate-y-4 group-hover:translate-y-0 transition-transform duration-500 delay-75 shadow-xl">
                          View Details
                      </div>
                  </div>
                  {product.isNewArrival && (
                    <div className="absolute top-4 left-4 bg-black text-white px-3 py-1 text-[9px] font-bold uppercase tracking-widest">
                      New
                    </div>
                  )}
                </div>
                
                <div className="space-y-1">
                  <div className="flex justify-between items-start">
                    <h3 className="text-base font-bold text-black uppercase tracking-tight leading-tight max-w-[80%]">{product.name}</h3>
                    <span className="text-sm font-serif italic text-gray-500">₹{product.price.toLocaleString()}</span>
                  </div>
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{product.category}</p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Trust Badges - B&W */}
      <section className="border-t border-gray-100 bg-gray-50">
        <div className="max-w-[1600px] mx-auto px-6 py-24 grid grid-cols-1 md:grid-cols-3 gap-12">
           {[
             { title: 'Authenticated', desc: '12-point inspection verified.', icon: ShieldCheck },
             { title: 'Express Logistics', desc: 'Global shipping within 24h.', icon: Truck },
             { title: 'Collector Grade', desc: 'Hand-picked archival quality.', icon: Award }
           ].map((item, idx) => (
             <div key={idx} className="flex flex-col items-center text-center space-y-4">
               <div className="w-12 h-12 bg-black text-white flex items-center justify-center rounded-full">
                 <item.icon className="w-5 h-5" />
               </div>
               <h4 className="text-lg font-black uppercase tracking-widest">{item.title}</h4>
               <p className="text-gray-500 font-serif italic text-sm">{item.desc}</p>
             </div>
           ))}
        </div>
      </section>
    </div>
  );
};

export default Home;
