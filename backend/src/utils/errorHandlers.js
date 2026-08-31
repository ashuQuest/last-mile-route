// 404 handler for unknown routes
export const notFoundHandler = (req, res, next) => {
  res.status(404).json({ message: `Route not found: ${req.originalUrl}` });
};

// Centralized error handler
export const errorHandler = (err, req, res, next) => {
  console.error("Unhandled error:", err);
  const status = err.statusCode || 500;
  res.status(status).json({
    message: err.message || "Internal server error"
  });
};


