// ============ DOM ELEMENTS ============
const authScreen = document.getElementById('authScreen');
const dashScreen = document.getElementById('dashScreen');
const dayMenuScreen = document.getElementById('dayMenuScreen');
const exerciseScreen = document.getElementById('exerciseScreen');
const userBadge = document.getElementById('userBadge');
const userBadgeAvatar = document.getElementById('userBadgeAvatar');
const userBadgeName = document.getElementById('userBadgeName');
const userBadgeLogout = document.getElementById('userBadgeLogout');

const authTitle = document.getElementById('authTitle');
const authSub = document.getElementById('authSub');
const authError = document.getElementById('authError');
const authFieldsCred = document.getElementById('authFieldsCred');
const authUsername = document.getElementById('authUsername');
const authPassword = document.getElementById('authPassword');
const authPasswordToggle = document.getElementById('authPasswordToggle');
const authConfirmField = document.getElementById('authConfirmField');
const authConfirmPassword = document.getElementById('authConfirmPassword');
const authConfirmToggle = document.getElementById('authConfirmToggle');
const authFieldsName = document.getElementById('authFieldsName');
const authNameInput = document.getElementById('authNameInput');
const authSubmitBtn = document.getElementById('authSubmitBtn');
const authSwitchRow = document.getElementById('authSwitchRow');
const authSwitchText = document.getElementById('authSwitchText');
const authSwitchLink = document.getElementById('authSwitchLink');

const overallStats = document.getElementById('overallStats');
const dashGreeting = document.getElementById('dashGreeting');
const reviewBanner = document.getElementById('reviewBanner');
const dayList = document.getElementById('dayList');
const addDayBtn = document.getElementById('addDayBtn');
const addDayBtnText = document.getElementById('addDayBtnText');

const addWordsModal = document.getElementById('addWordsModal');
const modalTitle = document.getElementById('modalTitle');
const wordsInput = document.getElementById('wordsInput');
const modalError = document.getElementById('modalError');
const modalCancelBtn = document.getElementById('modalCancelBtn');
const modalSubmitBtn = document.getElementById('modalSubmitBtn');
const loadingPanel = document.getElementById('loadingPanel');

const dayMenuBackBtn = document.getElementById('dayMenuBackBtn');
const dayMenuTitle = document.getElementById('dayMenuTitle');
const dayMenuSub = document.getElementById('dayMenuSub');
const stageList = document.getElementById('stageList');
const editDayBtn = document.getElementById('editDayBtn');
const dayTabBar = document.getElementById('dayTabBar');
const tabWords = document.getElementById('tabWords');
const tabPractice = document.getElementById('tabPractice');
const tabReview = document.getElementById('tabReview');
const tabProgress = document.getElementById('tabProgress');

const editDayModal = document.getElementById('editDayModal');
const editDayTitleInput = document.getElementById('editDayTitleInput');
const saveDayTitleBtn = document.getElementById('saveDayTitleBtn');
const editWordCount = document.getElementById('editWordCount');
const wordEditList = document.getElementById('wordEditList');
const addMoreWordsInput = document.getElementById('addMoreWordsInput');
const addMoreWordsBtn = document.getElementById('addMoreWordsBtn');
const editDayError = document.getElementById('editDayError');
const editDayCloseBtn = document.getElementById('editDayCloseBtn');
const editLoadingPanel = document.getElementById('editLoadingPanel');

const editWordModal = document.getElementById('editWordModal');
const ewEn = document.getElementById('ewEn');
const ewIpa = document.getElementById('ewIpa');
const ewPos = document.getElementById('ewPos');
const ewUz = document.getElementById('ewUz');
const ewDef = document.getElementById('ewDef');
const ewGapfill = document.getElementById('ewGapfill');
const editWordError = document.getElementById('editWordError');
const editWordCancelBtn = document.getElementById('editWordCancelBtn');
const editWordSaveBtn = document.getElementById('editWordSaveBtn');
let editingWordId = null;

const exerciseBackBtn = document.getElementById('exerciseBackBtn');
const progressRow = document.getElementById('progressRow');
const stageLabel = document.getElementById('stageLabel');
const cardArea = document.getElementById('cardArea');
const actionArea = document.getElementById('actionArea');

// ============ STATE ============
let authMode = 'login'; // 'login' | 'register' | 'name'
let daysSummary = [];
let overallSummary = null;
let nextDayNumber = 1;
let pendingDayNumber = 1;

let currentDay = null;   // full day data (with words)
let stage = 1;
let order = [];
let idx = 0;
let results1 = {}, results2 = {}, results3 = {}, results4 = {};
let stageStatus = { 1: false, 2: false, 3: false, 4: false };
let reviewOrder = [];
let reviewIdx = 0;
let inReviewMode = false;
let reviewReturnTarget = 'dashboard'; // 'dashboard' | 'dayMenu'

const STAGE_MENU = [
  { n: 1, title: "1 · Recognize", desc: "See the word and try to recall its meaning." },
  { n: 2, title: "2 · Produce", desc: "From the meaning, write the word yourself." },
  { n: 3, title: "3 · Define", desc: "Explain it in English — AI scores it 0–2." },
  { n: 4, title: "4 · Gap-fill", desc: "Pick the right word to complete the sentence." }
];

