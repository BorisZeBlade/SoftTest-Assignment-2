const express = require('express');

module.exports = function createCourseRouter(pool) {
  const router = express.Router();

  router.post('/', async (req, res, next) => {
    try {
      const { course_name, instructor, credit_hours } = req.body;
      if (!course_name || !instructor || !credit_hours) {
        return res.status(400).json({ error: 'course_name, instructor and credit_hours are required.' });
      }

      const result = await pool.query(
        `INSERT INTO courses (course_name, instructor, credit_hours)
         VALUES ($1, $2, $3)
         RETURNING *`,
        [course_name.trim(), instructor.trim(), credit_hours]
      );

      return res.status(201).json(result.rows[0]);
    } catch (error) {
      return next(error);
    }
  });

  router.get('/', async (req, res, next) => {
    try {
      const result = await pool.query('SELECT * FROM courses ORDER BY id');
      return res.json(result.rows);
    } catch (error) {
      return next(error);
    }
  });

  router.get('/:id', async (req, res, next) => {
    try {
      const result = await pool.query('SELECT * FROM courses WHERE id = $1', [req.params.id]);
      if (result.rowCount === 0) {
        return res.status(404).json({ error: 'Course not found.' });
      }
      return res.json(result.rows[0]);
    } catch (error) {
      return next(error);
    }
  });

  router.put('/:id', async (req, res, next) => {
    try {
      const { course_name, instructor, credit_hours } = req.body;
      if (!course_name || !instructor || !credit_hours) {
        return res.status(400).json({ error: 'course_name, instructor and credit_hours are required.' });
      }

      const result = await pool.query(
        `UPDATE courses
         SET course_name = $1, instructor = $2, credit_hours = $3
         WHERE id = $4
         RETURNING *`,
        [course_name.trim(), instructor.trim(), credit_hours, req.params.id]
      );

      if (result.rowCount === 0) {
        return res.status(404).json({ error: 'Course not found.' });
      }

      return res.json(result.rows[0]);
    } catch (error) {
      return next(error);
    }
  });

  router.delete('/:id', async (req, res, next) => {
    try {
      const result = await pool.query('DELETE FROM courses WHERE id = $1 RETURNING *', [req.params.id]);
      if (result.rowCount === 0) {
        return res.status(404).json({ error: 'Course not found.' });
      }
      return res.json({ message: 'Course deleted successfully.' });
    } catch (error) {
      return next(error);
    }
  });

  return router;
};
