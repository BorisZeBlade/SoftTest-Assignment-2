# Assignment 2 - Ready Project Solution (pgAdmin only)

This project is a complete solution for **Assignment 2: Developing and Testing a Web Application for Student and Course Management**.

## What is implemented

- PostgreSQL database with 3 tables: `students`, `courses`, `enrollments`
- Express REST API
- Student CRUD
- Course CRUD
- Enrollment creation and deletion
- Grade update endpoint
- Final grade calculation using the required weights:
  - Assignment 1 - 15%
  - Assignment 2 - 15%
  - Midterm Exam - 30%
  - Final Exam - 30%
  - Final Project - 10%
- Student GPA endpoint
- IntelliJ HTTP Client configuration
- Jest + SuperTest automated tests
- PM2 configuration for ports `3000` and `4000`

## Project structure

```text
assignment2-solution/
  src/
    app.js
    server.js
    db.js
    initDb.js
    routes/
    utils/
    middleware/
  sql/schema.sql
  tests/app.test.js
  http-client/assignment2.http
  http-client/http-client.env.json
  ecosystem.config.js
  .env.example
  package.json
```

## 1. Install dependencies

```bash
npm install
```

## 2. Create `.env`

Copy `.env.example` to `.env` and set your local PostgreSQL values.

Example:

```env
PORT=3000
DB_HOST=localhost
DB_PORT=5432
DB_NAME=assignment2_db
DB_USER=postgres
DB_PASSWORD=postgres
TEST_DB_NAME=assignment2_test_db
```

## 3. Create databases in pgAdmin

Open **pgAdmin** and create these two databases manually:

- `assignment2_db`
- `assignment2_test_db`

## 4. Run schema in pgAdmin

For **each** database:

1. Open the database in pgAdmin
2. Open **Query Tool**
3. Copy all SQL from `sql/schema.sql`
4. Execute it

That will create these tables:

- `students`
- `courses`
- `enrollments`

## 5. Run the application

```bash
npm start
```

By default it starts on port `3000`.

## 6. Run on two ports with PM2

```bash
npx pm2 start ecosystem.config.js
npx pm2 list
```

This starts:

- `assignment2-app-3000`
- `assignment2-app-4000`

Both processes use the same PostgreSQL database from your local pgAdmin/PostgreSQL server.

## 7. Run tests

Before tests, make sure the schema is also created inside `assignment2_test_db` in pgAdmin.

Then run:

```bash
npm test
npm run test:coverage
```

The project contains **19 tests**, so it satisfies the requirement of at least 15 test cases.

## API endpoints

### Students

- `POST /api/students`
- `GET /api/students`
- `GET /api/students/:id`
- `PUT /api/students/:id`
- `DELETE /api/students/:id`
- `GET /api/students/:studentId/grades`
- `GET /api/students/:studentId/gpa`

### Courses

- `POST /api/courses`
- `GET /api/courses`
- `GET /api/courses/:id`
- `PUT /api/courses/:id`
- `DELETE /api/courses/:id`

### Enrollments

- `POST /api/enrollments`
- `GET /api/enrollments`
- `GET /api/enrollments/:id`
- `PUT /api/enrollments/:id/grades`
- `GET /api/enrollments/:id/final-grade`
- `DELETE /api/enrollments/:id`

## Example final grade calculation

If a student has:

- assignment1 = 85
- assignment2 = 90
- midterm_exam = 88
- final_exam = 92
- final_project = 95

Then:

```text
85 * 0.15 + 90 * 0.15 + 88 * 0.30 + 92 * 0.30 + 95 * 0.10 = 89.9
```

## IntelliJ HTTP Client

Use files from `http-client/`:

- `assignment2.http`
- `http-client.env.json`

Choose environment:

- `dev3000`
- `dev4000`

## Important note for defense

Because the oral exam is mandatory, you should understand:

- why there are 2 PM2 processes
- why a separate test database is useful
- how the weighted final grade is calculated
- how SuperTest checks API responses
- how IntelliJ HTTP Client switches between ports 3000 and 4000
