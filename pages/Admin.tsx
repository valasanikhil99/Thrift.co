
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
  Settings, 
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
  ClipboardCheck,
  Sparkles,
  Shield,
  User as UserIcon,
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

  // --- AI Handler ---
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

  // --- Product Handlers ---
  const handleOpenProductModal = (product?: Product) => {
    setEditingProduct(product || {
      name: '',
      price: 0,
      stock: 0,
      category: categories[0]?.name || 'Jackets',
      description: '',
      sizes: ['M'],
      images: ['https://picsum.photos/400/500?random=' + Math.floor(Math.random() * 1000)],
      status: 'ACTIVE'
    });
    setShowProductModal(true);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;
    setIsSaving(true);
    try {
      await adminSaveProduct(editingProduct);
      const updatedProds = await fetchProducts();
      // Also refetch categories to update item counts
      const updatedCats = await fetchCategories();
      setProducts(updatedProds);
      setCategories(updatedCats);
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
      // Refresh categories to update counts
      const updatedCats = await fetchCategories();
      setCategories(updatedCats);
    } catch (err) {
      alert('Delete failed');
    }
  };

  // --- Category Handlers ---
  const handleOpenCategoryModal = (category?: Category) => {
    setEditingCategory(category || {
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
      const updatedCats = await fetchCategories();
      setCategories(updatedCats);
      setShowCategoryModal(false);
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to save category');
    } finally {
      setIsSavingCategory(false);
    }
  };

  const handleDeleteCategory = async (id: string) => {
    if (!window.confirm('Delete this category? Products in this category may be affected.')) return;
    try {
      await adminDeleteCategory(id);
      setCategories(prev => prev.filter(c => c._id !== id));
    } catch (err) {
      alert('Delete failed');
    }
  };


  // --- Admin User Handler ---
  const handleCreateAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAdmin.name || !newAdmin.email || !newAdmin.password) {
      alert("Please fill all fields");
      return;
    }
    
    setIsAdminCreating(true);
    try {
      await registerNewAdmin(newAdmin.name, newAdmin.email, newAdmin.password);
      alert(`Admin ${newAdmin.name} created successfully.`);
      const updatedUsers = await fetchAllUsers();
      setUsers(updatedUsers);
      setShowAdminModal(false);
      setNewAdmin({ name: '', email: '', password: '' });
    } catch (err: any) {
      console.error(err);
      alert(err.response?.data?.message || 'Failed to create admin');
    } finally {
      setIsAdminCreating(false);
    }
  };

  // --- Order Handlers ---
  const handleStatusUpdate = async (id: string, status: string, e: React.ChangeEvent<HTMLSelectElement>) => {
    e.stopPropagation();
    setUpdatingId(id);
    try {
      const updatedOrder = await updateOrderStatus(id, status);
      // Optimistic Update: Update specific order in local state instead of refetching all
      setOrders(prev => prev.map(o => o._id === id ? updatedOrder : o));
    } catch (err) {
      console.error(err);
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
      // Optimistic Update
      setOrders(prev => prev.map(o => o._id === id ? updatedOrder : o));
    } catch (err) {
      console.error(err);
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

  // --- View Components ---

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

        <div>
           <p className="px-4 text-[10px] font-black uppercase text-gray-500 tracking-widest mb-4">System</p>
           <nav className="space-y-1">
            {[
              { id: 'settings', icon: Settings, label: 'Platform Settings' }
            ].map(item => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id as AdminTab)}
                className={`w-full flex items-center gap-4 px-4 py-3.5 rounded-xl text-sm font-bold transition-all duration-200 group ${
                  activeTab === item.id ? 'bg-accent text-gray-900' : 'text-gray-400 hover:bg-gray-800 hover:text-white'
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
      <div className="flex items-center gap-6">
        <div className="relative group">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-primary transition-colors" />
          <input 
            type="text" 
            placeholder="Search database..." 
            className="pl-10 pr-4 py-2.5 bg-gray-50 border border-transparent hover:bg-white hover:border-gray-200 focus:bg-white focus:border-gray-300 focus:ring-4 focus:ring-gray-100 rounded-xl text-xs font-bold w-72 transition-all outline-none"
          />
        </div>
        <button className="relative p-2 text-gray-500 hover:text-primary transition">
           <AlertCircle className="w-6 h-6 stroke-[1.5]" />
           <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white"></span>
        </button>
      </div>
    </header>
  );

  const OverviewTab = () => (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: 'Total Revenue', value: '₹12,45,000', icon: DollarSign, trend: '+12%', color: 'bg-emerald-50 text-emerald-600' },
          { label: 'Total Orders', value: orders.length, icon: ShoppingBag, trend: '+5%', color: 'bg-blue-50 text-blue-600' },
          { label: 'Active Users', value: users.length, icon: Users, trend: '+18%', color: 'bg-purple-50 text-purple-600' },
          { label: 'Stock Health', value: '94%', icon: TrendingUp, trend: 'Stable', color: 'bg-amber-50 text-amber-600' }
        ].map((stat, i) => (
          <div key={i} className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow duration-300">
            <div className="flex justify-between items-start mb-6">
              <div className={`p-4 rounded-xl ${stat.color}`}>
                <stat.icon className="w-6 h-6" />
              </div>
              <span className="text-[10px] font-black uppercase tracking-wider bg-gray-50 px-2 py-1 rounded text-gray-600">
                This Month
              </span>
            </div>
            <h3 className="text-3xl font-black text-gray-900 mb-1">{stat.value}</h3>
            <div className="flex items-center gap-2">
                 <span className={`text-xs font-bold ${stat.trend.startsWith('+') ? 'text-emerald-600' : 'text-gray-500'}`}>{stat.trend}</span>
                 <p className="text-xs font-medium text-gray-400">{stat.label}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const UsersTab = () => (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex justify-between items-center">
        <div>
           <h2 className="text-2xl font-black text-gray-900 tracking-tight">User Database</h2>
           <p className="text-sm text-gray-500">Manage {users.length} registered users</p>
        </div>
        <button 
          onClick={() => setShowAdminModal(true)}
          className="bg-purple-600 text-white px-6 py-3 rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-purple-700 transition-all shadow-xl shadow-purple-600/10 flex items-center gap-2 active:scale-95"
        >
          <UserPlus className="w-4 h-4" /> Add Admin
        </button>
      </div>

      <div className="bg-white rounded-3xl border border-gray-200 overflow-hidden shadow-sm">
        <table className="w-full text-left border-collapse">
            <thead className="bg-gray-50/50 border-b border-gray-100">
              <tr>
                <th className="p-6 text-[10px] font-black uppercase text-gray-400 tracking-widest">User Profile</th>
                <th className="p-6 text-[10px] font-black uppercase text-gray-400 tracking-widest">Contact</th>
                <th className="p-6 text-[10px] font-black uppercase text-gray-400 tracking-widest">System Role</th>
                <th className="p-6 text-[10px] font-black uppercase text-gray-400 tracking-widest text-right">User ID</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {users.map(user => (
                <tr key={user._id} className="hover:bg-gray-50/50 transition duration-150">
                  <td className="p-6">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center border border-white shadow-sm">
                          <span className="text-sm font-black text-gray-400">{user.name.charAt(0)}</span>
                      </div>
                      <span className="font-bold text-gray-900 text-sm">{user.name}</span>
                    </div>
                  </td>
                  <td className="p-6 text-sm text-gray-600 font-medium font-mono">
                    {user.email}
                  </td>
                  <td className="p-6">
                     <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider border ${user.role === 'ADMIN' ? 'bg-purple-50 text-purple-700 border-purple-200' : 'bg-gray-50 text-gray-600 border-gray-200'}`}>
                       {user.role}
                     </span>
                  </td>
                  <td className="p-6 text-right text-[10px] font-mono text-gray-400">
                    {user._id}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
      </div>
    </div>
  );

  const CategoriesTab = () => (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex justify-between items-center">
        <div>
           <h2 className="text-2xl font-black text-gray-900 tracking-tight">Category Manager</h2>
           <p className="text-sm text-gray-500">Organize your archive collections</p>
        </div>
        <button 
          onClick={() => handleOpenCategoryModal()}
          className="bg-primary text-white px-6 py-3 rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-accent hover:text-primary transition-all shadow-xl shadow-primary/10 flex items-center gap-2 active:scale-95"
        >
          <Plus className="w-4 h-4" /> New Category
        </button>
      </div>

      <div className="bg-white rounded-3xl border border-gray-200 overflow-hidden shadow-sm">
        <table className="w-full text-left">
          <thead className="bg-gray-50/50 border-b border-gray-100">
            <tr>
              <th className="px-6 py-5 text-[10px] font-black uppercase text-gray-400 tracking-widest">Category Name</th>
              <th className="px-6 py-5 text-[10px] font-black uppercase text-gray-400 tracking-widest">Banner</th>
              <th className="px-6 py-5 text-[10px] font-black uppercase text-gray-400 tracking-widest">Products</th>
              <th className="px-6 py-5 text-[10px] font-black uppercase text-gray-400 tracking-widest">Status</th>
              <th className="px-6 py-5 text-right"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {categories.map(cat => (
              <tr key={cat._id} className="hover:bg-gray-50/50 transition group">
                <td className="px-6 py-4">
                  <div>
                    <p className="font-bold text-gray-900 text-sm">{cat.name}</p>
                    <p className="text-[10px] font-mono text-gray-400 mt-0.5 opacity-0 group-hover:opacity-100 transition-opacity">/{cat.slug}</p>
                  </div>
                </td>
                <td className="px-6 py-4">
                   <div className="w-24 h-12 bg-gray-100 rounded-lg overflow-hidden border border-gray-200">
                      <img src={cat.bannerImage} className="w-full h-full object-cover" alt={cat.name} />
                   </div>
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-gray-600 bg-gray-100 px-2 py-1 rounded">{cat.itemCount} items</span>
                  </div>
                </td>
                <td className="px-6 py-4">
                   <span className={`px-2 py-1 rounded text-[9px] font-black border uppercase ${cat.isActive ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 'bg-gray-50 text-gray-500 border-gray-200'}`}>
                     {cat.isActive ? 'Active' : 'Hidden'}
                   </span>
                </td>
                <td className="px-6 py-4 text-right">
                  <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-all transform translate-x-2 group-hover:translate-x-0">
                    <button 
                      onClick={() => handleOpenCategoryModal(cat)}
                      className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button 
                      onClick={() => handleDeleteCategory(cat._id)}
                      className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
             {categories.length === 0 && (
                <tr>
                    <td colSpan={5} className="p-12 text-center text-gray-400 text-sm">No categories defined.</td>
                </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );

  const ProductsTab = () => (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex justify-between items-center">
        <div>
           <h2 className="text-2xl font-black text-gray-900 tracking-tight">Product Catalog</h2>
           <p className="text-sm text-gray-500">Manage {products.length} archival items</p>
        </div>
        <button 
          onClick={() => handleOpenProductModal()}
          className="bg-primary text-white px-6 py-3 rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-accent hover:text-primary transition-all shadow-xl shadow-primary/10 flex items-center gap-2 active:scale-95"
        >
          <Plus className="w-4 h-4" /> Add Item
        </button>
      </div>

      <div className="bg-white rounded-3xl border border-gray-200 overflow-hidden shadow-sm">
        <table className="w-full text-left">
          <thead className="bg-gray-50/50 border-b border-gray-100">
            <tr>
              <th className="px-6 py-5 text-[10px] font-black uppercase text-gray-400 tracking-widest">Item Details</th>
              <th className="px-6 py-5 text-[10px] font-black uppercase text-gray-400 tracking-widest">Category</th>
              <th className="px-6 py-5 text-[10px] font-black uppercase text-gray-400 tracking-widest">Price</th>
              <th className="px-6 py-5 text-[10px] font-black uppercase text-gray-400 tracking-widest">Stock</th>
              <th className="px-6 py-5 text-[10px] font-black uppercase text-gray-400 tracking-widest">Status</th>
              <th className="px-6 py-5 text-right"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {products.map(p => (
              <tr key={p._id} className="hover:bg-gray-50/50 transition group">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-14 bg-gray-100 rounded-lg overflow-hidden border border-gray-200">
                        <img src={p.images[0]} className="w-full h-full object-cover" />
                    </div>
                    <div>
                      <p className="font-bold text-gray-900 text-sm">{p.name}</p>
                      <p className="text-[10px] font-mono text-gray-400 mt-0.5 opacity-0 group-hover:opacity-100 transition-opacity">ID: {p._id.slice(-6)}</p>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4">
                   <span className="text-xs bg-gray-100 px-3 py-1 rounded-full text-gray-600 font-bold">{p.category}</span>
                </td>
                <td className="px-6 py-4">
                  <p className="font-bold text-gray-900 text-sm">₹{p.price.toLocaleString()}</p>
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full ${p.stock < 10 ? 'bg-amber-500 animate-pulse' : 'bg-emerald-500'}`}></div>
                    <span className="text-xs font-bold text-gray-600">{p.stock}</span>
                  </div>
                </td>
                <td className="px-6 py-4">
                   <span className={`px-2 py-1 rounded text-[9px] font-black border uppercase ${p.status === 'ACTIVE' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 'bg-gray-50 text-gray-500 border-gray-200'}`}>
                     {p.status}
                   </span>
                </td>
                <td className="px-6 py-4 text-right">
                  <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-all transform translate-x-2 group-hover:translate-x-0">
                    <button 
                      onClick={() => handleOpenProductModal(p)}
                      className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button 
                      onClick={() => handleDeleteProduct(p._id)}
                      className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  const OrdersTab = () => (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
       <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-black text-gray-900 tracking-tight">Active Orders</h2>
          <p className="text-sm text-gray-500">Manage fulfillment flow</p>
        </div>
      </div>
      
      <div className="bg-white rounded-3xl border border-gray-200 overflow-hidden shadow-sm">
        <table className="w-full text-left">
          <thead className="bg-gray-50/50 border-b border-gray-100">
            <tr>
              <th className="p-6 text-[10px] font-black uppercase text-gray-400 tracking-widest">Order Ref</th>
              <th className="p-6 text-[10px] font-black uppercase text-gray-400 tracking-widest">Customer</th>
              <th className="p-6 text-[10px] font-black uppercase text-gray-400 tracking-widest text-right">Total</th>
              <th className="p-6 text-[10px] font-black uppercase text-gray-400 tracking-widest">Status</th>
              <th className="p-6 text-[10px] font-black uppercase text-gray-400 tracking-widest">Action</th>
              <th className="p-6"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {orders.length === 0 ? (
              <tr><td colSpan={6} className="p-20 text-center text-gray-400 font-medium">No active orders found in database.</td></tr>
            ) : orders.map(order => (
              <React.Fragment key={order._id}>
                <tr 
                  className={`hover:bg-gray-50/50 transition cursor-pointer ${expandedOrderId === order._id ? 'bg-gray-50/80' : ''}`}
                  onClick={() => setExpandedOrderId(expandedOrderId === order._id ? null : order._id)}
                >
                  <td className="p-6">
                    <p className="font-mono font-bold text-gray-900 text-sm">#{order._id.slice(-6).toUpperCase()}</p>
                    <p className="text-[10px] text-gray-400 mt-1">{new Date(order.createdAt).toLocaleDateString()}</p>
                  </td>
                  <td className="p-6">
                    <p className="text-sm font-bold text-gray-800">{order.userName}</p>
                    <p className="text-xs text-gray-400">{order.userEmail}</p>
                  </td>
                  <td className="p-6 text-right font-black text-gray-900">₹{order.totalAmount.toLocaleString()}</td>
                  <td className="p-6">
                    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${getStatusColor(order.orderStatus)}`}>
                      <span className="w-1.5 h-1.5 rounded-full bg-current"></span>
                      {order.orderStatus}
                    </span>
                  </td>
                  <td className="p-6" onClick={e => e.stopPropagation()}>
                    <div className="flex items-center gap-2">
                      <select 
                        disabled={updatingId === order._id}
                        value={order.orderStatus}
                        onChange={(e) => handleStatusUpdate(order._id, e.target.value, e)}
                        className={`text-xs font-bold border border-gray-200 rounded-lg p-2 bg-white outline-none focus:ring-2 focus:ring-primary focus:border-transparent shadow-sm cursor-pointer transition-opacity ${updatingId === order._id ? 'opacity-50 cursor-not-allowed' : ''}`}
                      >
                        <option value="PLACED">Placed</option>
                        <option value="SHIPPED">Shipped</option>
                        <option value="DELIVERED">Delivered</option>
                      </select>
                      {updatingId === order._id && <Loader2 className="w-4 h-4 animate-spin text-primary" />}
                    </div>
                  </td>
                  <td className="p-6 text-gray-300">
                    {expandedOrderId === order._id ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </td>
                </tr>
                {expandedOrderId === order._id && (
                  <tr className="bg-gray-50/30">
                    <td colSpan={6} className="p-8">
                       <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-in slide-in-from-top-2 duration-300">
                          
                          {/* Shipping Destination */}
                          <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-4">
                            <h4 className="text-[10px] font-black uppercase text-gray-400 tracking-widest flex items-center gap-2">
                              <MapPin className="w-3 h-3" /> Shipping Destination
                            </h4>
                            <div className="space-y-2">
                              <p className="text-sm font-bold text-gray-900">{order.shippingAddress.name}</p>
                              <div className="text-sm text-gray-600 leading-relaxed">
                                <p>{order.shippingAddress.addressLine}</p>
                                <p>{order.shippingAddress.city}, {order.shippingAddress.state} - {order.shippingAddress.pincode}</p>
                              </div>
                              <div className="pt-2 flex items-center gap-2 text-xs text-gray-500 font-mono">
                                <Phone className="w-3 h-3" />
                                {order.shippingAddress.phone}
                              </div>
                            </div>
                            
                            <div className="pt-4 border-t border-gray-50">
                              <label className="block text-[10px] font-black uppercase text-gray-400 tracking-widest mb-3">Shipment Tracking (AWB)</label>
                              <div className="flex gap-2">
                                <div className="relative flex-1">
                                  <Truck className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-300" />
                                  <input 
                                    type="text" 
                                    placeholder="Enter AWB Number" 
                                    disabled={updatingId === order._id}
                                    className={`w-full pl-9 pr-3 py-2.5 text-xs border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-primary focus:border-transparent font-mono transition-colors ${updatingId === order._id ? 'bg-gray-100 text-gray-400' : ''}`}
                                    value={trackingInputs[order._id] || ''}
                                    onChange={(e) => setTrackingInputs({ ...trackingInputs, [order._id]: e.target.value })}
                                  />
                                </div>
                                <button 
                                  disabled={updatingId === order._id}
                                  onClick={() => handleTrackingUpdate(order._id, order.orderStatus)}
                                  className="bg-primary text-white px-4 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-wider hover:bg-gray-800 transition shadow-lg shadow-primary/10 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 min-w-[70px] justify-center"
                                >
                                  {updatingId === order._id ? <Loader2 className="w-3 h-3 animate-spin" /> : 'Save'}
                                </button>
                              </div>
                            </div>
                          </div>

                          {/* Payment Identifiers */}
                          <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-4">
                            <h4 className="text-[10px] font-black uppercase text-gray-400 tracking-widest flex items-center gap-2">
                              <CreditCard className="w-3 h-3" /> Payment Details
                            </h4>
                            <div className="space-y-4">
                              <div className="p-3 bg-gray-50 rounded-xl border border-gray-100 flex justify-between items-center">
                                <p className="text-[10px] font-black text-gray-500 uppercase">Method</p>
                                <p className="text-xs font-bold text-gray-900 uppercase tracking-tight">{order.paymentDetails?.paymentMethod || 'Razorpay'}</p>
                              </div>
                              <div className="p-3 bg-gray-50 rounded-xl border border-gray-100 overflow-hidden">
                                <div className="flex justify-between items-center mb-1">
                                  <p className="text-[10px] font-black text-gray-500 uppercase">Razorpay Order ID</p>
                                  <Hash className="w-3 h-3 text-gray-300" />
                                </div>
                                <p className="text-[10px] font-mono text-gray-600 break-all select-all">
                                  {order.paymentDetails?.razorpayOrderId}
                                </p>
                              </div>
                            </div>
                          </div>

                          {/* Itemized Contents */}
                          <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm overflow-hidden flex flex-col">
                             <h4 className="text-[10px] font-black uppercase text-gray-400 tracking-widest mb-4 flex items-center gap-2">
                               <ShoppingBag className="w-3 h-3" /> Order Contents
                             </h4>
                             <div className="flex-1 space-y-3 overflow-y-auto max-h-[300px] pr-2 custom-scrollbar">
                               {order.items.map((item, idx) => (
                                 <div key={idx} className="flex items-center gap-4 p-2 rounded-xl border border-transparent hover:border-gray-100 hover:bg-gray-50 transition-colors">
                                   <div className="relative h-12 w-10 bg-white rounded border border-gray-200 overflow-hidden flex-shrink-0">
                                     <img src={item.image} className="h-full w-full object-cover" alt={item.name} />
                                   </div>
                                   <div className="flex-1 min-w-0">
                                     <p className="font-bold text-gray-900 text-xs truncate">{item.name}</p>
                                     <div className="flex items-center gap-2 mt-1">
                                       <span className="text-[9px] font-bold text-gray-500 uppercase bg-gray-100 px-1.5 py-0.5 rounded">Size: {item.size}</span>
                                       <span className="text-[9px] font-bold text-gray-500 uppercase bg-gray-100 px-1.5 py-0.5 rounded">Qty: {item.quantity}</span>
                                     </div>
                                   </div>
                                   <div className="text-right">
                                     <p className="font-black text-gray-900 text-[11px]">₹{(item.price * item.quantity).toLocaleString()}</p>
                                   </div>
                                 </div>
                               ))}
                             </div>
                             
                             <div className="pt-4 border-t border-gray-100 mt-auto">
                               <div className="flex justify-between items-center font-black text-gray-900 text-sm">
                                 <span className="text-[10px] uppercase text-gray-400 tracking-widest">Total Settle</span>
                                 <span>₹{order.totalAmount.toLocaleString()}</span>
                               </div>
                             </div>
                          </div>

                       </div>
                    </td>
                  </tr>
                )}
              </React.Fragment>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  if (loading) return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50">
      <div className="w-16 h-1 bg-gray-200 overflow-hidden rounded-full">
          <div className="w-full h-full bg-primary animate-pulse origin-left"></div>
      </div>
    </div>
  );

  return (
    <div className="flex bg-gray-50 min-h-screen pl-72 font-sans">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Header />
        <main className="p-8 max-w-[1600px] mx-auto w-full">
          {activeTab === 'overview' && <OverviewTab />}
          {activeTab === 'products' && <ProductsTab />}
          {activeTab === 'orders' && <OrdersTab />}
          {activeTab === 'categories' && <CategoriesTab />}
          {activeTab === 'users' && <UsersTab />}
          {['settings'].includes(activeTab) && (
            <div className="p-20 text-center bg-white rounded-3xl border border-gray-200">
              <AlertCircle className="w-12 h-12 text-gray-200 mx-auto mb-4" />
              <h3 className="text-gray-900 font-bold mb-1">Module Coming Soon</h3>
              <p className="text-gray-400 text-sm">We are currently integrating the {activeTab} management suite.</p>
            </div>
          )}
        </main>
      </div>

      {/* Product Modal */}
      {showProductModal && editingProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200 border border-gray-100">
            <div className="px-8 py-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/30">
              <div>
                 <h2 className="text-lg font-black text-gray-900 uppercase tracking-tight">{editingProduct._id ? 'Edit Inventory' : 'New Archive Entry'}</h2>
                 <p className="text-xs text-gray-500 font-medium">Complete product metadata</p>
              </div>
              <button onClick={() => setShowProductModal(false)} className="p-2 hover:bg-gray-100 rounded-full transition"><X className="w-5 h-5 text-gray-500" /></button>
            </div>
            <form onSubmit={handleSaveProduct} className="p-8 space-y-8 max-h-[80vh] overflow-y-auto custom-scrollbar">
              <div className="grid grid-cols-2 gap-6">
                
                {/* Product Title */}
                <div className="col-span-2">
                  <label className="block text-[10px] font-black uppercase text-gray-400 mb-2 tracking-widest">Product Title</label>
                  <input 
                    required 
                    className="w-full border border-gray-200 rounded-xl p-3.5 outline-none focus:ring-2 focus:ring-primary/10 focus:border-primary transition-all text-sm font-medium placeholder:text-gray-300" 
                    value={editingProduct.name}
                    onChange={e => setEditingProduct({...editingProduct, name: e.target.value})}
                    placeholder="e.g. Vintage Nike Windbreaker"
                  />
                </div>

                {/* Image URL Input with Preview */}
                <div className="col-span-2">
                  <label className="block text-[10px] font-black uppercase text-gray-400 mb-2 flex items-center gap-2 tracking-widest">
                    <ImageIcon className="w-3 h-3" /> Main Image Source
                  </label>
                  <div className="flex gap-4 items-start">
                    <input 
                      required 
                      className="flex-1 border border-gray-200 rounded-xl p-3.5 outline-none focus:ring-2 focus:ring-primary/10 focus:border-primary transition-all text-sm font-medium placeholder:text-gray-300" 
                      value={editingProduct.images?.[0] || ''}
                      onChange={e => {
                          const newImages = [...(editingProduct.images || [])];
                          newImages[0] = e.target.value;
                          setEditingProduct({...editingProduct, images: newImages});
                      }}
                      placeholder="https://..."
                    />
                    <div className="w-14 h-14 rounded-xl bg-gray-50 border border-gray-200 overflow-hidden flex-shrink-0">
                        {editingProduct.images?.[0] ? (
                            <img src={editingProduct.images[0]} alt="Preview" className="w-full h-full object-cover" />
                        ) : (
                            <div className="w-full h-full flex items-center justify-center text-gray-300">
                                <ImageIcon className="w-5 h-5" />
                            </div>
                        )}
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-black uppercase text-gray-400 mb-2 tracking-widest">Price (INR)</label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 font-bold text-xs">₹</span>
                    <input 
                        required type="number" 
                        className="w-full pl-8 border border-gray-200 rounded-xl p-3.5 outline-none focus:ring-2 focus:ring-primary/10 focus:border-primary transition-all text-sm font-bold" 
                        value={editingProduct.price}
                        onChange={e => setEditingProduct({...editingProduct, price: Number(e.target.value)})}
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[10px] font-black uppercase text-gray-400 mb-2 tracking-widest">Category</label>
                  <select 
                    className="w-full border border-gray-200 rounded-xl p-3.5 outline-none focus:ring-2 focus:ring-primary/10 focus:border-primary bg-white text-sm font-medium appearance-none"
                    value={editingProduct.category}
                    onChange={e => setEditingProduct({...editingProduct, category: e.target.value})}
                  >
                    {categories.map(c => <option key={c._id} value={c.name}>{c.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-black uppercase text-gray-400 mb-2 tracking-widest">Stock Level</label>
                  <input 
                    required type="number" 
                    className="w-full border border-gray-200 rounded-xl p-3.5 outline-none focus:ring-2 focus:ring-primary/10 focus:border-primary transition-all text-sm font-medium" 
                    value={editingProduct.stock}
                    onChange={e => setEditingProduct({...editingProduct, stock: Number(e.target.value)})}
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black uppercase text-gray-400 mb-2 tracking-widest">Listing Status</label>
                  <select 
                    className="w-full border border-gray-200 rounded-xl p-3.5 outline-none focus:ring-2 focus:ring-primary/10 focus:border-primary bg-white text-sm font-medium"
                    value={editingProduct.status}
                    onChange={e => setEditingProduct({...editingProduct, status: e.target.value as any})}
                  >
                    <option value="ACTIVE">Active</option>
                    <option value="DRAFT">Draft</option>
                    <option value="ARCHIVED">Archived</option>
                  </select>
                </div>
              </div>
              
              <div className="p-6 bg-gray-50 rounded-2xl border border-gray-100">
                <div className="flex justify-between items-center mb-3">
                  <label className="block text-[10px] font-black uppercase text-gray-400 tracking-widest">Description</label>
                  <button
                    type="button"
                    onClick={handleAIGenerateDescription}
                    disabled={isGeneratingAI}
                    className="text-[10px] font-black uppercase text-primary bg-white hover:bg-accent/10 hover:text-accent border border-gray-200 hover:border-accent/20 px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-all shadow-sm disabled:opacity-50"
                  >
                    {isGeneratingAI ? 'Processing...' : <><Sparkles className="w-3 h-3" /> Auto-Generate</>}
                  </button>
                </div>
                <textarea 
                  rows={4}
                  className="w-full border border-gray-200 rounded-xl p-3.5 outline-none focus:ring-2 focus:ring-primary/10 focus:border-primary resize-none placeholder:text-gray-300 text-sm leading-relaxed" 
                  value={editingProduct.description}
                  onChange={e => setEditingProduct({...editingProduct, description: e.target.value})}
                  placeholder="Enter detailed product specifications..."
                />
              </div>

              <div className="flex gap-4 pt-4 border-t border-gray-100">
                <button 
                  type="button" 
                  onClick={() => setShowProductModal(false)}
                  className="flex-1 py-4 border border-gray-200 rounded-xl font-bold text-xs uppercase tracking-widest text-gray-500 hover:bg-gray-50 hover:text-gray-900 transition"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  disabled={isSaving}
                  className="flex-1 py-4 bg-primary text-white rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-gray-800 transition shadow-xl shadow-primary/20 disabled:opacity-50"
                >
                  {isSaving ? 'Syncing...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Category Modal */}
      {showCategoryModal && editingCategory && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-3xl w-full max-w-md overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200 border border-gray-100">
            <div className="px-8 py-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/30">
              <div>
                 <h2 className="text-lg font-black text-gray-900 uppercase tracking-tight">{editingCategory._id ? 'Edit Category' : 'New Collection'}</h2>
                 <p className="text-xs text-gray-500 font-medium">Define collection parameters</p>
              </div>
              <button onClick={() => setShowCategoryModal(false)} className="p-2 hover:bg-gray-100 rounded-full transition"><X className="w-5 h-5 text-gray-500" /></button>
            </div>
            <form onSubmit={handleSaveCategory} className="p-8 space-y-6">
               <div>
                  <label className="block text-[10px] font-black uppercase text-gray-400 mb-2 tracking-widest">Category Name</label>
                  <input 
                    required 
                    className="w-full border border-gray-200 rounded-xl p-3.5 outline-none focus:ring-2 focus:ring-primary/10 focus:border-primary transition-all text-sm font-medium placeholder:text-gray-300" 
                    value={editingCategory.name}
                    onChange={e => setEditingCategory({...editingCategory, name: e.target.value})}
                    placeholder="e.g. Leather Jackets"
                  />
               </div>
               
               <div>
                  <label className="block text-[10px] font-black uppercase text-gray-400 mb-2 flex items-center gap-2 tracking-widest">
                    <ImageIcon className="w-3 h-3" /> Banner Image URL
                  </label>
                  <div className="flex gap-4 items-start">
                    <input 
                      required 
                      className="flex-1 border border-gray-200 rounded-xl p-3.5 outline-none focus:ring-2 focus:ring-primary/10 focus:border-primary transition-all text-sm font-medium placeholder:text-gray-300" 
                      value={editingCategory.bannerImage}
                      onChange={e => setEditingCategory({...editingCategory, bannerImage: e.target.value})}
                      placeholder="https://..."
                    />
                    <div className="w-16 h-12 rounded-lg bg-gray-50 border border-gray-200 overflow-hidden flex-shrink-0">
                        {editingCategory.bannerImage ? (
                            <img src={editingCategory.bannerImage} alt="Preview" className="w-full h-full object-cover" />
                        ) : (
                            <div className="w-full h-full flex items-center justify-center text-gray-300">
                                <ImageIcon className="w-5 h-5" />
                            </div>
                        )}
                    </div>
                  </div>
               </div>

               <div>
                  <label className="block text-[10px] font-black uppercase text-gray-400 mb-2 tracking-widest">Description (Optional)</label>
                  <textarea 
                    rows={3}
                    className="w-full border border-gray-200 rounded-xl p-3.5 outline-none focus:ring-2 focus:ring-primary/10 focus:border-primary resize-none placeholder:text-gray-300 text-sm leading-relaxed" 
                    value={editingCategory.description}
                    onChange={e => setEditingCategory({...editingCategory, description: e.target.value})}
                    placeholder="Collection details..."
                  />
               </div>

               <div>
                  <label className="block text-[10px] font-black uppercase text-gray-400 mb-2 tracking-widest">Visibility</label>
                  <select 
                    className="w-full border border-gray-200 rounded-xl p-3.5 outline-none focus:ring-2 focus:ring-primary/10 focus:border-primary bg-white text-sm font-medium"
                    value={editingCategory.isActive ? 'true' : 'false'}
                    onChange={e => setEditingCategory({...editingCategory, isActive: e.target.value === 'true'})}
                  >
                    <option value="true">Active</option>
                    <option value="false">Hidden</option>
                  </select>
               </div>
               
               <div className="flex gap-4 pt-4 border-t border-gray-100">
                <button 
                  type="button" 
                  onClick={() => setShowCategoryModal(false)}
                  className="flex-1 py-4 border border-gray-200 rounded-xl font-bold text-xs uppercase tracking-widest text-gray-500 hover:bg-gray-50 hover:text-gray-900 transition"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  disabled={isSavingCategory}
                  className="flex-1 py-4 bg-primary text-white rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-gray-800 transition shadow-xl shadow-primary/20 disabled:opacity-50"
                >
                  {isSavingCategory ? 'Saving...' : 'Save Category'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Admin Creation Modal */}
      {showAdminModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-3xl w-full max-w-md overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200 border border-gray-100">
             <div className="px-8 py-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/30">
              <div>
                 <h2 className="text-lg font-black text-gray-900 uppercase tracking-tight">Add Administrator</h2>
                 <p className="text-xs text-gray-500 font-medium">Create elevated access credentials</p>
              </div>
              <button onClick={() => setShowAdminModal(false)} className="p-2 hover:bg-gray-100 rounded-full transition"><X className="w-5 h-5 text-gray-500" /></button>
            </div>
            <form onSubmit={handleCreateAdmin} className="p-8 space-y-6">
               <div>
                  <label className="block text-[10px] font-black uppercase text-gray-400 mb-2 tracking-widest">Full Name</label>
                  <input 
                    required 
                    className="w-full border border-gray-200 rounded-xl p-3.5 outline-none focus:ring-2 focus:ring-purple-600/10 focus:border-purple-600 transition-all text-sm font-medium placeholder:text-gray-300" 
                    value={newAdmin.name}
                    onChange={e => setNewAdmin({...newAdmin, name: e.target.value})}
                    placeholder="e.g. John Doe"
                  />
               </div>
               <div>
                  <label className="block text-[10px] font-black uppercase text-gray-400 mb-2 tracking-widest">Email Address</label>
                  <input 
                    required 
                    type="email"
                    className="w-full border border-gray-200 rounded-xl p-3.5 outline-none focus:ring-2 focus:ring-purple-600/10 focus:border-purple-600 transition-all text-sm font-medium placeholder:text-gray-300" 
                    value={newAdmin.email}
                    onChange={e => setNewAdmin({...newAdmin, email: e.target.value})}
                    placeholder="admin@thrift.co"
                  />
               </div>
               <div>
                  <label className="block text-[10px] font-black uppercase text-gray-400 mb-2 tracking-widest">Password</label>
                  <input 
                    required 
                    type="password"
                    className="w-full border border-gray-200 rounded-xl p-3.5 outline-none focus:ring-2 focus:ring-purple-600/10 focus:border-purple-600 transition-all text-sm font-medium placeholder:text-gray-300" 
                    value={newAdmin.password}
                    onChange={e => setNewAdmin({...newAdmin, password: e.target.value})}
                    placeholder="••••••••"
                  />
               </div>
               
               <div className="flex gap-4 pt-4">
                <button 
                  type="button" 
                  onClick={() => setShowAdminModal(false)}
                  className="flex-1 py-4 border border-gray-200 rounded-xl font-bold text-xs uppercase tracking-widest text-gray-500 hover:bg-gray-50 hover:text-gray-900 transition"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  disabled={isAdminCreating}
                  className="flex-1 py-4 bg-purple-600 text-white rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-purple-700 transition shadow-xl shadow-purple-600/20 disabled:opacity-50"
                >
                  {isAdminCreating ? 'Creating...' : 'Grant Access'}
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
