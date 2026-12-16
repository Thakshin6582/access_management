export function notFound(req, res) {
  res.status(404).json({ message: 'API endpoint not found.' });
}

export function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);
  if (error.code === 11000) {
    return res.status(409).json({ message: 'This email address is already registered.' });
  }
  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Invalid JSON request.' });
  }
  if (error.type === 'entity.too.large') {
    return res.status(413).json({ message: 'Request is too large.' });
  }
  const status = error.status >= 400 && error.status < 500 ? error.status : 500;
  if (status === 500) console.error('Server error:', error.name, error.code || '');
  res.status(status).json({
    message: status === 500 ? 'Something went wrong on the server.' : error.message,
  });
}
