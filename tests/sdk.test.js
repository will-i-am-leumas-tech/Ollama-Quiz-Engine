const assert = require('assert');
const fs = require('fs');
const path = require('path');
const sdk = require('../sdk');

(async () => {
  const rootDir = path.join(__dirname, '..', 'quizes');
  const quizzes = await sdk.getQuizes({ rootDir });
  assert(quizzes.length >= 6, 'getQuizes should return starter quizzes');

  const quiz = await sdk.fetchQuiz({ rootDir, topic: 'js', id: '1' });
  assert.strictEqual(quiz.id, 'js-1');

  const tempQuiz = {
    id: 'js-999',
    title: 'Temp Quiz',
    topic: 'js',
    description: 'Temporary',
    version: 1,
    difficulty: 'beginner',
    timeLimitMinutes: 5,
    passingScore: 60,
    grading: { scale: 100, strictness: 'medium', allowPartialCredit: true, semanticMatching: true, requireReasoning: false, rubricNotes: 'temp' },
    questions: [
      { id: 'q1', type: 'multiple_choice', prompt: '2+2?', options: ['3', '4'], correctAnswer: '4', points: 10 }
    ],
    metadata: { createdBy: 'test', createdAt: new Date().toISOString(), tags: ['temp'] }
  };

  await sdk.addQuiz({ rootDir, topic: 'js', quiz: tempQuiz, overwrite: true });
  const fetchedTemp = await sdk.fetchQuiz({ rootDir, topic: 'js', id: '999' });
  assert.strictEqual(fetchedTemp.title, 'Temp Quiz');

  const edited = await sdk.editQuiz({ rootDir, topic: 'js', id: '999', updates: { title: 'Temp Quiz Updated' } });
  assert.strictEqual(edited.title, 'Temp Quiz Updated');

  fs.unlinkSync(path.join(rootDir, 'js', '999.json'));
  console.log('sdk.test.js passed');
})();
