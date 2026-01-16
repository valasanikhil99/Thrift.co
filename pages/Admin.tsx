
import React, { useEffect, useState } from 'react';
import { fetchAllOrders, updateOrderStatus, fetchProducts, adminSaveProduct, adminDeleteProduct, fetchCategories, fetchAllUsers } from '../services/api';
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
  CheckCircle,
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
  Image as ImageIcon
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
      category: categories[0]?.name || '',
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
      setProducts(updatedProds);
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

  // --- Order Handlers ---
  const handleStatusUpdate = async (id: string, status: string, e: React.ChangeEvent<HTMLSelectElement>) => {
    e.stopPropagation();
    setUpdatingId(id);
    try {
      await updateOrderStatus(id, status);
      const data = await fetchAllOrders();
      setOrders(data);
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
      // Logic: If updating tracking, usually we want to move to SHIPPED if it's still PLACED
      const newStatus = currentStatus === 'PLACED' ? 'SHIPPED' : currentStatus;
      await updateOrderStatus(id, newStatus, tId);
      const data = await fetchAllOrders();
      setOrders(data);
      alert('Tracking ID successfully updated.');
    } catch (err) {
      alert('Update failed');
    } finally {
      setUpdatingId(null);
    }
  };

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'PLACED': return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'SHIPPED': return 'bg-sky-100 text-sky-800 border-sky-200';
      case 'DELIVERED': return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      default: return 'bg-slate-100 text-slate-800 border-slate-200';
    }
  };

  // --- View Components ---

  const Sidebar = () => (
    <aside className="w-64 bg-slate-900 min-h-screen text-slate-300 flex flex-col sticky top-0">
      <div className="p-6 border-b border-slate-800">
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          <Package className="text-accent" /> LuxePanel
        </h2>
      </div>
      <nav className="flex-1 p-4 space-y-1">
        {[
          { id: 'overview', icon: LayoutDashboard, label: 'Dashboard' },
          { id: 'products', icon: ShoppingBag, label: 'Products' },
          { id: 'orders', icon: Clock, label: 'Orders' },
          { id: 'users', icon: Users, label: 'Users' },
          { id: 'categories', icon: Tag, label: 'Categories' },
          { id: 'settings', icon: Settings, label: 'Settings' }
        ].map(item => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id as AdminTab)}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
              activeTab === item.id ? 'bg-accent text-primary shadow-lg shadow-accent/20' : 'hover:bg-slate-800'
            }`}
          >
            <item.icon className="w-4 h-4" /> {item.label}
          </button>
        ))}
      </nav>
    </aside>
  );

  const Header = () => (
    <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-center lg:justify-between px-8 sticky top-0 z-30">
      <h1 className="text-lg font-bold capitalize text-slate-800 hidden lg:block">{activeTab}</h1>
      <div className="flex items-center gap-4">
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input 
            type="text" 
            placeholder="Search commands..." 
            className="pl-10 pr-4 py-2 bg-slate-100 border-none rounded-full text-xs focus:ring-2 focus:ring-accent outline-none w-64"
          />
        </div>
        <div className="w-8 h-8 rounded-full bg-slate-200 overflow-hidden flex items-center justify-center">
            <Shield className="w-4 h-4 text-slate-500" />
        </div>
      </div>
    </header>
  );

  const OverviewTab = () => (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: 'Total Revenue', value: '₹12,45,000', icon: DollarSign, trend: '+12%', color: 'text-emerald-600' },
          { label: 'Total Orders', value: orders.length, icon: ShoppingBag, trend: '+5%', color: 'text-sky-600' },
          { label: 'Registered Users', value: users.length, icon: Users, trend: '+18%', color: 'text-purple-600' },
          { label: 'Stock Health', value: '94%', icon: TrendingUp, trend: 'Stable', color: 'text-amber-600' }
        ].map((stat, i) => (
          <div key={i} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition">
            <div className="flex justify-between items-start mb-4">
              <div className={`p-3 rounded-xl bg-slate-50 ${stat.color}`}>
                <stat.icon className="w-6 h-6" />
              </div>
              <span className={`text-xs font-bold px-2 py-1 rounded-full ${stat.trend.startsWith('+') ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-50 text-slate-600'}`}>
                {stat.trend}
              </span>
            </div>
            <p className="text-sm font-medium text-slate-500">{stat.label}</p>
            <h3 className="text-2xl font-bold text-slate-900 mt-1">{stat.value}</h3>
          </div>
        ))}
      </div>
    </div>
  );

  const UsersTab = () => (
    <div className="animate-in fade-in slide-in-from-bottom-2 duration-500">
       <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">User Management</h2>
          <p className="text-sm text-slate-500">View all registered collectors</p>
        </div>
      </div>
      
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
        <table className="w-full text-left">
          <thead className="bg-slate-50 border-b border-slate-100">
            <tr>
              <th className="p-6 text-[10px] font-black uppercase text-slate-400 tracking-widest">Identity</th>
              <th className="p-6 text-[10px] font-black uppercase text-slate-400 tracking-widest">Email</th>
              <th className="p-6 text-[10px] font-black uppercase text-slate-400 tracking-widest">Role</th>
              <th className="p-6 text-[10px] font-black uppercase text-slate-400 tracking-widest">ID</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {users.map(user => (
              <tr key={user._id} className="hover:bg-slate-50 transition">
                <td className="p-6">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center">
                        <UserIcon className="w-4 h-4 text-slate-400" />
                    </div>
                    <span className="font-bold text-slate-900 text-sm">{user.name}</span>
                  </div>
                </td>
                <td className="p-6 text-sm text-slate-600 font-medium">
                  {user.email}
                </td>
                <td className="p-6">
                   <span className={`px-2 py-1 rounded-md text-[10px] font-black uppercase tracking-wider border ${user.role === 'ADMIN' ? 'bg-purple-50 text-purple-700 border-purple-200' : 'bg-slate-50 text-slate-600 border-slate-200'}`}>
                     {user.role}
                   </span>
                </td>
                <td className="p-6 text-xs font-mono text-slate-400">
                  {user._id}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  const ProductsTab = () => (
    <div className="animate-in fade-in slide-in-from-bottom-2 duration-500">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Catalog Manager</h2>
          <p className="text-sm text-slate-500">View and update your product inventory</p>
        </div>
        <button 
          onClick={() => handleOpenProductModal()}
          className="bg-primary text-white px-6 py-3 rounded-xl font-bold text-sm hover:bg-slate-800 transition flex items-center gap-2 shadow-xl shadow-primary/10"
        >
          <Plus className="w-4 h-4" /> Add New Product
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-slate-50 border-b border-slate-100">
            <tr>
              <th className="px-6 py-4 text-[10px] font-black uppercase text-slate-400 tracking-widest">Product</th>
              <th className="px-6 py-4 text-[10px] font-black uppercase text-slate-400 tracking-widest">Category</th>
              <th className="px-6 py-4 text-[10px] font-black uppercase text-slate-400 tracking-widest">Pricing</th>
              <th className="px-6 py-4 text-[10px] font-black uppercase text-slate-400 tracking-widest">Stock</th>
              <th className="px-6 py-4 text-[10px] font-black uppercase text-slate-400 tracking-widest">Status</th>
              <th className="px-6 py-4 text-right"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {products.map(p => (
              <tr key={p._id} className="hover:bg-slate-50 transition group">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-4">
                    <img src={p.images[0]} className="w-12 h-14 object-cover rounded-lg border border-slate-200" />
                    <div>
                      <p className="font-bold text-slate-900 text-sm">{p.name}</p>
                      <p className="text-[10px] font-mono text-slate-400">ID: {p._id}</p>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4">
                   <span className="text-xs bg-slate-100 px-2 py-1 rounded-md text-slate-600 font-medium">{p.category}</span>
                </td>
                <td className="px-6 py-4">
                  <p className="font-bold text-slate-900 text-sm">₹{p.price.toLocaleString()}</p>
                  {p.discountPrice && <p className="text-[10px] text-emerald-600 font-bold">Offer: ₹{p.discountPrice}</p>}
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full ${p.stock < 10 ? 'bg-amber-500 animate-pulse' : 'bg-emerald-500'}`}></span>
                    <span className="text-sm font-medium text-slate-700">{p.stock} Units</span>
                  </div>
                </td>
                <td className="px-6 py-4">
                   <span className="px-2 py-1 rounded text-[10px] font-bold border border-slate-200 bg-white uppercase text-slate-500">
                     {p.status}
                   </span>
                </td>
                <td className="px-6 py-4 text-right">
                  <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition">
                    <button 
                      onClick={() => handleOpenProductModal(p)}
                      className="p-2 text-slate-400 hover:text-sky-600 hover:bg-sky-50 rounded-lg transition"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button 
                      onClick={() => handleDeleteProduct(p._id)}
                      className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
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
    <div className="animate-in fade-in slide-in-from-bottom-2 duration-500">
       <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Order Management</h2>
          <p className="text-sm text-slate-500">Manage fulfillment and track logistics</p>
        </div>
      </div>
      
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
        <table className="w-full text-left">
          <thead className="bg-slate-50 border-b border-slate-100">
            <tr>
              <th className="p-6 text-[10px] font-black uppercase text-slate-400 tracking-widest">Order / Date</th>
              <th className="p-6 text-[10px] font-black uppercase text-slate-400 tracking-widest">Customer</th>
              <th className="p-6 text-[10px] font-black uppercase text-slate-400 tracking-widest text-right">Total</th>
              <th className="p-6 text-[10px] font-black uppercase text-slate-400 tracking-widest">Status</th>
              <th className="p-6 text-[10px] font-black uppercase text-slate-400 tracking-widest">Update State</th>
              <th className="p-6"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {orders.length === 0 ? (
              <tr><td colSpan={6} className="p-20 text-center text-slate-400">No orders placed yet.</td></tr>
            ) : orders.map(order => (
              <React.Fragment key={order._id}>
                <tr 
                  className={`hover:bg-slate-50 transition cursor-pointer ${expandedOrderId === order._id ? 'bg-slate-50' : ''}`}
                  onClick={() => setExpandedOrderId(expandedOrderId === order._id ? null : order._id)}
                >
                  <td className="p-6">
                    <p className="font-mono font-bold text-slate-900 text-sm">#{order._id.slice(-6)}</p>
                    <p className="text-[10px] text-slate-400 mt-0.5">{new Date(order.createdAt).toLocaleDateString()}</p>
                  </td>
                  <td className="p-6">
                    <p className="text-sm font-bold text-slate-800">{order.userName}</p>
                    <p className="text-xs text-slate-400">{order.userEmail}</p>
                  </td>
                  <td className="p-6 text-right font-black text-slate-900">₹{order.totalAmount.toLocaleString()}</td>
                  <td className="p-6">
                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider border ${getStatusColor(order.orderStatus)}`}>
                      {order.orderStatus}
                    </span>
                  </td>
                  <td className="p-6" onClick={e => e.stopPropagation()}>
                    <div className="flex items-center gap-2">
                      <select 
                        disabled={updatingId === order._id}
                        value={order.orderStatus}
                        onChange={(e) => handleStatusUpdate(order._id, e.target.value, e)}
                        className="text-xs border border-slate-200 rounded-lg p-2 bg-white outline-none focus:ring-2 focus:ring-accent"
                      >
                        <option value="PLACED">Placed</option>
                        <option value="SHIPPED">Shipped</option>
                        <option value="DELIVERED">Delivered</option>
                      </select>
                      {updatingId === order._id && <div className="animate-spin rounded-full h-4 w-4 border-2 border-slate-300 border-t-accent"></div>}
                    </div>
                  </td>
                  <td className="p-6 text-slate-300">
                    {expandedOrderId === order._id ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </td>
                </tr>
                {expandedOrderId === order._id && (
                  <tr className="bg-slate-50/50">
                    <td colSpan={6} className="p-8">
                       <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                          
                          {/* Shipping Destination */}
                          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
                            <h4 className="text-[10px] font-black uppercase text-slate-400 tracking-widest flex items-center gap-2">
                              <MapPin className="w-3 h-3" /> Shipping Destination
                            </h4>
                            <div className="space-y-2">
                              <p className="text-sm font-bold text-slate-900">{order.shippingAddress.name}</p>
                              <div className="text-sm text-slate-600 leading-relaxed">
                                <p>{order.shippingAddress.addressLine}</p>
                                <p>{order.shippingAddress.city}, {order.shippingAddress.state} - {order.shippingAddress.pincode}</p>
                              </div>
                              <div className="pt-2 flex items-center gap-2 text-xs text-slate-500">
                                <Phone className="w-3 h-3" />
                                <span className="font-mono">{order.shippingAddress.phone}</span>
                              </div>
                            </div>
                            
                            <div className="pt-4 border-t border-slate-50">
                              <label className="block text-[10px] font-black uppercase text-slate-400 tracking-widest mb-3">Shipment Tracking (AWB)</label>
                              <div className="flex gap-2">
                                <div className="relative flex-1">
                                  <Truck className="absolute left-3 top-1/2 -translate-y-1/2 w-3 h-3 text-slate-300" />
                                  <input 
                                    type="text" 
                                    placeholder="Enter AWB Number" 
                                    className="w-full pl-8 pr-3 py-2.5 text-xs border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-accent font-mono"
                                    value={trackingInputs[order._id] || ''}
                                    onChange={(e) => setTrackingInputs({ ...trackingInputs, [order._id]: e.target.value })}
                                  />
                                </div>
                                <button 
                                  disabled={updatingId === order._id}
                                  onClick={() => handleTrackingUpdate(order._id, order.orderStatus)}
                                  className="bg-primary text-white px-4 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-wider hover:bg-slate-800 transition shadow-lg shadow-primary/10 disabled:opacity-50"
                                >
                                  {updatingId === order._id ? '...' : 'Save'}
                                </button>
                              </div>
                              {order.trackingId && (
                                <div className="mt-3 p-2.5 bg-sky-50 rounded-xl border border-sky-100 flex items-center justify-between">
                                  <div className="flex items-center gap-2">
                                    <ClipboardCheck className="w-3 h-3 text-sky-500" />
                                    <span className="text-[10px] font-mono text-sky-700 font-bold">{order.trackingId}</span>
                                  </div>
                                  <span className="text-[8px] font-black text-sky-400 uppercase tracking-tighter">Verified AWB</span>
                                </div>
                              )}
                            </div>
                          </div>

                          {/* Payment Identifiers */}
                          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
                            <h4 className="text-[10px] font-black uppercase text-slate-400 tracking-widest flex items-center gap-2">
                              <CreditCard className="w-3 h-3" /> Payment Details
                            </h4>
                            <div className="space-y-4">
                              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                                <p className="text-[10px] font-black text-slate-400 uppercase mb-1">Method</p>
                                <p className="text-sm font-bold text-slate-900 uppercase tracking-tight">{order.paymentDetails?.paymentMethod || 'Razorpay'}</p>
                              </div>
                              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 overflow-hidden">
                                <div className="flex justify-between items-center mb-1">
                                  <p className="text-[10px] font-black text-slate-400 uppercase">Razorpay Order ID</p>
                                  <Hash className="w-3 h-3 text-slate-300" />
                                </div>
                                <p className="text-[11px] font-mono text-slate-600 break-all bg-white px-2 py-1.5 rounded border border-slate-200 select-all">
                                  {order.paymentDetails?.razorpayOrderId}
                                </p>
                              </div>
                              <div className="flex justify-between items-center pt-2 px-1">
                                <span className="text-xs text-slate-400">Transaction Status</span>
                                <span className="px-2 py-0.5 rounded-lg bg-emerald-50 text-emerald-700 text-[10px] font-black uppercase tracking-wider border border-emerald-100">
                                  {order.paymentDetails?.status || 'PAID'}
                                </span>
                              </div>
                            </div>
                          </div>

                          {/* Itemized Contents */}
                          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
                             <h4 className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-4 flex items-center gap-2">
                               <ShoppingBag className="w-3 h-3" /> Order Contents
                             </h4>
                             <div className="flex-1 space-y-3 overflow-y-auto max-h-[300px] pr-2 custom-scrollbar">
                               {order.items.map((item, idx) => (
                                 <div key={idx} className="flex items-center gap-4 bg-slate-50/50 p-3 rounded-xl border border-slate-100 group transition hover:border-slate-200">
                                   <div className="relative h-14 w-10 bg-white rounded border border-slate-200 overflow-hidden flex-shrink-0">
                                     <img src={item.image} className="h-full w-full object-cover" alt={item.name} />
                                   </div>
                                   <div className="flex-1 min-w-0">
                                     <p className="font-bold text-slate-900 text-xs truncate">{item.name}</p>
                                     <div className="flex items-center gap-2 mt-1">
                                       <span className="text-[10px] font-black text-slate-400 uppercase bg-white px-1.5 py-0.5 rounded border border-slate-200">Size: {item.size}</span>
                                       <span className="text-[10px] font-black text-slate-400 uppercase bg-white px-1.5 py-0.5 rounded border border-slate-200">Qty: {item.quantity}</span>
                                     </div>
                                   </div>
                                   <div className="text-right">
                                     <p className="font-black text-slate-900 text-[11px]">₹{(item.price * item.quantity).toLocaleString()}</p>
                                   </div>
                                 </div>
                               ))}
                             </div>
                             
                             <div className="pt-6 border-t border-slate-100 mt-4">
                               <div className="flex justify-between items-center font-black text-slate-900 text-sm">
                                 <span className="text-[10px] uppercase text-slate-400 tracking-widest">Total Settle</span>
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
    <div className="flex flex-col items-center justify-center min-h-screen bg-slate-50">
      <div className="animate-spin rounded-full h-12 w-12 border-4 border-slate-200 border-t-accent mb-4"></div>
      <p className="text-slate-500 font-bold text-sm tracking-widest uppercase">Initializing Command Center</p>
    </div>
  );

  return (
    <div className="flex bg-slate-50 min-h-screen">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Header />
        <main className="p-8">
          {activeTab === 'overview' && <OverviewTab />}
          {activeTab === 'products' && <ProductsTab />}
          {activeTab === 'orders' && <OrdersTab />}
          {activeTab === 'users' && <UsersTab />}
          {['categories', 'settings'].includes(activeTab) && (
            <div className="p-20 text-center bg-white rounded-3xl border border-slate-200">
              <AlertCircle className="w-12 h-12 text-slate-200 mx-auto mb-4" />
              <h3 className="text-slate-900 font-bold mb-1">Module Coming Soon</h3>
              <p className="text-slate-400 text-sm">We are currently integrating the {activeTab} management suite.</p>
            </div>
          )}
        </main>
      </div>

      {/* Product Modal */}
      {showProductModal && editingProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="px-8 py-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <h2 className="text-xl font-bold text-slate-900">{editingProduct._id ? 'Edit Product' : 'Add New Product'}</h2>
              <button onClick={() => setShowProductModal(false)} className="p-2 hover:bg-slate-200 rounded-full transition"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleSaveProduct} className="p-8 space-y-6 max-h-[80vh] overflow-y-auto">
              <div className="grid grid-cols-2 gap-6">
                
                {/* Product Title */}
                <div className="col-span-2">
                  <label className="block text-[10px] font-black uppercase text-slate-400 mb-2">Product Title</label>
                  <input 
                    required 
                    className="w-full border border-slate-200 rounded-xl p-3 outline-none focus:ring-2 focus:ring-accent" 
                    value={editingProduct.name}
                    onChange={e => setEditingProduct({...editingProduct, name: e.target.value})}
                    placeholder="e.g. Vintage Nike Windbreaker"
                  />
                </div>

                {/* Image URL Input with Preview */}
                <div className="col-span-2">
                  <label className="block text-[10px] font-black uppercase text-slate-400 mb-2 flex items-center gap-2">
                    <ImageIcon className="w-3 h-3" /> Main Image URL
                  </label>
                  <div className="flex gap-4 items-start">
                    <input 
                      required 
                      className="flex-1 border border-slate-200 rounded-xl p-3 outline-none focus:ring-2 focus:ring-accent" 
                      value={editingProduct.images?.[0] || ''}
                      onChange={e => {
                          const newImages = [...(editingProduct.images || [])];
                          newImages[0] = e.target.value;
                          setEditingProduct({...editingProduct, images: newImages});
                      }}
                      placeholder="https://images.unsplash.com/..."
                    />
                    <div className="w-12 h-12 rounded-lg bg-slate-100 border border-slate-200 overflow-hidden flex-shrink-0">
                        {editingProduct.images?.[0] ? (
                            <img src={editingProduct.images[0]} alt="Preview" className="w-full h-full object-cover" />
                        ) : (
                            <div className="w-full h-full flex items-center justify-center text-slate-300">
                                <ImageIcon className="w-5 h-5" />
                            </div>
                        )}
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-black uppercase text-slate-400 mb-2">Base Price (INR)</label>
                  <input 
                    required type="number" 
                    className="w-full border border-slate-200 rounded-xl p-3 outline-none focus:ring-2 focus:ring-accent" 
                    value={editingProduct.price}
                    onChange={e => setEditingProduct({...editingProduct, price: Number(e.target.value)})}
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black uppercase text-slate-400 mb-2">Category</label>
                  <select 
                    className="w-full border border-slate-200 rounded-xl p-3 outline-none focus:ring-2 focus:ring-accent bg-white"
                    value={editingProduct.category}
                    onChange={e => setEditingProduct({...editingProduct, category: e.target.value})}
                  >
                    {categories.map(c => <option key={c._id} value={c.name}>{c.name}</option>)}
                    <option value="Jackets">Jackets</option>
                    <option value="Tees">Tees</option>
                    <option value="Bottoms">Bottoms</option>
                    <option value="Accessories">Accessories</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-black uppercase text-slate-400 mb-2">Initial Stock</label>
                  <input 
                    required type="number" 
                    className="w-full border border-slate-200 rounded-xl p-3 outline-none focus:ring-2 focus:ring-accent" 
                    value={editingProduct.stock}
                    onChange={e => setEditingProduct({...editingProduct, stock: Number(e.target.value)})}
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black uppercase text-slate-400 mb-2">Listing Status</label>
                  <select 
                    className="w-full border border-slate-200 rounded-xl p-3 outline-none focus:ring-2 focus:ring-accent bg-white"
                    value={editingProduct.status}
                    onChange={e => setEditingProduct({...editingProduct, status: e.target.value as any})}
                  >
                    <option value="ACTIVE">Active</option>
                    <option value="DRAFT">Draft</option>
                    <option value="ARCHIVED">Archived</option>
                  </select>
                </div>
              </div>
              <div>
                <div className="flex justify-between items-end mb-2">
                  <label className="block text-[10px] font-black uppercase text-slate-400">Description</label>
                  <button
                    type="button"
                    onClick={handleAIGenerateDescription}
                    disabled={isGeneratingAI}
                    className="text-[10px] font-black uppercase text-primary bg-accent/10 hover:bg-accent/20 px-2 py-1 rounded-md flex items-center gap-1 transition-colors disabled:opacity-50"
                  >
                    {isGeneratingAI ? 'Generating...' : <><Sparkles className="w-3 h-3" /> Auto-Generate with AI</>}
                  </button>
                </div>
                <textarea 
                  rows={3}
                  className="w-full border border-slate-200 rounded-xl p-3 outline-none focus:ring-2 focus:ring-accent resize-none placeholder:text-slate-300" 
                  value={editingProduct.description}
                  onChange={e => setEditingProduct({...editingProduct, description: e.target.value})}
                  placeholder="Enter detailed product information..."
                />
              </div>
              <div className="flex gap-4">
                <button 
                  type="button" 
                  onClick={() => setShowProductModal(false)}
                  className="flex-1 py-4 border border-slate-200 rounded-2xl font-bold text-slate-600 hover:bg-slate-50 transition"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  disabled={isSaving}
                  className="flex-1 py-4 bg-primary text-white rounded-2xl font-bold hover:bg-slate-800 transition shadow-xl shadow-primary/20 disabled:opacity-50"
                >
                  {isSaving ? 'Synchronizing...' : 'Commit Changes'}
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
    