/**
 * Explorer Page Logic
 */
document.addEventListener('DOMContentLoaded', async () => {
    const navContainer = document.getElementById('nav-container');
    const quizGrid = document.getElementById('quiz-grid');
    const emptyState = document.getElementById('empty-state');
    const topicFilter = document.getElementById('topic-filter');
    const difficultyFilter = document.getElementById('difficulty-filter');
    const searchInput = document.getElementById('search-input');
    const resetBtn = document.getElementById('reset-filters');
    const refreshBtn = document.getElementById('refresh-btn');
    const statsEl = document.getElementById('quick-stats');

    navContainer.innerHTML = Components.nav('explorer');

    let allQuizzes = [];

    async function loadQuizzes() {
        quizGrid.innerHTML = Components.loading();
        emptyState.style.display = 'none';
        
        try {
            const data = await API.getQuizes();
            allQuizzes = data.items || [];
            updateFilters(allQuizzes);
            renderQuizzes(allQuizzes);
            updateStats(allQuizzes);
        } catch (error) {
            UI.toast('Failed to load quizzes', 'danger');
            quizGrid.innerHTML = '';
            emptyState.innerHTML = Components.emptyState('Error', 'Could not connect to the backend.');
            emptyState.style.display = 'block';
        }
    }

    function updateFilters(quizzes) {
        const topics = [...new Set(quizzes.map(q => q.topic))].sort();
        const currentTopic = topicFilter.value;
        
        topicFilter.innerHTML = '<option value="">All Topics</option>' + 
            topics.map(t => `<option value="${t}" ${t === currentTopic ? 'selected' : ''}>${t}</option>`).join('');
    }

    function renderQuizzes(quizzes) {
        const query = searchInput.value.toLowerCase();
        const topic = topicFilter.value;
        const difficulty = difficultyFilter.value;

        const filtered = quizzes.filter(q => {
            const matchesSearch = q.title.toLowerCase().includes(query) || q.topic.toLowerCase().includes(query);
            const matchesTopic = !topic || q.topic === topic;
            const matchesDifficulty = !difficulty || q.difficulty === difficulty;
            return matchesSearch && matchesTopic && matchesDifficulty;
        });

        if (filtered.length === 0) {
            quizGrid.innerHTML = '';
            emptyState.innerHTML = Components.emptyState('No quizzes found', 'Try adjusting your filters or search.');
            emptyState.style.display = 'block';
            return;
        }

        emptyState.style.display = 'none';
        quizGrid.innerHTML = filtered.map(q => `
            <div class="card">
                <div class="flex-between mb-sm">
                    <span class="badge badge-accent">${q.topic}</span>
                    <span class="badge ${getDifficultyClass(q.difficulty)}">${q.difficulty}</span>
                </div>
                <h3 class="mb-sm">${q.title}</h3>
                <p class="muted mb-md" style="font-size: 0.85rem; height: 3em; overflow: hidden; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical;">
                    ${q.description || 'No description available.'}
                </p>
                <div class="flex-between muted mb-lg" style="font-size: 0.8rem;">
                    <span>${q.questionCount} Questions</span>
                    <span>Pass: ${q.passingScore}%</span>
                </div>
                <div class="grid" style="grid-template-columns: 1fr 1fr; gap: var(--spacing-sm);">
                    <a href="quiz.html?topic=${q.topic}&id=${q.id.split('-').pop()}" class="button" style="text-decoration: none;">Open</a>
                    <a href="create.html?topic=${q.topic}&id=${q.id.split('-').pop()}" class="button secondary" style="text-decoration: none;">Edit</a>
                </div>
            </div>
        `).join('');
    }

    function getDifficultyClass(d) {
        if (d === 'beginner') return 'badge-success';
        if (d === 'intermediate') return 'badge-warning';
        if (d === 'advanced') return 'badge-danger';
        return 'badge-accent';
    }

    function updateStats(quizzes) {
        const topics = new Set(quizzes.map(q => q.topic)).size;
        statsEl.innerHTML = `
            <div class="flex-between"><span>Total Quizzes:</span> <span>${quizzes.length}</span></div>
            <div class="flex-between"><span>Topics:</span> <span>${topics}</span></div>
        `;
    }

    // Events
    [topicFilter, difficultyFilter, searchInput].forEach(el => {
        el.addEventListener('input', () => renderQuizzes(allQuizzes));
    });

    resetBtn.addEventListener('click', () => {
        topicFilter.value = '';
        difficultyFilter.value = '';
        searchInput.value = '';
        renderQuizzes(allQuizzes);
    });

    refreshBtn.addEventListener('click', loadQuizzes);

    // Initial Load
    loadQuizzes();
});
