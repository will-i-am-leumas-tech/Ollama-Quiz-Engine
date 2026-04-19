const { getQuizes, fetchQuiz, addQuiz, editQuiz } = require('./quizLibrary');
const { gradeQuiz } = require('./grader');
const { generateQuiz } = require('./generator');
const { createQueue } = require('./queue');

let boundQueue = null;

function bindQueue(queue) {
  boundQueue = queue;
}

async function submitQuiz({ topic, quizId, answers, rootDir, userId, metadata }) {
  if (!boundQueue) throw new Error('Queue not bound.');
  return boundQueue.enqueue({ topic, quizId, answers, rootDir, userId, metadata });
}

async function getSubmissionStatus({ submissionId }) {
  if (!boundQueue) throw new Error('Queue not bound.');
  return boundQueue.getStatus(submissionId);
}

module.exports = {
  getQuizes,
  getQuizzes: getQuizes,
  addQuiz,
  editQuiz,
  fetchQuiz,
  gradeQuiz,
  generateQuiz,
  submitQuiz,
  getSubmissionStatus,
  createQueue,
  bindQueue
};
