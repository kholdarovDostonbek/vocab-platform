const API = (() => {
  function getToken() { return localStorage.getItem('token'); }
  function setToken(t) { localStorage.setItem('token', t); }
  function clearToken() {
    localStorage.removeItem('token');
    localStorage.removeItem('username');
    localStorage.removeItem('name');
  }
  function setIdentifier(v) { localStorage.setItem('username', v); }
  function getIdentifier() { return localStorage.getItem('username'); }
  function setName(n) { localStorage.setItem('name', n); }
  function getName() { return localStorage.getItem('name'); }

  async function request(path, options = {}) {
    const headers = Object.assign(
      { 'Content-Type': 'application/json' },
      options.headers || {}
    );
    const token = getToken();
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const res = await fetch(`/api${path}`, {
      method: options.method || 'GET',
      headers,
      body: options.body ? JSON.stringify(options.body) : undefined
    });

    let data;
    try { data = await res.json(); } catch (e) { data = {}; }

    if (!res.ok) {
      const err = new Error(data.error || `Xatolik yuz berdi (${res.status})`);
      Object.assign(err, data);
      throw err;
    }
    return data;
  }

  return {
    getToken, setToken, clearToken,
    setIdentifier, getIdentifier, setName, getName,
    register: (username, password) => request('/auth/register', { method: 'POST', body: { username, password } }),
    login: (username, password) => request('/auth/login', { method: 'POST', body: { username, password } }),
    saveName: (name) => request('/auth/name', { method: 'POST', body: { name } }),
    listDays: () => request('/days'),
    getDay: (dayNumber) => request(`/days/${dayNumber}`),
    createDay: (words) => request('/days', { method: 'POST', body: { words } }),
    renameDay: (dayNumber, title) => request(`/days/${dayNumber}`, { method: 'PATCH', body: { title } }),
    addWordsToDay: (dayNumber, words) => request(`/days/${dayNumber}/words`, { method: 'POST', body: { words } }),
    updateWord: (dayNumber, wordId, updates) => request(`/days/${dayNumber}/words/${wordId}`, { method: 'PUT', body: updates }),
    deleteWord: (dayNumber, wordId) => request(`/days/${dayNumber}/words/${wordId}`, { method: 'DELETE' }),
    recordResult: (dayNumber, wordId, correct) => request(`/days/${dayNumber}/words/${wordId}/result`, { method: 'POST', body: { correct } }),
    reviewQueue: () => request('/days/review/queue'),
    evaluate: (word, correctDef, userAnswer) => request('/days/evaluate', { method: 'POST', body: { word, correctDef, userAnswer } })
  };
})();
