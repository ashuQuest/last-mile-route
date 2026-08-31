import React, { useState } from "react";

const PaymentModal = ({ order, onClose, onConfirm }) => {
  const [paymentMethod, setPaymentMethod] = useState("cash_on_delivery");
  const [upiId, setUpiId] = useState("");
  const [showQR, setShowQR] = useState(false);

  const handleConfirm = () => {
    onConfirm({
      paymentMethod,
      upiId: paymentMethod === "upi" ? upiId : null
    });
  };

  const generateQRCode = () => {
    // Generate a mock UPI QR code data
    const upiData = `upi://pay?pa=${upiId}&pn=LastMileDelivery&am=${order.items.reduce((s, i) => s + (i.price || 0) * i.quantity, 0).toFixed(2)}&cu=INR`;
    return upiData;
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div
        className="bg-white rounded-2xl shadow-2xl max-w-md w-full"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-gradient-to-r from-green-600 to-emerald-600 text-white p-6 rounded-t-2xl flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold mb-1">Payment Method</h2>
            <p className="text-green-100 text-sm">Select payment option for delivery</p>
          </div>
          <button
            onClick={onClose}
            className="text-white hover:text-gray-200 text-2xl font-bold w-10 h-10 flex items-center justify-center rounded-full hover:bg-white/20 transition"
          >
            ×
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div>
            <div className="text-sm font-semibold text-slate-700 mb-3">Order Total</div>
            <div className="text-3xl font-bold text-green-600 mb-4">
              ₹{order.items.reduce((s, i) => s + (i.price || 0) * i.quantity, 0).toFixed(2)}
            </div>
          </div>

          <div>
            <div className="text-sm font-semibold text-slate-700 mb-3">Select Payment Method</div>
            <div className="space-y-3">
              <label className="flex items-center gap-3 p-4 border-2 rounded-xl cursor-pointer transition hover:bg-slate-50">
                <input
                  type="radio"
                  name="payment"
                  value="cash_on_delivery"
                  checked={paymentMethod === "cash_on_delivery"}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="w-5 h-5 text-green-600"
                />
                <div className="flex-1">
                  <div className="font-semibold text-slate-900">💵 Cash on Delivery</div>
                  <div className="text-xs text-slate-500">Pay when you receive the order</div>
                </div>
              </label>

              <label className="flex items-center gap-3 p-4 border-2 rounded-xl cursor-pointer transition hover:bg-slate-50">
                <input
                  type="radio"
                  name="payment"
                  value="upi"
                  checked={paymentMethod === "upi"}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="w-5 h-5 text-green-600"
                />
                <div className="flex-1">
                  <div className="font-semibold text-slate-900">📱 UPI Payment</div>
                  <div className="text-xs text-slate-500">Pay via UPI apps</div>
                </div>
              </label>
            </div>
          </div>

          {paymentMethod === "upi" && (
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Enter UPI ID
                </label>
                <input
                  type="text"
                  placeholder="yourname@upi"
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  className="w-full rounded-lg border-2 border-slate-200 px-4 py-2 text-sm focus:border-green-500 focus:outline-none"
                />
              </div>
              {upiId && (
                <div className="bg-slate-50 rounded-lg p-4 text-center">
                  <div className="text-sm text-slate-600 mb-2">Scan QR Code to Pay</div>
                  <div className="bg-white p-4 rounded-lg inline-block border-2 border-slate-200">
                    <div className="w-48 h-48 bg-slate-200 rounded flex items-center justify-center text-slate-400">
                      <div className="text-center">
                        <div className="text-4xl mb-2">📱</div>
                        <div className="text-xs">QR Code</div>
                        <div className="text-xs mt-1 font-mono">{upiId}</div>
                        <div className="text-xs mt-1">
                          ₹{order.items.reduce((s, i) => s + (i.price || 0) * i.quantity, 0).toFixed(2)}
                        </div>
                      </div>
                    </div>
                  </div>
                  <p className="text-xs text-slate-500 mt-2">
                    Scan with any UPI app (PhonePe, Google Pay, Paytm, etc.)
                  </p>
                </div>
              )}
            </div>
          )}

          <div className="flex gap-3 pt-4 border-t border-slate-200">
            <button
              onClick={onClose}
              className="flex-1 btn-secondary py-3"
            >
              Cancel
            </button>
            <button
              onClick={handleConfirm}
              disabled={paymentMethod === "upi" && !upiId}
              className="flex-1 btn-primary py-3"
            >
              Confirm Payment
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PaymentModal;

