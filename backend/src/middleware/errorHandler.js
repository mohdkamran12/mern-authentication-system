const errorHandler = (err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }

  const status = err.statusCode || 500;
  const message =
    status === 500 ? "Something went wrong. Please try again." : err.message;

  if (process.env.NODE_ENV !== "production") {
    console.error(err);
  }

  res.status(status).json({
    message,
    ...(process.env.NODE_ENV !== "production" && status === 500
      ? { debug: err.message }
      : {}),
  });
};

module.exports = errorHandler;