// ============ HELPERS ============
function showScreen(el) {
  [authScreen, dashScreen, dayMenuScreen, exerciseScreen].forEach(s => s.classList.add('hidden'));
  el.classList.remove('hidden');
}
const CONFETTI_COLORS = ['#0F6E56', '#F3B43C', '#E0674A', '#4E9DE6', '#8B6BD1'];
function fireConfetti(count = 26) {
  const layer = document.createElement('div');
  layer.className = 'confetti-layer';
  for (let i = 0; i < count; i++) {
    const piece = document.createElement('div');
    piece.className = 'confetti-piece';
    piece.style.left = `${Math.random() * 100}%`;
    piece.style.background = CONFETTI_COLORS[i % CONFETTI_COLORS.length];
    piece.style.animationDuration = `${1.4 + Math.random() * 1.1}s`;
    piece.style.animationDelay = `${Math.random() * 0.25}s`;
    piece.style.transform = `rotate(${Math.random() * 360}deg)`;
    layer.appendChild(piece);
  }
  document.body.appendChild(layer);
  setTimeout(() => layer.remove(), 3000);
}

function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function setError(box, msg) {
  if (!msg) { box.classList.remove('show'); box.textContent = ''; return; }
  box.textContent = msg;
  box.classList.add('show');
}

// ============ PRONUNCIATION (Web Speech API) ============
function speakWord(text) {
  try {
    if (!('speechSynthesis' in window)) return;
    const clean = text.replace(/\(.*?\)/g, '').replace(/_{2,}/g, '').trim();
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(clean);
    utter.lang = 'en-GB';
    utter.rate = 0.88;
    const voices = window.speechSynthesis.getVoices();
    const gbVoice = voices.find(v => v.lang === 'en-GB') || voices.find(v => v.lang && v.lang.startsWith('en'));
    if (gbVoice) utter.voice = gbVoice;
    window.speechSynthesis.speak(utter);
  } catch (e) { /* speech synthesis unavailable — IPA text is still shown */ }
}
if ('speechSynthesis' in window) {
  window.speechSynthesis.onvoiceschanged = () => window.speechSynthesis.getVoices();
}
function speakBtnHtml(id) {
  return `<button class="speak-btn" id="${id}" title="Listen to pronunciation">🔊</button>`;
}

function ieltsExamplesHtml(word) {
  const examples = [word.ielts1, word.ielts2].filter(e => e && e.text);
  if (examples.length === 0) return '';
  return `<div style="display:flex;flex-direction:column;gap:8px;margin-top:4px;">` +
    examples.map(e => `
      <div class="ielts-ex">
        <span class="ielts-tag">${e.tag || 'IELTS example'}</span>
        ${e.text}
      </div>`).join('') +
    `</div>`;
}

// ============ AUTH ============
function renderAuth() {
  setError(authError, '');
  if (authMode === 'login') {
    authTitle.textContent = 'Welcome back';
    authSub.textContent = 'Sign in to access your personal word cards';
    authSubmitBtn.textContent = 'Sign in';
    authFieldsCred.classList.remove('hidden');
    authConfirmField.classList.add('hidden');
    authFieldsName.classList.add('hidden');
    authSwitchRow.classList.remove('hidden');
    authSwitchText.textContent = "Don't have an account?";
    authSwitchLink.textContent = 'Create one';
  } else if (authMode === 'register') {
    authTitle.textContent = 'Create an account';
    authSub.textContent = 'Pick a username and password to get started';
    authSubmitBtn.textContent = 'Create account';
    authFieldsCred.classList.remove('hidden');
    authConfirmField.classList.remove('hidden');
    authFieldsName.classList.add('hidden');
    authSwitchRow.classList.remove('hidden');
    authSwitchText.textContent = 'Already have an account?';
    authSwitchLink.textContent = 'Sign in';
  } else {
    authTitle.textContent = "What's your name?";
    authSub.textContent = "This is how we'll greet you around the app";
    authSubmitBtn.textContent = 'Continue';
    authFieldsCred.classList.add('hidden');
    authConfirmField.classList.add('hidden');
    authFieldsName.classList.remove('hidden');
    authSwitchRow.classList.add('hidden');
  }
}

function wirePasswordToggle(toggleBtn, input) {
  toggleBtn.onclick = () => {
    const showing = input.type === 'text';
    input.type = showing ? 'password' : 'text';
    toggleBtn.textContent = showing ? '👁' : '🙈';
    toggleBtn.setAttribute('aria-label', showing ? 'Show password' : 'Hide password');
  };
}
wirePasswordToggle(authPasswordToggle, authPassword);
wirePasswordToggle(authConfirmToggle, authConfirmPassword);

authSwitchLink.onclick = () => {
  authMode = authMode === 'login' ? 'register' : 'login';
  renderAuth();
};

async function finishAuth(data) {
  API.setToken(data.token);
  API.setIdentifier(data.username);
  if (data.needsName) {
    authMode = 'name';
    renderAuth();
  } else {
    await enterApp();
  }
}

