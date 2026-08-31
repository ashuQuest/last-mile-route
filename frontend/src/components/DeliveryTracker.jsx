import React from "react";

const DeliveryTracker = ({ order }) => {
  if (!order) return null;

  const steps = [
    { key: "pending", label: "Order Placed", icon: "📝" },
    { key: "accepted", label: "Accepted", icon: "✅" },
    { key: "picked", label: "Picked Up", icon: "📦" },
    { key: "out_for_delivery", label: "Out for Delivery", icon: "🚚" },
    { key: "delivered", label: "Delivered", icon: "🎉" },
  ];

  const currentStepIndex = steps.findIndex((s) => s.key === order.status);
  const isCompleted = (index) => index <= currentStepIndex;

  return (
    <div className="bg-white rounded-xl border-2 border-slate-200 p-6">
      <h3 className="text-lg font-semibold text-slate-900 mb-6 flex items-center gap-2">
        <span>📍</span> Delivery Tracking
      </h3>
      <div className="space-y-4 relative">
        {steps.map((step, index) => {
          const completed = isCompleted(index);
          const isCurrent = index === currentStepIndex;
          return (
            <div key={step.key} className="flex items-start gap-4 relative">
              <div className="relative">
                <div
                  className={`flex-shrink-0 w-12 h-12 rounded-full flex items-center justify-center text-xl transition-all z-10 relative ${
                    completed
                      ? "bg-gradient-to-br from-blue-500 to-purple-500 text-white shadow-lg"
                      : "bg-slate-100 text-slate-400"
                  } ${isCurrent ? "ring-4 ring-blue-200" : ""}`}
                >
                  {completed ? "✓" : step.icon}
                </div>
                {completed && index < steps.length - 1 && (
                  <div className="absolute left-1/2 top-12 w-0.5 h-8 bg-gradient-to-b from-blue-500 to-purple-500 transform -translate-x-1/2" />
                )}
              </div>
              <div className="flex-1 pt-2">
                <div
                  className={`font-semibold ${
                    completed ? "text-slate-900" : "text-slate-400"
                  }`}
                >
                  {step.label}
                </div>
                {isCurrent && (
                  <div className="text-xs text-blue-600 mt-1 font-medium">
                    Current status
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default DeliveryTracker;

