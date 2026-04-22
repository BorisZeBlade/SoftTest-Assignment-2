const fs = require('fs');
const path = require('path');
const request = require('supertest');
const { createPool } = require('../src/db');
const createApp = require('../src/app');

describe('Assignment 2 API', () => {
  const database = process.env.TEST_DB_NAME || 'assignment2_test_db';
  const pool = createPool({ database });
  const app = createApp(pool);
  const schemaSql = fs.readFileSync(path.join(__dirname, '..', 'sql', 'schema.sql'), 'utf8');

  beforeAll(async () => {
    await pool.query(schemaSql);
  });

  beforeEach(async () => {
    await pool.query('TRUNCATE TABLE enrollments, students, courses RESTART IDENTITY CASCADE');
  });

  afterAll(async () => {
    await pool.end();
  });

  async function createStudent(name = 'Bob Bobov', email = 'bob@example.com') {
    const response = await request(app)
      .post('/api/students')
      .send({ name, email });
    return response.body;
  }

  async function createCourse(course_name = 'Software Testing', instructor = 'Dr. Ceken', credit_hours = 3) {
    const response = await request(app)
      .post('/api/courses')
      .send({ course_name, instructor, credit_hours });
    return response.body;
  }

  test('GET / should return 200', async () => {
    const response = await request(app).get('/');
    expect(response.status).toBe(200);
  });

  test('POST /api/students should create a student', async () => {
    const response = await request(app)
      .post('/api/students')
      .send({ name: 'Bob Bobov', email: 'bob@example.com' });

    expect(response.status).toBe(201);
    expect(response.body.name).toBe('Bob Bobov');
  });

  test('POST /api/students should validate required fields', async () => {
    const response = await request(app)
      .post('/api/students')
      .send({ email: 'bob@example.com' });

    expect(response.status).toBe(400);
  });

  test('GET /api/students should return students list', async () => {
    await createStudent();
    const response = await request(app).get('/api/students');
    expect(response.status).toBe(200);
    expect(response.body).toHaveLength(1);
  });

  test('GET /api/students/:id should return one student', async () => {
    const student = await createStudent();
    const response = await request(app).get(`/api/students/${student.id}`);
    expect(response.status).toBe(200);
    expect(response.body.email).toBe('bob@example.com');
  });

  test('PUT /api/students/:id should update a student', async () => {
    const student = await createStudent();
    const response = await request(app)
      .put(`/api/students/${student.id}`)
      .send({ name: 'Bob Bobov Updated', email: 'newbob@example.com' });

    expect(response.status).toBe(200);
    expect(response.body.name).toBe('Bob Bobov Updated');
  });

  test('DELETE /api/students/:id should delete a student', async () => {
    const student = await createStudent();
    const response = await request(app).delete(`/api/students/${student.id}`);
    expect(response.status).toBe(200);
    expect(response.body.message).toMatch(/deleted/i);
  });

  test('POST /api/courses should create a course', async () => {
    const response = await request(app)
      .post('/api/courses')
      .send({ course_name: 'API Testing', instructor: 'Instructor', credit_hours: 4 });

    expect(response.status).toBe(201);
    expect(response.body.course_name).toBe('API Testing');
  });

  test('POST /api/courses should validate required fields', async () => {
    const response = await request(app)
      .post('/api/courses')
      .send({ course_name: 'API Testing', instructor: 'Instructor' });

    expect(response.status).toBe(400);
  });

  test('GET /api/courses should return courses list', async () => {
    await createCourse();
    const response = await request(app).get('/api/courses');
    expect(response.status).toBe(200);
    expect(response.body).toHaveLength(1);
  });

  test('PUT /api/courses/:id should update a course', async () => {
    const course = await createCourse();
    const response = await request(app)
      .put(`/api/courses/${course.id}`)
      .send({ course_name: 'Updated Course', instructor: 'Updated Instructor', credit_hours: 5 });

    expect(response.status).toBe(200);
    expect(response.body.credit_hours).toBe(5);
  });

  test('DELETE /api/courses/:id should delete a course', async () => {
    const course = await createCourse();
    const response = await request(app).delete(`/api/courses/${course.id}`);
    expect(response.status).toBe(200);
  });

  test('POST /api/enrollments should enroll a student into a course', async () => {
    const student = await createStudent();
    const course = await createCourse();

    const response = await request(app)
      .post('/api/enrollments')
      .send({ student_id: student.id, course_id: course.id });

    expect(response.status).toBe(201);
    expect(response.body.student_id).toBe(student.id);
  });

  test('POST /api/enrollments should fail for invalid foreign keys', async () => {
    const response = await request(app)
      .post('/api/enrollments')
      .send({ student_id: 999, course_id: 999 });

    expect(response.status).toBe(400);
  });

  test('PUT /api/enrollments/:id/grades should update grades', async () => {
    const student = await createStudent();
    const course = await createCourse();
    const enrollment = await request(app)
      .post('/api/enrollments')
      .send({ student_id: student.id, course_id: course.id });

    const response = await request(app)
      .put(`/api/enrollments/${enrollment.body.id}/grades`)
      .send({ assignment1: 80, assignment2: 90, midterm_exam: 70, final_exam: 95, final_project: 100 });

    expect(response.status).toBe(200);
    expect(response.body.final_grade).toBe(85);
  });

  test('PUT /api/enrollments/:id/grades should reject grades above 100', async () => {
    const student = await createStudent();
    const course = await createCourse();
    const enrollment = await request(app)
      .post('/api/enrollments')
      .send({ student_id: student.id, course_id: course.id });

    const response = await request(app)
      .put(`/api/enrollments/${enrollment.body.id}/grades`)
      .send({ assignment1: 120 });

    expect(response.status).toBe(400);
  });

  test('GET /api/enrollments/:id/final-grade should return calculated final grade', async () => {
    const student = await createStudent();
    const course = await createCourse();
    const enrollment = await request(app)
      .post('/api/enrollments')
      .send({ student_id: student.id, course_id: course.id });

    await request(app)
      .put(`/api/enrollments/${enrollment.body.id}/grades`)
      .send({ assignment1: 100, assignment2: 100, midterm_exam: 100, final_exam: 100, final_project: 100 });

    const response = await request(app).get(`/api/enrollments/${enrollment.body.id}/final-grade`);
    expect(response.status).toBe(200);
    expect(response.body.final_grade).toBe(100);
  });

  test('GET /api/students/:studentId/grades should return all grades for a student', async () => {
    const student = await createStudent();
    const course = await createCourse();
    const enrollment = await request(app)
      .post('/api/enrollments')
      .send({ student_id: student.id, course_id: course.id });

    await request(app)
      .put(`/api/enrollments/${enrollment.body.id}/grades`)
      .send({ assignment1: 75, assignment2: 80, midterm_exam: 85, final_exam: 90, final_project: 95 });

    const response = await request(app).get(`/api/students/${student.id}/grades`);
    expect(response.status).toBe(200);
    expect(response.body).toHaveLength(1);
    expect(response.body[0].final_grade).toBe(85.25);
  });

  test('GET /api/students/:studentId/gpa should return GPA', async () => {
    const student = await createStudent();
    const course = await createCourse();
    const enrollment = await request(app)
      .post('/api/enrollments')
      .send({ student_id: student.id, course_id: course.id });

    await request(app)
      .put(`/api/enrollments/${enrollment.body.id}/grades`)
      .send({ assignment1: 95, assignment2: 95, midterm_exam: 95, final_exam: 95, final_project: 95 });

    const response = await request(app).get(`/api/students/${student.id}/gpa`);
    expect(response.status).toBe(200);
    expect(response.body.gpa).toBe(4);
  });

  test('DELETE /api/enrollments/:id should delete an enrollment', async () => {
    const student = await createStudent();
    const course = await createCourse();
    const enrollment = await request(app)
      .post('/api/enrollments')
      .send({ student_id: student.id, course_id: course.id });

    const response = await request(app).delete(`/api/enrollments/${enrollment.body.id}`);
    expect(response.status).toBe(200);
  });

  test('GET unknown route should return 404', async () => {
    const response = await request(app).get('/unknown-route');
    expect(response.status).toBe(404);
  });
});
