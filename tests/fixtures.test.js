const assert = require('assert');
const path = require('path');
const fs = require('fs');
const sdk = require('../sdk');

(async () => {
  const rootDir = path.join(__dirname, '..', 'quizes');
  const fixturePath = path.join(__dirname, '..', 'fixtures', 'submissions', 'js-basic-pass.json');
  const fixture = JSON.parse(fs.readFileSync(fixturePath, 'utf8'));
  const quiz = await sdk.fetchQuiz({ rootDir, topic: fixture.topic, id: fixture.quizId });
  const result = await sdk.gradeQuiz({ quiz, answers: fixture.answers });
  assert(typeof result.percentage === 'number');
  assert(result.feedback.length === quiz.questions.length);
  console.log('fixtures.test.js passed');
})();
