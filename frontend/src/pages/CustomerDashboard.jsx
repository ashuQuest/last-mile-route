import React, { useEffect, useMemo, useState } from "react";
import { Marker, Polyline, Popup } from "react-leaflet";
import L from "leaflet";
import { motion } from "framer-motion";
import axios from "axios";
import MapView from "../components/MapView.jsx";
import ProductCatalog from "../components/ProductCatalog.jsx";
import OrderHistory from "../components/OrderHistory.jsx";
import OrderDetailsModal from "../components/OrderDetailsModal.jsx";
import DeliveryTracker from "../components/DeliveryTracker.jsx";
import ReviewModal from "../components/ReviewModal.jsx";
import StatsCard from "../components/StatsCard.jsx";
import ToastContainer from "../components/ToastContainer.jsx";
import { useToast } from "../hooks/useToast.js";
import { useAuth } from "../state/AuthContext.jsx";

const blueIcon = new L.Icon({
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
  shadowSize: [41, 41]
});

const greenIcon = new L.Icon({
  ...blueIcon.options,
  iconUrl: "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png"
});

const CustomerDashboard = () => {
  const { user, api } = useAuth();
  const [userLocation, setUserLocation] = useState(null);
  const [stores, setStores] = useState([]);
  const [orders, setOrders] = useState([]);
  const [nearestStore, setNearestStore] = useState(null);
  const [routeCoords, setRouteCoords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [orderLoading, setOrderLoading] = useState(false);
  const [items, setItems] = useState([]);
  const [showCatalog, setShowCatalog] = useState(false);
  const [activeTab, setActiveTab] = useState("dashboard");
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [orderFilter, setOrderFilter] = useState("all");
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [orderToReview, setOrderToReview] = useState(null);
  const { toasts, removeToast, success, error } = useToast();

  const distanceKm = (a, b) => {
    const toRad = (v) => (v * Math.PI) / 180;
    const R = 6371;
    const dLat = toRad(b.lat - a.lat);
    const dLng = toRad(b.lng - a.lng);
    const lat1 = toRad(a.lat);
    const lat2 = toRad(b.lat);
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(h));
  };

  const fetchRoute = async (from, to) => {
    try {
      const url = `https://router.project-osrm.org/route/v1/driving/${from.lng},${from.lat};${to.lng},${to.lat}?overview=full&geometries=geojson`;
      const res = await axios.get(url);
      if (res.data.routes && res.data.routes.length > 0) {
        const coords = res.data.routes[0].geometry.coordinates.map(([lng, lat]) => ({ lat, lng }));
        setRouteCoords(coords);
      }
    } catch (e) {
      console.error("OSRM routing error", e);
      // If routing fails, create a simple straight line
      setRouteCoords([from, to]);
    }
  };

  const loadOrders = async () => {
    if (!user) {
      setOrders([]);
      return;
    }
    try {
      const res = await api.get("/orders");
      const customerOrders = res.data.filter(
        (o) => {
          const orderUserId = o.customer?._id || o.customer || o.user?._id || o.user;
          return orderUserId === user._id;
        }
      );
      setOrders(customerOrders);
    } catch (e) {
      console.error("Failed to load orders", e);
      setOrders([]);
    }
  };

  // Reset all state when user changes
  useEffect(() => {
    if (!user) {
      setOrders([]);
      setItems([]);
      setSelectedOrder(null);
      setNearestStore(null);
      setRouteCoords([]);
      setShowCatalog(false);
      return;
    }
    
    loadOrders();
    const interval = setInterval(loadOrders, 10000); // Refresh every 10s
    return () => clearInterval(interval);
  }, [user?._id]); // Only depend on user ID, not entire user object

  // Reset location and stores when user changes
  useEffect(() => {
    if (!user) return;
    
    const getLocationAndStores = async () => {
      try {
        setLoading(true);
        let loc = null;
        
        // Try to get user location
        try {
          loc = await new Promise((resolve, reject) => {
            if (!navigator.geolocation) {
              // Fallback to default location (New Satnam Pura, Phagwara, Punjab)
              resolve({ lat: 31.2232, lng: 75.7617 });
              return;
            }
            navigator.geolocation.getCurrentPosition(
              (pos) => resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
              () => {
                // If geolocation fails, use default location
                console.warn("Geolocation failed, using default location");
                resolve({ lat: 31.2232, lng: 75.7617 });
              },
              { enableHighAccuracy: true, timeout: 10000 }
            );
          });
        } catch (e) {
          // Fallback to default location
          console.warn("Geolocation error, using default location", e);
          loc = { lat: 31.2232, lng: 75.7617 };
        }
        
        setUserLocation(loc);
        
        // Try to fetch stores - first with location filter, then all stores
        let fetchedStores = [];
        let fetchError = null;
        
        // First, try to fetch stores within 50km radius
        try {
          const res = await api.get("/stores", {
            params: {
              lat: loc.lat,
              lng: loc.lng,
              maxDistance: 50 // 50km radius - more flexible
            }
          });
          fetchedStores = Array.isArray(res.data) ? res.data : [];
        } catch (e) {
          console.error("Error fetching nearby stores:", e);
          fetchError = e;
        }
        
        // If no stores found within 50km, fetch ALL stores and find nearest
        if (fetchedStores.length === 0) {
          try {
            const allStoresRes = await api.get("/stores");
            const allStores = Array.isArray(allStoresRes.data) ? allStoresRes.data : [];
            
            if (allStores.length > 0) {
              // Calculate distance for all stores and sort
              const storesWithDistance = allStores
                .filter(store => store.coordinates && store.coordinates.lat && store.coordinates.lng)
                .map(store => ({
                  ...store,
                  distance: distanceKm(loc, store.coordinates)
                }))
                .sort((a, b) => a.distance - b.distance);
              
              if (storesWithDistance.length > 0) {
                setStores(storesWithDistance);
                const best = storesWithDistance[0];
                setNearestStore(best);
                await fetchRoute(best.coordinates, loc);
              } else {
                setStores([]);
                setNearestStore(null);
                error("No valid stores found in the system. Please contact support: lastmiledeliviry@gmail.com or +91 9709704019");
              }
            } else {
              // No stores in database at all
              setStores([]);
              setNearestStore(null);
              error("No stores available in the system. Please contact support: lastmiledeliviry@gmail.com or +91 9709704019");
            }
          } catch (e) {
            console.error("Error fetching all stores:", e);
            setStores([]);
            setNearestStore(null);
            const errorMsg = e.response?.data?.message || e.message || "Failed to load stores";
            error(`${errorMsg}. Please refresh the page or contact support.`);
          }
        } else {
          // Stores found within radius
          setStores(fetchedStores);
          const best = fetchedStores[0];
          setNearestStore(best);
          await fetchRoute(best.coordinates, loc);
        }
      } catch (e) {
        console.error("Location/store error", e);
        error("Failed to load stores. Please refresh the page.");
      } finally {
        setLoading(false);
      }
    };

    getLocationAndStores();
  }, [user?._id]); // Reload when user changes

  const nearestDistance = useMemo(() => {
    if (!userLocation || !nearestStore) return null;
    return distanceKm(userLocation, nearestStore.coordinates).toFixed(2);
  }, [userLocation, nearestStore]);

  const stats = useMemo(() => {
    const total = orders.length;
    const pending = orders.filter((o) => o.status === "pending").length;
    const active = orders.filter((o) => ["accepted", "picked", "out_for_delivery"].includes(o.status)).length;
    const delivered = orders.filter((o) => o.status === "delivered").length;
    return { total, pending, active, delivered };
  }, [orders]);

  const filteredOrders = useMemo(() => {
    if (orderFilter === "all") return orders;
    return orders.filter((o) => o.status === orderFilter);
  }, [orders, orderFilter]);

  const handleSelectProducts = (selectedItems) => {
    setItems(selectedItems);
    setShowCatalog(false);
    success(`Selected ${selectedItems.length} product(s)`);
  };

  const handleCreateOrder = async () => {
    if (!nearestStore) {
      error("Please select a store first");
      return;
    }
    if (!userLocation) {
      error("Please allow location access to create an order");
      return;
    }
    if (items.length === 0) {
      error("Please select at least one product");
      setShowCatalog(true);
      return;
    }
    setOrderLoading(true);
    try {
      const res = await api.post("/orders", {
        items,
        storeId: nearestStore._id,
        customerLocation: userLocation
      });
      success(`Order #${res.data._id.slice(-6)} created successfully!`);
      setItems([]);
      await loadOrders();
      setActiveTab("orders");
    } catch (e) {
      console.error("Order creation error:", e);
      const errorMsg = e.response?.data?.message || e.message || "Failed to create order";
      error(errorMsg);
    } finally {
      setOrderLoading(false);
    }
  };

  const handleCancelOrder = async (orderId) => {
    try {
      await api.patch(`/orders/${orderId}/cancel`);
      success("Order cancelled successfully");
      await loadOrders();
    } catch (e) {
      error("Failed to cancel order");
    }
  };

  const handleReorder = async (order) => {
    setItems(order.items);
    setActiveTab("map");
    setShowCatalog(false);
    success("Items added to cart. Review and place order.");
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

  const estimatedDeliveryTime = useMemo(() => {
    if (!nearestDistance) return null;
    const avgSpeed = 30; // km/h
    const timeHours = nearestDistance / avgSpeed;
    const minutes = Math.ceil(timeHours * 60);
    return minutes;
  }, [nearestDistance]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 space-y-6">
      <ToastContainer toasts={toasts} removeToast={removeToast} />
      
      <motion.div
        className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl p-6 text-white shadow-xl relative overflow-hidden"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        {/* subtle animated glow */}
        <div className="pointer-events-none absolute -top-10 -right-10 w-40 h-40 bg-animated-glow rounded-full blur-3xl opacity-70" />
        <div className="relative z-10">
          <h1 className="text-3xl font-bold mb-2">📦 Customer Dashboard</h1>
          <p className="text-blue-100">Manage your orders, track deliveries, and shop with ease</p>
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
          { id: "map", label: "🗺️ Map & Order", icon: "🗺️" },
          { id: "orders", label: "📦 My Orders", icon: "📦" },
          { id: "tracking", label: "📍 Live Tracking", icon: "📍" },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-6 py-3 font-semibold transition-all whitespace-nowrap ${
              activeTab === tab.id
                ? "text-blue-600 border-b-3 border-blue-600 bg-blue-50 rounded-t-lg"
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
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div
              onClick={() => {
                setActiveTab("orders");
                setOrderFilter("all");
              }}
              className="cursor-pointer"
            >
              <StatsCard icon="📦" title="Total Orders" value={stats.total} color="blue" />
            </div>
            <div
              onClick={() => {
                setActiveTab("orders");
                setOrderFilter("pending");
              }}
              className="cursor-pointer"
            >
              <StatsCard icon="⏳" title="Pending" value={stats.pending} color="yellow" />
            </div>
            <div
              onClick={() => {
                setActiveTab("orders");
                setOrderFilter("active");
              }}
              className="cursor-pointer"
            >
              <StatsCard icon="🚀" title="Active" value={stats.active} color="indigo" />
            </div>
            <div
              onClick={() => {
                setActiveTab("orders");
                setOrderFilter("delivered");
              }}
              className="cursor-pointer"
            >
              <StatsCard icon="✅" title="Delivered" value={stats.delivered} color="green" />
            </div>
          </div>

          {/* Quick Actions */}
          <div className="grid md:grid-cols-2 gap-6">
            <div className="bg-white rounded-2xl border-2 border-slate-200 p-6 shadow-lg">
              <h3 className="text-lg font-semibold text-slate-900 mb-4">Quick Actions</h3>
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => setActiveTab("map")}
                  className="btn-primary py-3 text-sm"
                >
                  🛒 New Order
                </button>
                <button
                  onClick={() => setActiveTab("orders")}
                  className="btn-secondary py-3 text-sm"
                >
                  📋 View Orders
                </button>
                <button
                  onClick={() => setActiveTab("tracking")}
                  className="btn-secondary py-3 text-sm"
                >
                  📍 Track Delivery
                </button>
                <button
                  onClick={loadOrders}
                  className="btn-secondary py-3 text-sm"
                >
                  🔄 Refresh
                </button>
              </div>
            </div>

            {/* Nearest Store Info */}
            <div className="bg-white rounded-2xl border-2 border-slate-200 p-6 shadow-lg">
              <h3 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
                <span>🏪</span> Nearest Store
              </h3>
              {nearestStore ? (
                <div className="space-y-3">
                  <div>
                    <div className="text-sm text-slate-600">Store Name</div>
                    <div className="font-bold text-lg text-blue-600">{nearestStore.name}</div>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-slate-600">Distance</span>
                    <span className="font-semibold">{nearestDistance} km</span>
                  </div>
                  {estimatedDeliveryTime && (
                    <div className="flex justify-between">
                      <span className="text-sm text-slate-600">Est. Delivery</span>
                      <span className="font-semibold text-green-600">~{estimatedDeliveryTime} min</span>
                    </div>
                  )}
                  {nearestStore.address && (
                    <div className="pt-3 border-t border-slate-200">
                      <div className="text-xs text-slate-500">{nearestStore.address}</div>
                    </div>
                  )}
                </div>
              ) : stores.length === 0 ? (
                <div className="text-center py-4">
                  <div className="text-3xl mb-2">🏪</div>
                  <p className="text-sm font-semibold text-slate-900 mb-1">No Stores Available</p>
                  <p className="text-xs text-slate-500 mb-3">Please refresh or contact support</p>
                  <div className="text-xs text-slate-600 space-y-1 pt-2 border-t border-slate-200">
                    <p className="font-semibold mb-1">Contact Support:</p>
                    <a
                      href="mailto:lastmiledeliviry@gmail.com"
                      className="block text-blue-600 hover:text-blue-700 hover:underline"
                    >
                      📧 lastmiledeliviry@gmail.com
                    </a>
                    <a
                      href="tel:+919709704019"
                      className="block text-blue-600 hover:text-blue-700 hover:underline"
                    >
                      📞 +91 9709704019
                    </a>
                  </div>
                </div>
              ) : (
                <div className="text-center py-4 text-slate-400">Detecting nearest store...</div>
              )}
            </div>
          </div>

          {/* Recent Orders */}
          <div className="bg-white rounded-2xl border-2 border-slate-200 p-6 shadow-lg">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-slate-900">Recent Orders</h3>
              <button
                onClick={() => setActiveTab("orders")}
                className="text-sm text-blue-600 hover:text-blue-700 font-medium"
              >
                View All →
              </button>
            </div>
            {orders.slice(0, 5).length === 0 ? (
              <div className="text-center py-8 text-slate-500">No orders yet</div>
            ) : (
              <div className="space-y-2">
                {orders.slice(0, 5).map((order) => (
                  <div
                    key={order._id}
                    className="flex items-center justify-between p-3 bg-slate-50 rounded-lg hover:bg-slate-100 cursor-pointer transition"
                    onClick={() => setSelectedOrder(order)}
                  >
                    <div>
                      <div className="font-semibold text-slate-900">Order #{order._id.slice(-6)}</div>
                      <div className="text-xs text-slate-600">
                        {order.items.map((i) => `${i.name} ×${i.quantity}`).join(", ")}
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

      {/* Map & Order Tab */}
      {activeTab === "map" && (
        <section className="grid gap-6 md:grid-cols-[2fr,1.2fr] items-start">
          <div className="space-y-4">
            {/* Stores List */}
            <div className="bg-white rounded-2xl border-2 border-slate-200 p-4 shadow-lg">
              <h3 className="text-lg font-semibold text-slate-900 mb-3 flex items-center gap-2">
                <span>🏪</span> Stores Near You
                {stores.length > 0 && <span className="text-sm font-normal text-slate-500">({stores.length} found)</span>}
              </h3>
              {stores.length > 0 ? (
                <div className="max-h-32 overflow-y-auto space-y-2">
                  {stores.map((store) => {
                    const dist = store.distance 
                      ? `${store.distance.toFixed(2)} km`
                      : userLocation 
                      ? `${distanceKm(userLocation, store.coordinates).toFixed(2)} km`
                      : "N/A";
                    return (
                      <div
                        key={store._id}
                        className={`p-2 rounded-lg cursor-pointer transition ${
                          nearestStore?._id === store._id
                            ? "bg-blue-50 border-2 border-blue-500"
                            : "bg-slate-50 hover:bg-slate-100"
                        }`}
                        onClick={async () => {
                          setNearestStore(store);
                          if (userLocation) {
                            await fetchRoute(store.coordinates, userLocation);
                          }
                        }}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex-1">
                            <div className="font-semibold text-sm text-slate-900">{store.name}</div>
                            <div className="text-xs text-slate-600">{dist} away</div>
                          </div>
                          {nearestStore?._id === store._id && (
                            <span className="text-xs text-blue-600 font-bold">⭐ Selected</span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : stores.length === 0 ? (
                <div className="text-center py-6">
                  <div className="text-5xl mb-3">🏪</div>
                  <p className="font-semibold text-slate-900 mb-2">No Stores Available</p>
                  <p className="text-sm text-slate-600 mb-4">
                    We couldn't find any stores in the system. Please contact support.
                  </p>
                  <div className="bg-blue-50 rounded-lg p-4 text-left">
                    <p className="text-sm font-semibold text-slate-900 mb-2">Need Help?</p>
                    <p className="text-xs text-slate-600 mb-2">Contact us for assistance:</p>
                    <div className="space-y-1">
                      <a
                        href="mailto:lastmiledeliviry@gmail.com"
                        className="flex items-center gap-2 text-xs text-blue-600 hover:text-blue-700 transition-colors"
                      >
                        <span>📧</span>
                        <span className="hover:underline">lastmiledeliviry@gmail.com</span>
                      </a>
                      <a
                        href="tel:+919709704019"
                        className="flex items-center gap-2 text-xs text-blue-600 hover:text-blue-700 transition-colors"
                      >
                        <span>📞</span>
                        <span className="hover:underline">+91 9709704019</span>
                      </a>
                    </div>
                  </div>
                </div>
              ) : null}
            </div>
            
            {/* Map */}
            <div className="h-[500px] rounded-2xl overflow-hidden shadow-xl border-2 border-slate-200">
              {loading ? (
                <div className="h-full flex items-center justify-center bg-slate-100">
                  <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                    <p className="text-slate-600">Loading map and location...</p>
                  </div>
                </div>
              ) : stores.length === 0 ? (
                <div className="h-full flex items-center justify-center bg-slate-100">
                  <div className="text-center max-w-md px-4">
                    <div className="text-6xl mb-4">🏪</div>
                    <p className="text-lg font-semibold text-slate-900 mb-2">No Stores Available</p>
                    <p className="text-sm text-slate-600 mb-4">
                      We couldn't find any stores in the system. Please contact us for assistance.
                    </p>
                    <div className="mt-4 space-y-2">
                      <a
                        href="mailto:lastmiledeliviry@gmail.com"
                        className="inline-block text-blue-600 hover:text-blue-700 hover:underline text-sm"
                      >
                        📧 lastmiledeliviry@gmail.com
                      </a>
                      <br />
                      <a
                        href="tel:+919709704019"
                        className="inline-block text-blue-600 hover:text-blue-700 hover:underline text-sm"
                      >
                        📞 +91 9709704019
                      </a>
                    </div>
                    <div className="bg-white rounded-lg p-4 text-left">
                      <p className="text-sm font-semibold text-slate-900 mb-2">Contact Support:</p>
                      <div className="space-y-2">
                        <a
                          href="mailto:lastmiledeliviry@gmail.com"
                          className="flex items-center gap-2 text-sm text-blue-600 hover:text-blue-700 transition-colors"
                        >
                          <span>📧</span>
                          <span className="hover:underline">lastmiledeliviry@gmail.com</span>
                        </a>
                        <a
                          href="tel:+919709704019"
                          className="flex items-center gap-2 text-sm text-blue-600 hover:text-blue-700 transition-colors"
                        >
                          <span>📞</span>
                          <span className="hover:underline">+91 9709704019</span>
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <MapView center={userLocation || (nearestStore && nearestStore.coordinates)}>
                  {userLocation && (
                    <Marker position={userLocation} icon={blueIcon}>
                      <Popup>
                        <div className="font-semibold">📍 Your Location</div>
                        <div className="text-xs text-slate-600 mt-1">
                          {userLocation.lat.toFixed(4)}, {userLocation.lng.toFixed(4)}
                        </div>
                      </Popup>
                    </Marker>
                  )}
                  {stores.map((store) => {
                    const dist = store.distance 
                      ? `${store.distance.toFixed(2)} km`
                      : userLocation 
                      ? `${distanceKm(userLocation, store.coordinates).toFixed(2)} km`
                      : "";
                    return (
                      <Marker key={store._id} position={store.coordinates} icon={greenIcon}>
                        <Popup>
                          <div className="text-sm">
                            <div className="font-bold text-green-700">{store.name}</div>
                            {store.address && <div className="text-xs mt-1">{store.address}</div>}
                            {dist && <div className="text-xs text-blue-600 font-semibold mt-1">📍 {dist} away</div>}
                            {nearestStore?._id === store._id && (
                              <div className="text-xs text-blue-600 font-semibold mt-1">⭐ Nearest Store</div>
                            )}
                          </div>
                        </Popup>
                      </Marker>
                    );
                  })}
                  {routeCoords.length > 0 && nearestStore && (
                    <Polyline positions={routeCoords} pathOptions={{ color: "#2563eb", weight: 5, opacity: 0.8 }} />
                  )}
                </MapView>
              )}
            </div>
          </div>

          <div className="space-y-4">
            <div className="bg-white rounded-2xl border-2 border-slate-200 p-5 shadow-lg">
              <div className="flex items-center gap-2 mb-3">
                <span className="text-2xl">🏪</span>
                <h3 className="text-lg font-semibold text-slate-900">Nearest Store</h3>
              </div>
              {nearestStore ? (
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm text-slate-600">Store</span>
                    <span className="font-bold text-blue-600">{nearestStore.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-slate-600">Distance</span>
                    <span className="font-semibold">{nearestDistance} km</span>
                  </div>
                  {estimatedDeliveryTime && (
                    <div className="flex justify-between pt-2 border-t border-slate-200">
                      <span className="text-sm text-slate-600">Est. Time</span>
                      <span className="font-semibold text-green-600">~{estimatedDeliveryTime} min</span>
                    </div>
                  )}
                </div>
              ) : stores.length === 0 ? (
                <div className="text-center py-4">
                  <div className="text-3xl mb-2">🏪</div>
                  <p className="text-sm font-semibold text-slate-900 mb-1">No Stores Available</p>
                  <p className="text-xs text-slate-500 mb-3">Please refresh or contact support</p>
                  <div className="text-xs text-slate-600 space-y-1">
                    <p className="font-semibold">Contact us:</p>
                    <a
                      href="mailto:lastmiledeliviry@gmail.com"
                      className="block text-blue-600 hover:text-blue-700 hover:underline"
                    >
                      📧 Email
                    </a>
                    <a
                      href="tel:+919709704019"
                      className="block text-blue-600 hover:text-blue-700 hover:underline"
                    >
                      📞 Call
                    </a>
                  </div>
                </div>
              ) : (
                <div className="text-center py-4 text-slate-400">Detecting nearest store...</div>
              )}
            </div>

            {!showCatalog ? (
              <div className="bg-white rounded-2xl border-2 border-slate-200 p-5 shadow-lg">
                <h3 className="text-lg font-semibold text-slate-900 mb-3">Order Details</h3>
                {items.length > 0 ? (
                  <div className="space-y-2 mb-4">
                    {items.map((item, idx) => (
                      <div key={idx} className="flex justify-between text-sm p-2 bg-slate-50 rounded">
                        <span>{item.name}</span>
                        <span className="font-semibold">Qty: {item.quantity}</span>
                      </div>
                    ))}
                    <div className="pt-2 border-t border-slate-200">
                      <div className="flex justify-between font-semibold">
                        <span>Total</span>
                        <span className="text-blue-600">
                          ₹{items.reduce((s, i) => s + (i.price || 0) * i.quantity, 0).toFixed(2)}
                        </span>
                      </div>
                    </div>
                  </div>
                ) : (
                  <p className="text-sm text-slate-500 mb-4">No products selected</p>
                )}
                <button onClick={() => setShowCatalog(true)} className="w-full btn-secondary mb-3">
                  {items.length > 0 ? "Change Products" : "Select Products"}
                </button>
                <button
                  onClick={handleCreateOrder}
                  disabled={orderLoading || !nearestStore || !userLocation || items.length === 0}
                  className="w-full btn-primary py-3"
                >
                  {orderLoading ? (
                    <span className="flex items-center justify-center gap-2">
                      <span className="animate-spin">⏳</span> Creating order...
                    </span>
                  ) : (
                    "🚀 Create Delivery Order"
                  )}
                </button>
              </div>
            ) : (
              <div className="bg-white rounded-2xl border-2 border-slate-200 p-5 shadow-lg max-h-[600px] overflow-y-auto">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-slate-900">Product Catalog</h3>
                  <button onClick={() => setShowCatalog(false)} className="text-slate-500 hover:text-slate-700">
                    ✕
                  </button>
                </div>
                <ProductCatalog onSelectProducts={handleSelectProducts} />
              </div>
            )}
          </div>
        </section>
      )}

      {/* Orders Tab */}
      {activeTab === "orders" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-slate-900">My Orders</h2>
            <select
              value={orderFilter}
              onChange={(e) => setOrderFilter(e.target.value)}
              className="rounded-lg border-2 border-slate-200 px-4 py-2 text-sm focus:border-blue-500 focus:outline-none"
            >
              <option value="all">All Orders</option>
              <option value="pending">Pending</option>
              <option value="accepted">Accepted</option>
              <option value="picked">Picked</option>
              <option value="out_for_delivery">Out for Delivery</option>
              <option value="delivered">Delivered</option>
            </select>
          </div>

          {filteredOrders.length === 0 ? (
            <div className="bg-white rounded-2xl border-2 border-slate-200 p-12 text-center">
              <div className="text-6xl mb-4">📦</div>
              <p className="text-slate-500 text-lg">No orders found</p>
            </div>
          ) : (
            <div className="grid gap-4">
              {filteredOrders.map((order) => (
                <div
                  key={order._id}
                  className="bg-white rounded-2xl border-2 border-slate-200 p-6 shadow-lg card-hover cursor-pointer"
                  onClick={() => setSelectedOrder(order)}
                >
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <div className="flex items-center gap-3 mb-2">
                        <span className="font-bold text-lg text-slate-900">Order #{order._id.slice(-6)}</span>
                        <span className={`status-badge ${getStatusColor(order.status)}`}>
                          {order.status.replace(/_/g, " ")}
                        </span>
                      </div>
                      <div className="text-sm text-slate-600">
                        Created: {new Date(order.createdAt).toLocaleString()}
                      </div>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedOrder(order);
                      }}
                      className="btn-secondary text-sm px-4 py-2"
                    >
                      View Details
                    </button>
                  </div>
                  <div className="grid md:grid-cols-3 gap-4 mb-3">
                    <div>
                      <div className="text-xs text-slate-500 mb-1">Items</div>
                      <div className="text-sm font-medium">
                        {order.items.map((i) => `${i.name} ×${i.quantity}`).join(", ")}
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-slate-500 mb-1">Store</div>
                      <div className="text-sm font-medium">
                        {typeof order.store === "object" ? order.store.name : "N/A"}
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-slate-500 mb-1">Total</div>
                      <div className="text-sm font-bold text-blue-600">
                        ₹{order.items.reduce((s, i) => s + (i.price || 0) * i.quantity, 0).toFixed(2)}
                      </div>
                    </div>
                  </div>
                  {/* Show tracking for active orders */}
                  {["accepted", "picked", "out_for_delivery"].includes(order.status) && (
                    <div className="mt-3 pt-3 border-t border-slate-200">
                      <DeliveryTracker order={order} />
                    </div>
                  )}
                  {/* Show delivery partner info for active/delivered orders */}
                  {order.deliveryPartner && (
                    <div className="mt-2 text-xs text-slate-600">
                      Delivery Partner: {typeof order.deliveryPartner === "object" ? order.deliveryPartner.name : "Assigned"}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tracking Tab */}
      {activeTab === "tracking" && (
        <div className="grid md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <h2 className="text-2xl font-bold text-slate-900">Live Tracking</h2>
            {orders.filter((o) => ["accepted", "picked", "out_for_delivery", "delivered"].includes(o.status)).length === 0 ? (
              <div className="bg-white rounded-2xl border-2 border-slate-200 p-12 text-center">
                <div className="text-6xl mb-4">🚚</div>
                <p className="text-slate-500">No deliveries to track</p>
              </div>
            ) : (
              <div className="space-y-4">
                {orders
                  .filter((o) => ["accepted", "picked", "out_for_delivery", "delivered"].includes(o.status))
                  .map((order) => (
                    <div
                      key={order._id}
                      className="bg-white rounded-2xl border-2 border-slate-200 p-6 shadow-lg cursor-pointer hover:border-blue-500 transition"
                      onClick={() => setSelectedOrder(order)}
                    >
                      <div className="flex items-center justify-between mb-4">
                        <div>
                          <span className="font-bold text-lg">Order #{order._id.slice(-6)}</span>
                          {order.deliveryPartner && (
                            <div className="text-xs text-slate-600 mt-1">
                              Partner: {typeof order.deliveryPartner === "object" ? order.deliveryPartner.name : "Assigned"}
                            </div>
                          )}
                        </div>
                        <span className={`status-badge ${getStatusColor(order.status)}`}>
                          {order.status.replace(/_/g, " ")}
                        </span>
                      </div>
                      <DeliveryTracker order={order} />
                      {order.status === "delivered" && order.paymentMethod && (
                        <div className="mt-3 pt-3 border-t border-slate-200 text-xs text-slate-600">
                          Payment: {order.paymentMethod === "cash_on_delivery" ? "💵 Cash on Delivery" : "📱 UPI"}
                          {order.paymentMethod === "upi" && order.upiId && ` (${order.upiId})`}
                        </div>
                      )}
                    </div>
                  ))}
              </div>
            )}
          </div>
          <div>
            <h2 className="text-2xl font-bold text-slate-900 mb-4">All Orders</h2>
            <div className="space-y-2 max-h-[600px] overflow-y-auto">
              {orders.length === 0 ? (
                <div className="bg-white rounded-2xl border-2 border-slate-200 p-12 text-center">
                  <div className="text-4xl mb-4">📦</div>
                  <p className="text-slate-500">No orders yet</p>
                </div>
              ) : (
                orders.map((order) => (
                  <div
                    key={order._id}
                    className="bg-white rounded-2xl border-2 border-slate-200 p-4 shadow-lg cursor-pointer hover:border-blue-500 transition"
                    onClick={() => setSelectedOrder(order)}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="font-semibold">Order #{order._id.slice(-6)}</div>
                        <div className="text-xs text-slate-500">
                          {order.items.length} items • {new Date(order.createdAt).toLocaleDateString()}
                        </div>
                      </div>
                      <span className={`status-badge ${getStatusColor(order.status)}`}>
                        {order.status.replace(/_/g, " ")}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Order Details Modal */}
      {selectedOrder && (
        <OrderDetailsModal
          order={selectedOrder}
          onClose={() => setSelectedOrder(null)}
          onCancel={handleCancelOrder}
          onReorder={handleReorder}
        />
      )}

      {/* Review Modal */}
      {showReviewModal && orderToReview && (
        <ReviewModal
          order={orderToReview}
          onClose={() => {
            setShowReviewModal(false);
            setOrderToReview(null);
          }}
          onReviewSubmitted={async () => {
            await loadOrders();
            success("Thank you for your review! 🌟");
          }}
        />
      )}
    </div>
  );
};

export default CustomerDashboard;
