const express = require('express');
const createStudentRouter = require('./routes/students');
const createCourseRouter = require('./routes/courses');
const createEnrollmentRouter = require('./routes/enrollments');
const errorHandler = require('./middleware/errorHandler');

function createApp(pool) {
  const app = express();
  app.use(express.json());

  app.get('/', (req, res) => {
    res.status(200).send('Student and Course Management API is running.');
  });

  app.use('/api/students', createStudentRouter(pool));
  app.use('/api/courses', createCourseRouter(pool));
  app.use('/api/enrollments', createEnrollmentRouter(pool));

  app.use((req, res) => {
    res.status(404).json({ error: 'Route not found.' });
  });

  app.use(errorHandler);

  return app;
}

module.exports = createApp;
