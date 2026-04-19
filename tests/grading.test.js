const assert = require('assert');
const path = require('path');
const sdk = require('../sdk');

(async () => {
  const rootDir = path.join(__dirname, '..', 'quizes');
  const quiz = await sdk.fetchQuiz({ rootDir, topic: 'js', id: '1' });
  const answers = [
    { questionId: 'q1', answer: 'let' },
    { questionId: 'q2', answer: ['string', 'number', 'boolean'] },
    { questionId: 'q3', answer: 'An array stores multiple values in order.' },
    { questionId: 'q4', answer: 'const nums = [1,2,3];' }
  ];
  const result = await sdk.gradeQuiz({ quiz, answers });
  assert(result.score > 0, 'gradeQuiz should score answers');
  assert(Array.isArray(result.feedback), 'feedback should be array');
  assert(result.feedback.length === quiz.questions.length, 'feedback count should match questions');
  console.log('grading.test.js passed');
})();
