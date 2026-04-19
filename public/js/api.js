/**
 * API Helper module for Leumas Quiz Engine
 */
const API = {
  async fetchJson(url, options = {}) {
    try {
      const res = await fetch(url, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          ...(options.headers || {})
        }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || `HTTP error! status: ${res.status}`);
      return data;
    } catch (error) {
      console.error(`API Error (${url}):`, error);
      throw error;
    }
  },

  async getQuizes(params = {}) {
    const query = new URLSearchParams(params).toString();
    return this.fetchJson(`/api/quizes${query ? '?' + query : ''}`);
  },

  async getQuiz(topic, id) {
    return this.fetchJson(`/api/quizes/${topic}/${id}`);
  },

  async addQuiz(topic, quiz, overwrite = false) {
    return this.fetchJson('/api/quizes', {
      method: 'POST',
      body: JSON.stringify({ topic, quiz, overwrite })
    });
  },

  async editQuiz(topic, id, updates) {
    return this.fetchJson(`/api/quizes/${topic}/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ updates })
    });
  },

  async submitQuiz(topic, quizId, answers, metadata = {}) {
    return this.fetchJson('/api/submissions', {
      method: 'POST',
      body: JSON.stringify({ topic, quizId, answers, metadata })
    });
  },

  async getSubmissionStatus(submissionId) {
    return this.fetchJson(`/api/submissions/${submissionId}`);
  },

  async getQueue() {
    return this.fetchJson('/api/queue');
  },

  async generateQuiz(payload) {
    return this.fetchJson('/api/generate', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
  }
};

window.API = API;
