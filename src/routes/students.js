const express = require('express');
const { calculateFinalGrade, finalGradeToGpa } = require('../utils/finalGrade');

module.exports = function createStudentRouter(pool) {
  const router = express.Router();

  router.post('/', async (req, res, next) => {
    try {
      const { name, email } = req.body;

      if (!name || !email) {
        return res.status(400).json({ error: 'name and email are required.' });
      }

      const result = await pool.query(
        'INSERT INTO students (name, email) VALUES ($1, $2) RETURNING *',
        [name.trim(), email.trim().toLowerCase()]
      );

      return res.status(201).json(result.rows[0]);
    } catch (error) {
      return next(error);
    }
  });

  router.get('/', async (req, res, next) => {
    try {
      const result = await pool.query('SELECT * FROM students ORDER BY id');
      return res.json(result.rows);
    } catch (error) {
      return next(error);
    }
  });

  router.get('/:id', async (req, res, next) => {
    try {
      const result = await pool.query('SELECT * FROM students WHERE id = $1', [req.params.id]);
      if (result.rowCount === 0) {
        return res.status(404).json({ error: 'Student not found.' });
      }
      return res.json(result.rows[0]);
    } catch (error) {
      return next(error);
    }
  });

  router.put('/:id', async (req, res, next) => {
    try {
      const { name, email } = req.body;
      if (!name || !email) {
        return res.status(400).json({ error: 'name and email are required.' });
      }

      const result = await pool.query(
        'UPDATE students SET name = $1, email = $2 WHERE id = $3 RETURNING *',
        [name.trim(), email.trim().toLowerCase(), req.params.id]
      );

      if (result.rowCount === 0) {
        return res.status(404).json({ error: 'Student not found.' });
      }

      return res.json(result.rows[0]);
    } catch (error) {
      return next(error);
    }
  });

  router.delete('/:id', async (req, res, next) => {
    try {
      const result = await pool.query('DELETE FROM students WHERE id = $1 RETURNING *', [req.params.id]);
      if (result.rowCount === 0) {
        return res.status(404).json({ error: 'Student not found.' });
      }
      return res.json({ message: 'Student deleted successfully.' });
    } catch (error) {
      return next(error);
    }
  });

  router.get('/:studentId/grades', async (req, res, next) => {
    try {
      const result = await pool.query(
        `SELECT e.*, c.course_name, c.instructor, c.credit_hours
         FROM enrollments e
         JOIN courses c ON e.course_id = c.id
         WHERE e.student_id = $1
         ORDER BY e.id`,
        [req.params.studentId]
      );

      const rows = result.rows.map((row) => ({
        ...row,
        final_grade: calculateFinalGrade(row)
      }));

      return res.json(rows);
    } catch (error) {
      return next(error);
    }
  });

  router.get('/:studentId/gpa', async (req, res, next) => {
    try {
      const result = await pool.query(
        'SELECT * FROM enrollments WHERE student_id = $1 ORDER BY id',
        [req.params.studentId]
      );

      if (result.rowCount === 0) {
        return res.json({ student_id: Number(req.params.studentId), gpa: 0, courses_count: 0 });
      }

      const gpas = result.rows.map((row) => finalGradeToGpa(calculateFinalGrade(row)));
      const avgGpa = gpas.reduce((sum, value) => sum + value, 0) / gpas.length;

      return res.json({
        student_id: Number(req.params.studentId),
        gpa: Number(avgGpa.toFixed(2)),
        courses_count: result.rowCount
      });
    } catch (error) {
      return next(error);
    }
  });

  return router;
};