authSubmitBtn.onclick = async () => {
  setError(authError, '');

  if (authMode === 'name') {
    const name = authNameInput.value.trim();
    if (!name) { setError(authError, 'Enter your name'); return; }
    authSubmitBtn.disabled = true;
    authSubmitBtn.textContent = '...';
    try {
      const data = await API.saveName(name);
      API.setName(data.name);
      await enterApp();
    } catch (err) {
      setError(authError, err.message);
    }
    authSubmitBtn.disabled = false;
    return;
  }

  const username = authUsername.value.trim();
  const password = authPassword.value;
  if (!username || !password) { setError(authError, 'Enter a username and password'); return; }

  if (authMode === 'register') {
    const confirm = authConfirmPassword.value;
    if (password !== confirm) { setError(authError, 'Passwords do not match'); return; }
  }

  authSubmitBtn.disabled = true;
  authSubmitBtn.textContent = '...';
  try {
    const data = authMode === 'login'
      ? await API.login(username, password)
      : await API.register(username, password);
    await finishAuth(data);
  } catch (err) {
    setError(authError, err.message);
    authSubmitBtn.disabled = false;
    renderAuth();
    return;
  }
  authSubmitBtn.disabled = false;
};

[authPassword, authConfirmPassword, authNameInput].forEach(input => {
  input.addEventListener('keydown', e => { if (e.key === 'Enter') authSubmitBtn.click(); });
});

function logout() {
  API.clearToken();
  userBadge.classList.add('hidden');
  authUsername.value = ''; authPassword.value = ''; authConfirmPassword.value = ''; authNameInput.value = '';
  authMode = 'login';
  renderAuth();
  showScreen(authScreen);
}
userBadgeLogout.onclick = logout;

// ============ DASHBOARD ============
async function enterApp() {
  const name = API.getName();
  const identifier = API.getIdentifier();
  const displayName = name || identifier || '';
  userBadgeName.textContent = name || identifier;
  userBadgeAvatar.textContent = displayName.trim().charAt(0) || '?';
  userBadge.classList.remove('hidden');
  setGreeting(name || identifier);
  await loadDashboard();
  showScreen(dashScreen);
}

function setGreeting(name) {
  const hour = new Date().getHours();
  const part = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
  dashGreeting.textContent = name ? `${part}, ${name}` : part;
}

let reviewQueueCache = [];

async function loadDashboard() {
  const [data, reviewData] = await Promise.all([API.listDays(), API.reviewQueue().catch(() => ({ queue: [] }))]);
  daysSummary = data.days;
  nextDayNumber = data.nextDayNumber;
  overallSummary = data.overall;
  reviewQueueCache = reviewData.queue || [];
  renderDashboard();
}

function renderOverallStats() {
  if (daysSummary.length === 0) {
    overallStats.classList.add('hidden');
    overallStats.innerHTML = '';
    return;
  }
  const o = overallSummary || { streak: 0, totalWords: 0, totalLearned: 0, retentionRate: 0 };
  overallStats.classList.remove('hidden');
  overallStats.innerHTML = `
    <div class="overall-stat"><span class="num"><span class="flame-icon">🔥</span> ${o.streak}</span><span class="lbl">Day streak</span></div>
    <div class="overall-stat"><span class="num">📚 ${o.totalLearned}</span><span class="lbl">Words learned</span></div>
    <div class="overall-stat"><span class="num">🎯 ${o.retentionRate}%</span><span class="lbl">Retention</span></div>
  `;
}

function renderReviewBanner() {
  if (!reviewQueueCache.length) {
    reviewBanner.classList.add('hidden');
    reviewBanner.innerHTML = '';
    return;
  }
  reviewBanner.classList.remove('hidden');
  reviewBanner.innerHTML = `
    <div class="review-banner-left">
      <div class="review-banner-title">Today's Review</div>
      <div class="review-banner-sub">${reviewQueueCache.length} word${reviewQueueCache.length === 1 ? '' : 's'} need another look</div>
    </div>
    <div class="review-banner-arrow">→</div>`;
  reviewBanner.onclick = startReview;
}

function renderDashboard() {
  renderOverallStats();
  renderReviewBanner();
  if (daysSummary.length === 0) {
    dayList.innerHTML = `<div class="empty-state">No days yet. Add your first words and start practicing.</div>`;
  } else {
    const latestDayNumber = Math.max(...daysSummary.map(d => d.dayNumber));
    dayList.innerHTML = daysSummary.map(d => {
      const allLearned = d.wordCount > 0 && d.learnedCount === d.wordCount;
      const statusIcon = allLearned ? '✓' : d.learnedCount > 0 ? '→' : '';
      return `
      <div class="day-card ${d.dayNumber === latestDayNumber ? 'featured' : ''}" data-day="${d.dayNumber}">
        <div class="day-card-left">
          <div class="day-card-title">${d.title}</div>
          <div class="day-card-meta">${d.wordCount} words · ${d.learnedCount}/${d.wordCount} learned${d.needReviewCount ? ` · ${d.needReviewCount} to review` : ''}</div>
        </div>
        <div class="day-card-arrow ${allLearned ? 'done' : ''}">${statusIcon || '→'}</div>
      </div>`;
    }).join('');
    document.querySelectorAll('.day-card').forEach(el => {
      el.onclick = () => openDay(parseInt(el.dataset.day, 10));
    });
  }
  addDayBtnText.textContent = `Add your words for Day ${nextDayNumber}`;
}

addDayBtn.onclick = () => openAddWordsModal(nextDayNumber);

