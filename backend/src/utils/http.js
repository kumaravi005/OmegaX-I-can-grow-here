function ok(res, data, message = "Operation successful") {
  return res.json({ success: true, data, message });
}

function created(res, data, message = "Created successfully") {
  return res.status(201).json({ success: true, data, message });
}

function fail(res, status, code, message, details) {
  return res.status(status).json({
    success: false,
    error: { code, message, details }
  });
}

module.exports = { ok, created, fail };
