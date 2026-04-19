const assert = require('assert');
const path = require('path');
const sdk = require('../sdk');
const { validateQuiz } = require('../sdk/quizSchema');

(async () => {
  const rootDir = path.join(__dirname, '..', 'quizes');
  const quizzes = await sdk.getQuizes({ rootDir, includeQuestions: true });
  assert(quizzes.length >= 6, 'Expected at least 6 quizzes');
  quizzes.forEach((quiz) => {
    const result = validateQuiz(quiz);
    assert(result.valid, `Invalid quiz ${quiz.id}: ${result.errors.join(', ')}`);
  });
  console.log('schema.test.js passed');
})();
