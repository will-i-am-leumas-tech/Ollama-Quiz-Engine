/**
 * State Management module for Leumas Quiz Engine
 */
const State = {
  STORAGE_KEY: 'leumasQuizResults',

  getHistory() {
    return JSON.parse(localStorage.getItem(this.STORAGE_KEY) || '[]');
  },

  saveResult(item) {
    const history = this.getHistory();
    history.push({
      ...item,
      id: Date.now().toString(36) + Math.random().toString(36).substr(2, 5),
      timestamp: new Date().toISOString()
    });
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(history));
  },

  deleteResult(id) {
    const history = this.getHistory().filter(item => item.id !== id);
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(history));
  },

  clearHistory() {
    localStorage.removeItem(this.STORAGE_KEY);
  }
};

window.State = State;