function openAddWordsModal(dayNumber) {
  pendingDayNumber = dayNumber;
  modalTitle.textContent = `Add your words — Day ${dayNumber}`;
  wordsInput.value = '';
  setError(modalError, '');
  loadingPanel.classList.add('hidden');
  wordsInput.classList.remove('hidden');
  modalCancelBtn.classList.remove('hidden');
  modalSubmitBtn.classList.remove('hidden');
  addWordsModal.classList.remove('hidden');
}
modalCancelBtn.onclick = () => addWordsModal.classList.add('hidden');

function startLoadingChecklist(containerId) {
  const steps = document.querySelectorAll(`#${containerId} .loading-step`);
  steps.forEach(s => {
    s.classList.remove('active', 'done');
    s.querySelector('.step-icon').textContent = '○';
  });
  let current = 0;
  const setStep = (i, state) => {
    const s = steps[i];
    if (!s) return;
    s.classList.remove('active', 'done');
    if (state === 'active') { s.classList.add('active'); s.querySelector('.step-icon').textContent = '●'; }
    if (state === 'done') { s.classList.add('done'); s.querySelector('.step-icon').textContent = '✓'; }
  };
  setStep(0, 'active');
  const timer = setInterval(() => {
    if (current >= steps.length - 1) { clearInterval(timer); return; }
    setStep(current, 'done');
    current++;
    setStep(current, 'active');
  }, 6000);
  return () => {
    clearInterval(timer);
    steps.forEach((s, i) => setStep(i, 'done'));
  };
}

modalSubmitBtn.onclick = async () => {
  const words = wordsInput.value.split('\n').map(w => w.trim()).filter(Boolean);
  if (words.length === 0) { setError(modalError, 'Enter at least one word'); return; }

  setError(modalError, '');
  wordsInput.classList.add('hidden');
  modalCancelBtn.classList.add('hidden');
  modalSubmitBtn.classList.add('hidden');
  loadingPanel.classList.remove('hidden');
  const stopChecklist = startLoadingChecklist('loadingChecklist');

  try {
    const day = await API.createDay(words);
    stopChecklist();
    addWordsModal.classList.add('hidden');
    await loadDashboard();
    openDayFromData(day);
  } catch (err) {
    stopChecklist();
    loadingPanel.classList.add('hidden');
    wordsInput.classList.remove('hidden');
    modalCancelBtn.classList.remove('hidden');
    modalSubmitBtn.classList.remove('hidden');
    setError(modalError, err.message);
  }
};

// ============ DAY MENU (4 exercises) ============
async function openDay(dayNumber) {
  const day = await API.getDay(dayNumber);
  openDayFromData(day);
}

function openDayFromData(day) {
  currentDay = day;
  results1 = {}; results2 = {}; results3 = {}; results4 = {};
  stageStatus = { 1: false, 2: false, 3: false, 4: false };
  renderDayMenu();
}

dayMenuBackBtn.onclick = async () => { await loadDashboard(); showScreen(dashScreen); };

function stageScoreLabel(n) {
  const total = currentDay.words.length;
  if (n === 3) {
    const scores = Object.values(results3).map(r => r.score || 0);
    const sum = scores.reduce((a, b) => a + b, 0);
    return `✓ ${sum}/${total * 2}`;
  }
  const res = n === 1 ? results1 : n === 2 ? results2 : results4;
  const correct = Object.values(res).filter(r => r === 'correct').length;
  return `✓ ${correct}/${total}`;
}

let activeDayTab = 'practice';

function wordProgress(w) {
  const s = w.stats || {};
  const attempts = s.attempts || 0;
  const correct = s.correct || 0;
  const learned = correct > 0;
  const needsReview = s.lastResult === 'wrong';
  return { attempts, correct, learned, needsReview };
}

function renderDayMenu() {
  dayMenuTitle.textContent = currentDay.title;
  const total = currentDay.words.length;
  const learnedCount = currentDay.words.filter(w => wordProgress(w).learned).length;
  dayMenuSub.textContent = total > 0 && learnedCount === total
    ? `🏆 All ${total} words learned!`
    : `${learnedCount}/${total} words learned`;

  activeDayTab = 'practice';
  dayTabBar.querySelectorAll('.tab-btn').forEach(b => b.classList.toggle('active', b.dataset.tab === 'practice'));
  [tabWords, tabPractice, tabReview, tabProgress].forEach(p => p.classList.add('hidden'));
  tabPractice.classList.remove('hidden');

  renderPracticeTab();
  renderWordsTab();
  renderReviewTab();
  renderProgressTab();
  showScreen(dayMenuScreen);
}

dayTabBar.querySelectorAll('.tab-btn').forEach(btn => {
  btn.onclick = () => {
    activeDayTab = btn.dataset.tab;
    dayTabBar.querySelectorAll('.tab-btn').forEach(b => b.classList.toggle('active', b === btn));
    [tabWords, tabPractice, tabReview, tabProgress].forEach(p => p.classList.add('hidden'));
    document.getElementById('tab' + btn.dataset.tab.charAt(0).toUpperCase() + btn.dataset.tab.slice(1)).classList.remove('hidden');
    if (btn.dataset.tab === 'review') renderReviewTab();
    if (btn.dataset.tab === 'progress') renderProgressTab();
  };
});

