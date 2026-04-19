function buildQuestionGradingPrompt({ quiz, question, answer, strictness }) {
  return [
    'You are grading a quiz answer.',
    'Return JSON only with keys: correct, scoreAwarded, maxPoints, feedback, reasoningQuality.',
    `Quiz: ${quiz.title}`,
    `Question: ${question.prompt}`,
    `Question Type: ${question.type}`,
    `Expected Answer: ${JSON.stringify(question.correctAnswer || question.sampleAnswer)}`,
    `Grading Hint: ${question.gradingHint || ''}`,
    `Strictness: ${strictness || quiz.grading?.strictness || 'medium'}`,
    `Allow Partial Credit: ${Boolean(quiz.grading?.allowPartialCredit)}`,
    `Student Answer: ${JSON.stringify(answer)}`
  ].join('\n');
}

function buildQuizGenerationPrompt({ topic, language, difficulty, questionCount, types, passingScore }) {
  return [
    'Generate a programming quiz in strict JSON only.',
    'No markdown fences. No commentary.',
    'Return a single valid quiz object.',
    `Topic: ${topic}`,
    `Language: ${language || topic}`,
    `Difficulty: ${difficulty || 'beginner'}`,
    `Question Count: ${questionCount || 5}`,
    `Question Types: ${(types || []).join(', ') || 'multiple_choice,free_response,short_code'}`,
    `Passing Score: ${passingScore || 70}`,
    'Include id, title, topic, description, version, difficulty, timeLimitMinutes, passingScore, grading, questions, metadata.'
  ].join('\n');
}

module.exports = {
  buildQuestionGradingPrompt,
  buildQuizGenerationPrompt
};
