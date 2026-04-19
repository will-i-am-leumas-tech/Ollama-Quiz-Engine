/**
 * History Page Logic
 */
document.addEventListener('DOMContentLoaded', async () => {
    const navContainer = document.getElementById('nav-container');
    const historyList = document.getElementById('history-list');
    const emptyState = document.getElementById('empty-state');
    const topicFilter = document.getElementById('topic-filter');
    const resultFilter = document.getElementById('result-filter');
    const clearBtn = document.getElementById('clear-history-btn');
    
    const detailsModal = document.getElementById('details-modal');
    const modalContent = document.getElementById('modal-content');
    const closeModalBtn = document.getElementById('close-modal-btn');

    navContainer.innerHTML = Components.nav('history');

    function loadHistory() {
        const history = State.getHistory();
        
        // Update topic filter
        const topics = [...new Set(history.map(item => item.topic))].sort();
        const currentTopic = topicFilter.value;
        topicFilter.innerHTML = '<option value="">All Topics</option>' + 
            topics.map(t => `<option value="${t}" ${t === currentTopic ? 'selected' : ''}>${t}</option>`).join('');

        renderHistory(history);
    }

    function renderHistory(history) {
        const topic = topicFilter.value;
        const result = resultFilter.value;

        const filtered = history.filter(item => {
            const matchesTopic = !topic || item.topic === topic;
            const matchesResult = !result || (result === 'passed' ? item.result.passed : !item.result.passed);
            return matchesTopic && matchesResult;
        }).reverse();

        if (filtered.length === 0) {
            historyList.innerHTML = '';
            emptyState.innerHTML = Components.emptyState('No history found', 'Take some quizzes to see your results here.', '📜');
            emptyState.style.display = 'block';
            return;
        }

        emptyState.style.display = 'none';
        historyList.innerHTML = filtered.map(item => `
            <div class="card flex-between" style="padding: var(--spacing-md) var(--spacing-lg);">
                <div style="flex: 1;">
                    <div class="flex-between mb-sm" style="justify-content: flex-start; gap: 12px;">
                        <span class="badge badge-accent">${item.topic}</span>
                        <span class="muted" style="font-size: 0.8rem;">${UI.formatDate(item.timestamp)}</span>
                    </div>
                    <h3 class="mb-sm">${item.title}</h3>
                    <div class="muted">Score: <strong>${item.result.percentage}%</strong> (${item.result.score}/${item.result.maxScore})</div>
                </div>
                <div class="flex-between gap-sm">
                    <span class="badge ${item.result.passed ? 'badge-success' : 'badge-danger'}">${item.result.passed ? 'PASSED' : 'FAILED'}</span>
                    <button class="button outline" onclick="showDetails('${item.id}')">Details</button>
                    <button class="button secondary" style="padding: 8px;" onclick="deleteResult('${item.id}')">🗑️</button>
                </div>
            </div>
        `).join('');
    }

    window.showDetails = (id) => {
        const item = State.getHistory().find(h => h.id === id);
        if (!item) return;

        modalContent.innerHTML = `
            <div class="result-header">
                <div class="score-circle ${item.result.passed ? 'passed' : 'failed'}">
                    <div class="score-value">${item.result.percentage}%</div>
                    <div class="score-label">${item.result.passed ? 'Passed' : 'Failed'}</div>
                </div>
                <h3>${item.title}</h3>
                <p class="muted">${item.result.summary}</p>
            </div>
            <div class="mt-lg">
                <h4 class="mb-md">Feedback</h4>
                ${item.result.feedback.map(f => `
                    <div class="panel mb-sm" style="background: var(--bg-elevated);">
                        <div class="flex-between mb-sm">
                            <strong>${f.questionId}</strong>
                            <span class="badge ${f.scoreAwarded > 0 ? 'badge-success' : 'badge-danger'}">${f.scoreAwarded} / ${f.maxPoints}</span>
                        </div>
                        <p class="muted" style="font-size: 0.9rem;">${f.feedback}</p>
                    </div>
                `).join('')}
            </div>
        `;
        detailsModal.style.display = 'block';
        document.body.style.overflow = 'hidden';
    };

    window.deleteResult = (id) => {
        if (confirm('Delete this attempt?')) {
            State.deleteResult(id);
            loadHistory();
            UI.toast('Result deleted', 'warning');
        }
    };

    closeModalBtn.addEventListener('click', () => {
        detailsModal.style.display = 'none';
        document.body.style.overflow = 'auto';
    });

    clearBtn.addEventListener('click', () => {
        if (confirm('Clear ALL history? This cannot be undone.')) {
            State.clearHistory();
            loadHistory();
            UI.toast('History cleared', 'danger');
        }
    });

    topicFilter.addEventListener('change', () => renderHistory(State.getHistory()));
    resultFilter.addEventListener('change', () => renderHistory(State.getHistory()));

    loadHistory();
});