function renderPracticeTab() {
  stageList.innerHTML = STAGE_MENU.map(s => {
    const done = stageStatus[s.n];
    const statusHtml = done
      ? `<span class="stage-status done">${stageScoreLabel(s.n)}</span>`
      : `<span class="stage-status todo">To do</span>`;
    return `
      <div class="stage-card" data-stage="${s.n}">
        <div class="stage-left">
          <div class="stage-title">${s.title}</div>
          <div class="stage-desc">${s.desc}</div>
        </div>
        ${statusHtml}
      </div>`;
  }).join('');
  document.querySelectorAll('.stage-card').forEach(el => {
    el.onclick = () => startStage(parseInt(el.dataset.stage, 10));
  });
}

function renderWordsTab() {
  const chips = currentDay.words.map(w => `
    <div class="word-chip">${w.en}<span class="chip-uz">— ${w.uz}</span></div>
  `).join('');
  tabWords.innerHTML = `
    <div class="words-summary">${chips || '<span class="dash-sub">No words yet.</span>'}</div>
    <button class="btn btn-ghost manage-words-btn" id="manageWordsBtn">Manage words</button>
  `;
  document.getElementById('manageWordsBtn').onclick = () => editDayBtn.click();
}

function renderReviewTab() {
  const needReview = currentDay.words.filter(w => wordProgress(w).needsReview);
  if (!needReview.length) {
    tabReview.innerHTML = `<div class="empty-state">Nothing to review in this day right now — nice work.</div>`;
    return;
  }
  tabReview.innerHTML = `
    <div class="dash-sub" style="margin-bottom:12px;">${needReview.length} word${needReview.length === 1 ? '' : 's'} in this day need another look.</div>
    <button class="btn btn-primary" id="startDayReviewBtn">Review these ${needReview.length} words</button>
  `;
  document.getElementById('startDayReviewBtn').onclick = () => startDayReview(needReview);
}

function renderProgressTab() {
  if (!currentDay.words.length) {
    tabProgress.innerHTML = `<div class="empty-state">Add words to see progress here.</div>`;
    return;
  }
  tabProgress.innerHTML = `<div class="progress-table">${currentDay.words.map(w => {
    const p = wordProgress(w);
    const badge = p.needsReview
      ? `<span class="pw-badge review">Review</span>`
      : p.learned
        ? `<span class="pw-badge learned">Learned</span>`
        : `<span class="pw-badge new">New</span>`;
    return `
      <div class="progress-row-item">
        <span class="pw-word">${w.en}</span>
        <span class="pw-ratio">${p.correct}/${p.attempts || 0}</span>
        ${badge}
      </div>`;
  }).join('')}</div>`;
}

// Review just this day's "wrong" words, then come back to the day menu.
function startDayReview(words) {
  inReviewMode = true;
  reviewReturnTarget = 'dayMenu';
  reviewOrder = shuffle(words.map(word => ({ word, dayNumber: currentDay.dayNumber })));
  reviewIdx = 0;
  showScreen(exerciseScreen);
  renderReviewCard();
}

// ============ EDIT DAY (rename, add/edit/delete words) ============
editDayBtn.onclick = () => {
  editDayTitleInput.value = currentDay.title;
  addMoreWordsInput.value = '';
  setError(editDayError, '');
  renderWordEditList();
  editDayModal.classList.remove('hidden');
};
editDayCloseBtn.onclick = () => { editDayModal.classList.add('hidden'); renderDayMenu(); };

function renderWordEditList() {
  editWordCount.textContent = currentDay.words.length;
  wordEditList.innerHTML = currentDay.words.map(w => `
    <div class="word-edit-item" data-id="${w.id}">
      <div class="word-edit-left">
        <div class="word-edit-en">${w.en}</div>
        <div class="word-edit-uz">${w.uz || ''}</div>
      </div>
      <div class="word-edit-actions">
        <button class="edit" data-act="edit" title="Edit">✎</button>
        <button class="del" data-act="del" title="Delete">✕</button>
      </div>
    </div>`).join('');

  wordEditList.querySelectorAll('.word-edit-item').forEach(item => {
    const id = item.dataset.id;
    item.querySelector('[data-act="edit"]').onclick = () => openEditWord(id);
    item.querySelector('[data-act="del"]').onclick = () => deleteWordConfirm(id);
  });
}

saveDayTitleBtn.onclick = async () => {
  const title = editDayTitleInput.value.trim();
  if (!title) { setError(editDayError, 'Day title cannot be empty'); return; }
  try {
    const updated = await API.renameDay(currentDay.dayNumber, title);
    currentDay.title = updated.title;
    setError(editDayError, '');
    await loadDashboard();
  } catch (err) {
    setError(editDayError, err.message);
  }
};

async function deleteWordConfirm(wordId) {
  const word = currentDay.words.find(w => w.id === wordId);
  if (!word) return;
  if (!confirm(`Delete "${word.en}"?`)) return;
  try {
    await API.deleteWord(currentDay.dayNumber, wordId);
    currentDay.words = currentDay.words.filter(w => w.id !== wordId);
    renderWordEditList();
    await loadDashboard();
  } catch (err) {
    setError(editDayError, err.message);
  }
}

function openEditWord(wordId) {
  const word = currentDay.words.find(w => w.id === wordId);
  if (!word) return;
  editingWordId = wordId;
  ewEn.value = word.en || '';
  ewIpa.value = word.ipa || '';
  ewPos.value = word.pos || '';
  ewUz.value = word.uz || '';
  ewDef.value = word.def || '';
  ewGapfill.value = word.gapfill ? word.gapfill.sentence : '';
  setError(editWordError, '');
  editWordModal.classList.remove('hidden');
}
editWordCancelBtn.onclick = () => editWordModal.classList.add('hidden');

