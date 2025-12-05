(function () {
  const scoreEl = document.getElementById('score');
  const greetingEl = document.getElementById('greeting');
  const saveBtn = document.getElementById('saveBtn');
  const messageEl = document.getElementById('message');
  const errorEl = document.getElementById('error');
  const SAVE_API = 'backend/save_score.php';
  const TIMEOUT_MS = 7000;

  // Helper to set visible messages
  function showMessage(text) {
    messageEl.textContent = text;
    messageEl.hidden = false;
    errorEl.hidden = true;
  }
  function showError(text) {
    errorEl.textContent = text;
    errorEl.hidden = false;
    messageEl.hidden = true;
  }

  // Read stored values
  const rawScore = localStorage.getItem('score');
  const rawName = localStorage.getItem('username') || '';
  const scoreNum = Number(rawScore);
  const score = Number.isFinite(scoreNum) ? Math.max(0, Math.floor(scoreNum)) : 0;
  const name = String(rawName).trim().slice(0, 50);

  // Populate UI safely
  scoreEl.textContent = String(score);
  greetingEl.textContent = name ? `Player: ${name}` : 'Player: (anonymous)';

  // Track whether saved already (persisted locally)
  const savedKey = 'scoreSaved';
  let savedFor = localStorage.getItem(savedKey) || null;
  if (savedFor && savedFor === `${name}:${score}`) {
    saveBtn.disabled = true;
    showMessage('Score already saved.');
  }

  // Disable save when there's no meaningful score or username
  if (score <= 0) {
    saveBtn.disabled = true;
    showError('No score to save.');
  }

  // Save function
  async function saveScore() {
    if (saveBtn.disabled) return;
    saveBtn.disabled = true;
    showMessage('Saving...');
    errorEl.hidden = true;

    // Small validation
    if (!name) {
      showError('No player name found. Please enter your name on the start screen.');
      saveBtn.disabled = false;
      return;
    }

    // Prepare urlencoded body safely
    const body = `username=${encodeURIComponent(name)}&score=${encodeURIComponent(String(score))}`;

    // Timeout handling
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), TIMEOUT_MS);

    try {
      const res = await fetch(SAVE_API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body,
        signal: controller.signal,
        cache: 'no-store'
      });
      clearTimeout(timeout);

      if (!res.ok) {
        const text = await res.text().catch(() => '');
        throw new Error(`Server returned ${res.status} ${text}`);
      }

      // Prefer JSON if backend returns JSON, otherwise text
      let text;
      try {
        const json = await res.json();
        text = json && json.message ? json.message : JSON.stringify(json);
      } catch {
        text = await res.text();
      }

      showMessage('Saved successfully.');
      // Mark as saved (simple local guard to prevent double-save)
      localStorage.setItem(savedKey, `${name}:${score}`);
    } catch (err) {
      if (err.name === 'AbortError') {
        showError('Save request timed out. Please try again.');
      } else {
        showError('Failed to save score. ' + (err.message || ''));
        console.error('Save error:', err);
      }
      saveBtn.disabled = false; // allow retry
    } finally {
      clearTimeout(timeout);
    }
  }

  // Expose for the button
  saveBtn.addEventListener('click', saveScore);

  // Optional: allow keyboard Enter to save when button is focused
  saveBtn.addEventListener('keyup', (e) => {
    if (e.key === 'Enter') saveScore();
  });
})();