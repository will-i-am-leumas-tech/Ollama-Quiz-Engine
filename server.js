const express = require('express');
const path = require('path');
const sdk = require('./sdk');

const PORT = process.env.PORT || 23892;
const QUIZ_ROOT = path.join(__dirname, 'quizes');

const app = express();
app.use(express.json({ limit: '1mb' }));

// Permissive CORS for local/dev use and broad integration
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET,POST,PATCH,PUT,DELETE,OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') {
    return res.sendStatus(204);
  }
  next();
});

app.use(express.static(path.join(__dirname, 'public')));

const queue = sdk.createQueue({
  worker: async (payload) => {
    const quiz = await sdk.fetchQuiz({ rootDir: QUIZ_ROOT, topic: payload.topic, id: payload.quizId });
    return sdk.gradeQuiz({ quiz, answers: payload.answers });
  }
});

sdk.bindQueue(queue);

app.get('/api/quizes', async (req, res) => {
  try {
    const items = await sdk.getQuizes({
      rootDir: QUIZ_ROOT,
      topic: req.query.topic,
      includeQuestions: req.query.includeQuestions === 'true'
    });
    res.json({ ok: true, items });
  } catch (error) {
    res.status(500).json({ ok: false, error: error.message });
  }
});

app.get('/api/quizes/:topic/:id', async (req, res) => {
  try {
    const quiz = await sdk.fetchQuiz({ rootDir: QUIZ_ROOT, topic: req.params.topic, id: req.params.id });
    res.json({ ok: true, quiz });
  } catch (error) {
    res.status(404).json({ ok: false, error: error.message });
  }
});

app.post('/api/quizes', async (req, res) => {
  try {
    const quiz = await sdk.addQuiz({ rootDir: QUIZ_ROOT, topic: req.body.topic, quiz: req.body.quiz, overwrite: req.body.overwrite });
    res.json({ ok: true, quiz });
  } catch (error) {
    res.status(400).json({ ok: false, error: error.message });
  }
});

app.patch('/api/quizes/:topic/:id', async (req, res) => {
  try {
    const quiz = await sdk.editQuiz({ rootDir: QUIZ_ROOT, topic: req.params.topic, id: req.params.id, updates: req.body.updates || {} });
    res.json({ ok: true, quiz });
  } catch (error) {
    res.status(400).json({ ok: false, error: error.message });
  }
});

app.post('/api/submissions', async (req, res) => {
  try {
    const queued = await sdk.submitQuiz({
      rootDir: QUIZ_ROOT,
      topic: req.body.topic,
      quizId: req.body.quizId,
      answers: req.body.answers || [],
      userId: req.body.userId,
      metadata: req.body.metadata
    });
    res.json({ ok: true, ...queued });
  } catch (error) {
    res.status(400).json({ ok: false, error: error.message });
  }
});

app.get('/api/submissions/:submissionId', async (req, res) => {
  try {
    const status = await sdk.getSubmissionStatus({ submissionId: req.params.submissionId });
    if (!status) return res.status(404).json({ ok: false, error: 'Submission not found.' });
    res.json({ ok: true, ...status });
  } catch (error) {
    res.status(400).json({ ok: false, error: error.message });
  }
});

app.get('/api/queue', (req, res) => {
  res.json({ ok: true, queue: queue.getQueueSnapshot() });
});

app.post('/api/generate', async (req, res) => {
  try {
    const quiz = await sdk.generateQuiz({
      topic: req.body.topic,
      language: req.body.language,
      difficulty: req.body.difficulty,
      questionCount: req.body.questionCount,
      types: req.body.types,
      passingScore: req.body.passingScore,
      save: Boolean(req.body.save),
      rootDir: QUIZ_ROOT,
      model: req.body.model
    });
    res.json({ ok: true, quiz });
  } catch (error) {
    res.status(400).json({ ok: false, error: error.message });
  }
});

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Leumas Quiz Engine running at http://localhost:${PORT}`);
});
