function calculateFinalGrade(grades) {
  const assignment1 = Number(grades.assignment1 || 0);
  const assignment2 = Number(grades.assignment2 || 0);
  const midtermExam = Number(grades.midterm_exam || 0);
  const finalExam = Number(grades.final_exam || 0);
  const finalProject = Number(grades.final_project || 0);

  const total =
    assignment1 * 0.15 +
    assignment2 * 0.15 +
    midtermExam * 0.30 +
    finalExam * 0.30 +
    finalProject * 0.10;

  return Number(total.toFixed(2));
}

function finalGradeToGpa(finalGrade) {
  if (finalGrade >= 95) return 4.0;
  if (finalGrade >= 90) return 3.7;
  if (finalGrade >= 85) return 3.3;
  if (finalGrade >= 80) return 3.0;
  if (finalGrade >= 75) return 2.7;
  if (finalGrade >= 70) return 2.3;
  if (finalGrade >= 65) return 2.0;
  if (finalGrade >= 60) return 1.7;
  if (finalGrade >= 55) return 1.0;
  return 0.0;
}

module.exports = {
  calculateFinalGrade,
  finalGradeToGpa
};
