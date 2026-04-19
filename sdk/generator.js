const path = require('path');
const { validateQuiz } = require('./quizSchema');
const { writeJson, normalizeRootDir } = require('./utils');
const { generateQuizObject } = require('./grader');

async function generateQuiz(options = {}) {
  const quiz = await generateQuizObject(options);
  const validation = validateQuiz(quiz);
  if (!validation.valid) throw new Error(`Generated quiz invalid: ${validation.errors.join(' | ')}`);

  if (options.save) {
    const rootDir = normalizeRootDir(options.rootDir);
    const topic = (options.language || quiz.topic || 'generated').toLowerCase();
    const fileId = String(quiz.id).split('-').pop();
    const filePath = path.join(rootDir, topic, `${fileId}.json`);
    writeJson(filePath, quiz);
  }

  return quiz;
}

module.exports = {
  generateQuiz
};
