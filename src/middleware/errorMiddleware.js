export function notFound(req, res, next) {
  res.status(404).json({ success: false, message: `Route not found: ${req.method} ${req.originalUrl}` });
}

export function errorHandler(err, req, res, next) {
  let statusCode = err.statusCode || 500;
  let message = err.message || "Internal server error";

  if (err.name === "ValidationError") {
    statusCode = 400;
    message = Object.values(err.errors).map((item) => item.message).join(", ");
  } else if (err.code === 11000) {
    statusCode = 409;
    message = "A record with this value already exists.";
  } else if (err.name === "CastError") {
    statusCode = 400;
    message = "Invalid resource ID.";
  }

  const response = { success: false, message };
  if (process.env.NODE_ENV !== "production" && statusCode === 500) response.stack = err.stack;
  res.status(statusCode).json(response);
}
