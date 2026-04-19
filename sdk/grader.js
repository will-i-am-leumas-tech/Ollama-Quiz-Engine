const { buildQuestionGradingPrompt, buildQuizGenerationPrompt } = require('./prompts');
const { safeJsonParse, clamp, scoreToPercentage } = require('./utils');

async function callOllama({ prompt, model, ollamaUrl, temperature = 0.2 }) {
  const url = (ollamaUrl || process.env.OLLAMA_URL || 'http://127.0.0.1:11434') + '/api/generate';
  const modelName = model || process.env.OLLAMA_MODEL || 'llama3.1';

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: modelName,
        prompt,
        stream: false,
        options: { temperature }
      })
    });

    if (!response.ok) throw new Error(`Ollama HTTP ${response.status}`);
    const payload = await response.json();
    return payload.response || '';
  } catch (error) {
    return JSON.stringify({
      fallback: true,
      error: error.message
    });
  }
}

function gradeObjectiveQuestion(question, answer, quiz) {
  const maxPoints = question.points;
  if (question.type === 'multiple_choice' || question.type === 'true_false') {
    const correct = answer === question.correctAnswer;
    return {
      questionId: question.id,
      correct,
      scoreAwarded: correct ? maxPoints : 0,
      maxPoints,
      feedback: correct ? 'Correct.' : `Incorrect. Expected ${JSON.stringify(question.correctAnswer)}.`
    };
  }

  if (question.type === 'multi_select') {
    const given = Array.isArray(answer) ? [...answer].sort() : [];
    const expected = [...question.correctAnswer].sort();
    const exact = JSON.stringify(given) === JSON.stringify(expected);
    if (exact) {
      return { questionId: question.id, correct: true, scoreAwarded: maxPoints, maxPoints, feedback: 'Correct.' };
    }

    const allowPartial = Boolean(quiz.grading?.allowPartialCredit);
    let scoreAwarded = 0;
    if (allowPartial) {
      const intersection = given.filter((x) => expected.includes(x)).length;
      scoreAwarded = clamp(Math.round((intersection / expected.length) * maxPoints), 0, maxPoints);
    }

    return {
      questionId: question.id,
      correct: false,
      scoreAwarded,
      maxPoints,
      feedback: `Expected ${JSON.stringify(expected)}.`
    };
  }

  return null;
}

function fallbackSemanticGrade(question, answer, quiz) {
  const sample = String(question.sampleAnswer || '').toLowerCase();
  const actual = String(answer || '').toLowerCase();
  const maxPoints = question.points;
  const strictness = quiz.grading?.strictness || 'medium';
  if (!actual.trim()) {
    return {
      correct: false,
      scoreAwarded: 0,
      maxPoints,
      feedback: 'No answer provided.',
      reasoningQuality: 'missing'
    };
  }
  const keywords = [...new Set(sample.split(/[^a-z0-9_]+/i).filter((x) => x.length > 2))];
  const hits = keywords.filter((k) => actual.includes(k)).length;
  const ratio = keywords.length ? hits / keywords.length : 0;
  const strictFloor = strictness === 'strict' ? 0.7 : strictness === 'open' ? 0.3 : 0.5;
  const scoreAwarded = clamp(Math.round(maxPoints * Math.max(ratio, actual.includes(sample) ? 1 : 0)), 0, maxPoints);
  return {
    correct: ratio >= strictFloor || actual.includes(sample),
    scoreAwarded,
    maxPoints,
    feedback: ratio >= strictFloor ? 'Answer appears substantially correct.' : 'Partial alignment with expected answer.',
    reasoningQuality: ratio >= 0.75 ? 'good' : ratio >= 0.4 ? 'fair' : 'weak'
  };
}

async function gradeSubjectiveQuestion({ quiz, question, answer, model, ollamaUrl, temperature, strictnessOverride }) {
  const prompt = buildQuestionGradingPrompt({ quiz, question, answer, strictness: strictnessOverride });
  const text = await callOllama({ prompt, model, ollamaUrl, temperature });
  const parsed = safeJsonParse(text);
  const fallback = fallbackSemanticGrade(question, answer, quiz);
  const merged = parsed && typeof parsed === 'object' ? { ...fallback, ...parsed } : fallback;
  return {
    questionId: question.id,
    correct: Boolean(merged.correct),
    scoreAwarded: clamp(Number(merged.scoreAwarded ?? fallback.scoreAwarded), 0, question.points),
    maxPoints: question.points,
    feedback: String(merged.feedback || fallback.feedback),
    reasoningQuality: merged.reasoningQuality || fallback.reasoningQuality
  };
}

async function gradeQuiz({ quiz, answers, model, ollamaUrl, temperature, strictnessOverride }) {
  const answersMap = new Map((answers || []).map((item) => [item.questionId, item.answer]));
  const feedback = [];
  let score = 0;
  let maxScore = 0;

  for (const question of quiz.questions) {
    const answer = answersMap.get(question.id);
    maxScore += question.points;
    let result = gradeObjectiveQuestion(question, answer, quiz);
    if (!result) {
      result = await gradeSubjectiveQuestion({ quiz, question, answer, model, ollamaUrl, temperature, strictnessOverride });
    }
    feedback.push(result);
    score += result.scoreAwarded;
  }

  const percentage = scoreToPercentage(score, maxScore);
  return {
    passed: percentage >= quiz.passingScore,
    score,
    maxScore,
    percentage,
    passingScore: quiz.passingScore,
    summary: percentage >= quiz.passingScore ? 'Passed the quiz.' : 'Did not reach passing score.',
    feedback,
    modelUsed: model || process.env.OLLAMA_MODEL || 'llama3.1'
  };
}

async function generateQuizObject({ topic, language, difficulty, questionCount, types, passingScore, model, ollamaUrl }) {
  const prompt = buildQuizGenerationPrompt({ topic, language, difficulty, questionCount, types, passingScore });
  const text = await callOllama({ prompt, model, ollamaUrl, temperature: 0.4 });
  const parsed = safeJsonParse(text);
  if (parsed && parsed.questions) return parsed;

  const normalizedTopic = (language || topic || 'general').toLowerCase().replace(/\s+/g, '-');
  return {
    id: `${normalizedTopic}-generated-${Date.now()}`,
    title: `${topic} Generated Quiz`,
    topic: normalizedTopic,
    description: `Generated quiz for ${topic}.`,
    version: 1,
    difficulty: difficulty || 'beginner',
    timeLimitMinutes: 10,
    passingScore: passingScore || 70,
    grading: {
      scale: 100,
      strictness: 'medium',
      allowPartialCredit: true,
      semanticMatching: true,
      requireReasoning: false,
      rubricNotes: 'Generated fallback quiz.'
    },
    questions: [
      {
        id: 'q1',
        type: 'multiple_choice',
        prompt: `Which statement best matches ${topic}?`,
        options: ['Option A', 'Option B', 'Option C', 'Option D'],
        correctAnswer: 'Option A',
        points: 10,
        explanation: 'Fallback generated question.'
      },
      {
        id: 'q2',
        type: 'free_response',
        prompt: `Explain one core concept about ${topic}.`,
        sampleAnswer: `${topic} includes a core concept that should be explained clearly.`,
        points: 15,
        gradingHint: 'Accept beginner friendly explanations.'
      }
    ],
    metadata: {
      createdBy: 'generator-fallback',
      createdAt: new Date().toISOString(),
      tags: [normalizedTopic, 'generated']
    }
  };
}

module.exports = {
  callOllama,
  gradeQuiz,
  generateQuizObject,
  gradeObjectiveQuestion,
  fallbackSemanticGrade
};
