const SUPPORTED_TYPES = new Set([
  'multiple_choice',
  'multi_select',
  'free_response',
  'short_code',
  'true_false'
]);

function validateQuiz(quiz) {
  const errors = [];
  if (!quiz || typeof quiz !== 'object') errors.push('Quiz must be an object.');
  if (!quiz.id) errors.push('Quiz id is required.');
  if (!quiz.title) errors.push('Quiz title is required.');
  if (!quiz.topic) errors.push('Quiz topic is required.');
  if (!Array.isArray(quiz.questions) || quiz.questions.length === 0) errors.push('Quiz questions are required.');
  if (typeof quiz.passingScore !== 'number') errors.push('passingScore must be a number.');
  if (!quiz.grading || typeof quiz.grading !== 'object') errors.push('grading config is required.');

  const ids = new Set();
  for (const question of quiz.questions || []) {
    if (!question.id) errors.push('Question id is required.');
    if (ids.has(question.id)) errors.push(`Duplicate question id: ${question.id}`);
    ids.add(question.id);
    if (!SUPPORTED_TYPES.has(question.type)) errors.push(`Unsupported question type: ${question.type}`);
    if (!question.prompt) errors.push(`Question ${question.id} requires prompt.`);
    if (typeof question.points !== 'number') errors.push(`Question ${question.id} requires numeric points.`);

    if (question.type === 'multiple_choice') {
      if (!Array.isArray(question.options) || question.options.length < 2) errors.push(`Question ${question.id} requires options.`);
      if (typeof question.correctAnswer !== 'string' && typeof question.correctAnswer !== 'boolean') errors.push(`Question ${question.id} requires correctAnswer.`);
    }

    if (question.type === 'multi_select') {
      if (!Array.isArray(question.options) || question.options.length < 2) errors.push(`Question ${question.id} requires options.`);
      if (!Array.isArray(question.correctAnswer)) errors.push(`Question ${question.id} requires array correctAnswer.`);
    }

    if (question.type === 'true_false') {
      if (typeof question.correctAnswer !== 'boolean') errors.push(`Question ${question.id} requires boolean correctAnswer.`);
    }

    if (question.type === 'free_response' || question.type === 'short_code') {
      if (!question.sampleAnswer) errors.push(`Question ${question.id} requires sampleAnswer.`);
    }
  }

  return {
    valid: errors.length === 0,
    errors
  };
}

module.exports = {
  validateQuiz,
  SUPPORTED_TYPES
};
