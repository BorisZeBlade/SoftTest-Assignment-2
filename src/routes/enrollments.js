const express = require('express');
const { calculateFinalGrade } = require('../utils/finalGrade');

function validateGradeFields(payload) {
  const allowed = ['assignment1', 'assignment2', 'midterm_exam', 'final_exam', 'final_project'];

  for (const key of allowed) {
    if (payload[key] !== undefined) {
      const value = Number(payload[key]);
      if (Number.isNaN(value) || value < 0 || value > 100) {
        return `${key} must be a number between 0 and 100.`;
      }
    }
  }

  return null;
}

module.exports = function createEnrollmentRouter(pool) {
  const router = express.Router();

  router.post('/', async (req, res, next) => {
    try {
      const { student_id, course_id } = req.body;
      if (!student_id || !course_id) {
        return res.status(400).json({ error: 'student_id and course_id are required.' });
      }

      const result = await pool.query(
        `INSERT INTO enrollments (student_id, course_id)
         VALUES ($1, $2)
         RETURNING *`,
        [student_id, course_id]
      );

      return res.status(201).json(result.rows[0]);
    } catch (error) {
      return next(error);
    }
  });

  router.get('/', async (req, res, next) => {
    try {
      const result = await pool.query(
        `SELECT e.*, s.name AS student_name, s.email, c.course_name
         FROM enrollments e
         JOIN students s ON e.student_id = s.id
         JOIN courses c ON e.course_id = c.id
         ORDER BY e.id`
      );

      return res.json(result.rows.map((row) => ({ ...row, final_grade: calculateFinalGrade(row) })));
    } catch (error) {
      return next(error);
    }
  });

  router.get('/:id', async (req, res, next) => {
    try {
      const result = await pool.query('SELECT * FROM enrollments WHERE id = $1', [req.params.id]);
      if (result.rowCount === 0) {
        return res.status(404).json({ error: 'Enrollment not found.' });
      }
      return res.json({ ...result.rows[0], final_grade: calculateFinalGrade(result.rows[0]) });
    } catch (error) {
      return next(error);
    }
  });

  router.put('/:id/grades', async (req, res, next) => {
    try {
      const validationError = validateGradeFields(req.body);
      if (validationError) {
        return res.status(400).json({ error: validationError });
      }

      const existing = await pool.query('SELECT * FROM enrollments WHERE id = $1', [req.params.id]);
      if (existing.rowCount === 0) {
        return res.status(404).json({ error: 'Enrollment not found.' });
      }

      const merged = { ...existing.rows[0], ...req.body };
      const result = await pool.query(
        `UPDATE enrollments
         SET assignment1 = $1,
             assignment2 = $2,
             midterm_exam = $3,
             final_exam = $4,
             final_project = $5
         WHERE id = $6
         RETURNING *`,
        [
          merged.assignment1,
          merged.assignment2,
          merged.midterm_exam,
          merged.final_exam,
          merged.final_project,
          req.params.id
        ]
      );

      return res.json({ ...result.rows[0], final_grade: calculateFinalGrade(result.rows[0]) });
    } catch (error) {
      return next(error);
    }
  });

  router.get('/:id/final-grade', async (req, res, next) => {
    try {
      const result = await pool.query('SELECT * FROM enrollments WHERE id = $1', [req.params.id]);
      if (result.rowCount === 0) {
        return res.status(404).json({ error: 'Enrollment not found.' });
      }

      const enrollment = result.rows[0];
      return res.json({
        enrollment_id: enrollment.id,
        student_id: enrollment.student_id,
        course_id: enrollment.course_id,
        final_grade: calculateFinalGrade(enrollment)
      });
    } catch (error) {
      return next(error);
    }
  });

  router.delete('/:id', async (req, res, next) => {
    try {
      const result = await pool.query('DELETE FROM enrollments WHERE id = $1 RETURNING *', [req.params.id]);
      if (result.rowCount === 0) {
        return res.status(404).json({ error: 'Enrollment not found.' });
      }
      return res.json({ message: 'Enrollment deleted successfully.' });
    } catch (error) {
      return next(error);
    }
  });

  return router;
};
