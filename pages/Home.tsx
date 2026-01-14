
import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { fetchProducts } from '../services/api';
import { Product } from '../types';
import { ArrowRight, ShoppingBag, ShieldCheck, Truck, Zap, Star, Award, X } from 'lucide-react';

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
            const desc = p.description.toLowerCase();
            
            // Map slugs to product properties
            if (slug === 'tees') return cat.includes('t-shirt') || name.includes('tee');
            if (slug === 'jackets') return cat.includes('jacket');
            if (slug === 'trackpants') return name.includes('track') || desc.includes('track') || cat.includes('track');
            if (slug === 'shorts') return cat.includes('short');
            if (slug === 'sweaters') return cat.includes('sweater') || name.includes('sweater');
            if (slug === 'leather-jackets') return (cat.includes('jacket') || name.includes('jacket')) && (desc.includes('leather') || name.includes('leather'));
            
            // Default fuzzy match
            return cat.includes(slug) || slug.includes(cat);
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
    <div className="flex flex-col items-center justify-center min-h-[60vh]">
      <div className="animate-spin rounded-full h-10 w-10 border-4 border-gray-100 border-t-accent mb-4"></div>
      <p className="text-gray-400 font-black tracking-widest uppercase text-[10px]">Synchronizing THRIFT.CO Archives...</p>
    </div>
  );

  return (
    <div className="space-y-32 pb-32">
      {/* Hero Drop Section - Hidden when filtered to focus on results */}
      {!categoryFilter && (
        <section className="relative h-screen flex items-center justify-center overflow-hidden bg-primary">
          <div className="absolute inset-0 opacity-40 scale-110">
            <img 
              src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=2000&q=80" 
              className="w-full h-full object-cover grayscale brightness-50"
              alt="THRIFT.CO Background"
            />
          </div>
          <div className="absolute inset-0 bg-gradient-to-b from-primary/80 via-transparent to-primary"></div>
          
          <div className="relative z-10 text-center px-4 max-w-7xl mx-auto">
            <div className="inline-flex items-center gap-3 px-8 py-3 rounded-full bg-white/5 backdrop-blur-md border border-white/10 text-white text-[10px] font-black uppercase tracking-[0.5em] mb-12 animate-pulse">
              <Zap className="w-3 h-3 text-accent" /> NEXT ARCHIVE DROP: 12H 45M 02S
            </div>
            
            <h1 className="text-[10vw] font-black text-white leading-[0.8] tracking-tighter uppercase mb-12">
              THRIFT<span className="text-accent italic">.</span>CO <br/>
              <span className="text-transparent border-t border-b border-white/20 px-4">ARCHIVE</span>
            </h1>

            <div className="flex flex-col md:flex-row items-center justify-center gap-8">
              <button className="px-14 py-6 bg-white text-primary rounded-full font-black text-xs uppercase tracking-[0.3em] hover:bg-accent hover:text-white transition-all duration-500 shadow-2xl shadow-white/5">
                Enter The Archive
              </button>
              <button className="flex items-center gap-3 px-10 py-6 bg-transparent text-white border border-white/20 rounded-full font-black text-xs uppercase tracking-[0.3em] hover:bg-white/5 transition-all">
                Curated Series
              </button>
            </div>
          </div>

          {/* Floating Category Strip */}
          <div className="absolute bottom-12 left-0 w-full overflow-hidden whitespace-nowrap opacity-20 hidden lg:block">
            <div className="animate-marquee flex gap-20 text-[100px] font-black text-white uppercase tracking-tighter leading-none">
              <span>Realtree Jackets • </span>
              <span>Leather Archives • </span>
              <span>Premium Sweaters • </span>
              <span>Vintage Jerseys • </span>
              <span>Realtree Jackets • </span>
            </div>
          </div>
        </section>
      )}

      {/* Grid Categories */}
      <section className={`max-w-[1600px] mx-auto px-6 ${categoryFilter ? 'mt-12' : ''}`}>
        <div className="flex justify-between items-end mb-16 border-b border-gray-100 pb-12">
          <div className="space-y-4">
            <h2 className="text-accent text-[12px] font-black uppercase tracking-[0.4em]">Inventory Series</h2>
            <h3 className="text-7xl font-black text-primary tracking-tighter leading-none uppercase">Curated Series.</h3>
          </div>
          <p className="text-gray-400 text-sm font-bold max-w-xs text-right hidden md:block uppercase tracking-widest leading-relaxed">
            Every piece is hand-authenticated and cataloged in the Thrift.co Archive.
          </p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
          {categories.map((cat) => (
            <Link 
              to={`/?category=${cat.slug}`} 
              key={cat.name} 
              target="_blank" 
              rel="noopener noreferrer"
              className="group relative aspect-[3/4] overflow-hidden rounded-[2rem] bg-gray-100"
            >
              <img src={cat.image} className="w-full h-full object-cover transition duration-700 group-hover:scale-110 group-hover:rotate-2" alt={cat.name} />
              <div className="absolute inset-0 bg-black/20 group-hover:bg-accent/40 transition-colors duration-500"></div>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <h4 className="text-white text-xl font-black uppercase tracking-tighter opacity-100 group-hover:scale-110 transition-transform">{cat.name}</h4>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Grail Showcase - REALTREE Highlight */}
      {!categoryFilter && (
        <section className="bg-primary text-white py-40 relative overflow-hidden">
          <div className="absolute -top-40 -right-40 w-96 h-96 bg-accent/20 rounded-full blur-[150px]"></div>
          <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-24 items-center">
            <div className="space-y-12">
              <div className="space-y-4">
                <div className="inline-block px-4 py-1 bg-accent text-primary text-[10px] font-black uppercase tracking-widest rounded-full">Archive Highlight</div>
                <h3 className="text-[120px] font-black leading-[0.8] tracking-tighter uppercase">REALTREE <br/><span className="text-accent italic">ARCHIVE.</span></h3>
              </div>
              <p className="text-gray-400 text-xl font-medium leading-relaxed">
                We've sourced the most iconic Realtree Camo patterns from the early 2000s. From heavyweight work jackets to distressed canvas caps. Authenticated 1-of-1 pieces.
              </p>
              <div className="flex gap-12">
                <div>
                  <p className="text-4xl font-black text-white">00s</p>
                  <p className="text-[10px] text-accent uppercase font-black tracking-widest mt-2">Era Origins</p>
                </div>
                <div>
                  <p className="text-4xl font-black text-white">100%</p>
                  <p className="text-[10px] text-accent uppercase font-black tracking-widest mt-2">Cotton Canvas</p>
                </div>
              </div>
              <button className="px-12 py-5 bg-white text-primary rounded-full font-black text-xs uppercase tracking-[0.3em] hover:bg-accent hover:text-white transition-all duration-500">
                Explore The Realtree Series
              </button>
            </div>
            <div className="relative group">
              <div className="absolute -inset-4 border border-white/10 rounded-[4rem] group-hover:rotate-3 transition-transform duration-700"></div>
              <img 
                src="https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=1000&q=80" 
                className="relative rounded-[3rem] w-full aspect-square object-cover shadow-2xl group-hover:-rotate-3 transition-transform duration-700"
                alt="Realtree Showcase"
              />
            </div>
          </div>
        </section>
      )}

      {/* Catalog Grid */}
      <section className="max-w-[1600px] mx-auto px-6">
        <div className="flex flex-col md:flex-row items-center justify-between gap-12 mb-12">
           <div className="flex items-center gap-6">
             <div className="w-20 h-1 bg-primary rounded-full"></div>
             <h3 className="text-5xl font-black tracking-tighter uppercase">
               {categoryFilter ? 'Filtered Grails' : 'Available Grails'}
             </h3>
           </div>
           {!categoryFilter && (
             <div className="flex gap-4">
               {['Newest', 'Popular', 'Price: High'].map(filter => (
                 <button key={filter} className="px-6 py-2 border border-gray-200 rounded-full text-[10px] font-black uppercase tracking-widest hover:border-primary transition-colors">
                   {filter}
                 </button>
               ))}
             </div>
           )}
        </div>

        {categoryFilter && (
          <div className="flex items-center gap-4 mb-16 bg-gray-50 p-6 rounded-3xl border border-gray-100">
            <div className="flex-1">
                <p className="text-[10px] font-black uppercase text-gray-400 tracking-widest mb-1">Active Filter</p>
                <h3 className="text-2xl font-black uppercase text-primary">{categoryFilter.replace('-', ' ')}</h3>
            </div>
            <Link to="/" className="flex items-center gap-2 px-6 py-3 bg-white border border-gray-200 rounded-full text-[10px] font-black uppercase tracking-widest hover:bg-red-50 hover:text-red-500 hover:border-red-100 transition shadow-sm">
                <X className="w-4 h-4" /> Clear Filter
            </Link>
          </div>
        )}
        
        {products.length === 0 ? (
           <div className="text-center py-20 border border-dashed border-gray-200 rounded-3xl">
             <p className="text-gray-400 font-bold uppercase tracking-widest">No archival pieces found in this category.</p>
             <Link to="/" className="text-accent underline mt-4 block font-bold text-sm">Return to full collection</Link>
           </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-20">
            {products.map((product) => (
              <Link to={`/product/${product._id}`} key={product._id} className="group">
                <div className="space-y-8">
                  <div className="aspect-[3/4] overflow-hidden bg-gray-50 rounded-[2.5rem] relative group-hover:shadow-2xl transition-all duration-700">
                    <img 
                      src={product.images[0]} 
                      alt={product.name}
                      className="w-full h-full object-cover transition duration-1000 group-hover:scale-110 group-hover:brightness-90"
                    />
                    {product.isNewArrival && (
                      <div className="absolute top-8 left-8 bg-white px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest text-primary shadow-xl">
                        Just Cataloged
                      </div>
                    )}
                    <div className="absolute inset-x-8 bottom-8 translate-y-20 group-hover:translate-y-0 transition-transform duration-500">
                      <button className="w-full py-4 bg-white/95 backdrop-blur-xl rounded-2xl text-primary text-[10px] font-black uppercase tracking-widest shadow-2xl border border-white/50">
                        View Condition Report
                      </button>
                    </div>
                  </div>
                  <div className="px-2 space-y-3">
                    <div className="flex justify-between items-center text-[10px] font-black text-gray-400 uppercase tracking-widest">
                      <span>{product.category}</span>
                      <span className="text-accent flex items-center gap-1"><Star className="w-3 h-3 fill-current" /> Authentic</span>
                    </div>
                    <div className="flex justify-between items-end">
                      <h3 className="text-2xl font-black text-primary leading-none uppercase truncate max-w-[70%]">{product.name}</h3>
                      <p className="text-xl font-black text-primary italic leading-none">₹{product.price.toLocaleString()}</p>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Architecture Section */}
      <section className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 bg-gray-50 p-20 rounded-[4rem] border border-gray-100">
           {[
             { title: 'Global Authentication', desc: 'Every item passes a 12-point archive verification check.', icon: ShieldCheck },
             { title: 'Priority Logistics', desc: 'Same-day dispatch for all high-value archive collections.', icon: Truck },
             { title: 'Collector Standard', desc: 'Hand-picked vintage items from vetted archival sources.', icon: Award }
           ].map((item, idx) => (
             <div key={idx} className="space-y-6">
               <div className="w-16 h-16 bg-white rounded-3xl flex items-center justify-center shadow-sm border border-gray-100">
                 <item.icon className="w-8 h-8 text-accent" />
               </div>
               <h4 className="text-xl font-black uppercase tracking-tighter">{item.title}</h4>
               <p className="text-gray-500 font-medium text-sm leading-relaxed">{item.desc}</p>
             </div>
           ))}
        </div>
      </section>
    </div>
  );
};

export default Home;