editWordSaveBtn.onclick = async () => {
  const en = ewEn.value.trim();
  if (!en) { setError(editWordError, 'English word cannot be empty'); return; }

  const updates = {
    en,
    ipa: ewIpa.value.trim(),
    pos: ewPos.value.trim(),
    uz: ewUz.value.trim(),
    def: ewDef.value.trim(),
    gapfill: { sentence: ewGapfill.value.trim(), answer: en }
  };

  try {
    const saved = await API.updateWord(currentDay.dayNumber, editingWordId, updates);
    const i = currentDay.words.findIndex(w => w.id === editingWordId);
    currentDay.words[i] = saved;
    editWordModal.classList.add('hidden');
    renderWordEditList();
  } catch (err) {
    setError(editWordError, err.message);
  }
};

addMoreWordsBtn.onclick = async () => {
  const words = addMoreWordsInput.value.split('\n').map(w => w.trim()).filter(Boolean);
  if (words.length === 0) { setError(editDayError, 'Enter at least one word'); return; }

  setError(editDayError, '');
  editLoadingPanel.classList.remove('hidden');
  addMoreWordsBtn.disabled = true;
  const stopChecklist = startLoadingChecklist('editLoadingChecklist');
  try {
    const updatedDay = await API.addWordsToDay(currentDay.dayNumber, words);
    currentDay.words = updatedDay.words;
    addMoreWordsInput.value = '';
    renderWordEditList();
    await loadDashboard();
  } catch (err) {
    setError(editDayError, err.message);
  } finally {
    stopChecklist();
    editLoadingPanel.classList.add('hidden');
    addMoreWordsBtn.disabled = false;
  }
};

function startStage(n) {
  inReviewMode = false;
  stage = n;
  order = shuffle(currentDay.words);
  idx = 0;
  showScreen(exerciseScreen);
  renderCard();
}
exerciseBackBtn.onclick = async () => {
  if (inReviewMode) {
    if (reviewReturnTarget === 'dayMenu') {
      inReviewMode = false;
      currentDay = await API.getDay(currentDay.dayNumber);
      renderDayMenu();
    } else {
      inReviewMode = false;
      await loadDashboard();
      showScreen(dashScreen);
    }
  } else {
    currentDay = await API.getDay(currentDay.dayNumber);
    renderDayMenu();
  }
};

// ============ TODAY'S REVIEW (cross-day, words that were last marked wrong) ============
async function startReview() {
  if (!reviewQueueCache.length) return;
  inReviewMode = true;
  reviewReturnTarget = 'dashboard';
  reviewOrder = shuffle(reviewQueueCache);
  reviewIdx = 0;
  showScreen(exerciseScreen);
  renderReviewCard();
}

function renderReviewProgress() {
  progressRow.innerHTML = reviewOrder.map((_, i) => `<div class="progress-dot ${i < reviewIdx ? 'filled' : ''}"></div>`).join('');
  stageLabel.textContent = `Today's Review · ${Math.min(reviewIdx + 1, reviewOrder.length)}/${reviewOrder.length}`;
}

function renderReviewCard() {
  if (reviewIdx >= reviewOrder.length) { renderReviewSummary(); return; }
  renderReviewProgress();
  cardArea.classList.remove('pop-correct', 'shake-wrong');
  const { word, dayNumber } = reviewOrder[reviewIdx];

  cardArea.innerHTML = `
    <div class="word-card">
      <div class="word-en-row">
        <div class="word-en">${word.en}</div>
        ${speakBtnHtml('speakReview')}
      </div>
      <div class="word-ipa">${word.ipa || ''}</div>
      <span class="word-pos">${word.pos || ''}</span>
    </div>`;
  document.getElementById('speakReview').onclick = () => speakWord(word.en);
  actionArea.innerHTML = `<button class="btn btn-ghost" id="revealBtn">Show meaning</button>`;
  document.getElementById('revealBtn').onclick = () => {
    cardArea.innerHTML += `<div class="word-card" style="margin-top:10px;"><div class="word-uz">${word.uz}</div><div class="word-def">${word.def}</div>${ieltsExamplesHtml(word)}</div>`;
    actionArea.innerHTML = `
      <button class="btn btn-danger" id="wrongBtn">Still don't know it</button>
      <button class="btn btn-primary" id="knewBtn">Got it now</button>`;
    document.getElementById('wrongBtn').onclick = () => answerReview(dayNumber, word, false);
    document.getElementById('knewBtn').onclick = () => answerReview(dayNumber, word, true);
  };
}

function answerReview(dayNumber, word, correct) {
  API.recordResult(dayNumber, word.id, correct).catch(() => {});
  cardArea.classList.add(correct ? 'pop-correct' : 'shake-wrong');
  setTimeout(() => { reviewIdx++; renderReviewCard(); }, 220);
}

