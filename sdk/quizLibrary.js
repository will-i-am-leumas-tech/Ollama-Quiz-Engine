const fs = require('fs');
const path = require('path');
const { validateQuiz } = require('./quizSchema');
const { readJson, writeJson, normalizeRootDir, deepMerge } = require('./utils');
const { listTopicDirs, listQuizFiles, resolveQuizPath } = require('./storage');

async function getQuizes(options = {}) {
  const rootDir = normalizeRootDir(options.rootDir);
  const topics = options.topic ? [options.topic] : listTopicDirs(rootDir);
  const items = [];

  for (const topic of topics) {
    const topicDir = path.join(rootDir, topic);
    if (!fs.existsSync(topicDir)) continue;
    for (const fileName of listQuizFiles(topicDir)) {
      const quiz = readJson(path.join(topicDir, fileName));
      items.push(options.includeQuestions ? quiz : summarizeQuiz(quiz));
    }
  }

  return items;
}

function summarizeQuiz(quiz) {
  return {
    id: quiz.id,
    title: quiz.title,
    topic: quiz.topic,
    description: quiz.description,
    difficulty: quiz.difficulty,
    passingScore: quiz.passingScore,
    questionCount: Array.isArray(quiz.questions) ? quiz.questions.length : 0
  };
}

async function fetchQuiz(options = {}) {
  const rootDir = normalizeRootDir(options.rootDir);
  if (options.path) return readJson(options.path);
  if (!options.topic || !options.id) throw new Error('topic and id are required.');
  const filePath = resolveQuizPath(rootDir, options.topic, options.id);
  if (!fs.existsSync(filePath)) throw new Error('Quiz not found.');
  return readJson(filePath);
}

async function addQuiz(options = {}) {
  const rootDir = normalizeRootDir(options.rootDir);
  const { topic, quiz, overwrite = false } = options;
  if (!topic || !quiz) throw new Error('topic and quiz are required.');
  const validation = validateQuiz(quiz);
  if (!validation.valid) throw new Error(validation.errors.join(' | '));
  const filePath = resolveQuizPath(rootDir, topic, quiz.id.split('-').pop());
  if (fs.existsSync(filePath) && !overwrite) throw new Error('Quiz already exists.');
  writeJson(filePath, quiz);
  return quiz;
}

async function editQuiz(options = {}) {
  const rootDir = normalizeRootDir(options.rootDir);
  const { topic, id, updates } = options;
  if (!topic || !id || !updates) throw new Error('topic, id, and updates are required.');
  const filePath = resolveQuizPath(rootDir, topic, id);
  if (!fs.existsSync(filePath)) throw new Error('Quiz not found.');
  const current = readJson(filePath);
  const merged = deepMerge(current, updates);
  const validation = validateQuiz(merged);
  if (!validation.valid) throw new Error(validation.errors.join(' | '));
  writeJson(filePath, merged);
  return merged;
}

module.exports = {
  getQuizes,
  fetchQuiz,
  addQuiz,
  editQuiz,
  summarizeQuiz
};
