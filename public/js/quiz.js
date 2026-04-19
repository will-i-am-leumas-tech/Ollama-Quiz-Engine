/**
 * Quiz Page Logic
 */
document.addEventListener('DOMContentLoaded', async () => {
    const navContainer = document.getElementById('nav-container');
    const loadingView = document.getElementById('loading-view');
    const quizPlayer = document.getElementById('quiz-player');
    const resultView = document.getElementById('result-view');
    const flow = document.getElementById('questions-flow');
    const submitBtn = document.getElementById('submit-quiz-btn');
    
    const progressBar = document.getElementById('progress-bar');
    const progressText = document.getElementById('progress-text');
    const progressPercent = document.getElementById('progress-percent');
    
    navContainer.innerHTML = Components.nav('');

    const params = UI.getQueryParams();
    const topic = params.topic;
    const id = params.id;

    if (!topic || !id) {
        loadingView.innerHTML = Components.emptyState('No Quiz Selected', 'Please go back to the explorer to choose a quiz.', '❓');
        return;
    }

    let currentQuiz = null;
    let userAnswers = {};

    async function init() {
        loadingView.innerHTML = Components.loading();
        try {
            const data = await API.getQuiz(topic, id);
            currentQuiz = data.quiz;
            renderQuiz();
        } catch (error) {
            loadingView.innerHTML = Components.emptyState('Error', 'Failed to load the quiz.', '❌');
        }
    }

    function renderQuiz() {
        loadingView.style.display = 'none';
        quizPlayer.style.display = 'grid';
        
        document.getElementById('quiz-title').textContent = currentQuiz.title;
        document.getElementById('quiz-desc').textContent = currentQuiz.description || '';
        document.getElementById('stat-topic').textContent = currentQuiz.topic;
        document.getElementById('stat-difficulty').textContent = currentQuiz.difficulty;
        document.getElementById('stat-passing').textContent = `${currentQuiz.passingScore}%`;
        
        flow.innerHTML = currentQuiz.questions.map((q, idx) => `
            <div class="panel mb-lg question-card" id="q-card-${q.id}">
                <div class="flex-between mb-sm">
                    <span class="badge badge-accent">Question ${idx + 1}</span>
                    <span class="muted">${q.points} Points</span>
                </div>
                <h3 class="mb-md">${q.prompt}</h3>
                <div class="options-container">
                    ${renderOptions(q)}
                </div>
            </div>
        `).join('');

        // Attach listeners
        flow.querySelectorAll('input, textarea').forEach(el => {
            el.addEventListener('change', updateProgress);
            el.addEventListener('input', updateProgress);
        });

        updateProgress();
    }

    function renderOptions(q) {
        if (q.type === 'multiple_choice' || q.type === 'true_false') {
            const options = q.type === 'true_false' ? ['true', 'false'] : q.options;
            return options.map(opt => `
                <label class="option-row">
                    <input type="radio" name="${q.id}" value="${opt}">
                    <span>${q.type === 'true_false' ? (opt === 'true' ? 'True' : 'False') : opt}</span>
                </label>
            `).join('');
        }
        
        if (q.type === 'multi_select') {
            return q.options.map(opt => `
                <label class="option-row">
                    <input type="checkbox" name="${q.id}" value="${opt}">
                    <span>${opt}</span>
                </label>
            `).join('');
        }
        
        if (q.type === 'free_response' || q.type === 'short_code') {
            return `<textarea name="${q.id}" rows="4" placeholder="Type your answer here..."></textarea>`;
        }
        
        return `<div class="muted">Unsupported question type: ${q.type}</div>`;
    }

    function updateProgress() {
        const answers = collectAnswers();
        const answeredCount = Object.keys(answers).length;
        const total = currentQuiz.questions.length;
        const percent = Math.round((answeredCount / total) * 100);
        
        progressBar.style.width = `${percent}%`;
        progressText.textContent = `${answeredCount} / ${total} answered`;
        progressPercent.textContent = `${percent}%`;
    }

    function collectAnswers() {
        const answers = {};
        currentQuiz.questions.forEach(q => {
            if (q.type === 'multiple_choice' || q.type === 'true_false') {
                const el = flow.querySelector(`input[name="${q.id}"]:checked`);
                if (el) answers[q.id] = q.type === 'true_false' ? (el.value === 'true') : el.value;
            } else if (q.type === 'multi_select') {
                const els = [...flow.querySelectorAll(`input[name="${q.id}"]:checked`)];
                if (els.length > 0) answers[q.id] = els.map(e => e.value);
            } else {
                const el = flow.querySelector(`[name="${q.id}"]`);
                if (el && el.value.trim()) answers[q.id] = el.value.trim();
            }
        });
        return answers;
    }

    submitBtn.addEventListener('click', async () => {
        const answers = collectAnswers();
        const unanswered = currentQuiz.questions.filter(q => !answers[q.id]);
        
        if (unanswered.length > 0) {
            if (!confirm(`You have ${unanswered.length} unanswered questions. Submit anyway?`)) return;
        }

        submitBtn.disabled = true;
        submitBtn.innerHTML = '<div class="loading-spinner" style="width: 16px; height: 16px;"></div> Submitting...';

        try {
            const formattedAnswers = Object.entries(answers).map(([qid, val]) => ({ questionId: qid, answer: val }));
            const data = await API.submitQuiz(currentQuiz.topic, id, formattedAnswers);
            
            UI.toast('Submission successful. Grading in progress...', 'success');
            pollGrading(data.submissionId);
        } catch (error) {
            UI.toast('Submission failed', 'danger');
            submitBtn.disabled = false;
            submitBtn.textContent = 'Submit Quiz';
        }
    });

    async function pollGrading(subId) {
        quizPlayer.style.display = 'none';
        loadingView.style.display = 'block';
        loadingView.innerHTML = `
            <div style="text-align: center; padding: var(--spacing-xl);">
                <div class="loading-spinner mb-md" style="width: 48px; height: 48px; border-width: 4px; margin: 0 auto;"></div>
                <h2>Grading Your Quiz</h2>
                <p class="muted">The AI is reviewing your answers. This usually takes a few seconds.</p>
                <div id="polling-status" class="badge badge-accent mt-md">Queued</div>
            </div>
        `;

        const statusEl = document.getElementById('polling-status');
        
        const interval = setInterval(async () => {
            try {
                const data = await API.getSubmissionStatus(subId);
                statusEl.textContent = data.status.charAt(0).toUpperCase() + data.status.slice(1);
                
                if (data.status === 'completed') {
                    clearInterval(interval);
                    showResult(data.result);
                    State.saveResult({
                        quizId: currentQuiz.id,
                        title: currentQuiz.title,
                        topic: currentQuiz.topic,
                        result: data.result
                    });
                } else if (data.status === 'failed') {
                    clearInterval(interval);
                    loadingView.innerHTML = Components.emptyState('Grading Failed', data.error || 'Something went wrong during grading.', '❌');
                }
            } catch (error) {
                // Ignore transient errors
            }
        }, 1500);
    }

    function showResult(res) {
        loadingView.style.display = 'none';
        resultView.style.display = 'block';
        
        resultView.innerHTML = `
            <div class="panel result-header mb-lg">
                <div class="score-circle ${res.passed ? 'passed' : 'failed'}">
                    <div class="score-value">${res.percentage}%</div>
                    <div class="score-label">${res.passed ? 'Passed' : 'Failed'}</div>
                </div>
                <h1>${res.passed ? 'Great Job!' : 'Keep Practicing'}</h1>
                <p class="muted" style="max-width: 600px; margin: 16px auto;">${res.summary}</p>
                <div class="flex-between" style="max-width: 300px; margin: 24px auto;">
                    <div class="muted">Score: <strong>${res.score} / ${res.maxScore}</strong></div>
                    <div class="muted">Questions: <strong>${currentQuiz.questions.length}</strong></div>
                </div>
                <div class="flex-between gap-sm" style="max-width: 400px; margin: 0 auto;">
                    <a href="explorer.html" class="button outline" style="flex: 1;">Back to Explorer</a>
                    <button onclick="window.location.reload()" class="button" style="flex: 1;">Retake Quiz</button>
                </div>
            </div>

            <h2 class="mb-md">Detailed Feedback</h2>
            <div id="feedback-list">
                ${res.feedback.map(f => {
                    const q = currentQuiz.questions.find(q => q.id === f.questionId);
                    return `
                        <div class="panel mb-md">
                            <div class="flex-between mb-sm">
                                <strong>${q ? q.prompt : f.questionId}</strong>
                                <span class="badge ${f.scoreAwarded > 0 ? 'badge-success' : 'badge-danger'}">${f.scoreAwarded} / ${f.maxPoints} pts</span>
                            </div>
                            <p class="muted" style="border-left: 2px solid var(--border); padding-left: var(--spacing-md); margin-top: var(--spacing-sm);">
                                ${f.feedback}
                            </p>
                        </div>
                    `;
                }).join('')}
            </div>
        `;
    }

    init();
});
