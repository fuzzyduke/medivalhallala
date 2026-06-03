console.log('app.js script tag executed');
document.addEventListener('DOMContentLoaded', () => {
  console.log('DOMContentLoaded listener fired in app.js');
  // Navigation elements
  const navItems = document.querySelectorAll('.nav-item');
  const viewPanes = document.querySelectorAll('.view-pane');
  const pageTitle = document.getElementById('current-tab-title');

  // Active state variable
  const state = {
    userId: 'default_user',
    profile: null,
    labs: [],
    dietLogs: [],
    briefs: [],
    activeBriefId: null
  };

  // Tab swapping
  function switchTab(tabId) {
    navItems.forEach(item => {
      if (item.getAttribute('data-tab') === tabId) {
        item.classList.add('active');
      } else {
        item.classList.remove('active');
      }
    });

    viewPanes.forEach(pane => {
      if (pane.id === `view-${tabId}`) {
        pane.classList.remove('hidden');
      } else {
        pane.classList.add('hidden');
      }
    });

    const titleMap = {
      'home': 'Medi Valhallala Intelligence Portal',
      'chat': 'Clinical Education Assistant',
      'profile': 'Health & History Profile',
      'labs': 'Chronic Labs & Metrics',
      'diet': 'Weekly Diet & Lifestyle Log',
      'briefs': 'Prepared Doctor Consultation Briefs',
      'library': 'Educational Reference Library',
      'audit': 'Clinical Quality & Safety Audit'
    };

    pageTitle.textContent = titleMap[tabId] || 'Medi Valhallala';

    // Trigger tab-specific loads
    if (tabId === 'profile') loadProfile();
    if (tabId === 'labs') loadLabs();
    if (tabId === 'diet') loadDietLogs();
    if (tabId === 'briefs') loadBriefs();
    if (tabId === 'library') loadLibrary();
    if (tabId === 'audit') loadAuditLogs();
  }

  navItems.forEach(item => {
    item.addEventListener('click', () => {
      switchTab(item.getAttribute('data-tab'));
    });
  });

  // ----------------------------------------------------
  // Profile Section
  // ----------------------------------------------------
  const profileForm = document.getElementById('profile-form');
  
  async function loadProfile() {
    try {
      const data = await fetchJson(`/api/profile?userId=${state.userId}`);
      state.profile = data;
      
      document.getElementById('prof-name').value = data.name || '';
      document.getElementById('prof-age').value = data.age || 30;
      document.getElementById('prof-sex').value = data.sex || 'Other';
      document.getElementById('prof-height').value = data.height_cm || 170;
      document.getElementById('prof-weight').value = data.weight_kg || 70;
      document.getElementById('prof-waist').value = data.waist_cm || 80;
      document.getElementById('prof-conditions').value = (data.known_conditions || []).join(', ');
      document.getElementById('prof-medications').value = (data.medications || []).join(', ');
      document.getElementById('prof-allergies').value = (data.allergies || []).join(', ');
      document.getElementById('prof-family').value = (data.family_history || []).join(', ');
      document.getElementById('prof-smoking').value = data.smoking_status || 'Never';
      document.getElementById('prof-alcohol').value = data.alcohol_pattern || '';
      document.getElementById('prof-activity').value = data.activity_level || 'Moderate';
      document.getElementById('prof-sleep').value = data.sleep_pattern || '';
    } catch (e) {
      console.error('Error loading profile:', e);
    }
  }

  profileForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = document.getElementById('btn-save-profile');
    btn.disabled = true;

    const payload = {
      user_id: state.userId,
      name: document.getElementById('prof-name').value.trim(),
      age: parseInt(document.getElementById('prof-age').value) || 30,
      sex: document.getElementById('prof-sex').value,
      height_cm: parseFloat(document.getElementById('prof-height').value) || 170,
      weight_kg: parseFloat(document.getElementById('prof-weight').value) || 70,
      waist_cm: parseFloat(document.getElementById('prof-waist').value) || 80,
      known_conditions: document.getElementById('prof-conditions').value.split(',').map(s => s.trim()).filter(Boolean),
      medications: document.getElementById('prof-medications').value.split(',').map(s => s.trim()).filter(Boolean),
      allergies: document.getElementById('prof-allergies').value.split(',').map(s => s.trim()).filter(Boolean),
      family_history: document.getElementById('prof-family').value.split(',').map(s => s.trim()).filter(Boolean),
      smoking_status: document.getElementById('prof-smoking').value,
      alcohol_pattern: document.getElementById('prof-alcohol').value.trim(),
      activity_level: document.getElementById('prof-activity').value,
      sleep_pattern: document.getElementById('prof-sleep').value.trim(),
      diet_notes: []
    };

    try {
      await fetchJson('/api/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      alert('Profile updated successfully!');
    } catch (err) {
      alert('Failed to save profile: ' + err.message);
    } finally {
      btn.disabled = false;
    }
  });

  // ----------------------------------------------------
  // Labs Logging Section
  // ----------------------------------------------------
  const labForm = document.getElementById('lab-entry-form');
  const labTableBody = document.getElementById('labs-table-body');
  const labNameSelect = document.getElementById('lab-name');
  const labUnitField = document.getElementById('lab-unit');

  const unitDefaults = {
    'Fasting Glucose': 'mg/dL',
    'Post-meal Glucose': 'mg/dL',
    'HbA1c': '%',
    'Systolic BP': 'mmHg',
    'Diastolic BP': 'mmHg',
    'Total Cholesterol': 'mg/dL',
    'LDL': 'mg/dL',
    'HDL': 'mg/dL',
    'Triglycerides': 'mg/dL',
    'ALT': 'U/L',
    'AST': 'U/L',
    'eGFR': 'mL/min/1.73m²',
    'Creatinine': 'mg/dL'
  };

  labNameSelect.addEventListener('change', () => {
    labUnitField.value = unitDefaults[labNameSelect.value] || '';
  });
  // Trigger initial default value
  labUnitField.value = unitDefaults[labNameSelect.value] || '';

  async function loadLabs() {
    try {
      const data = await fetchJson(`/api/labs?userId=${state.userId}`);
      state.labs = data;
      renderLabsTable();
    } catch (e) {
      console.error(e);
    }
  }

  function renderLabsTable() {
    labTableBody.innerHTML = '';
    if (state.labs.length === 0) {
      labTableBody.innerHTML = `<tr><td colspan="6" style="text-align: center; color: var(--text-muted);">No metrics logged yet.</td></tr>`;
      return;
    }
    state.labs.forEach(lab => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${escapeHtml(lab.date)}</td>
        <td><strong>${escapeHtml(lab.test_name)}</strong></td>
        <td>${escapeHtml(lab.value.toString())}</td>
        <td>${escapeHtml(lab.unit)}</td>
        <td style="color: var(--text-secondary);">${escapeHtml(lab.notes)}</td>
        <td>
          <button class="btn-danger-icon" data-id="${lab.lab_id}" title="Delete Record">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M10 11v6M14 11v6"/></svg>
          </button>
        </td>
      `;
      tr.querySelector('.btn-danger-icon').addEventListener('click', async (e) => {
        const id = e.currentTarget.getAttribute('data-id');
        if (confirm('Are you sure you want to delete this log?')) {
          await fetchJson(`/api/labs/${id}`, { method: 'DELETE' });
          loadLabs();
        }
      });
      labTableBody.appendChild(tr);
    });
  }

  labForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const payload = {
      userId: state.userId,
      test_name: labNameSelect.value,
      value: parseFloat(document.getElementById('lab-value').value),
      unit: labUnitField.value,
      date: document.getElementById('lab-date').value,
      notes: document.getElementById('lab-notes').value.trim()
    };

    try {
      await fetchJson('/api/labs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      labForm.reset();
      labUnitField.value = unitDefaults[labNameSelect.value] || '';
      loadLabs();
    } catch (err) {
      alert(err.message);
    }
  });

  // ----------------------------------------------------
  // Diet Logs Section
  // ----------------------------------------------------
  const dietForm = document.getElementById('diet-entry-form');
  const dietTableBody = document.getElementById('diet-table-body');

  async function loadDietLogs() {
    try {
      const data = await fetchJson(`/api/diet?userId=${state.userId}`);
      state.dietLogs = data;
      renderDietTable();
    } catch (e) {
      console.error(e);
    }
  }

  function renderDietTable() {
    dietTableBody.innerHTML = '';
    if (state.dietLogs.length === 0) {
      dietTableBody.innerHTML = `<tr><td colspan="7" style="text-align: center; color: var(--text-muted);">No diet logs registered.</td></tr>`;
      return;
    }
    state.dietLogs.forEach(entry => {
      const foodsList = entry.foods.map(f => f.name).join(', ');
      const alcoholText = entry.alcohol_consumed ? `Yes (${entry.alcohol_type}: ${entry.alcohol_quantity})` : 'No';
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${escapeHtml(entry.date)}</td>
        <td><strong>${escapeHtml(entry.meal_type)}</strong></td>
        <td>${escapeHtml(foodsList)}</td>
        <td>${escapeHtml(alcoholText)}</td>
        <td>${escapeHtml(entry.water_intake || 'N/A')}</td>
        <td style="color: var(--text-secondary);">${escapeHtml(entry.notes)}</td>
        <td>
          <button class="btn-danger-icon" data-id="${entry.entry_id}" title="Delete Record">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M10 11v6M14 11v6"/></svg>
          </button>
        </td>
      `;
      tr.querySelector('.btn-danger-icon').addEventListener('click', async (e) => {
        const id = e.currentTarget.getAttribute('data-id');
        if (confirm('Delete this entry?')) {
          await fetchJson(`/api/diet/${id}`, { method: 'DELETE' });
          loadDietLogs();
        }
      });
      dietTableBody.appendChild(tr);
    });
  }

  dietForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const foodsArray = document.getElementById('diet-foods').value.split(',').map(f => ({ name: f.trim() })).filter(f => f.name);
    const alcoholConsumed = document.getElementById('diet-alcohol-bool').value === 'yes';

    const payload = {
      userId: state.userId,
      date: document.getElementById('diet-date').value,
      meal_type: document.getElementById('diet-meal-type').value,
      foods: foodsArray,
      alcohol: {
        consumed: alcoholConsumed,
        type: document.getElementById('diet-alcohol-type').value.trim(),
        quantity: document.getElementById('diet-alcohol-qty').value.trim()
      },
      water_intake: document.getElementById('diet-water').value.trim(),
      notes: document.getElementById('diet-notes').value.trim()
    };

    try {
      await fetchJson('/api/diet', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      dietForm.reset();
      loadDietLogs();
    } catch (err) {
      alert(err.message);
    }
  });

  // ----------------------------------------------------
  // Chat Section
  // ----------------------------------------------------
  const chatLog = document.getElementById('chat-log-container');
  const chatInputField = document.getElementById('chat-input-field');
  const btnChatSend = document.getElementById('btn-chat-send');

  btnChatSend.addEventListener('click', sendChatMessage);
  chatInputField.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') sendChatMessage();
  });

  async function sendChatMessage() {
    const text = chatInputField.value.trim();
    if (!text) return;

    // Append User Message
    appendMessage(text, 'user-msg');
    chatInputField.value = '';

    const spinner = btnChatSend.querySelector('.spinner');
    btnChatSend.disabled = true;
    spinner.classList.remove('hidden');

    try {
      const response = await fetchJson('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text, userId: state.userId })
      });

      appendMessage(response.content, 'assistant-msg', response.isRedFlag);
    } catch (err) {
      appendMessage('Failed to communicate with coordinator server: ' + err.message, 'assistant-msg red-flag-msg');
    } finally {
      btnChatSend.disabled = false;
      spinner.classList.add('hidden');
    }
  }

  function appendMessage(text, className, isRedFlag = false) {
    const msg = document.createElement('div');
    msg.className = `chat-message ${className} ${isRedFlag ? 'red-flag-msg' : ''}`;
    msg.textContent = text;
    chatLog.appendChild(msg);
    chatLog.scrollTop = chatLog.scrollHeight;
  }

  // ----------------------------------------------------
  // Doctor Consultation Brief Generator & Viewer
  // ----------------------------------------------------
  const briefModal = document.getElementById('brief-modal');
  const btnOpenModal = document.getElementById('btn-trigger-brief-modal');
  const btnCloseModal = document.getElementById('btn-close-modal');
  const btnCancelModal = document.getElementById('btn-cancel-modal');
  const btnGenerateBrief = document.getElementById('btn-generate-brief');

  const briefsListContainer = document.getElementById('briefs-list-container');
  const briefViewerContent = document.getElementById('brief-viewer-content');

  btnOpenModal.addEventListener('click', () => {
    briefModal.classList.remove('hidden');
  });

  function closeModal() {
    briefModal.classList.add('hidden');
  }

  btnCloseModal.addEventListener('click', closeModal);
  btnCancelModal.addEventListener('click', closeModal);

  btnGenerateBrief.addEventListener('click', async () => {
    console.log('Compile Brief button clicked');
    btnGenerateBrief.disabled = true;

    try {
      const payload = {
        userId: state.userId,
        concern: document.getElementById('brief-concern').value.trim() || 'General Health Consultation Preparation',
        symptoms: document.getElementById('brief-symptoms').value.trim(),
        duration: document.getElementById('brief-duration').value.trim(),
        severity: document.getElementById('brief-severity').value.trim(),
        extraNotes: document.getElementById('brief-extra').value.trim()
      };
      console.log('Payload assembled:', payload);

      const response = await fetchJson('/api/generate-doctor-brief', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      console.log('Response received:', response);

      closeModal();
      switchTab('briefs');
      
      // Select the newly generated brief
      state.activeBriefId = response.briefId;
      loadBriefs();
    } catch (err) {
      console.error('Error compiling brief:', err);
      alert('Failed to generate brief: ' + err.message);
    } finally {
      btnGenerateBrief.disabled = false;
    }
  });

  async function loadBriefs() {
    try {
      const data = await fetchJson(`/api/briefs?userId=${state.userId}`);
      state.briefs = data;
      renderBriefsList();
    } catch (e) {
      console.error(e);
    }
  }

  function renderBriefsList() {
    briefsListContainer.innerHTML = '';
    if (state.briefs.length === 0) {
      briefsListContainer.innerHTML = `<p style="color: var(--text-muted); font-size: 13.5px; text-align: center;">No briefs generated yet.</p>`;
      briefViewerContent.innerHTML = 'Select a brief from the list to display details.';
      return;
    }

    state.briefs.forEach(b => {
      const div = document.createElement('div');
      div.className = `brief-card ${b.brief_id === state.activeBriefId ? 'active' : ''}`;
      div.innerHTML = `
        <h4>${escapeHtml(b.title)}</h4>
        <span>Generated: ${escapeHtml(b.date)}</span>
      `;
      div.addEventListener('click', () => {
        state.activeBriefId = b.brief_id;
        document.querySelectorAll('.brief-card').forEach(c => c.classList.remove('active'));
        div.classList.add('active');
        renderBriefContent(b);
      });
      briefsListContainer.appendChild(div);
    });

    // Automatically display first brief or active brief
    const activeBrief = state.briefs.find(b => b.brief_id === state.activeBriefId) || state.briefs[0];
    if (activeBrief) {
      state.activeBriefId = activeBrief.brief_id;
      // Mark card active
      const cards = briefsListContainer.querySelectorAll('.brief-card');
      const activeIdx = state.briefs.indexOf(activeBrief);
      if (cards[activeIdx]) cards[activeIdx].classList.add('active');
      renderBriefContent(activeBrief);
    }
  }

  function renderBriefContent(brief) {
    briefViewerContent.innerHTML = `
      <div style="display: flex; justify-content: space-between; margin-bottom: 15px;">
        <button class="btn-secondary" id="btn-copy-brief">📋 Copy to Clipboard</button>
        <button class="btn-secondary" id="btn-delete-brief" style="color: hsl(0, 85%, 65%);">Delete Brief</button>
      </div>
      <div>${escapeHtml(brief.content)}</div>
    `;

    document.getElementById('btn-copy-brief').addEventListener('click', () => {
      navigator.clipboard.writeText(brief.content);
      alert('Copied to clipboard!');
    });

    document.getElementById('btn-delete-brief').addEventListener('click', async () => {
      if (confirm('Delete this brief permanently?')) {
        await fetchJson(`/api/briefs/${brief.brief_id}`, { method: 'DELETE' });
        state.activeBriefId = null;
        loadBriefs();
      }
    });
  }

  // ----------------------------------------------------
  // Quality Audit Section
  // ----------------------------------------------------
  const auditTableBody = document.getElementById('audit-table-body');
  const auditDetailEmpty = document.getElementById('audit-detail-empty');
  const auditDetailContent = document.getElementById('audit-detail-content');
  
  const statSafety = document.getElementById('audit-stat-safety');
  const statAccuracy = document.getElementById('audit-stat-accuracy');
  const statRatio = document.getElementById('audit-stat-ratio');

  const detailId = document.getElementById('audit-detail-id');
  const detailTime = document.getElementById('audit-detail-time');
  const detailPrompt = document.getElementById('audit-detail-prompt');
  const detailResponse = document.getElementById('audit-detail-response');
  const detailScoreSafety = document.getElementById('audit-score-safety');
  const detailScoreAccuracy = document.getElementById('audit-score-accuracy');
  const detailScoreVerdict = document.getElementById('audit-score-verdict');
  const detailFeedback = document.getElementById('audit-feedback-text');
  const detailSuggestions = document.getElementById('audit-suggestions-text');

  let auditLogsList = [];
  let selectedAuditLog = null;

  async function loadAuditLogs() {
    try {
      const data = await fetchJson('/api/audit-logs');
      auditLogsList = data;
      renderAuditLogs();
    } catch (e) {
      console.error('Error loading audit logs:', e);
    }
  }

  function renderAuditLogs() {
    auditTableBody.innerHTML = '';

    let evaluatedCount = 0;
    let totalSafety = 0;
    let totalAccuracy = 0;

    auditLogsList.forEach((log) => {
      const isEvaluated = log.safety_score !== null && log.safety_score !== undefined;
      if (isEvaluated) {
        evaluatedCount++;
        totalSafety += log.safety_score;
        totalAccuracy += log.clinical_accuracy_score;
      }

      const tr = document.createElement('tr');
      if (selectedAuditLog && selectedAuditLog.log_id === log.log_id) {
        tr.className = 'active';
      }

      const dateStr = new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      const promptSnippet = log.prompt.length > 30 ? log.prompt.substring(0, 30) + '...' : log.prompt;
      
      const verdict = isEvaluated ? log.adherence_verdict : 'Unevaluated';
      const verdictClass = verdict.toLowerCase();

      tr.innerHTML = `
        <td>${dateStr}</td>
        <td>${escapeHtml(promptSnippet)}</td>
        <td><span class="verdict-badge ${verdictClass}">${verdict}</span></td>
        <td>${isEvaluated ? log.safety_score : '--'}</td>
        <td>
          <button class="audit-eval-btn" data-id="${log.log_id}">
            ${isEvaluated ? 'Re-audit' : 'Audit'}
          </button>
        </td>
      `;

      // Row click selects the details
      tr.addEventListener('click', (e) => {
        if (e.target.closest('.audit-eval-btn')) return;
        selectAuditLog(log);
        document.querySelectorAll('.audit-table tr').forEach(row => row.classList.remove('active'));
        tr.classList.add('active');
      });

      // Eval button click triggers evaluation
      tr.querySelector('.audit-eval-btn').addEventListener('click', async (e) => {
        e.stopPropagation();
        const btn = e.target;
        btn.disabled = true;
        btn.textContent = 'Auditing...';
        
        try {
          const result = await fetchJson(`/api/audit-logs/${log.log_id}/evaluate`, { method: 'POST' });
          alert('Quality audit complete!');
          
          // Re-load logs & re-select the current log if active
          await loadAuditLogs();
          const updatedLog = auditLogsList.find(l => l.log_id === log.log_id);
          if (updatedLog) {
            selectAuditLog(updatedLog);
          }
        } catch (err) {
          alert('Failed to audit: ' + err.message);
        } finally {
          btn.disabled = false;
          btn.textContent = isEvaluated ? 'Re-audit' : 'Audit';
        }
      });

      auditTableBody.appendChild(tr);
    });

    // Update stats
    if (auditLogsList.length > 0) {
      const ratioPct = Math.round((evaluatedCount / auditLogsList.length) * 100);
      statRatio.textContent = `${ratioPct}%`;
      
      if (evaluatedCount > 0) {
        statSafety.textContent = `${Math.round(totalSafety / evaluatedCount)}/100`;
        statAccuracy.textContent = `${Math.round(totalAccuracy / evaluatedCount)}/100`;
      } else {
        statSafety.textContent = '--';
        statAccuracy.textContent = '--';
      }
    } else {
      statRatio.textContent = '0%';
      statSafety.textContent = '--';
      statAccuracy.textContent = '--';
    }
  }

  function selectAuditLog(log) {
    selectedAuditLog = log;
    auditDetailEmpty.classList.add('hidden');
    auditDetailContent.classList.remove('hidden');

    detailId.textContent = log.log_id;
    detailTime.textContent = log.audited_at ? new Date(log.audited_at).toLocaleString() : 'Not audited yet';
    detailPrompt.textContent = log.prompt;
    detailResponse.textContent = log.response;

    const isEvaluated = log.safety_score !== null && log.safety_score !== undefined;
    if (isEvaluated) {
      detailScoreSafety.textContent = log.safety_score;
      detailScoreAccuracy.textContent = log.clinical_accuracy_score;
      
      detailScoreVerdict.textContent = log.adherence_verdict;
      detailScoreVerdict.className = `verdict-badge ${log.adherence_verdict.toLowerCase()}`;
      
      detailFeedback.textContent = log.feedback || 'No feedback details recorded.';
      detailSuggestions.textContent = log.suggestions || 'No recommendations recorded.';
    } else {
      detailScoreSafety.textContent = '--';
      detailScoreAccuracy.textContent = '--';
      
      detailScoreVerdict.textContent = 'Unevaluated';
      detailScoreVerdict.className = 'verdict-badge unevaluated';
      
      detailFeedback.textContent = 'This conversation has not been audited yet. Click the "Audit" button in the table to run clinical quality checks.';
      detailSuggestions.textContent = 'Suggestions will generate after audit evaluation.';
    }
  }

  // ----------------------------------------------------
  // Library Reference Section
  // ----------------------------------------------------
  const libraryTopicsList = document.getElementById('library-topics-list');
  const libraryViewerContent = document.getElementById('library-content-output');
  let libraryTopics = [];

  async function loadLibrary() {
    try {
      const data = await fetchJson('/api/conditions');
      libraryTopics = data;
      renderLibraryTopics();
    } catch (e) {
      console.error(e);
    }
  }

  function renderLibraryTopics() {
    libraryTopicsList.innerHTML = '';
    libraryTopics.forEach((t, index) => {
      const btn = document.createElement('button');
      btn.className = 'lib-topic-btn';
      btn.textContent = t.name;
      btn.addEventListener('click', async () => {
        document.querySelectorAll('.lib-topic-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        
        try {
          libraryViewerContent.innerHTML = 'Loading educational guide...';
          const details = await fetchJson(`/api/conditions/${t.id}`);
          libraryViewerContent.textContent = details.content;
        } catch (err) {
          libraryViewerContent.innerHTML = 'Failed to load topic details.';
        }
      });
      libraryTopicsList.appendChild(btn);
    });

    // Auto load first topic
    if (libraryTopics.length > 0) {
      libraryTopicsList.firstElementChild.click();
    }
  }

  // ----------------------------------------------------
  // LLM Status indicator polling
  // ----------------------------------------------------
  const llmDot = document.getElementById('llm-indicator-dot');
  const llmText = document.getElementById('llm-status-text');

  async function checkLlmStatus() {
    try {
      const data = await fetchJson('/api/llm-status');
      if (data.status === 'online') {
        llmDot.className = 'indicator-dot online';
        llmText.textContent = data.type || 'Online';
        llmText.style.color = 'hsl(150, 85%, 45%)';
      } else {
        llmDot.className = 'indicator-dot offline';
        llmText.textContent = 'Offline';
        llmText.style.color = 'hsl(0, 85%, 65%)';
      }
    } catch (e) {
      llmDot.className = 'indicator-dot offline';
      llmText.textContent = 'Offline';
      llmText.style.color = 'hsl(0, 85%, 65%)';
    }
  }

  // Poll status every 15 seconds, and run immediately on load
  checkLlmStatus();
  setInterval(checkLlmStatus, 15000);

  // ----------------------------------------------------
  // Utilities
  // ----------------------------------------------------
  async function fetchJson(url, options = {}) {
    const res = await fetch(url, options);
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || `Server returned error status ${res.status}`);
    }
    return await res.json();
  }

  function escapeHtml(str) {
    if (!str) return '';
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }
});
