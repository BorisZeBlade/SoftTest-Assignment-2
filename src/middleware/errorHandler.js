function errorHandler(err, req, res, next) {
  console.error(err);

  if (err.code === '23505') {
    return res.status(409).json({ error: 'Duplicate value violates a unique constraint.' });
  }

  if (err.code === '23503') {
    return res.status(400).json({ error: 'Referenced student or course does not exist.' });
  }

  if (err.code === '23514') {
    return res.status(400).json({ error: 'Validation failed at the database level.' });
  }

  return res.status(500).json({ error: 'Internal server error.' });
}

module.exports = errorHandler;
