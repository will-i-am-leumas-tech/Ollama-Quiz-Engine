# Leumas Quiz Engine

A lightweight local-first quiz engine for reusable assessments in JavaScript applications.

## Features
- Local quiz library from JSON files
- Minimal frontend for browsing, taking, and generating quizzes
- Reusable SDK in `/sdk`
- Deterministic grading for objective questions
- Ollama-assisted grading for free response and short code
- FIFO in-memory grading queue
- LocalStorage result history in browser

## Run
```bash
npm install
npm start
```

Open `http://localhost:23892`

## Environment
- `PORT` defaults to `23892`
- `OLLAMA_URL` defaults to `http://127.0.0.1:11434`
- `OLLAMA_MODEL` defaults to `llama3.1`

## API
- `GET /api/quizes`
- `GET /api/quizes/:topic/:id`
- `POST /api/quizes`
- `PATCH /api/quizes/:topic/:id`
- `POST /api/submissions`
- `GET /api/submissions/:submissionId`
- `GET /api/queue`
- `POST /api/generate`

## SDK
```js
const sdk = require('./sdk');

const quizzes = await sdk.getQuizes();
const quiz = await sdk.fetchQuiz({ topic: 'js', id: '1' });
const queued = await sdk.submitQuiz({ topic: 'js', quizId: '1', answers: [] });
```

## Notes
- Objective questions are graded in code first.
- Free response and short code can be graded with Ollama. If Ollama is unavailable, the engine falls back to a simple heuristic grader so the app remains usable during local testing.

## Tests
```bash
npm test
```
