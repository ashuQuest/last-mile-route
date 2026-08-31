import React, { useEffect, useState } from "react";
import axios from "axios";
import { Marker, Polyline, Popup } from "react-leaflet";
import L from "leaflet";
import MapView from "../components/MapView.jsx";
import ToastContainer from "../components/ToastContainer.jsx";
import { useToast } from "../hooks/useToast.js";

const greenIcon = new L.Icon({
  iconUrl:
    "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
  shadowSize: [41, 41]
});

const blueIcon = new L.Icon({
  ...greenIcon.options,
  iconUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png"
});

const redIcon = new L.Icon({
  ...greenIcon.options,
  iconUrl:
    "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png"
});

const AdminDashboard = () => {
  const [orders, setOrders] = useState([]);
  const [stores, setStores] = useState([]);
  const [partners, setPartners] = useState([]);
  const [selectedOrderId, setSelectedOrderId] = useState(null);
  const [selectedPartnerId, setSelectedPartnerId] = useState("");
  const [assigning, setAssigning] = useState(false);
  const [loading, setLoading] = useState(true);
  const { toasts, removeToast, success, error } = useToast();

  const activeOrder = orders.find((o) => o._id === selectedOrderId) || null;

  const loadData = async () => {
    try {
      setLoading(true);
      const [ordersRes, storesRes, usersRes] = await Promise.all([
        axios.get("/api/orders"),
        axios.get("/api/stores"),
        axios.get("/api/users")
      ]);
      setOrders(ordersRes.data || []);
      setStores(storesRes.data || []);
      setPartners((usersRes.data || []).filter((u) => u.role === "delivery_partner"));
      if (!selectedOrderId && ordersRes.data?.length) {
        setSelectedOrderId(ordersRes.data[0]._id);
      }
    } catch (e) {
      console.error("Admin load data error", e);
      error("Failed to load data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleAssign = async () => {
    if (!activeOrder || !selectedPartnerId) return;
    setAssigning(true);
    try {
      await axios.post(`/api/delivery/${activeOrder._id}/assign/${selectedPartnerId}`);
      const partner = partners.find((p) => p._id === selectedPartnerId);
      success(`Order assigned to ${partner?.name || "partner"} successfully!`);
      await loadData();
      setSelectedPartnerId("");
    } catch (e) {
      console.error("Assign error", e);
      error("Failed to assign order");
    } finally {
      setAssigning(false);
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

  // Build simple polylines store → customer for all active orders
  const activeRoutes = orders.filter((o) => o.status !== "delivered");

  const mapCenter =
    activeOrder?.store?.coordinates ||
    stores[0]?.coordinates || { lat: 31.2232, lng: 75.7617 };

  const stats = {
    totalOrders: orders.length,
    pendingOrders: orders.filter((o) => o.status === "pending").length,
    activeDeliveries: orders.filter((o) => o.status !== "delivered" && o.status !== "pending").length,
    completedOrders: orders.filter((o) => o.status === "delivered").length,
    totalStores: stores.length,
    totalPartners: partners.length,
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 space-y-6">
      <ToastContainer toasts={toasts} removeToast={removeToast} />
      
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 to-indigo-600 rounded-2xl p-6 text-white shadow-xl relative overflow-hidden">
        <div className="pointer-events-none absolute -top-10 -right-10 w-40 h-40 bg-animated-glow rounded-full blur-3xl opacity-70" />
        <div className="relative z-10">
          <h1 className="text-3xl font-bold mb-2">⚙️ Admin Dashboard</h1>
          <p className="text-purple-100">
            Manage orders, assign delivery partners, and monitor operations
          </p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <div className="bg-white rounded-xl border-2 border-slate-200 p-4 shadow-lg card-hover">
          <div className="text-2xl mb-1">📦</div>
          <p className="text-xs text-slate-600 mb-1">Total Orders</p>
          <p className="text-2xl font-bold text-slate-900">{stats.totalOrders}</p>
        </div>
        <div className="bg-white rounded-xl border-2 border-slate-200 p-4 shadow-lg card-hover">
          <div className="text-2xl mb-1">⏳</div>
          <p className="text-xs text-slate-600 mb-1">Pending</p>
          <p className="text-2xl font-bold text-yellow-600">{stats.pendingOrders}</p>
        </div>
        <div className="bg-white rounded-xl border-2 border-slate-200 p-4 shadow-lg card-hover">
          <div className="text-2xl mb-1">🚀</div>
          <p className="text-xs text-slate-600 mb-1">Active</p>
          <p className="text-2xl font-bold text-blue-600">{stats.activeDeliveries}</p>
        </div>
        <div className="bg-white rounded-xl border-2 border-slate-200 p-4 shadow-lg card-hover">
          <div className="text-2xl mb-1">✅</div>
          <p className="text-xs text-slate-600 mb-1">Completed</p>
          <p className="text-2xl font-bold text-green-600">{stats.completedOrders}</p>
        </div>
        <div className="bg-white rounded-xl border-2 border-slate-200 p-4 shadow-lg card-hover">
          <div className="text-2xl mb-1">🏪</div>
          <p className="text-xs text-slate-600 mb-1">Stores</p>
          <p className="text-2xl font-bold text-purple-600">{stats.totalStores}</p>
        </div>
        <div className="bg-white rounded-xl border-2 border-slate-200 p-4 shadow-lg card-hover">
          <div className="text-2xl mb-1">🚚</div>
          <p className="text-xs text-slate-600 mb-1">Partners</p>
          <p className="text-2xl font-bold text-red-600">{stats.totalPartners}</p>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-[2fr,1.2fr] items-start">
        {/* Map Section */}
        <div className="h-[600px] rounded-2xl overflow-hidden shadow-xl border-2 border-slate-200">
          {loading ? (
            <div className="h-full flex items-center justify-center bg-slate-100">
              <div className="text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
                <p className="text-slate-600">Loading map data...</p>
              </div>
            </div>
          ) : (
            <MapView center={mapCenter}>
              {/* Store markers */}
              {stores.map((s) => (
                <Marker key={s._id} position={s.coordinates} icon={greenIcon}>
                  <Popup>
                    <div className="text-sm">
                      <div className="font-bold text-green-700">🏪 {s.name}</div>
                      {s.address && <div className="text-xs mt-1">{s.address}</div>}
                    </div>
                  </Popup>
                </Marker>
              ))}
              {/* Order customer + partner markers and routes */}
              {activeRoutes.map((o) => (
                <React.Fragment key={o._id}>
                  <Marker position={o.customerLocation} icon={blueIcon}>
                    <Popup>
                      <div className="text-sm">
                        <div className="font-bold">📍 Order #{o._id.slice(-6)}</div>
                        <div className="text-xs mt-1">Customer location</div>
                      </div>
                    </Popup>
                  </Marker>
                  {o.deliveryPartner?.location && (
                    <Marker position={o.deliveryPartner.location} icon={redIcon}>
                      <Popup>
                        <div className="text-sm">
                          <div className="font-bold text-red-700">🚚 {o.deliveryPartner.name}</div>
                          <div className="text-xs mt-1">Delivery partner</div>
                        </div>
                      </Popup>
                    </Marker>
                  )}
                  <Polyline
                    positions={[o.store.coordinates, o.customerLocation]}
                    pathOptions={{ color: "#2563eb", weight: 4, dashArray: "8 4", opacity: 0.7 }}
                  />
                </React.Fragment>
              ))}
            </MapView>
          )}
        </div>

        {/* Side Panel */}
        <div className="space-y-4">
          {/* Orders List */}
          <div className="bg-white rounded-2xl border-2 border-slate-200 p-5 shadow-lg">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-slate-900">All Orders</h3>
              <button
                onClick={loadData}
                className="text-sm text-purple-600 hover:text-purple-700 font-medium"
              >
                🔄 Refresh
              </button>
            </div>
            {loading ? (
              <div className="space-y-2">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-16 bg-slate-200 rounded-lg animate-pulse-slow" />
                ))}
              </div>
            ) : orders.length === 0 ? (
              <div className="text-center py-8">
                <div className="text-4xl mb-2">📭</div>
                <p className="text-sm text-slate-500">No orders yet.</p>
              </div>
            ) : (
              <div className="space-y-2 max-h-[300px] overflow-y-auto">
                {orders.map((o) => (
                  <button
                    key={o._id}
                    onClick={() => setSelectedOrderId(o._id)}
                    className={`w-full text-left rounded-xl border-2 p-3 transition-all ${
                      selectedOrderId === o._id
                        ? "border-purple-500 bg-purple-50 shadow-md"
                        : "border-slate-200 hover:border-slate-300 hover:bg-slate-50"
                    }`}
                  >
                    <div className="flex justify-between items-start mb-1">
                      <span className="font-semibold text-slate-900 text-sm">
                        {typeof o.store === "object" ? o.store.name : "Store"}
                      </span>
                      <span className={`status-badge ${getStatusColor(o.status)}`}>
                        {o.status.replace(/_/g, " ")}
                      </span>
                    </div>
                    <div className="text-xs text-slate-600">
                      Customer: {typeof o.customer === "object" ? o.customer.name : o.user?.name || "N/A"}
                    </div>
                    <div className="text-xs text-slate-500 mt-1">
                      {o.items.map((i) => `${i.name} ×${i.quantity}`).join(", ")}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Assignment Panel */}
          {activeOrder && (
            <div className="bg-white rounded-2xl border-2 border-slate-200 p-5 shadow-lg">
              <h3 className="text-lg font-semibold text-slate-900 mb-4">Assign Delivery Partner</h3>
              <div className="space-y-3 text-sm">
                <div>
                  <span className="text-slate-600">Order ID:</span>
                  <span className="font-mono text-xs ml-2">{activeOrder._id.slice(-8)}</span>
                </div>
                <div>
                  <span className="text-slate-600">Status:</span>
                  <span className={`status-badge ${getStatusColor(activeOrder.status)} ml-2`}>
                    {activeOrder.status.replace(/_/g, " ")}
                  </span>
                </div>
                {activeOrder.deliveryPartner && (
                  <div className="p-2 bg-blue-50 rounded-lg">
                    <span className="text-xs text-slate-600">Currently assigned:</span>
                    <div className="font-semibold text-blue-700">
                      {typeof activeOrder.deliveryPartner === "object"
                        ? activeOrder.deliveryPartner.name
                        : "Partner"}
                    </div>
                  </div>
                )}
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Select Partner:
                  </label>
                  <select
                    value={selectedPartnerId}
                    onChange={(e) => setSelectedPartnerId(e.target.value)}
                    className="w-full rounded-lg border-2 border-slate-200 px-3 py-2 text-sm focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-200"
                  >
                    <option value="">Choose a partner...</option>
                    {partners.map((p) => (
                      <option key={p._id} value={p._id}>
                        {p.name} ({p.email})
                      </option>
                    ))}
                  </select>
                </div>
                <button
                  onClick={handleAssign}
                  disabled={!selectedPartnerId || assigning}
                  className="w-full btn-primary py-2.5"
                >
                  {assigning ? (
                    <span className="flex items-center justify-center gap-2">
                      <span className="animate-spin">⏳</span> Assigning...
                    </span>
                  ) : (
                    "✅ Assign Order"
                  )}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;


