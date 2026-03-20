
import React, { useEffect, useState } from 'react';
import { fetchAllOrders, updateOrderStatus, fetchProducts, adminSaveProduct, adminDeleteProduct, fetchCategories, adminSaveCategory, adminDeleteCategory, fetchAllUsers, registerNewAdmin } from '../services/api';
import { Order, Product, Category, User } from '../types';
import { generateProductDescription } from '../services/gemini';
import { 
  Package, 
  LayoutDashboard, 
  ShoppingBag, 
  Tag, 
  Users, 
  Plus, 
  Search, 
  Edit, 
  Trash2, 
  TrendingUp, 
  DollarSign, 
  Clock, 
  X,
  Truck,
  AlertCircle,
  ChevronDown,
  ChevronUp,
  MapPin,
  CreditCard,
  Hash,
  Phone,
  Sparkles,
  Shield,
  Image as ImageIcon,
  Loader2,
  UserPlus,
  Layers,
  RefreshCw
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

type AdminTab = 'overview' | 'products' | 'orders' | 'categories' | 'users' | 'settings';

const Admin = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  
  // Product Form Modal State
  const [showProductModal, setShowProductModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Partial<Product> | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isGeneratingAI, setIsGeneratingAI] = useState(false);

  // Category Form Modal State
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Partial<Category> | null>(null);
  const [isSavingCategory, setIsSavingCategory] = useState(false);

  // Orders State
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);
  const [trackingInputs, setTrackingInputs] = useState<Record<string, string>>({});
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async (silent = false) => {
    if (!silent) setLoading(true);
    else setIsRefreshing(true);
    try {
      const [orderData, prodData, catData, userData] = await Promise.all([
        fetchAllOrders(),
        fetchProducts(),
        fetchCategories(),
        fetchAllUsers()
      ]);
      setOrders(orderData);
      setProducts(prodData);
      setCategories(catData);
      setUsers(userData);
      
      const inputs: Record<string, string> = {};
      orderData.forEach(o => { if (o.trackingId) inputs[o._id] = o.trackingId; });
      setTrackingInputs(inputs);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  };

  // --- Product Image Handlers ---
  const handleAddImageField = () => {
    if (!editingProduct) return;
    const currentImages = editingProduct.images || [];
    setEditingProduct({ ...editingProduct, images: [...currentImages, ''] });
  };

  const handleUpdateImageField = (index: number, value: string) => {
    if (!editingProduct || !editingProduct.images) return;
    const newImages = [...editingProduct.images];
    newImages[index] = value;
    setEditingProduct({ ...editingProduct, images: newImages });
  };

  const handleRemoveImageField = (index: number) => {
    if (!editingProduct || !editingProduct.images) return;
    const newImages = editingProduct.images.filter((_, i) => i !== index);
    setEditingProduct({ ...editingProduct, images: newImages });
  };

  const handleAIGenerateDescription = async () => {
    if (!editingProduct?.name || !editingProduct?.category) {
      alert("Please enter a Name and Category first.");
      return;
    }
    setIsGeneratingAI(true);
    try {
      const desc = await generateProductDescription(
        editingProduct.name,
        editingProduct.category,
        editingProduct.price || 0
      );
      if (desc) {
        setEditingProduct(prev => ({ ...prev, description: desc }));
      }
    } catch (err) {
      alert("AI Generation failed.");
    } finally {
      setIsGeneratingAI(false);
    }
  };

  const handleOpenProductModal = (product?: Product) => {
    setEditingProduct(product ? { ...product } : {
      name: '',
      price: 0,
      stock: 0,
      category: categories[0]?.name || 'General',
      description: '',
      sizes: ['M', 'L', 'XL'],
      images: [''],
      status: 'ACTIVE',
      isNewArrival: true,
      isBestSeller: false
    });
    setShowProductModal(true);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;
    setIsSaving(true);
    try {
      // Filter out empty strings from images
      const cleanedImages = (editingProduct.images || []).filter(url => url.trim() !== '');
      if (cleanedImages.length === 0) {
        alert("Please provide at least one image URL.");
        setIsSaving(false);
        return;
      }

      await adminSaveProduct({
        ...editingProduct,
        images: cleanedImages
      });
      loadInitialData(true);
      setShowProductModal(false);
    } catch (err) {
      alert('Failed to save product');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteProduct = async (id: string) => {
    if (!window.confirm('Delete this archival piece? This action is irreversible.')) return;
    try {
      await adminDeleteProduct(id);
      setProducts(prev => prev.filter(p => p._id !== id));
    } catch (err) {
      alert('Delete failed');
    }
  };

  const handleOpenCategoryModal = (category?: Category) => {
    setEditingCategory(category ? { ...category } : {
      name: '',
      description: '',
      bannerImage: 'https://images.unsplash.com/photo-1552346154-21d32810aba3?auto=format&fit=crop&w=1600&q=80',
      isActive: true
    });
    setShowCategoryModal(true);
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCategory) return;
    setIsSavingCategory(true);
    try {
      await adminSaveCategory(editingCategory);
      loadInitialData(true);
      setShowCategoryModal(false);
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to save category');
    } finally {
      setIsSavingCategory(false);
    }
  };

  const handleDeleteCategory = async (id: string) => {
    if (!window.confirm('Delete this collection? Products will remain but will be uncategorized.')) return;
    try {
      await adminDeleteCategory(id);
      setCategories(prev => prev.filter(c => c._id !== id));
    } catch (err) {
      alert('Delete failed');
    }
  };

  const handleStatusUpdate = async (id: string, status: string, e: React.ChangeEvent<HTMLSelectElement>) => {
    e.stopPropagation();
    setUpdatingId(id);
    try {
      const updatedOrder = await updateOrderStatus(id, status);
      setOrders(prev => prev.map(o => o._id === id ? updatedOrder : o));
    } catch (err) {
      alert('Update failed');
    } finally {
      setUpdatingId(null);
    }
  };

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'PLACED': return 'bg-amber-100 text-amber-700 ring-1 ring-amber-200';
      case 'SHIPPED': return 'bg-blue-50 text-blue-700 ring-1 ring-blue-200';
      case 'DELIVERED': return 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200';
      default: return 'bg-gray-100 text-gray-700 ring-1 ring-gray-200';
    }
  };

  const Sidebar = () => (
    <aside className="w-72 bg-black min-h-screen flex flex-col fixed left-0 top-0 border-r border-white/10 z-40">
      <div className="p-8 pb-4">
        <h2 className="text-2xl font-black text-white flex items-center gap-3 tracking-tighter uppercase">
          Thrift<span className="font-serif italic font-normal text-white/60">.co</span>
        </h2>
        <p className="text-gray-500 text-[9px] font-black uppercase tracking-[0.4em] mt-2 pl-1">Command Portal</p>
      </div>
      
      <div className="flex-1 px-4 py-8 space-y-1">
        {[
          { id: 'overview', icon: LayoutDashboard, label: 'Dashboard' },
          { id: 'orders', icon: Clock, label: 'Live Orders' },
          { id: 'products', icon: ShoppingBag, label: 'Inventory' },
          { id: 'categories', icon: Layers, label: 'Collections' },
          { id: 'users', icon: Users, label: 'Collectors' },
        ].map(item => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id as AdminTab)}
            className={`w-full flex items-center gap-4 px-4 py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all duration-300 ${
              activeTab === item.id 
                ? 'bg-white text-black shadow-2xl' 
                : 'text-gray-500 hover:text-white hover:bg-white/5'
            }`}
          >
            <item.icon className="w-4 h-4" /> 
            {item.label}
          </button>
        ))}
      </div>

      <div className="p-6 border-t border-white/10">
         <div className="flex items-center gap-3 px-4">
             <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center border border-white/5">
                 <Shield className="w-3 h-3 text-white/40" />
             </div>
             <div>
                 <p className="text-white text-[10px] font-black uppercase tracking-widest">Admin</p>
                 <p className="text-[9px] text-gray-500 font-bold">Secure Session</p>
             </div>
         </div>
      </div>
    </aside>
  );

  if (loading) return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-white">
      <div className="w-px h-16 bg-black animate-pulse"></div>
      <p className="text-[10px] font-black uppercase tracking-[0.5em] mt-8">Initializing Archive</p>
    </div>
  );

  return (
    <div className="flex bg-white min-h-screen pl-72 font-sans selection:bg-black selection:text-white">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <header className="h-20 bg-white/80 backdrop-blur-xl border-b border-gray-100 flex items-center justify-between px-10 sticky top-0 z-30">
          <div>
            <h1 className="text-xl font-black uppercase tracking-tighter text-black">{activeTab}</h1>
            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Archive Management</p>
          </div>
          <div className="flex items-center gap-4">
             {isRefreshing && (
               <div className="flex items-center gap-2 mr-4">
                 <div className="w-1.5 h-1.5 bg-black rounded-full animate-ping" />
                 <span className="text-[10px] font-black uppercase tracking-widest text-gray-400">Syncing...</span>
               </div>
             )}
             <div className="relative group">
                <Search className="w-3 h-3 absolute left-4 top-1/2 -translate-y-1/2 text-gray-300" />
                <input placeholder="Search Database..." className="pl-10 pr-6 py-2.5 bg-gray-50 border border-transparent rounded-full text-[10px] font-bold uppercase tracking-widest focus:bg-white focus:border-gray-200 outline-none w-64 transition-all" />
             </div>
             <button 
               onClick={() => loadInitialData()}
               className={`p-2.5 hover:bg-gray-100 rounded-full transition-all group ${isRefreshing ? 'bg-gray-50' : ''}`}
             >
               <RefreshCw className={`w-4 h-4 text-gray-400 group-hover:text-black transition-all ${isRefreshing ? 'animate-spin text-black' : ''}`} />
             </button>
             <button 
               onClick={() => navigate('/')}
               className="p-2.5 hover:bg-gray-100 rounded-full transition-all group"
             >
               <X className="w-4 h-4 text-gray-400 group-hover:text-black transition-all" />
             </button>
          </div>
        </header>

        <main className="p-10 max-w-[1800px] mx-auto w-full">
          {activeTab === 'overview' && (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
              {[
                { label: 'Pending Orders', val: orders.filter(o => o.orderStatus === 'PLACED').length, icon: Clock },
                { label: 'Archive Items', val: products.length, icon: ShoppingBag },
                { label: 'Collections', val: categories.length, icon: Layers },
                { label: 'Total Collectors', val: users.length, icon: Users }
              ].map((stat, i) => (
                <div key={i} className="bg-white p-8 rounded-[2rem] border border-gray-100 shadow-sm hover:shadow-xl transition-all duration-500 group">
                   <div className="w-12 h-12 rounded-2xl bg-gray-50 flex items-center justify-center mb-6 group-hover:bg-black group-hover:text-white transition-colors">
                      <stat.icon className="w-5 h-5" />
                   </div>
                   <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">{stat.label}</p>
                   <p className="text-4xl font-black text-black tracking-tighter">{stat.val}</p>
                </div>
              ))}
            </div>
          )}
          
          {activeTab === 'products' && (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
               <div className="flex justify-between items-end">
                  <div>
                    <h2 className="text-3xl font-black tracking-tighter uppercase">Inventory Archive</h2>
                    <p className="text-gray-400 text-[10px] font-bold uppercase tracking-widest">Manage your 1-of-1 pieces</p>
                  </div>
                  <button onClick={() => handleOpenProductModal()} className="bg-black text-white px-8 py-4 rounded-full font-black text-[10px] uppercase tracking-widest flex items-center gap-3 hover:scale-105 transition-all shadow-2xl active:scale-95">
                    <Plus className="w-4 h-4" /> Add New Piece
                  </button>
               </div>

               <div className="bg-white rounded-[2.5rem] border border-gray-100 overflow-hidden shadow-sm">
                  <table className="w-full text-left">
                    <thead className="bg-gray-50/50 border-b border-gray-100">
                      <tr>
                        <th className="p-6 text-[10px] font-black uppercase text-gray-400 tracking-[0.2em]">Archival Item</th>
                        <th className="p-6 text-[10px] font-black uppercase text-gray-400 tracking-[0.2em]">Collection</th>
                        <th className="p-6 text-[10px] font-black uppercase text-gray-400 tracking-[0.2em]">Pricing</th>
                        <th className="p-6 text-[10px] font-black uppercase text-gray-400 tracking-[0.2em]">Status</th>
                        <th className="p-6"></th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {products.map(p => (
                        <tr key={p._id} className="hover:bg-gray-50/30 transition-colors group">
                          <td className="p-6">
                            <div className="flex items-center gap-5">
                              <div className="w-14 h-18 bg-gray-100 rounded-xl overflow-hidden border border-gray-100 flex-shrink-0">
                                <img src={p.images?.[0] || "https://images.unsplash.com/photo-1550614000-4b95d415d86c?auto=format&fit=crop&w=1200&q=80"} className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-500" alt={p.name} />
                              </div>
                              <div>
                                <div className="flex items-center gap-2">
                                  <p className="font-black text-black text-sm uppercase tracking-tight">{p.name}</p>
                                  <div className="flex gap-1">
                                    {p.isNewArrival && <span className="px-1.5 py-0.5 bg-emerald-500 text-[8px] font-black text-white rounded uppercase tracking-tighter">New</span>}
                                    {p.isBestSeller && <span className="px-1.5 py-0.5 bg-amber-500 text-[8px] font-black text-white rounded uppercase tracking-tighter">Best</span>}
                                  </div>
                                </div>
                                <p className="text-[10px] font-mono text-gray-400 mt-1 uppercase">ID: {p._id.slice(-6)}</p>
                              </div>
                            </div>
                          </td>
                          <td className="p-6">
                             <span className="text-[10px] font-black uppercase tracking-widest bg-gray-100 px-3 py-1 rounded-full text-gray-500">{p.category}</span>
                          </td>
                          <td className="p-6 font-serif italic text-lg text-black">₹{p.price.toLocaleString()}</td>
                          <td className="p-6">
                             <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border ${p.status === 'ACTIVE' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 'bg-gray-50 text-gray-400 border-gray-200'}`}>{p.status}</span>
                          </td>
                          <td className="p-6 text-right">
                             <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-all">
                               <button onClick={() => handleOpenProductModal(p)} className="p-3 bg-white border border-gray-100 rounded-xl text-blue-600 hover:bg-blue-600 hover:text-white transition-all shadow-sm"><Edit className="w-4 h-4" /></button>
                               <button onClick={() => handleDeleteProduct(p._id)} className="p-3 bg-white border border-gray-100 rounded-xl text-red-600 hover:bg-red-600 hover:text-white transition-all shadow-sm"><Trash2 className="w-4 h-4" /></button>
                             </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
               </div>
            </div>
          )}

          {activeTab === 'categories' && (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
               <div className="flex justify-between items-end">
                  <div>
                    <h2 className="text-3xl font-black tracking-tighter uppercase">Curated Series</h2>
                    <p className="text-gray-400 text-[10px] font-bold uppercase tracking-widest">Archive collections & drops</p>
                  </div>
                  <button onClick={() => handleOpenCategoryModal()} className="bg-black text-white px-8 py-4 rounded-full font-black text-[10px] uppercase tracking-widest flex items-center gap-3 hover:scale-105 transition-all shadow-2xl active:scale-95">
                    <Plus className="w-4 h-4" /> New Collection
                  </button>
               </div>

               <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  {categories.map(c => (
                    <div key={c._id} className="bg-white rounded-[2.5rem] border border-gray-100 p-8 flex flex-col md:flex-row gap-8 hover:shadow-2xl transition-all duration-700 group">
                       <div className="w-full md:w-48 aspect-square bg-gray-100 rounded-3xl overflow-hidden border border-gray-100 flex-shrink-0">
                          <img src={c.bannerImage || "https://images.unsplash.com/photo-1469334031218-e382a71b716b?auto=format&fit=crop&w=1200&q=80"} className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-700" alt={c.name} />
                       </div>
                       <div className="flex-1 flex flex-col justify-between py-2">
                          <div>
                            <div className="flex justify-between items-start mb-4">
                                <h3 className="text-2xl font-black uppercase tracking-tighter text-black">{c.name}</h3>
                                <div className="flex gap-2">
                                  <button onClick={() => handleOpenCategoryModal(c)} className="p-2 text-gray-400 hover:text-black transition-colors"><Edit className="w-4 h-4" /></button>
                                  <button onClick={() => handleDeleteCategory(c._id)} className="p-2 text-gray-400 hover:text-red-500 transition-colors"><Trash2 className="w-4 h-4" /></button>
                                </div>
                            </div>
                            <p className="text-sm text-gray-400 font-serif italic mb-6 line-clamp-2">{c.description || "Archival collection curated for the modern collector."}</p>
                          </div>
                          <div className="flex items-center justify-between">
                             <div className="px-4 py-2 bg-gray-50 rounded-full border border-gray-100 text-[10px] font-black uppercase tracking-widest text-gray-400">
                                {c.itemCount || 0} Pieces
                             </div>
                             <span className={`text-[9px] font-black uppercase tracking-widest px-3 py-1 rounded-full border ${c.isActive ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-gray-50 text-gray-300'}`}>
                                {c.isActive ? 'Live' : 'Hidden'}
                             </span>
                          </div>
                       </div>
                    </div>
                  ))}
               </div>
            </div>
          )}

          {activeTab === 'orders' && (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
               <h2 className="text-3xl font-black tracking-tighter uppercase">Live Orders</h2>
               <div className="bg-white rounded-[2.5rem] border border-gray-100 overflow-hidden shadow-sm">
                  <table className="w-full text-left">
                    <thead className="bg-gray-50/50 border-b border-gray-100">
                      <tr>
                        <th className="p-6 text-[10px] font-black uppercase text-gray-400 tracking-[0.2em]">Reference</th>
                        <th className="p-6 text-[10px] font-black uppercase text-gray-400 tracking-[0.2em]">Collector</th>
                        <th className="p-6 text-[10px] font-black uppercase text-gray-400 tracking-[0.2em]">Total Amount</th>
                        <th className="p-6 text-[10px] font-black uppercase text-gray-400 tracking-[0.2em]">Fulfillment</th>
                        <th className="p-6"></th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                       {orders.map(o => (
                         <tr key={o._id} className="hover:bg-gray-50/30 transition-colors">
                           <td className="p-6 font-mono text-[11px] font-bold text-gray-400 uppercase tracking-widest">#{o._id.slice(-6).toUpperCase()}</td>
                           <td className="p-6">
                             <p className="font-black text-black text-sm uppercase tracking-tight">{o.userName}</p>
                             <p className="text-[10px] text-gray-400 font-bold mt-0.5">{o.userEmail}</p>
                           </td>
                           <td className="p-6 font-serif italic text-lg text-black">₹{o.totalAmount.toLocaleString()}</td>
                           <td className="p-6">
                              <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border ${getStatusColor(o.orderStatus)}`}>{o.orderStatus}</span>
                           </td>
                           <td className="p-6 text-right">
                              <select 
                                value={o.orderStatus}
                                onChange={(e) => handleStatusUpdate(o._id, e.target.value, e)}
                                className="text-[10px] font-black uppercase tracking-widest border border-gray-200 rounded-full px-4 py-2 bg-white outline-none focus:ring-2 focus:ring-black cursor-pointer transition-all appearance-none pr-8 relative text-center"
                                style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' fill=\'none\' viewBox=\'0 0 24 24\' stroke=\'currentColor\'%3E%3Cpath stroke-linecap=\'round\' stroke-linejoin=\'round\' stroke-width=\'2\' d=\'M19 9l-7 7-7-7\' /%3E%3C/svg%3E")', backgroundRepeat: 'no-repeat', backgroundPosition: 'right 12px center', backgroundSize: '12px' }}
                              >
                                <option value="PLACED">Placed</option>
                                <option value="SHIPPED">Shipped</option>
                                <option value="DELIVERED">Delivered</option>
                              </select>
                           </td>
                         </tr>
                       ))}
                    </tbody>
                  </table>
               </div>
            </div>
          )}
        </main>
      </div>

      {/* Product Modal */}
      {showProductModal && editingProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-md p-4">
          <div className="bg-white rounded-[3rem] w-full max-w-4xl overflow-hidden shadow-2xl border border-gray-100 flex flex-col max-h-[95vh] animate-in zoom-in-95 duration-300">
            <div className="p-8 border-b flex justify-between items-center bg-gray-50/50">
               <div>
                  <h2 className="font-black uppercase tracking-[0.2em] text-black">Inventory Editor</h2>
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-1">Define piece metadata</p>
               </div>
               <button onClick={() => setShowProductModal(false)} className="w-10 h-10 rounded-full bg-white border border-gray-100 flex items-center justify-center hover:bg-black hover:text-white transition-all shadow-sm">
                  <X className="w-5 h-5" />
               </button>
            </div>
            <form onSubmit={handleSaveProduct} className="p-10 space-y-10 overflow-y-auto custom-scrollbar">
               <div className="grid grid-cols-2 gap-10">
                  <div className="col-span-2">
                    <label className="text-[10px] font-black uppercase text-gray-400 tracking-[0.3em] ml-1">Archive Title</label>
                    <input required className="w-full border-b border-gray-200 py-4 text-xl font-black uppercase tracking-tight outline-none focus:border-black transition-colors bg-transparent" value={editingProduct.name} onChange={e => setEditingProduct({...editingProduct, name: e.target.value})} placeholder="e.g. 1996 OG Nike Windbreaker"/>
                  </div>
                  
                  <div>
                    <label className="text-[10px] font-black uppercase text-gray-400 tracking-[0.3em] ml-1">Valuation (INR)</label>
                    <input type="number" required className="w-full border-b border-gray-200 py-4 text-xl font-serif italic outline-none focus:border-black transition-colors bg-transparent" value={editingProduct.price} onChange={e => setEditingProduct({...editingProduct, price: Number(e.target.value)})}/>
                  </div>

                  <div>
                    <label className="text-[10px] font-black uppercase text-gray-400 tracking-[0.3em] ml-1">Stock Level</label>
                    <input type="number" required className="w-full border-b border-gray-200 py-4 text-xl font-black outline-none focus:border-black transition-colors bg-transparent" value={editingProduct.stock} onChange={e => setEditingProduct({...editingProduct, stock: Number(e.target.value)})}/>
                  </div>

                  <div className="col-span-2">
                    <label className="text-[10px] font-black uppercase text-gray-400 tracking-[0.3em] ml-1">Archive Series (Category)</label>
                    <select 
                      className="w-full border-b border-gray-200 py-4 text-sm font-black uppercase tracking-tight outline-none focus:border-black transition-colors bg-transparent appearance-none"
                      value={editingProduct.category}
                      onChange={e => setEditingProduct({...editingProduct, category: e.target.value})}
                    >
                      {categories.map(c => <option key={c._id} value={c.name}>{c.name}</option>)}
                      <option value="General">General Archive</option>
                    </select>
                  </div>

                  <div className="col-span-2">
                    <label className="text-[10px] font-black uppercase text-gray-400 tracking-[0.3em] ml-1">Available Sizes (Comma Separated)</label>
                    <input 
                      className="w-full border-b border-gray-200 py-4 text-sm font-black uppercase tracking-tight outline-none focus:border-black transition-colors bg-transparent" 
                      value={editingProduct.sizes?.join(', ')} 
                      onChange={e => setEditingProduct({...editingProduct, sizes: e.target.value.split(',').map(s => s.trim()).filter(s => s !== '')})} 
                      placeholder="e.g. S, M, L, XL"
                    />
                  </div>

                  <div className="flex gap-10 col-span-2">
                    <label className="flex items-center gap-3 cursor-pointer group">
                      <div className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-all ${editingProduct.isNewArrival ? 'bg-black border-black' : 'border-gray-200 group-hover:border-black'}`}>
                        {editingProduct.isNewArrival && <Plus className="w-3 h-3 text-white" />}
                      </div>
                      <input type="checkbox" className="hidden" checked={editingProduct.isNewArrival} onChange={e => setEditingProduct({...editingProduct, isNewArrival: e.target.checked})} />
                      <span className="text-[10px] font-black uppercase tracking-widest text-gray-500">New Arrival</span>
                    </label>

                    <label className="flex items-center gap-3 cursor-pointer group">
                      <div className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-all ${editingProduct.isBestSeller ? 'bg-black border-black' : 'border-gray-200 group-hover:border-black'}`}>
                        {editingProduct.isBestSeller && <Plus className="w-3 h-3 text-white" />}
                      </div>
                      <input type="checkbox" className="hidden" checked={editingProduct.isBestSeller} onChange={e => setEditingProduct({...editingProduct, isBestSeller: e.target.checked})} />
                      <span className="text-[10px] font-black uppercase tracking-widest text-gray-500">Best Seller</span>
                    </label>
                  </div>

                  <div className="col-span-2 bg-gray-50/50 p-8 rounded-[2rem] border border-gray-100">
                    <div className="flex justify-between items-center mb-6">
                        <label className="text-[10px] font-black uppercase text-gray-400 tracking-[0.3em]">Multi-Image Gallery</label>
                        <button type="button" onClick={handleAddImageField} className="bg-black text-white px-5 py-2 rounded-full text-[9px] font-black uppercase tracking-widest flex items-center gap-2 hover:scale-105 transition-all">
                            <Plus className="w-3 h-3" /> Add Image Slot
                        </button>
                    </div>
                    
                    <div className="space-y-4">
                      {editingProduct.images?.map((url, index) => (
                        <div key={index} className="flex gap-4 items-center">
                           <div className="w-16 h-20 bg-white border border-gray-200 rounded-xl overflow-hidden flex-shrink-0 flex items-center justify-center">
                              {url ? <img src={url} className="w-full h-full object-cover" /> : <ImageIcon className="w-5 h-5 text-gray-200" />}
                           </div>
                           <input 
                            placeholder="Image Source URL" 
                            className="flex-1 bg-white border border-gray-200 rounded-2xl px-6 py-4 text-xs font-mono outline-none focus:border-black focus:ring-4 focus:ring-gray-100 transition-all"
                            value={url}
                            onChange={(e) => handleUpdateImageField(index, e.target.value)}
                           />
                           <button type="button" onClick={() => handleRemoveImageField(index)} className="p-4 text-gray-300 hover:text-red-500 transition-colors">
                              <Trash2 className="w-5 h-5" />
                           </button>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="col-span-2">
                    <div className="flex justify-between items-center mb-4">
                        <label className="text-[10px] font-black uppercase text-gray-400 tracking-[0.3em] ml-1">Archive Narrative</label>
                        <button type="button" onClick={handleAIGenerateDescription} disabled={isGeneratingAI} className="text-[10px] font-black uppercase text-black flex items-center gap-2 px-4 py-2 bg-gray-100 rounded-full hover:bg-black hover:text-white transition-all disabled:opacity-50">
                            {isGeneratingAI ? <Loader2 className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3 h-3" />} AI Compose
                        </button>
                    </div>
                    <textarea className="w-full border border-gray-200 p-8 rounded-[2rem] text-sm leading-relaxed text-gray-600 outline-none focus:border-black transition-colors bg-white resize-none" rows={4} value={editingProduct.description} onChange={e => setEditingProduct({...editingProduct, description: e.target.value})} placeholder="Describe the rarity, condition, and provenance of this piece..."/>
                  </div>
               </div>

               <div className="flex gap-6">
                  <button type="button" onClick={() => setShowProductModal(false)} className="flex-1 py-5 border border-gray-200 rounded-full font-black text-[10px] uppercase tracking-[0.3em] text-gray-400 hover:text-black transition-colors">
                    Cancel
                  </button>
                  <button type="submit" disabled={isSaving} className="flex-1 bg-black text-white py-5 rounded-full font-black text-[10px] uppercase tracking-[0.3em] hover:scale-[1.02] transition-all shadow-2xl disabled:opacity-50">
                    {isSaving ? 'Updating Database...' : 'Finalize Archive Entry'}
                  </button>
               </div>
            </form>
          </div>
        </div>
      )}

      {/* Category Modal */}
      {showCategoryModal && editingCategory && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-md p-4">
          <div className="bg-white rounded-[3rem] w-full max-w-lg overflow-hidden shadow-2xl border border-gray-100 animate-in zoom-in-95 duration-300">
            <div className="p-8 border-b flex justify-between items-center bg-gray-50/50">
               <div>
                  <h2 className="font-black uppercase tracking-[0.2em] text-black">Collection Editor</h2>
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-1">Define drop parameters</p>
               </div>
               <button onClick={() => setShowCategoryModal(false)} className="w-10 h-10 rounded-full bg-white border border-gray-100 flex items-center justify-center hover:bg-black hover:text-white transition-all shadow-sm">
                  <X className="w-5 h-5" />
               </button>
            </div>
            <form onSubmit={handleSaveCategory} className="p-10 space-y-8">
               <div className="space-y-6">
                  <div>
                    <label className="text-[10px] font-black uppercase text-gray-400 tracking-[0.3em] ml-1">Series Name</label>
                    <input required className="w-full border-b border-gray-200 py-4 text-xl font-black uppercase tracking-tight outline-none focus:border-black transition-colors bg-transparent" value={editingCategory.name} onChange={e => setEditingCategory({...editingCategory, name: e.target.value})} placeholder="e.g. Leather Series"/>
                  </div>
                  
                  <div>
                    <label className="text-[10px] font-black uppercase text-gray-400 tracking-[0.3em] ml-1">Banner Visual (URL)</label>
                    <div className="flex gap-4 mt-2">
                        <div className="w-16 h-16 rounded-2xl bg-gray-100 overflow-hidden border border-gray-100 flex-shrink-0">
                            {editingCategory.bannerImage ? <img src={editingCategory.bannerImage} className="w-full h-full object-cover" /> : <ImageIcon className="w-5 h-5 text-gray-300" />}
                        </div>
                        <input required className="flex-1 border-b border-gray-200 py-4 text-xs font-mono outline-none focus:border-black transition-colors bg-transparent" value={editingCategory.bannerImage} onChange={e => setEditingCategory({...editingCategory, bannerImage: e.target.value})} placeholder="https://source.unsplash.com/..."/>
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] font-black uppercase text-gray-400 tracking-[0.3em] ml-1">Visibility Status</label>
                    <select 
                        className="w-full border-b border-gray-200 py-4 text-[10px] font-black uppercase tracking-widest outline-none focus:border-black transition-colors bg-transparent appearance-none"
                        value={editingCategory.isActive ? 'true' : 'false'}
                        onChange={e => setEditingCategory({...editingCategory, isActive: e.target.value === 'true'})}
                    >
                        <option value="true">Live Archive</option>
                        <option value="false">Private Archive</option>
                    </select>
                  </div>
               </div>

               <div className="flex gap-4 pt-4">
                  <button type="submit" disabled={isSavingCategory} className="flex-1 bg-black text-white py-5 rounded-full font-black text-[10px] uppercase tracking-[0.3em] hover:scale-[1.02] transition-all shadow-2xl disabled:opacity-50">
                    {isSavingCategory ? 'Saving Changes...' : 'Save Collection'}
                  </button>
               </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Admin;
