import React, { useEffect, useState, useMemo } from "react";
import axios from "axios";
import { motion } from "framer-motion";
import { Marker, Polyline, Popup } from "react-leaflet";
import L from "leaflet";
import MapView from "../components/MapView.jsx";
import DeliveryTracker from "../components/DeliveryTracker.jsx";
import StatsCard from "../components/StatsCard.jsx";
import PaymentModal from "../components/PaymentModal.jsx";
import ToastContainer from "../components/ToastContainer.jsx";
import { useToast } from "../hooks/useToast.js";
import { useAuth } from "../state/AuthContext.jsx";

const redIcon = new L.Icon({
  iconUrl: "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
  shadowSize: [41, 41]
});

const greenIcon = new L.Icon({
  ...redIcon.options,
  iconUrl: "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png"
});

const blueIcon = new L.Icon({
  ...redIcon.options,
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png"
});

const PartnerDashboard = () => {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [allOrders, setAllOrders] = useState([]);
  const [availableOrdersList, setAvailableOrdersList] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [partnerLocation, setPartnerLocation] = useState(null);
  const [routeCoords, setRouteCoords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusLoading, setStatusLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("dashboard");
  const [orderFilter, setOrderFilter] = useState("all");
  const [partnerData, setPartnerData] = useState(null);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [orderToDeliver, setOrderToDeliver] = useState(null);
  const { toasts, removeToast, success, error } = useToast();

  const loadOrders = async () => {
    if (!user) {
      setOrders([]);
      setAllOrders([]);
      setSelectedOrder(null);
      return;
    }
    
    try {
      setLoading(true);
      const [assignedRes, allRes, userRes] = await Promise.all([
        axios.get("/api/delivery/assigned"),
        axios.get("/api/orders"),
        axios.get("/api/users/me") // Fetch updated user data including earnings
      ]);
      
      // Active assigned orders (not delivered)
      setOrders(assignedRes.data || []);
      
      // All orders assigned to this partner (including delivered ones for history)
      const myOrders = (allRes.data || []).filter(
        (o) => {
          // Handle both populated and non-populated deliveryPartner
          const partnerId = o.deliveryPartner?._id || o.deliveryPartner;
          if (!partnerId) return false;
          
          // Compare with user ID (handle both string and ObjectId)
          const partnerIdStr = partnerId.toString();
          const userIdStr = user._id.toString();
          
          return partnerIdStr === userIdStr;
        }
      );
      
      // Sort by date (newest first)
      myOrders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      setAllOrders(myOrders);
      setPartnerData(userRes.data); // Store partner data with earnings
      
      // Set selected order if none selected and there are active orders
      if (!selectedOrder && assignedRes.data?.length) {
        setSelectedOrder(assignedRes.data[0]);
      }
    } catch (e) {
      console.error("Load orders error", e);
      setOrders([]);
      setAllOrders([]);
      error("Failed to load orders. Please refresh the page.");
    } finally {
      setLoading(false);
    }
  };

  // Reset all state when user changes
  useEffect(() => {
    if (!user) {
      setOrders([]);
      setAllOrders([]);
      setSelectedOrder(null);
      setPartnerLocation(null);
      setRouteCoords([]);
      return;
    }
    
    loadOrders();
    loadAvailableOrders();
    const interval = setInterval(() => {
      loadOrders();
      loadAvailableOrders();
    }, 10000);
    return () => clearInterval(interval);
  }, [user?._id]); // Only depend on user ID

  useEffect(() => {
    if (!user) return;
    
    let watchId;
    if (navigator.geolocation) {
      watchId = navigator.geolocation.watchPosition(
        async (pos) => {
          const loc = { lat: pos.coords.latitude, lng: pos.coords.longitude };
          setPartnerLocation(loc);
          try {
            await axios.put("/api/users/location", loc);
          } catch (e) {
            console.error("Failed to update location", e);
          }
        },
        (err) => console.error("Geolocation error", err),
        { enableHighAccuracy: true, maximumAge: 5000, timeout: 10000 }
      );
    }
    return () => {
      if (watchId && navigator.geolocation) {
        navigator.geolocation.clearWatch(watchId);
      }
    };
  }, []);

  useEffect(() => {
    const fetchRoute = async () => {
      if (!selectedOrder || !partnerLocation) return;
      try {
        const s = selectedOrder.store;
        const c = selectedOrder.customerLocation;
        const url = `https://router.project-osrm.org/route/v1/driving/${partnerLocation.lng},${partnerLocation.lat};${s.coordinates.lng},${s.coordinates.lat};${c.lng},${c.lat}?overview=full&geometries=geojson`;
        const res = await axios.get(url);
        const coords = res.data.routes[0].geometry.coordinates.map(([lng, lat]) => ({ lat, lng }));
        setRouteCoords(coords);
      } catch (e) {
        console.error("OSRM route error", e);
      }
    };
    fetchRoute();
  }, [selectedOrder, partnerLocation]);

  const stats = useMemo(() => {
    const total = allOrders.length;
    const active = orders.length;
    const completed = partnerData?.deliveriesCompleted !== undefined && partnerData?.deliveriesCompleted !== null
      ? partnerData.deliveriesCompleted
      : allOrders.filter((o) => o.status === "delivered").length;
    const pending = availableOrdersList.length; // Available pending orders (not assigned to anyone)
    // Use earnings from backend (stored in user model) or calculate from orders as fallback
    const earnings = (partnerData?.earnings !== undefined && partnerData?.earnings !== null) 
      ? partnerData.earnings 
      : allOrders
          .filter((o) => o.status === "delivered")
          .reduce((sum, o) => sum + (o.items.reduce((s, i) => s + (i.price || 0) * i.quantity, 0) * 0.15), 0);
    
    // Calculate average rating from reviews
    const reviewedOrders = allOrders.filter((o) => o.status === "delivered" && o.review?.rating);
    const avgRating = reviewedOrders.length > 0
      ? reviewedOrders.reduce((sum, o) => sum + (o.review?.rating || 0), 0) / reviewedOrders.length
      : 0;
    
    return { total, active, completed, pending, earnings, avgRating };
  }, [orders, allOrders, partnerData, availableOrdersList]);

  const nextStatus = (status) => {
    const flow = ["accepted", "picked", "out_for_delivery", "delivered"];
    const idx = flow.indexOf(status);
    if (idx === -1 || idx === flow.length - 1) return null;
    return flow[idx + 1];
  };

  const handleAdvanceStatus = async () => {
    if (!selectedOrder) return;
    const ns = nextStatus(selectedOrder.status);
    if (!ns) return;

    // If next status is "delivered", show payment modal first
    if (ns === "delivered") {
      setOrderToDeliver(selectedOrder);
      setShowPaymentModal(true);
      return;
    }

    // For other statuses, update directly
    setStatusLoading(true);
    try {
      const res = await axios.patch(`/api/delivery/${selectedOrder._id}/status`, { status: ns });
      setSelectedOrder(res.data);
      success(`Status updated to ${ns.replace(/_/g, " ")}`);
      await loadOrders();
    } catch (e) {
      error("Failed to update status");
    } finally {
      setStatusLoading(false);
    }
  };

  const handlePaymentConfirm = async (paymentData) => {
    if (!orderToDeliver) return;
    setStatusLoading(true);
    setShowPaymentModal(false);
    
    try {
      const res = await axios.patch(`/api/delivery/${orderToDeliver._id}/status`, {
        status: "delivered",
        paymentMethod: paymentData.paymentMethod,
        upiId: paymentData.upiId || null
      });
      setSelectedOrder(res.data);
      
      const orderTotal = res.data.items.reduce((sum, item) => sum + (item.price || 0) * item.quantity, 0);
      const commission = orderTotal * 0.15;
      success(`🎉 Delivery completed! Payment: ${paymentData.paymentMethod === "cash_on_delivery" ? "Cash" : "UPI"}. You earned ₹${commission.toFixed(2)}`);
      
      // Reload orders and refresh user data to get updated earnings
      await loadOrders();
      
      // Refresh user data to get updated earnings
      try {
        const userRes = await axios.get("/api/users/me");
        setPartnerData(userRes.data);
      } catch (e) {
        console.error("Failed to refresh user data", e);
      }
      
      setOrderToDeliver(null);
    } catch (e) {
      error(e.response?.data?.message || "Failed to complete delivery");
    } finally {
      setStatusLoading(false);
    }
  };

  const handleAcceptOrder = async (orderId) => {
    try {
      await axios.patch(`/api/delivery/${orderId}/accept`);
      success("Order accepted successfully");
      await loadOrders();
      await loadAvailableOrders();
    } catch (e) {
      const errorMsg = e.response?.data?.message || "Failed to accept order";
      error(errorMsg);
      console.error("Accept order error:", e);
    }
  };

  const handleRejectOrder = async (orderId) => {
    try {
      const res = await axios.patch(`/api/delivery/${orderId}/reject`);
      success("Order rejected successfully - it will no longer appear in your list");
      // Remove the rejected order from local state immediately
      setOrders(orders.filter(o => o._id !== orderId));
      setAllOrders(allOrders.filter(o => o._id !== orderId));
      if (selectedOrder?._id === orderId) {
        setSelectedOrder(null);
      }
      // Reload to ensure consistency
      await loadOrders();
    } catch (e) {
      const errorMsg = e.response?.data?.message || "Failed to reject order";
      error(errorMsg);
      console.error("Reject order error:", e);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: "status-pending",
      accepted: "status-accepted",
      picked: "status-picked",
      out_for_delivery: "status-out_for_delivery",
      delivered: "status-delivered",
    };
    return colors[status] || "status-pending";
  };

  const filteredOrders = useMemo(() => {
    if (orderFilter === "all") return allOrders;
    return allOrders.filter((o) => o.status === orderFilter);
  }, [allOrders, orderFilter]);

  // Load available orders separately (pending orders without delivery partner)
  const loadAvailableOrders = async () => {
    if (!user) {
      setAvailableOrdersList([]);
      return;
    }
    try {
      const res = await axios.get("/api/orders");
      const available = (res.data || []).filter(
        (o) => {
          const partnerId = o.deliveryPartner?._id || o.deliveryPartner;
          return o.status === "pending" && !partnerId;
        }
      );
      setAvailableOrdersList(available);
    } catch (e) {
      console.error("Failed to load available orders", e);
      setAvailableOrdersList([]);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 space-y-6">
      <ToastContainer toasts={toasts} removeToast={removeToast} />
      
      <motion.div
        className="bg-gradient-to-r from-red-600 to-orange-600 rounded-2xl p-6 text-white shadow-xl relative overflow-hidden"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <div className="pointer-events-none absolute -top-10 -left-10 w-40 h-40 bg-animated-glow rounded-full blur-3xl opacity-70" />
        <div className="relative z-10">
          <h1 className="text-3xl font-bold mb-2">🚚 Delivery Partner Dashboard</h1>
          <p className="text-red-100">Track deliveries, manage orders, and earn with every delivery</p>
        </div>
      </motion.div>

      {/* Tabs */}
      <motion.div
        className="flex gap-2 border-b-2 border-slate-200 overflow-x-auto"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.3 }}
      >
        {[
          { id: "dashboard", label: "📊 Dashboard", icon: "📊" },
          { id: "active", label: "🚀 Active Deliveries", icon: "🚀" },
          { id: "available", label: "📋 Available Orders", icon: "📋" },
          { id: "history", label: "📦 Delivery History", icon: "📦" },
          { id: "earnings", label: "💰 Earnings", icon: "💰" },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-6 py-3 font-semibold transition-all whitespace-nowrap ${
              activeTab === tab.id
                ? "text-red-600 border-b-3 border-red-600 bg-red-50 rounded-t-lg"
                : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </motion.div>

      {/* Dashboard Tab */}
      {activeTab === "dashboard" && (
        <div className="space-y-6">
          {/* Stats Cards - Clickable */}
          <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
            <div
              onClick={() => {
                setActiveTab("history");
                setOrderFilter("all");
              }}
              className="cursor-pointer"
            >
              <StatsCard icon="📦" title="Total Orders" value={stats.total} color="blue" />
            </div>
            <div
              onClick={() => {
                setActiveTab("active");
              }}
              className="cursor-pointer"
            >
              <StatsCard icon="🚀" title="Active" value={stats.active} color="indigo" />
            </div>
            <div
              onClick={() => {
                setActiveTab("history");
                setOrderFilter("delivered");
              }}
              className="cursor-pointer"
            >
              <StatsCard icon="✅" title="Completed" value={stats.completed} color="green" />
            </div>
            <div
              onClick={() => {
                setActiveTab("available");
              }}
              className="cursor-pointer"
            >
              <StatsCard icon="⏳" title="Pending" value={stats.pending} color="yellow" />
            </div>
            <div
              onClick={() => {
                setActiveTab("earnings");
              }}
              className="cursor-pointer"
            >
              <StatsCard icon="💰" title="Earnings" value={`₹${stats.earnings.toFixed(2)}`} color="purple" />
            </div>
            <div className="cursor-pointer">
              <StatsCard icon="⭐" title="Rating" value={stats.avgRating.toFixed(1)} color="red" />
            </div>
          </div>

          {/* Quick Actions & Map */}
          <div className="grid md:grid-cols-2 gap-6">
            <div className="bg-white rounded-2xl border-2 border-slate-200 p-6 shadow-lg">
              <h3 className="text-lg font-semibold text-slate-900 mb-4">Quick Actions</h3>
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => setActiveTab("active")}
                  className="btn-primary py-3 text-sm"
                >
                  🚀 View Active
                </button>
                <button
                  onClick={() => setActiveTab("available")}
                  className="btn-secondary py-3 text-sm"
                >
                  📋 Available
                </button>
                <button
                  onClick={() => setActiveTab("history")}
                  className="btn-secondary py-3 text-sm"
                >
                  📦 History
                </button>
                <button
                  onClick={() => setActiveTab("earnings")}
                  className="btn-secondary py-3 text-sm"
                >
                  💰 Earnings
                </button>
              </div>
            </div>

            <div className="bg-white rounded-2xl border-2 border-slate-200 p-6 shadow-lg">
              <h3 className="text-lg font-semibold text-slate-900 mb-4">Your Location</h3>
              {partnerLocation ? (
                <div className="space-y-2">
                  <div className="text-sm text-slate-600">Latitude</div>
                  <div className="font-mono text-sm">{partnerLocation.lat.toFixed(6)}</div>
                  <div className="text-sm text-slate-600">Longitude</div>
                  <div className="font-mono text-sm">{partnerLocation.lng.toFixed(6)}</div>
                  <div className="pt-2 border-t border-slate-200 text-xs text-green-600 font-medium">
                    ✓ Live tracking active
                  </div>
                </div>
              ) : (
                <div className="text-center py-4 text-slate-400">Requesting location...</div>
              )}
            </div>
          </div>

          {/* Active Deliveries Preview */}
          <div className="bg-white rounded-2xl border-2 border-slate-200 p-6 shadow-lg">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-slate-900">Active Deliveries</h3>
              <button
                onClick={() => setActiveTab("active")}
                className="text-sm text-red-600 hover:text-red-700 font-medium"
              >
                View All →
              </button>
            </div>
            {orders.length === 0 ? (
              <div className="text-center py-8 text-slate-500">No active deliveries</div>
            ) : (
              <div className="space-y-3">
                {orders.slice(0, 3).map((order) => (
                  <div
                    key={order._id}
                    className="flex items-center justify-between p-4 bg-slate-50 rounded-lg hover:bg-slate-100 cursor-pointer transition"
                    onClick={() => {
                      setSelectedOrder(order);
                      setActiveTab("active");
                    }}
                  >
                    <div>
                      <div className="font-semibold text-slate-900">Order #{order._id.slice(-6)}</div>
                      <div className="text-xs text-slate-600">
                        {typeof order.store === "object" ? order.store.name : "Store"}
                      </div>
                    </div>
                    <span className={`status-badge ${getStatusColor(order.status)}`}>
                      {order.status.replace(/_/g, " ")}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Active Deliveries Tab */}
      {activeTab === "active" && (
        <div className="grid md:grid-cols-[2fr,1fr] gap-6">
          <div className="space-y-4">
            <h2 className="text-2xl font-bold text-slate-900">Active Deliveries</h2>
            {orders.length === 0 ? (
              <div className="bg-white rounded-2xl border-2 border-slate-200 p-12 text-center">
                <div className="text-6xl mb-4">🚚</div>
                <p className="text-slate-500">No active deliveries</p>
              </div>
            ) : (
              <div className="space-y-4">
                {orders.map((order) => (
                  <div
                    key={order._id}
                    className={`bg-white rounded-2xl border-2 p-6 shadow-lg cursor-pointer transition ${
                      selectedOrder?._id === order._id
                        ? "border-red-500 bg-red-50"
                        : "border-slate-200 hover:border-red-300"
                    }`}
                    onClick={() => setSelectedOrder(order)}
                  >
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <div className="font-bold text-lg">Order #{order._id.slice(-6)}</div>
                        <div className="text-sm text-slate-600">
                          {typeof order.store === "object" ? order.store.name : "Store"}
                        </div>
                      </div>
                      <span className={`status-badge ${getStatusColor(order.status)}`}>
                        {order.status.replace(/_/g, " ")}
                      </span>
                    </div>
                    <DeliveryTracker order={order} />
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-4">
            {selectedOrder ? (
              <>
                <div className="bg-white rounded-2xl border-2 border-slate-200 p-6 shadow-lg sticky top-4">
                  <h3 className="text-lg font-semibold text-slate-900 mb-4">Order Details</h3>
                  <div className="space-y-3 text-sm">
                    <div>
                      <div className="text-slate-600 mb-1">Items</div>
                      <div className="font-medium">
                        {selectedOrder.items.map((i) => `${i.name} ×${i.quantity}`).join(", ")}
                      </div>
                    </div>
                    <div>
                      <div className="text-slate-600 mb-1">Pickup</div>
                      <div className="font-medium">
                        {typeof selectedOrder.store === "object" ? selectedOrder.store.name : "Store"}
                      </div>
                    </div>
                    <div>
                      <div className="text-slate-600 mb-1">Status</div>
                      <span className={`status-badge ${getStatusColor(selectedOrder.status)}`}>
                        {selectedOrder.status.replace(/_/g, " ")}
                      </span>
                    </div>
                    {nextStatus(selectedOrder.status) && (
                      <button
                        onClick={handleAdvanceStatus}
                        disabled={statusLoading}
                        className="w-full btn-primary py-3 mt-4"
                      >
                        {statusLoading ? (
                          <span className="flex items-center justify-center gap-2">
                            <span className="animate-spin">⏳</span> Updating...
                          </span>
                        ) : (
                          `➡️ Mark as ${nextStatus(selectedOrder.status).replace(/_/g, " ")}`
                        )}
                      </button>
                    )}
                  </div>
                </div>

                <div className="h-[400px] rounded-2xl overflow-hidden shadow-xl border-2 border-slate-200">
                  {partnerLocation ? (
                    <MapView center={partnerLocation}>
                      <Marker position={partnerLocation} icon={redIcon}>
                        <Popup>🚚 You (Delivery Partner)</Popup>
                      </Marker>
                      {selectedOrder && (
                        <>
                          <Marker position={selectedOrder.store.coordinates} icon={greenIcon}>
                            <Popup>🏪 Pickup: {typeof selectedOrder.store === "object" ? selectedOrder.store.name : "Store"}</Popup>
                          </Marker>
                          <Marker position={selectedOrder.customerLocation} icon={blueIcon}>
                            <Popup>📍 Dropoff (Customer)</Popup>
                          </Marker>
                        </>
                      )}
                      {routeCoords.length > 0 && (
                        <Polyline positions={routeCoords} pathOptions={{ color: "#2563eb", weight: 5, opacity: 0.8 }} />
                      )}
                    </MapView>
                  ) : (
                    <div className="h-full flex items-center justify-center bg-slate-100">
                      <div className="text-center text-slate-400">Loading map...</div>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="bg-white rounded-2xl border-2 border-slate-200 p-12 text-center">
                <div className="text-4xl mb-4">👆</div>
                <p className="text-slate-500">Select an order to view details</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Available Orders Tab */}
      {activeTab === "available" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-slate-900">Available Orders</h2>
            <button
              onClick={loadAvailableOrders}
              className="btn-secondary px-4 py-2 text-sm"
            >
              🔄 Refresh
            </button>
          </div>
          {availableOrdersList.length === 0 ? (
            <div className="bg-white rounded-2xl border-2 border-slate-200 p-12 text-center">
              <div className="text-6xl mb-4">📭</div>
              <p className="text-slate-500">No available orders at the moment</p>
            </div>
          ) : (
            <div className="grid gap-4">
              {availableOrdersList.map((order) => (
                <div
                  key={order._id}
                  className="bg-white rounded-2xl border-2 border-slate-200 p-6 shadow-lg card-hover"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <div className="font-bold text-lg mb-2">Order #{order._id.slice(-6)}</div>
                      <div className="text-sm text-slate-600 space-y-1">
                        <div>Items: {order.items.map((i) => `${i.name} ×${i.quantity}`).join(", ")}</div>
                        <div>Store: {typeof order.store === "object" ? order.store.name : "N/A"}</div>
                        <div>Distance: ~{Math.random() * 10 + 2} km</div>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleAcceptOrder(order._id)}
                        className="btn-primary px-4 py-2 text-sm"
                      >
                        ✅ Accept
                      </button>
                      {/* Only show reject for orders that are already assigned to this partner */}
                      {(order.deliveryPartner?._id === user._id || order.deliveryPartner === user._id) && (
                        <button
                          onClick={() => handleRejectOrder(order._id)}
                          className="btn-secondary px-4 py-2 text-sm"
                        >
                          ❌ Reject
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* History Tab */}
      {activeTab === "history" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-slate-900">Delivery History</h2>
            <div className="flex items-center gap-3">
              <button
                onClick={() => {
                  loadOrders();
                  loadAvailableOrders();
                }}
                className="btn-secondary px-4 py-2 text-sm"
              >
                🔄 Refresh
              </button>
              <select
                value={orderFilter}
                onChange={(e) => setOrderFilter(e.target.value)}
                className="rounded-lg border-2 border-slate-200 px-4 py-2 text-sm focus:border-red-500 focus:outline-none"
              >
                <option value="all">All Orders</option>
                <option value="delivered">Delivered</option>
                <option value="out_for_delivery">Out for Delivery</option>
                <option value="picked">Picked</option>
                <option value="accepted">Accepted</option>
                <option value="pending">Pending</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className="bg-white rounded-2xl border-2 border-slate-200 p-12 text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600 mx-auto mb-4"></div>
              <p className="text-slate-500">Loading orders...</p>
            </div>
          ) : filteredOrders.length === 0 ? (
            <div className="bg-white rounded-2xl border-2 border-slate-200 p-12 text-center">
              <div className="text-6xl mb-4">📦</div>
              <p className="text-slate-500">No orders found</p>
              <p className="text-sm text-slate-400 mt-2">
                {allOrders.length === 0 
                  ? "You haven't been assigned any orders yet." 
                  : `No orders match the filter "${orderFilter}"`}
              </p>
            </div>
          ) : (
            <div className="grid gap-4">
              {filteredOrders.map((order) => {
                const orderTotal = order.items.reduce((s, i) => s + (i.price || 0) * i.quantity, 0);
                const earnings = orderTotal * 0.15;
                return (
                  <div
                    key={order._id}
                    className="bg-white rounded-2xl border-2 border-slate-200 p-6 shadow-lg card-hover"
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <div className="font-bold text-lg mb-2">Order #{order._id.slice(-6)}</div>
                        <div className="text-sm text-slate-600 space-y-1">
                          <div>Items: {order.items.map((i) => `${i.name} ×${i.quantity}`).join(", ")}</div>
                          <div>Store: {typeof order.store === "object" ? order.store.name : "N/A"}</div>
                          <div>Date: {new Date(order.createdAt).toLocaleString()}</div>
                          {order.status === "delivered" && (
                            <div className="text-green-600 font-semibold mt-2">
                              💰 Earnings: ₹{earnings.toFixed(2)} (15% commission)
                            </div>
                          )}
                          {order.paymentMethod && (
                            <div className="text-xs text-slate-500">
                              Payment: {order.paymentMethod === "cash_on_delivery" ? "💵 Cash" : "📱 UPI"}
                            </div>
                          )}
                        </div>
                      </div>
                      <span className={`status-badge ${getStatusColor(order.status)}`}>
                        {order.status.replace(/_/g, " ")}
                      </span>
                    </div>
                    <DeliveryTracker order={order} />
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Earnings Tab */}
      {activeTab === "earnings" && (
        <div className="space-y-6">
          <div className="grid md:grid-cols-3 gap-6">
            <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-2xl p-6 text-white shadow-xl">
              <div className="text-3xl mb-2">💰</div>
              <div className="text-sm opacity-90 mb-1">Total Earnings</div>
              <div className="text-4xl font-bold">₹{stats.earnings.toFixed(2)}</div>
            </div>
            <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl p-6 text-white shadow-xl">
              <div className="text-3xl mb-2">📦</div>
              <div className="text-sm opacity-90 mb-1">Completed Deliveries</div>
              <div className="text-4xl font-bold">{stats.completed}</div>
            </div>
            <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-2xl p-6 text-white shadow-xl">
              <div className="text-3xl mb-2">⭐</div>
              <div className="text-sm opacity-90 mb-1">Average Rating</div>
              <div className="text-4xl font-bold">{stats.avgRating}</div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border-2 border-slate-200 p-6 shadow-lg">
            <h3 className="text-lg font-semibold text-slate-900 mb-4">Earnings Breakdown</h3>
            <div className="space-y-3">
              {allOrders
                .filter((o) => o.status === "delivered")
                .map((order) => {
                  const orderTotal = order.items.reduce((s, i) => s + (i.price || 0) * i.quantity, 0);
                  const earnings = orderTotal * 0.15;
                  return (
                    <div key={order._id} className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
                      <div>
                        <div className="font-semibold">Order #{order._id.slice(-6)}</div>
                        <div className="text-xs text-slate-600">
                          {new Date(order.createdAt).toLocaleDateString()}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-bold text-green-600">+₹{earnings.toFixed(2)}</div>
                        <div className="text-xs text-slate-500">15% commission</div>
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>
        </div>
      )}

      {/* Payment Modal */}
      {showPaymentModal && orderToDeliver && (
        <PaymentModal
          order={orderToDeliver}
          onClose={() => {
            setShowPaymentModal(false);
            setOrderToDeliver(null);
          }}
          onConfirm={handlePaymentConfirm}
        />
      )}
    </div>
  );
};

export default PartnerDashboard;
