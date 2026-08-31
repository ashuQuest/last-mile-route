import React, { useState } from "react";

const products = [
  { id: 1, name: "Express Parcel", price: 150, description: "Fast delivery within 24 hours", icon: "📦" },
  { id: 2, name: "Documents", price: 80, description: "Secure document delivery", icon: "📄" },
  { id: 3, name: "Food Delivery", price: 120, description: "Fresh meals delivered hot", icon: "🍔" },
  { id: 4, name: "Electronics", price: 250, description: "Careful handling guaranteed", icon: "📱" },
  { id: 5, name: "Furniture", price: 450, description: "Large item delivery", icon: "🪑" },
  { id: 6, name: "Pharmacy", price: 100, description: "Medical supplies delivery", icon: "💊" },
];

const ProductCatalog = ({ onSelectProducts }) => {
  const [selectedProducts, setSelectedProducts] = useState({});

  const toggleProduct = (product) => {
    setSelectedProducts((prev) => {
      const newState = { ...prev };
      if (newState[product.id]) {
        delete newState[product.id];
      } else {
        newState[product.id] = { ...product, quantity: 1 };
      }
      return newState;
    });
  };

  const updateQuantity = (productId, quantity) => {
    if (quantity < 1) return;
    setSelectedProducts((prev) => ({
      ...prev,
      [productId]: { ...prev[productId], quantity },
    }));
  };

  const handleConfirm = () => {
    const items = Object.values(selectedProducts).map((p) => ({
      name: p.name,
      quantity: p.quantity,
      price: p.price,
    }));
    onSelectProducts(items);
  };

  const total = Object.values(selectedProducts).reduce(
    (sum, p) => sum + p.price * p.quantity,
    0
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-slate-900">Select Products</h3>
        {Object.keys(selectedProducts).length > 0 && (
          <span className="text-sm text-slate-600">
            {Object.keys(selectedProducts).length} selected
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {products.map((product) => {
          const isSelected = !!selectedProducts[product.id];
          return (
            <div
              key={product.id}
              onClick={() => toggleProduct(product)}
              className={`p-4 rounded-xl border-2 cursor-pointer transition-all duration-200 card-hover ${
                isSelected
                  ? "border-blue-500 bg-blue-50"
                  : "border-slate-200 bg-white hover:border-slate-300"
              }`}
            >
              <div className="flex flex-col gap-3">
                <div className="flex items-start gap-3">
                  <span className="text-2xl">{product.icon}</span>
                  <div className="flex-1">
                    <div className="font-semibold text-slate-900">{product.name}</div>
                    <div className="text-xs text-slate-500 mt-1">{product.description}</div>
                    <div className="text-sm font-medium text-blue-600 mt-1">
                      ₹{product.price.toFixed(2)}
                    </div>
                  </div>
                </div>
                {isSelected && (
                  <div className="flex items-center justify-center gap-3 pt-2 border-t border-slate-200">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        updateQuantity(product.id, selectedProducts[product.id].quantity - 1);
                      }}
                      className="w-8 h-8 rounded-lg bg-blue-500 text-white flex items-center justify-center text-base font-bold hover:bg-blue-600 transition-colors shadow-sm"
                    >
                      −
                    </button>
                    <span className="w-12 text-center font-bold text-lg text-slate-900">
                      {selectedProducts[product.id].quantity}
                    </span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        updateQuantity(product.id, selectedProducts[product.id].quantity + 1);
                      }}
                      className="w-8 h-8 rounded-lg bg-blue-500 text-white flex items-center justify-center text-base font-bold hover:bg-blue-600 transition-colors shadow-sm"
                    >
                      +
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {Object.keys(selectedProducts).length > 0 && (
        <div className="sticky bottom-0 bg-white border-t-2 border-slate-200 p-4 rounded-t-xl shadow-lg">
          <div className="flex items-center justify-between mb-3">
            <span className="font-semibold text-slate-900">Total:</span>
            <span className="text-xl font-bold text-blue-600">₹{total.toFixed(2)}</span>
          </div>
          <button
            onClick={handleConfirm}
            className="w-full btn-primary py-3 text-base"
          >
            Confirm Selection
          </button>
        </div>
      )}
    </div>
  );
};

export default ProductCatalog;

