
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchMyOrders } from '../services/api';
import { Order } from '../types';
import { Package, ChevronDown, ChevronUp, MapPin, CreditCard, Clock, Truck, ExternalLink, Circle } from 'lucide-react';

const OrderHistory = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = async () => {
    try {
      const data = await fetchMyOrders();
      setOrders(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const toggleOrder = (orderId: string) => {
    setExpandedOrderId(prev => prev === orderId ? null : orderId);
  };

  const getStatusStyles = (status: string) => {
    switch(status) {
      case 'PLACED': 
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'SHIPPED': 
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'DELIVERED': 
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      default: 
        return 'bg-gray-50 text-gray-700 border-gray-200';
    }
  };

  if (loading) return (
    <div className="flex flex-col items-center justify-center min-h-[60vh]">
      <div className="animate-spin rounded-full h-10 w-10 border-4 border-gray-200 border-t-accent mb-4"></div>
      <p className="text-gray-500 font-medium">Retrieving your orders...</p>
    </div>
  );

  if (orders.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center">
        <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-gray-900 mb-2">No orders yet</h2>
        <p className="text-gray-600 mb-8">Looks like you haven't placed any orders yet.</p>
        <Link to="/" className="inline-block bg-primary text-white px-8 py-4 rounded-2xl font-bold hover:bg-gray-800 transition shadow-lg">
          Start Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-black flex items-center gap-3 tracking-tight">
          <Clock className="w-8 h-8 text-primary" /> My Orders
        </h1>
        <span className="text-sm font-bold text-gray-400 bg-gray-100 px-3 py-1 rounded-full">
          {orders.length} Total
        </span>
      </div>

      <div className="space-y-6">
        {orders.map((order) => (
          <div key={order._id} className="bg-white rounded-3xl shadow-sm border border-gray-200 overflow-hidden transition-all hover:shadow-md">
            {/* Order Summary Header (Clickable) */}
            <div 
              className="p-6 cursor-pointer hover:bg-gray-50 transition flex flex-col md:flex-row md:items-center justify-between gap-6"
              onClick={() => toggleOrder(order._id)}
            >
              <div className="flex-1">
                <div className="flex flex-wrap items-center gap-3 mb-2">
                  <span className="font-mono text-xs font-bold text-gray-400 uppercase tracking-widest">#{order._id.slice(-8)}</span>
                  <span className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider border ${getStatusStyles(order.orderStatus)}`}>
                    <Circle className="w-2 h-2 fill-current" />
                    {order.orderStatus}
                  </span>
                </div>
                <div className="text-sm text-gray-500 font-medium">
                  Ordered on {new Date(order.createdAt).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' })}
                </div>
              </div>

              <div className="flex items-center justify-between md:justify-end gap-8 w-full md:w-auto">
                <div className="text-right">
                  <p className="font-black text-xl text-gray-900 tracking-tight">₹{order.totalAmount.toLocaleString()}</p>
                  <p className="text-[10px] font-bold text-gray-400 uppercase">{order.items.length} items</p>
                </div>
                <div className="text-gray-400 bg-gray-50 p-2 rounded-xl border border-gray-100">
                  {expandedOrderId === order._id ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                </div>
              </div>
            </div>

            {/* Expanded Details */}
            {expandedOrderId === order._id && (
              <div className="border-t border-gray-100 bg-gray-50/50 p-8 animate-in slide-in-from-top-2 duration-300">
                
                {/* Shipment Tracking Banner */}
                {order.trackingId && (order.orderStatus === 'SHIPPED' || order.orderStatus === 'DELIVERED') && (
                  <div className="mb-8 bg-white border border-blue-100 p-5 rounded-2xl flex items-center justify-between gap-4 shadow-sm">
                    <div className="flex items-start gap-4">
                      <div className="p-3 bg-blue-50 rounded-xl">
                        <Truck className="w-6 h-6 text-blue-600" />
                      </div>
                      <div>
                        <h4 className="font-bold text-gray-900 text-sm">Shipment Tracking</h4>
                        <p className="text-xs text-gray-500 mt-0.5">Your package is on its way via our priority carrier.</p>
                      </div>
                    </div>
                    <a 
                      href={`https://www.google.com/search?q=track+package+${order.trackingId}`} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="px-4 py-2 bg-blue-600 text-white rounded-xl text-xs font-bold hover:bg-blue-700 transition flex items-center gap-2"
                    >
                      Track Now <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
                  {/* Shipping Address */}
                  <div>
                    <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-3 flex items-center gap-2">
                      <MapPin className="w-3 h-3" /> Delivery Address
                    </h3>
                    <div className="text-sm text-gray-700 bg-white p-5 rounded-2xl border border-gray-200 shadow-sm leading-relaxed">
                      <p className="font-bold text-gray-900 mb-1">{order.shippingAddress.name}</p>
                      <p>{order.shippingAddress.addressLine}</p>
                      <p>{order.shippingAddress.city}, {order.shippingAddress.state} - {order.shippingAddress.pincode}</p>
                      
                      <div className="mt-4 pt-4 border-t border-gray-50 space-y-2">
                        <div className="flex items-center gap-2 text-gray-400">
                          <span className="text-[10px] font-bold uppercase">Contact:</span>
                          <span className="font-mono">{order.shippingAddress.phone}</span>
                        </div>
                        
                        {order.trackingId && (
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-bold uppercase text-gray-400">Tracking ID:</span>
                            <a 
                              href={`https://www.google.com/search?q=track+package+${order.trackingId}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="font-mono text-xs text-blue-600 font-bold hover:underline flex items-center gap-1"
                            >
                              {order.trackingId} <ExternalLink className="w-3 h-3" />
                            </a>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Payment Info */}
                  <div>
                    <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-3 flex items-center gap-2">
                      <CreditCard className="w-3 h-3" /> Payment Summary
                    </h3>
                    <div className="text-sm text-gray-700 bg-white p-5 rounded-2xl border border-gray-200 shadow-sm space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-gray-400 font-medium">Method</span>
                        <span className="font-bold text-gray-900">{order.paymentDetails?.paymentMethod}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-gray-400 font-medium">Payment Status</span>
                        <span className="px-2 py-0.5 rounded-lg bg-emerald-50 text-emerald-700 text-[10px] font-black uppercase tracking-wider border border-emerald-100">
                          {order.paymentDetails?.status}
                        </span>
                      </div>
                      <div className="flex justify-between items-center pt-2 border-t border-gray-50">
                         <span className="text-gray-400 font-medium">Ref ID</span>
                         <span className="font-mono text-[10px] text-gray-500 bg-gray-50 px-2 py-1 rounded select-all">{order.paymentDetails?.razorpayOrderId}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Items List */}
                <div>
                  <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-4">Package Contents</h3>
                  <div className="space-y-3">
                    {order.items.map((item, idx) => (
                      <div key={idx} className="flex items-center gap-4 bg-white p-4 rounded-2xl border border-gray-100 shadow-sm group">
                        <div className="h-20 w-16 bg-gray-100 rounded-xl overflow-hidden flex-shrink-0 border border-gray-100">
                           <img src={item.image || "https://images.unsplash.com/photo-1550614000-4b95d415d86c?auto=format&fit=crop&w=1200&q=80"} alt={item.name} className="h-full w-full object-cover group-hover:scale-110 transition duration-500" />
                        </div>
                        <div className="flex-1">
                          <p className="font-bold text-gray-900 text-sm mb-1">{item.name}</p>
                          <div className="flex items-center gap-3">
                            <span className="text-[10px] font-bold text-gray-400 px-1.5 py-0.5 bg-gray-50 rounded border border-gray-100 uppercase">Size: {item.size}</span>
                            <span className="text-[10px] font-bold text-gray-400 px-1.5 py-0.5 bg-gray-50 rounded border border-gray-100 uppercase">Qty: {item.quantity}</span>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-black text-gray-900 text-sm">₹{(item.price * item.quantity).toLocaleString()}</p>
                          <p className="text-[10px] text-gray-400 font-bold">₹{item.price.toLocaleString()} ea</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default OrderHistory;
