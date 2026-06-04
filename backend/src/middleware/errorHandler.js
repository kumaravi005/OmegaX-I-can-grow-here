const { fail } = require("../utils/http");

function notFound(req, res) {
  return fail(res, 404, "NOT_FOUND", `Route ${req.method} ${req.originalUrl} not found`);
}

function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);

  if (error.name === "ZodError") {
    return fail(res, 400, "VALIDATION_ERROR", "Request validation failed", error.flatten());
  }

  if (error.code === "23505") {
    return fail(res, 409, "RESOURCE_CONFLICT", "A record with this unique value already exists");
  }

  console.error(error);
  return fail(res, 500, "INTERNAL_ERROR", "Something went wrong");
}

module.exports = { notFound, errorHandler };
