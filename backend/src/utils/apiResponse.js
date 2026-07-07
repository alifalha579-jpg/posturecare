/**
 * Consistent JSON response helpers.
 */

exports.success = (res, data = {}, message = "Success", statusCode = 200) =>
  res.status(statusCode).json({ success: true, message, data });

exports.created = (res, data = {}, message = "Created") =>
  res.status(201).json({ success: true, message, data });

exports.error = (res, message = "Error", statusCode = 400, details = null) => {
  const body = { success: false, message };
  if (details) body.details = details;
  return res.status(statusCode).json(body);
};
