import React, { useState } from "react";
import { useAuth } from "../state/AuthContext.jsx";

const ReviewModal = ({ order, onClose, onReviewSubmitted }) => {
  const { api } = useAuth();
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!rating) return;

    setSubmitting(true);
    try {
      await api.patch(`/orders/${order._id}/review`, {
        rating,
        comment: comment.trim() || undefined
      });
      onReviewSubmitted({ rating, comment });
      onClose();
    } catch (error) {
      console.error("Failed to submit review", error);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div
        className="bg-white rounded-2xl shadow-2xl max-w-md w-full"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-6 rounded-t-2xl flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold mb-1">Rate Your Delivery</h2>
            <p className="text-blue-100 text-sm">Order #{order._id.slice(-6)}</p>
          </div>
          <button
            onClick={onClose}
            className="text-white hover:text-gray-200 text-2xl font-bold w-10 h-10 flex items-center justify-center rounded-full hover:bg-white/20 transition"
          >
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div>
            <div className="text-sm font-semibold text-slate-700 mb-3 text-center">
              How was your delivery experience?
            </div>
            <div className="flex justify-center gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  className={`text-4xl transition-transform hover:scale-110 ${
                    star <= rating ? "text-yellow-400" : "text-slate-300"
                  }`}
                >
                  ⭐
                </button>
              ))}
            </div>
            <div className="text-center mt-2 text-sm font-semibold text-slate-700">
              {rating === 5 && "Excellent"}
              {rating === 4 && "Very Good"}
              {rating === 3 && "Good"}
              {rating === 2 && "Fair"}
              {rating === 1 && "Poor"}
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              Your Review (Optional)
            </label>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Share your experience..."
              rows="4"
              className="w-full rounded-lg border-2 border-slate-200 px-4 py-2 text-sm focus:border-blue-500 focus:outline-none resize-none"
            />
          </div>

          <div className="flex gap-3 pt-4 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 btn-secondary py-3"
            >
              Skip
            </button>
            <button
              type="submit"
              disabled={submitting || !rating}
              className="flex-1 btn-primary py-3"
            >
              {submitting ? "Submitting..." : "Submit Review"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ReviewModal;

