# Leumas Quiz Engine

A lightweight local-first quiz engine for reusable assessments in JavaScript applications.

## Features
- **Premium Multi-Page Frontend**: Explorer, Create & Edit, Quiz Player, and History screens.
- **Local Quiz Library**: Store and manage quizzes as JSON files.
- **AI Generation**: Generate complete quizzes from topics using Ollama.
- **AI Grading**: Intelligent feedback for free-response and code questions.
- **Local-First History**: Results stored securely in your browser's localStorage.
- **Reusable SDK**: Fully featured SDK in `/sdk` for integration.
- **Iframe Ready**: Designed to be easily embedded in other applications.

## Frontend Architecture
The frontend is a modular vanilla JS application in `/public`:

- **Explorer (`explorer.html`)**: Browse and filter the library.
- **Create & Edit (`create.html`)**: AI generation or manual creation.
- **Quiz Player (`quiz.html`)**: Immersive test-taking experience.
- **Grade History (`history.html`)**: Detailed attempt analytics.

### Implementation Details
- `theme.css`: Design system tokens (colors, glassmorphism, spacing).
- `js/api.js`: Centralized backend communication.
- `js/state.js`: LocalStorage and session state.
- `js/components.js`: Reusable UI component library.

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
