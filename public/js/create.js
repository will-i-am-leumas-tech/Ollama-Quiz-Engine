/**
 * Create & Edit Page Logic
 */
document.addEventListener('DOMContentLoaded', async () => {
    const navContainer = document.getElementById('nav-container');
    const generateForm = document.getElementById('generate-form');
    const generateBtn = document.getElementById('generate-btn');
    const generateStatus = document.getElementById('generate-status');
    const quizEditorForm = document.getElementById('quiz-editor-form');
    const questionsList = document.getElementById('questions-list');
    const addQuestionBtn = document.getElementById('add-question-btn');
    const jsonPreview = document.getElementById('json-preview');
    const editModeBadge = document.getElementById('edit-mode-badge');

    navContainer.innerHTML = Components.nav('create');

    let currentQuizData = {
        title: '',
        description: '',
        topic: '',
        difficulty: 'intermediate',
        passingScore: 70,
        questions: []
    };

    const params = UI.getQueryParams();
    let isEditing = false;
    let editTopic = params.topic;
    let editId = params.id;

    if (editTopic && editId) {
        isEditing = true;
        editModeBadge.innerHTML = Components.badge('Edit Mode', 'warning');
        loadQuizForEditing(editTopic, editId);
    } else {
        editModeBadge.innerHTML = Components.badge('New Quiz', 'success');
        updatePreview();
    }

    async function loadQuizForEditing(topic, id) {
        try {
            const data = await API.getQuiz(topic, id);
            currentQuizData = data.quiz;
            populateForm(currentQuizData);
            updatePreview();
        } catch (error) {
            UI.toast('Failed to load quiz for editing', 'danger');
        }
    }

    function populateForm(quiz) {
        quizEditorForm.title.value = quiz.title;
        quizEditorForm.description.value = quiz.description || '';
        quizEditorForm.topic.value = quiz.topic;
        quizEditorForm.passingScore.value = quiz.passingScore;
        
        renderQuestions();
    }

    function renderQuestions() {
        if (currentQuizData.questions.length === 0) {
            questionsList.innerHTML = `
                <div class="muted" style="text-align: center; padding: var(--spacing-md); border: 1px dashed var(--border); border-radius: var(--radius-sm);">
                    No questions added yet.
                </div>
            `;
            return;
        }

        questionsList.innerHTML = currentQuizData.questions.map((q, idx) => `
            <div class="card mb-sm" style="padding: var(--spacing-sm) var(--spacing-md);">
                <div class="flex-between">
                    <div style="font-weight: 600; font-size: 0.9rem;">Q${idx + 1}: ${q.prompt.substring(0, 40)}${q.prompt.length > 40 ? '...' : ''}</div>
                    <div class="flex-between gap-sm">
                        <span class="badge badge-accent">${q.type}</span>
                        <button type="button" class="outline" style="padding: 2px 8px; font-size: 0.7rem;" onclick="removeQuestion(${idx})">Remove</button>
                    </div>
                </div>
            </div>
        `).join('');
    }

    window.removeQuestion = (idx) => {
        currentQuizData.questions.splice(idx, 1);
        renderQuestions();
        updatePreview();
    };

    function updatePreview() {
        // Sync form to data
        currentQuizData.title = quizEditorForm.title.value;
        currentQuizData.description = quizEditorForm.description.value;
        currentQuizData.topic = quizEditorForm.topic.value;
        currentQuizData.passingScore = parseInt(quizEditorForm.passingScore.value);
        
        jsonPreview.textContent = JSON.stringify(currentQuizData, null, 2);
    }

    // Handlers
    generateForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const formData = new FormData(generateForm);
        const payload = {
            topic: formData.get('topic'),
            language: formData.get('language'),
            difficulty: formData.get('difficulty'),
            questionCount: parseInt(formData.get('questionCount')),
            types: formData.get('types').split(',').map(t => t.trim()).filter(Boolean),
            save: formData.get('save') === 'on'
        };

        generateBtn.disabled = true;
        generateBtn.innerHTML = '<div class="loading-spinner" style="width: 16px; height: 16px;"></div> Generating...';
        generateStatus.textContent = 'Contacting AI...';

        try {
            const data = await API.generateQuiz(payload);
            UI.toast('Quiz generated successfully!', 'success');
            currentQuizData = data.quiz;
            populateForm(currentQuizData);
            updatePreview();
            generateStatus.textContent = `Generated: ${data.quiz.title}`;
        } catch (error) {
            UI.toast(error.message, 'danger');
            generateStatus.textContent = 'Generation failed.';
        } finally {
            generateBtn.disabled = false;
            generateBtn.textContent = 'Generate Quiz';
        }
    });

    addQuestionBtn.addEventListener('click', () => {
        const type = prompt('Enter question type (multiple_choice, multi_select, free_response, true_false):', 'multiple_choice');
        if (!type) return;
        
        const promptText = prompt('Enter question prompt:');
        if (!promptText) return;

        const newQ = {
            id: `q${currentQuizData.questions.length + 1}`,
            type,
            prompt: promptText,
            points: 10,
            options: type.includes('select') || type.includes('choice') ? ['Option 1', 'Option 2'] : undefined,
            answer: type === 'true_false' ? true : (type.includes('select') ? [] : '')
        };
        
        currentQuizData.questions.push(newQ);
        renderQuestions();
        updatePreview();
    });

    quizEditorForm.addEventListener('input', updatePreview);

    quizEditorForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        updatePreview();

        if (currentQuizData.questions.length === 0) {
            return UI.toast('Add at least one question', 'warning');
        }

        try {
            if (isEditing) {
                await API.editQuiz(editTopic, editId, currentQuizData);
                UI.toast('Quiz updated!', 'success');
            } else {
                await API.addQuiz(currentQuizData.topic, currentQuizData);
                UI.toast('Quiz created!', 'success');
            }
            setTimeout(() => window.location.href = 'explorer.html', 1500);
        } catch (error) {
            UI.toast(error.message, 'danger');
        }
    });
});
