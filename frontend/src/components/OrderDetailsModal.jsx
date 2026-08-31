import React from "react";

const OrderDetailsModal = ({ order, onClose, onCancel, onReorder }) => {
  if (!order) return null;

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

  const canCancel = order.status === "pending" || order.status === "accepted";
  const canReorder = order.status === "delivered";

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div
        className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 bg-gradient-to-r from-blue-600 to-purple-600 text-white p-6 rounded-t-2xl flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold mb-1">Order Details</h2>
            <p className="text-blue-100 text-sm">Order #{order._id.slice(-8)}</p>
          </div>
          <button
            onClick={onClose}
            className="text-white hover:text-gray-200 text-2xl font-bold w-10 h-10 flex items-center justify-center rounded-full hover:bg-white/20 transition"
          >
            ×
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Status */}
          <div className="bg-slate-50 rounded-xl p-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-slate-700">Current Status</span>
              <span className={`status-badge ${getStatusColor(order.status)} text-sm px-3 py-1`}>
                {order.status.replace(/_/g, " ").toUpperCase()}
              </span>
            </div>
          </div>

          {/* Items */}
          <div>
            <h3 className="font-semibold text-slate-900 mb-3 flex items-center gap-2">
              <span>📦</span> Order Items
            </h3>
            <div className="space-y-2">
              {order.items.map((item, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between p-3 bg-slate-50 rounded-lg"
                >
                  <div>
                    <span className="font-medium text-slate-900">{item.name}</span>
                    {item.price && (
                      <span className="text-sm text-slate-500 ml-2">₹{item.price.toFixed(2)} each</span>
                    )}
                  </div>
                  <span className="font-semibold text-blue-600">×{item.quantity}</span>
                </div>
              ))}
            </div>
            {order.items.reduce((sum, item) => sum + (item.price || 0) * item.quantity, 0) > 0 && (
              <div className="mt-4 pt-4 border-t border-slate-200 flex justify-between items-center">
                <span className="font-semibold text-slate-900">Total</span>
                <span className="text-2xl font-bold text-blue-600">
                  ₹{order.items.reduce((sum, item) => sum + (item.price || 0) * item.quantity, 0).toFixed(2)}
                </span>
              </div>
            )}
          </div>

          {/* Store Info */}
          {order.store && (
            <div>
              <h3 className="font-semibold text-slate-900 mb-3 flex items-center gap-2">
                <span>🏪</span> Pickup Location
              </h3>
              <div className="bg-slate-50 rounded-lg p-4">
                <div className="font-medium text-slate-900">
                  {typeof order.store === "object" ? order.store.name : "Store"}
                </div>
                {typeof order.store === "object" && order.store.address && (
                  <div className="text-sm text-slate-600 mt-1">{order.store.address}</div>
                )}
              </div>
            </div>
          )}

          {/* Payment Method */}
          {order.paymentMethod && (
            <div>
              <h3 className="font-semibold text-slate-900 mb-3 flex items-center gap-2">
                <span>💳</span> Payment Method
              </h3>
              <div className="bg-slate-50 rounded-lg p-4">
                <div className="font-medium text-slate-900">
                  {order.paymentMethod === "cash_on_delivery" ? "💵 Cash on Delivery" : "📱 UPI Payment"}
                </div>
                {order.paymentMethod === "upi" && order.upiId && (
                  <div className="text-sm text-slate-600 mt-1">UPI ID: {order.upiId}</div>
                )}
              </div>
            </div>
          )}

          {/* Delivery Partner */}
          {order.deliveryPartner && (
            <div>
              <h3 className="font-semibold text-slate-900 mb-3 flex items-center gap-2">
                <span>🚚</span> Delivery Partner
              </h3>
              <div className="bg-slate-50 rounded-lg p-4">
                <div className="font-medium text-slate-900">
                  {typeof order.deliveryPartner === "object"
                    ? order.deliveryPartner.name
                    : "Assigned"}
                </div>
                {typeof order.deliveryPartner === "object" && order.deliveryPartner.email && (
                  <div className="text-sm text-slate-600 mt-1">{order.deliveryPartner.email}</div>
                )}
              </div>
            </div>
          )}

          {/* Review */}
          {order.review?.rating && (
            <div>
              <h3 className="font-semibold text-slate-900 mb-3 flex items-center gap-2">
                <span>⭐</span> Your Review
              </h3>
              <div className="bg-gradient-to-r from-yellow-50 to-orange-50 rounded-lg p-4 border-2 border-yellow-200">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-2xl">{"⭐".repeat(order.review.rating)}</span>
                  <span className="text-sm text-slate-600">
                    {order.review.rating === 5 && "Excellent"}
                    {order.review.rating === 4 && "Very Good"}
                    {order.review.rating === 3 && "Good"}
                    {order.review.rating === 2 && "Fair"}
                    {order.review.rating === 1 && "Poor"}
                  </span>
                </div>
                {order.review.comment && (
                  <div className="text-sm text-slate-700 italic mt-2">"{order.review.comment}"</div>
                )}
                {order.review.reviewedAt && (
                  <div className="text-xs text-slate-500 mt-2">
                    Reviewed on {new Date(order.review.reviewedAt).toLocaleString()}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Timestamps */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <div className="text-xs text-slate-500 mb-1">Created</div>
              <div className="text-sm font-medium text-slate-900">
                {new Date(order.createdAt).toLocaleString()}
              </div>
            </div>
            {order.updatedAt && (
              <div>
                <div className="text-xs text-slate-500 mb-1">Last Updated</div>
                <div className="text-sm font-medium text-slate-900">
                  {new Date(order.updatedAt).toLocaleString()}
                </div>
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-4 border-t border-slate-200">
            {canCancel && onCancel && (
              <button
                onClick={() => {
                  onCancel(order._id);
                  onClose();
                }}
                className="flex-1 btn-secondary py-3"
              >
                ❌ Cancel Order
              </button>
            )}
            {canReorder && onReorder && (
              <button
                onClick={() => {
                  onReorder(order);
                  onClose();
                }}
                className="flex-1 btn-primary py-3"
              >
                🔄 Reorder
              </button>
            )}
            <button onClick={onClose} className="flex-1 btn-secondary py-3">
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderDetailsModal;