function renderReviewSummary() {
  progressRow.innerHTML = '';
  stageLabel.textContent = 'Review finished';
  fireConfetti(18);
  cardArea.innerHTML = `
    <div class="summary">
      <h2><span class="success-sticker">✨</span>Review complete</h2>
      <div class="dash-sub">Nice work — your streak and stats are updated.</div>
    </div>`;
  actionArea.innerHTML = `<button class="btn btn-primary" id="backHomeBtn">${reviewReturnTarget === 'dayMenu' ? 'Back to day' : 'Back to dashboard'}</button>`;
  document.getElementById('backHomeBtn').onclick = async () => {
    inReviewMode = false;
    if (reviewReturnTarget === 'dayMenu') {
      currentDay = await API.getDay(currentDay.dayNumber);
      renderDayMenu();
    } else {
      await loadDashboard();
      showScreen(dashScreen);
    }
  };
}

// ============ EXERCISE CARD RENDERING ============
function recordResult(word, correct) {
  if (!currentDay) return;
  API.recordResult(currentDay.dayNumber, word.id, correct).catch(() => {});
}

function currentResults() {
  return stage === 1 ? results1 : stage === 2 ? results2 : stage === 3 ? results3 : results4;
}

function renderProgress() {
  progressRow.innerHTML = order.map((_, i) => `<div class="progress-dot ${i < idx ? 'filled' : ''}"></div>`).join('');
  const stageName = STAGE_MENU.find(s => s.n === stage).title;
  stageLabel.textContent = `${stageName} · ${Math.min(idx + 1, order.length)}/${order.length}`;
}

function renderCard() {
  if (idx >= order.length) { renderSummary(); return; }
  renderProgress();
  const word = order[idx];

  if (stage === 1) renderStage1(word);
  else if (stage === 2) renderStage2(word);
  else if (stage === 3) renderStage3(word);
  else renderStage4(word);
}

// --- Stage 1: Recognize (see the word, recall the meaning) ---
function renderStage1(word) {
  cardArea.classList.remove('pop-correct', 'shake-wrong');
  cardArea.innerHTML = `
    <div class="word-card">
      <div class="word-en-row">
        <div class="word-en">${word.en}</div>
        ${speakBtnHtml('speakStage1')}
      </div>
      <div class="word-ipa">${word.ipa || ''}</div>
      <span class="word-pos">${word.pos || ''}</span>
    </div>`;
  document.getElementById('speakStage1').onclick = () => speakWord(word.en);
  actionArea.innerHTML = `<button class="btn btn-ghost" id="revealBtn">Show meaning</button>`;
  document.getElementById('revealBtn').onclick = () => {
    cardArea.innerHTML += `<div class="word-card" style="margin-top:10px;"><div class="word-uz">${word.uz}</div><div class="word-def">${word.def}</div>${ieltsExamplesHtml(word)}</div>`;
    actionArea.innerHTML = `
      <button class="btn btn-danger" id="wrongBtn">Didn't know it</button>
      <button class="btn btn-primary" id="knewBtn">Knew it</button>`;
    document.getElementById('wrongBtn').onclick = () => answerStage1(word, 'wrong');
    document.getElementById('knewBtn').onclick = () => answerStage1(word, 'correct');
  };
}
function answerStage1(word, res) {
  results1[word.en] = res;
  recordResult(word, res === 'correct');
  cardArea.classList.add(res === 'correct' ? 'pop-correct' : 'shake-wrong');
  setTimeout(() => { idx++; renderCard(); }, 220);
}

// --- Stage 2: Produce (write the word from its meaning) ---
function renderStage2(word) {
  cardArea.innerHTML = `
    <div class="word-card">
      <div class="word-uz">${word.uz}</div>
      <div class="word-def">${word.def}</div>
      <div class="input-row">
        <input type="text" id="writeInput" placeholder="Write the English word..." autocomplete="off">
      </div>
    </div>`;
  actionArea.innerHTML = `<button class="btn btn-primary" id="checkBtn">Check</button>`;
  const input = document.getElementById('writeInput');
  input.focus();
  const check = () => {
    const val = input.value.trim().toLowerCase();
    const correct = val === word.en.toLowerCase();
    input.disabled = true;
    cardArea.innerHTML += `
      <div class="feedback-box show ${correct ? 'ok' : 'bad'}" id="stage2Feedback">
        ${correct ? '✓ Correct!' : `✗ Correct answer: `}
        ${correct ? '' : `<span id="stage2AnswerWord" style="font-weight:600;">${word.en}</span>`}
      </div>`;
    if (!correct) {
      const fb = document.getElementById('stage2Feedback');
      fb.insertAdjacentHTML('beforeend', ` ${speakBtnHtml('speakStage2')}`);
      document.getElementById('speakStage2').onclick = () => speakWord(word.en);
    }
    cardArea.innerHTML += `<div class="word-card" style="margin-top:10px;">${ieltsExamplesHtml(word)}</div>`;
    actionArea.innerHTML = `<button class="btn btn-primary" id="nextBtn">Next</button>`;
    document.getElementById('nextBtn').onclick = () => { results2[word.en] = correct ? 'correct' : 'wrong'; idx++; renderCard(); };
    recordResult(word, correct);
  };
  document.getElementById('checkBtn').onclick = check;
  input.addEventListener('keydown', e => { if (e.key === 'Enter') check(); });
}

