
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
  UserPlus
} from 'lucide-react';

type AdminTab = 'overview' | 'products' | 'orders' | 'categories' | 'users' | 'settings';

const Admin = () => {
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Product Form Modal State
  const [showProductModal, setShowProductModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Partial<Product> | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isGeneratingAI, setIsGeneratingAI] = useState(false);

  // Category Form Modal State
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Partial<Category> | null>(null);
  const [isSavingCategory, setIsSavingCategory] = useState(false);

  // Admin Creation Modal State
  const [showAdminModal, setShowAdminModal] = useState(false);
  const [newAdmin, setNewAdmin] = useState({ name: '', email: '', password: '' });
  const [isAdminCreating, setIsAdminCreating] = useState(false);

  // Orders State
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);
  const [trackingInputs, setTrackingInputs] = useState<Record<string, string>>({});
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    setLoading(true);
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
    }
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
      category: categories[0]?.name || 'Uncategorized',
      description: '',
      sizes: ['M'],
      images: [''],
      status: 'ACTIVE'
    });
    setShowProductModal(true);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;
    setIsSaving(true);
    try {
      const cleanedProduct = {
        ...editingProduct,
        images: (editingProduct.images || []).filter(url => url.trim() !== '')
      };
      await adminSaveProduct(cleanedProduct);
      loadInitialData();
      setShowProductModal(false);
    } catch (err) {
      alert('Failed to save product');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteProduct = async (id: string) => {
    if (!window.confirm('Delete this product?')) return;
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
      loadInitialData();
      setShowCategoryModal(false);
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to save category');
    } finally {
      setIsSavingCategory(false);
    }
  };

  const handleDeleteCategory = async (id: string) => {
    if (!window.confirm('Delete this category?')) return;
    try {
      await adminDeleteCategory(id);
      setCategories(prev => prev.filter(c => c._id !== id));
    } catch (err) {
      alert('Delete failed');
    }
  };

  const handleCreateAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsAdminCreating(true);
    try {
      await registerNewAdmin(newAdmin.name, newAdmin.email, newAdmin.password);
      loadInitialData();
      setShowAdminModal(false);
      setNewAdmin({ name: '', email: '', password: '' });
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to create admin');
    } finally {
      setIsAdminCreating(false);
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

  const handleTrackingUpdate = async (id: string, currentStatus: string) => {
    const tId = trackingInputs[id];
    if (!tId) return alert('Enter Tracking ID');
    setUpdatingId(id);
    try {
      const newStatus = currentStatus === 'PLACED' ? 'SHIPPED' : currentStatus;
      const updatedOrder = await updateOrderStatus(id, newStatus, tId);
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
    <aside className="w-72 bg-gray-900 min-h-screen flex flex-col fixed left-0 top-0 border-r border-gray-800 z-40">
      <div className="p-8 pb-4">
        <h2 className="text-2xl font-black text-white flex items-center gap-3 tracking-tighter">
          <div className="w-8 h-8 rounded-lg bg-accent flex items-center justify-center">
            <Package className="text-gray-900 w-5 h-5" />
          </div>
          LuxePanel
        </h2>
        <p className="text-gray-500 text-xs font-bold uppercase tracking-widest mt-2 pl-1">Admin Console</p>
      </div>
      
      <div className="flex-1 px-4 py-6 space-y-8 overflow-y-auto">
        <div>
           <p className="px-4 text-[10px] font-black uppercase text-gray-500 tracking-widest mb-4">Main Menu</p>
           <nav className="space-y-1">
            {[
              { id: 'overview', icon: LayoutDashboard, label: 'Dashboard' },
              { id: 'orders', icon: Clock, label: 'Live Orders' },
              { id: 'products', icon: ShoppingBag, label: 'Inventory' },
              { id: 'categories', icon: Tag, label: 'Categories' },
              { id: 'users', icon: Users, label: 'Collectors' },
            ].map(item => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id as AdminTab)}
                className={`w-full flex items-center gap-4 px-4 py-3.5 rounded-xl text-sm font-bold transition-all duration-200 group ${
                  activeTab === item.id 
                    ? 'bg-accent text-gray-900 shadow-lg shadow-accent/20' 
                    : 'text-gray-400 hover:bg-gray-800 hover:text-white'
                }`}
              >
                <item.icon className={`w-5 h-5 ${activeTab === item.id ? 'text-gray-900' : 'text-gray-500 group-hover:text-white'}`} /> 
                {item.label}
              </button>
            ))}
           </nav>
        </div>
      </div>

      <div className="p-6 border-t border-gray-800">
         <div className="flex items-center gap-3">
             <div className="w-10 h-10 rounded-full bg-gray-800 border border-gray-700 flex items-center justify-center">
                 <Shield className="w-5 h-5 text-gray-400" />
             </div>
             <div>
                 <p className="text-white text-xs font-bold">Admin User</p>
                 <p className="text-[10px] text-gray-500">Super Admin Access</p>
             </div>
         </div>
      </div>
    </aside>
  );

  const Header = () => (
    <header className="h-20 bg-white/80 backdrop-blur-md border-b border-gray-200 flex items-center justify-between px-8 sticky top-0 z-30 ml-72">
      <div>
        <h1 className="text-xl font-black capitalize text-gray-900 tracking-tight">{activeTab}</h1>
        <p className="text-xs text-gray-500 font-medium mt-0.5">Overview and management</p>
      </div>
    </header>
  );

  if (loading) return <div className="p-20 text-center">Loading Archive...</div>;

  return (
    <div className="flex bg-gray-50 min-h-screen pl-72 font-sans">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Header />
        <main className="p-8 max-w-[1600px] mx-auto w-full">
          {activeTab === 'overview' && (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
                <p className="text-xs font-bold text-gray-400 uppercase mb-2">Total Orders</p>
                <p className="text-3xl font-black">{orders.length}</p>
              </div>
              <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
                <p className="text-xs font-bold text-gray-400 uppercase mb-2">Inventory Items</p>
                <p className="text-3xl font-black">{products.length}</p>
              </div>
            </div>
          )}
          
          {activeTab === 'products' && (
            <div className="space-y-6">
               <div className="flex justify-between items-center">
                  <h2 className="text-2xl font-black">Archive Catalog</h2>
                  <button onClick={() => handleOpenProductModal()} className="bg-black text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2"><Plus className="w-4 h-4" /> Add Item</button>
               </div>
               <div className="bg-white rounded-3xl border border-gray-100 overflow-hidden shadow-sm">
                  <table className="w-full text-left">
                    <thead className="bg-gray-50 border-b border-gray-100">
                      <tr>
                        <th className="p-6 text-[10px] font-black uppercase text-gray-400">Item</th>
                        <th className="p-6 text-[10px] font-black uppercase text-gray-400">Price</th>
                        <th className="p-6 text-[10px] font-black uppercase text-gray-400">Stock</th>
                        <th className="p-6"></th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {products.map(p => (
                        <tr key={p._id}>
                          <td className="p-6 flex items-center gap-4">
                            <img src={p.images[0]} className="w-12 h-16 object-cover rounded" />
                            <span className="font-bold">{p.name}</span>
                          </td>
                          <td className="p-6">₹{p.price.toLocaleString()}</td>
                          <td className="p-6">{p.stock}</td>
                          <td className="p-6 text-right">
                             <div className="flex justify-end gap-2">
                               <button onClick={() => handleOpenProductModal(p)} className="p-2 text-blue-600"><Edit className="w-4 h-4" /></button>
                               <button onClick={() => handleDeleteProduct(p._id)} className="p-2 text-red-600"><Trash2 className="w-4 h-4" /></button>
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
            <div className="space-y-6">
               <div className="flex justify-between items-center">
                  <h2 className="text-2xl font-black">Category Manager</h2>
                  <button onClick={() => handleOpenCategoryModal()} className="bg-black text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2"><Plus className="w-4 h-4" /> New Category</button>
               </div>
               <div className="bg-white rounded-3xl border border-gray-100 overflow-hidden shadow-sm">
                  <table className="w-full text-left">
                    <thead className="bg-gray-50 border-b border-gray-100">
                      <tr>
                        <th className="p-6 text-[10px] font-black uppercase text-gray-400">Category</th>
                        <th className="p-6 text-[10px] font-black uppercase text-gray-400">Banner</th>
                        <th className="p-6"></th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {categories.map(c => (
                        <tr key={c._id}>
                          <td className="p-6 font-bold">{c.name}</td>
                          <td className="p-6">
                            <img src={c.bannerImage} className="h-10 w-20 object-cover rounded border" />
                          </td>
                          <td className="p-6 text-right">
                             <div className="flex justify-end gap-2">
                               <button onClick={() => handleOpenCategoryModal(c)} className="p-2 text-blue-600"><Edit className="w-4 h-4" /></button>
                               <button onClick={() => handleDeleteCategory(c._id)} className="p-2 text-red-600"><Trash2 className="w-4 h-4" /></button>
                             </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
               </div>
            </div>
          )}

          {activeTab === 'orders' && (
            <div className="space-y-6">
               <h2 className="text-2xl font-black">Live Orders</h2>
               <div className="bg-white rounded-3xl border border-gray-100 overflow-hidden shadow-sm">
                  <table className="w-full text-left">
                    <thead className="bg-gray-50 border-b border-gray-100">
                      <tr>
                        <th className="p-6 text-[10px] font-black uppercase text-gray-400">Order Ref</th>
                        <th className="p-6 text-[10px] font-black uppercase text-gray-400">Customer</th>
                        <th className="p-6 text-[10px] font-black uppercase text-gray-400">Status</th>
                        <th className="p-6"></th>
                      </tr>
                    </thead>
                    <tbody>
                       {orders.map(o => (
                         <tr key={o._id} className="border-b last:border-0">
                           <td className="p-6 font-mono text-xs">#{o._id.slice(-6).toUpperCase()}</td>
                           <td className="p-6">
                             <p className="font-bold">{o.userName}</p>
                             <p className="text-[10px] text-gray-400">{o.userEmail}</p>
                           </td>
                           <td className="p-6">
                              <span className={`px-3 py-1 rounded-full text-[10px] font-black ${getStatusColor(o.orderStatus)}`}>{o.orderStatus}</span>
                           </td>
                           <td className="p-6 text-right">
                              <select 
                                value={o.orderStatus}
                                onChange={(e) => handleStatusUpdate(o._id, e.target.value, e)}
                                className="text-xs font-bold border rounded-lg p-2 outline-none"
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
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl border border-gray-100 flex flex-col max-h-[90vh]">
            <div className="p-6 border-b flex justify-between items-center bg-gray-50">
               <h2 className="font-black uppercase tracking-widest">{editingProduct._id ? 'Edit Item' : 'New Archive Entry'}</h2>
               <button onClick={() => setShowProductModal(false)}><X /></button>
            </div>
            <form onSubmit={handleSaveProduct} className="p-8 space-y-6 overflow-y-auto">
               <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2">
                    <label className="text-[10px] font-black uppercase text-gray-400">Name</label>
                    <input required className="w-full border p-3 rounded-xl mt-1" value={editingProduct.name} onChange={e => setEditingProduct({...editingProduct, name: e.target.value})}/>
                  </div>
                  <div>
                    <label className="text-[10px] font-black uppercase text-gray-400">Price (INR)</label>
                    <input type="number" required className="w-full border p-3 rounded-xl mt-1" value={editingProduct.price} onChange={e => setEditingProduct({...editingProduct, price: Number(e.target.value)})}/>
                  </div>
                  <div>
                    <label className="text-[10px] font-black uppercase text-gray-400">Stock</label>
                    <input type="number" required className="w-full border p-3 rounded-xl mt-1" value={editingProduct.stock} onChange={e => setEditingProduct({...editingProduct, stock: Number(e.target.value)})}/>
                  </div>
                  <div className="col-span-2">
                    <label className="text-[10px] font-black uppercase text-gray-400">Images (One URL per line)</label>
                    <textarea 
                      rows={3}
                      className="w-full border p-3 rounded-xl mt-1 font-mono text-xs" 
                      value={editingProduct.images?.join('\n')} 
                      onChange={e => setEditingProduct({...editingProduct, images: e.target.value.split('\n')})}
                      placeholder="https://image1.jpg&#10;https://image2.jpg"
                    />
                  </div>
                  <div className="col-span-2">
                    <label className="text-[10px] font-black uppercase text-gray-400 flex justify-between items-center">
                      Description
                      <button type="button" onClick={handleAIGenerateDescription} className="text-primary font-bold hover:underline flex items-center gap-1"><Sparkles className="w-3 h-3" /> AI Generate</button>
                    </label>
                    <textarea className="w-full border p-3 rounded-xl mt-1" rows={3} value={editingProduct.description} onChange={e => setEditingProduct({...editingProduct, description: e.target.value})} />
                  </div>
               </div>
               <button type="submit" disabled={isSaving} className="w-full bg-black text-white py-4 rounded-xl font-bold uppercase tracking-widest disabled:opacity-50">
                  {isSaving ? 'Syncing...' : 'Save Product'}
               </button>
            </form>
          </div>
        </div>
      )}

      {/* Category Modal */}
      {showCategoryModal && editingCategory && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-3xl w-full max-w-md overflow-hidden shadow-2xl border border-gray-100">
            <div className="p-6 border-b flex justify-between items-center bg-gray-50">
               <h2 className="font-black uppercase tracking-widest">{editingCategory._id ? 'Edit Category' : 'New Collection'}</h2>
               <button onClick={() => setShowCategoryModal(false)}><X /></button>
            </div>
            <form onSubmit={handleSaveCategory} className="p-8 space-y-6">
               <div>
                  <label className="text-[10px] font-black uppercase text-gray-400">Title</label>
                  <input required className="w-full border p-3 rounded-xl mt-1" value={editingCategory.name} onChange={e => setEditingCategory({...editingCategory, name: e.target.value})}/>
               </div>
               <div>
                  <label className="text-[10px] font-black uppercase text-gray-400">Banner URL</label>
                  <input required className="w-full border p-3 rounded-xl mt-1" value={editingCategory.bannerImage} onChange={e => setEditingCategory({...editingCategory, bannerImage: e.target.value})}/>
               </div>
               <button type="submit" disabled={isSavingCategory} className="w-full bg-black text-white py-4 rounded-xl font-bold uppercase tracking-widest disabled:opacity-50">
                  {isSavingCategory ? 'Saving...' : 'Save Category'}
               </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Admin;
