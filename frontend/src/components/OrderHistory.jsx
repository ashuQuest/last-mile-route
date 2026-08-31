import React, { useEffect, useState } from "react";
import axios from "axios";
import { useAuth } from "../state/AuthContext.jsx";

const OrderHistory = () => {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const res = await axios.get("/api/orders");
        // Filter orders for current customer
        const customerOrders = res.data.filter(
          (order) => order.customer?._id === user?._id || order.customer === user?._id
        );
        setOrders(customerOrders);
      } catch (error) {
        console.error("Failed to fetch orders", error);
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchOrders();
    }
  }, [user]);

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

  if (loading) {
    return (
      <div className="space-y-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-20 bg-slate-200 rounded-xl animate-pulse-slow" />
        ))}
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="text-4xl mb-4">📦</div>
        <p className="text-slate-500">No orders yet. Create your first order!</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <h3 className="text-lg font-semibold text-slate-900 mb-4">Order History</h3>
      {orders.map((order) => (
        <div
          key={order._id}
          className="bg-white rounded-xl border border-slate-200 p-4 card-hover"
        >
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <span className="font-semibold text-slate-900">Order #{order._id.slice(-6)}</span>
                <span className={`status-badge ${getStatusColor(order.status)}`}>
                  {order.status.replace("_", " ")}
                </span>
              </div>
              <div className="text-sm text-slate-600 space-y-1">
                <div>
                  Items: {order.items.map((i) => `${i.name} (${i.quantity})`).join(", ")}
                </div>
                {order.store && (
                  <div>Store: {typeof order.store === "object" ? order.store.name : "N/A"}</div>
                )}
                {order.deliveryPartner && (
                  <div>
                    Partner:{" "}
                    {typeof order.deliveryPartner === "object"
                      ? order.deliveryPartner.name
                      : "Not assigned"}
                  </div>
                )}
                {order.paymentMethod && (
                  <div>
                    Payment: {order.paymentMethod === "cash_on_delivery" ? "💵 Cash on Delivery" : "📱 UPI"}
                  </div>
                )}
                {order.review?.rating && (
                  <div className="flex items-center gap-2 mt-2">
                    <span className="text-yellow-500">{"⭐".repeat(order.review.rating)}</span>
                    <span className="text-xs text-slate-500">
                      {order.review.comment && `"${order.review.comment}"`}
                    </span>
                  </div>
                )}
                <div className="text-xs text-slate-400">
                  Created: {new Date(order.createdAt).toLocaleString()}
                </div>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default OrderHistory;