// --- Stage 3: Define (AI scores it) ---
function renderStage3(word) {
  cardArea.innerHTML = `
    <div class="word-card">
      <div class="word-en-row">
        <div class="word-en">${word.en}</div>
        ${speakBtnHtml('speakStage3')}
      </div>
      <div class="input-row">
        <textarea id="defInput" rows="3" placeholder="Define this word in English..."></textarea>
      </div>
    </div>`;
  document.getElementById('speakStage3').onclick = () => speakWord(word.en);
  actionArea.innerHTML = `<button class="btn btn-primary" id="submitDefBtn">Send to AI</button>`;
  document.getElementById('submitDefBtn').onclick = async () => {
    const userAnswer = document.getElementById('defInput').value.trim();
    if (!userAnswer) return;
    const btn = document.getElementById('submitDefBtn');
    btn.disabled = true; btn.textContent = 'AI is scoring...';
    try {
      const result = await API.evaluate(word.en, word.def, userAnswer);
      results3[word.en] = { score: result.score };
      recordResult(word, result.score === 2);
      const cls = result.score === 2 ? 'ok' : result.score === 1 ? 'mid' : 'bad';
      cardArea.innerHTML += `
        <div class="feedback-box show ${cls}">
          <b>${result.score}/2 points.</b> ${result.feedback}<br>
          <span style="opacity:0.8;">Reference definition: ${word.def}</span>
        </div>
        <div class="word-card" style="margin-top:10px;">${ieltsExamplesHtml(word)}</div>`;
      actionArea.innerHTML = `<button class="btn btn-primary" id="nextBtn">Next</button>`;
      document.getElementById('nextBtn').onclick = () => { idx++; renderCard(); };
    } catch (err) {
      btn.disabled = false; btn.textContent = 'Send to AI';
      cardArea.innerHTML += `<div class="feedback-box show bad">Error: ${err.message}</div>`;
    }
  };
}

// --- Stage 4: Gap-fill (multiple choice) ---
function renderStage4(word) {
  const distractorPool = currentDay.words.filter(w => w.en !== word.en);
  const distractors = shuffle(distractorPool).slice(0, 3).map(w => w.en);
  const options = shuffle([word.en, ...distractors]);

  cardArea.innerHTML = `
    <div class="word-card">
      <div class="word-def">${word.gapfill.sentence}</div>
    </div>`;
  actionArea.innerHTML = '';
  cardArea.innerHTML += `<div class="mcq-list" id="mcqList">${options.map(o => `<div class="mcq-opt" data-opt="${o}">${o}</div>`).join('')}</div>`;

  document.querySelectorAll('.mcq-opt').forEach(el => {
    el.onclick = () => {
      const chosen = el.dataset.opt;
      const correct = chosen === word.gapfill.answer;
      document.querySelectorAll('.mcq-opt').forEach(o => o.classList.add('disabled'));
      el.classList.add(correct ? 'correct' : 'wrong');
      if (!correct) {
        document.querySelector(`.mcq-opt[data-opt="${word.gapfill.answer}"]`).classList.add('correct');
      }
      results4[word.en] = correct ? 'correct' : 'wrong';
      recordResult(word, correct);
      cardArea.innerHTML += `<div class="word-card" style="margin-top:10px;">${ieltsExamplesHtml(word)}</div>`;
      actionArea.innerHTML = `<button class="btn btn-primary" id="nextBtn">Next</button>`;
      document.getElementById('nextBtn').onclick = () => { idx++; renderCard(); };
    };
  });
}

// ============ SUMMARY ============
function renderSummary() {
  const res = currentResults();
  const total = order.length;
  const correctCount = stage === 3
    ? Object.values(res).filter(r => r.score === 2).length
    : Object.values(res).filter(r => r === 'correct').length;

  stageStatus[stage] = true;

  const stageName = STAGE_MENU.find(s => s.n === stage).title;
  progressRow.innerHTML = '';
  stageLabel.textContent = `${stageName} finished`;

  const isPerfect = total > 0 && correctCount === total;
  const sticker = isPerfect ? '🏆' : correctCount > 0 ? '🎉' : '💪';
  if (isPerfect) fireConfetti();

  const stageReview = order.filter(w => {
    const r = res[w.en];
    if (stage === 3) return r && r.score < 2;
    return r === 'wrong';
  });
  let reviewHtml = '';
  if (stageReview.length) {
    reviewHtml = `<div class="review-list">` + stageReview.map(w => `<div><b>${w.en}</b> — ${w.uz}</div>`).join('') + `</div>`;
  }

  cardArea.innerHTML = `
    <div class="summary">
      <h2><span class="success-sticker">${sticker}</span>${stageName} complete</h2>
      <div class="stat-row">
        <div class="stat"><span class="num">${correctCount}</span><span class="lbl">CORRECT</span></div>
        <div class="stat"><span class="num">${total - correctCount}</span><span class="lbl">TO REVIEW</span></div>
      </div>
      ${stageReview.length ? `<div class="dash-sub" style="margin-bottom:2px;">Review these words again:</div>${reviewHtml}` : ''}
    </div>`;
  actionArea.innerHTML = `
    <button class="btn btn-ghost" id="menuBtn">Exercise menu</button>
    <button class="btn btn-primary" id="retryBtn">Try again</button>`;
  document.getElementById('menuBtn').onclick = async () => {
    currentDay = await API.getDay(currentDay.dayNumber);
    renderDayMenu();
  };
  document.getElementById('retryBtn').onclick = () => startStage(stage);
}

// ============ INIT ============
(async function init() {
  renderAuth();
  if (API.getToken()) {
    try {
      await enterApp();
      return;
    } catch (err) {
      API.clearToken();
    }
  }
  showScreen(authScreen);
})();
