let workouts = JSON.parse(localStorage.getItem('workouts') || '[]');

// Normalize any older stored workouts (ensure required fields)
workouts = workouts.map(w => {
  const nowDate = new Date().toISOString().split('T')[0];
  return {
    name: w.name || 'Workout',
    drill: w.drill || 'Unknown',
    midMade: Number(w.midMade) || 0,
    midAtt: Number(w.midAtt) || 0,
    threeMade: Number(w.threeMade) || 0,
    threeAtt: Number(w.threeAtt) || 0,
    ftMade: Number(w.ftMade) || 0,
    ftAtt: Number(w.ftAtt) || 0,
    date: w.date || nowDate,
  };
});

function saveWorkouts() {
  try {
    localStorage.setItem('workouts', JSON.stringify(workouts));
  } catch (e) {
    console.warn('Could not save workouts to localStorage', e);
  }
}

const workoutForm = document.getElementById("workoutForm");
const resultsNode = document.getElementById("results");
const workoutCount = document.getElementById("workoutCount");
const midZoneValue = document.getElementById("midZoneValue");
const threeZoneValue = document.getElementById("threeZoneValue");
const ftZoneValue = document.getElementById("ftZoneValue");
const chartStats = document.getElementById("chartStats");
const currentStreakEl = document.getElementById("currentStreak");
const longestStreakEl = document.getElementById("longestStreak");
const totalWorkoutsEl = document.getElementById("totalWorkouts");
const graphContainer = document.getElementById("graphContainer");
const toggleRankingsBtn = document.getElementById("toggleRankingsBtn");
const rankingsSection = document.getElementById("rankingsSection");
const rankingScope = document.getElementById("rankingScope");

workoutForm.addEventListener("submit", function(e) {
  e.preventDefault();

  const workout = {
    name: document.getElementById("name").value.trim(),
    drill: document.getElementById("drill").value,
    midMade: Number(document.getElementById("midMade").value) || 0,
    midAtt: Number(document.getElementById("midAtt").value) || 0,
    threeMade: Number(document.getElementById("threeMade").value) || 0,
    threeAtt: Number(document.getElementById("threeAtt").value) || 0,
    ftMade: Number(document.getElementById("ftMade").value) || 0,
    ftAtt: Number(document.getElementById("ftAtt").value) || 0,
    date: new Date().toISOString().split('T')[0],
  };
  workouts.push(workout);
  saveWorkouts();
  render();
  this.reset();
  this.querySelector('#name').focus();
});

function render() {
  const totalMidMade = workouts.reduce((sum, w) => sum + w.midMade, 0);
  const totalMidAtt = workouts.reduce((sum, w) => sum + w.midAtt, 0);
  const totalThreeMade = workouts.reduce((sum, w) => sum + w.threeMade, 0);
  const totalThreeAtt = workouts.reduce((sum, w) => sum + w.threeAtt, 0);
  const totalFtMade = workouts.reduce((sum, w) => sum + w.ftMade, 0);
  const totalFtAtt = workouts.reduce((sum, w) => sum + w.ftAtt, 0);

  const midPct = totalMidAtt > 0 ? (totalMidMade / totalMidAtt) * 100 : 0;
  const threePct = totalThreeAtt > 0 ? (totalThreeMade / totalThreeAtt) * 100 : 0;
  const ftPct = totalFtAtt > 0 ? (totalFtMade / totalFtAtt) * 100 : 0;

  midZoneValue.textContent = `${totalMidMade} / ${totalMidAtt}`;
  threeZoneValue.textContent = `${totalThreeMade} / ${totalThreeAtt}`;
  ftZoneValue.textContent = `${totalFtMade} / ${totalFtAtt}`;

  workoutCount.textContent = `${workouts.length} workout${workouts.length === 1 ? '' : 's'} logged`;

  if (workouts.length === 0) {
    resultsNode.innerHTML = '<div class="empty-state">No workouts yet. Add one to start tracking.</div>';
    chartStats.innerHTML = '<p class="empty-state">Add a workout to populate the shot chart and zone accuracy.</p>';
    return;
  }

  resultsNode.innerHTML = workouts.map(w => {
    const midRate = w.midAtt > 0 ? (w.midMade / w.midAtt) * 100 : 0;
    const threeRate = w.threeAtt > 0 ? (w.threeMade / w.threeAtt) * 100 : 0;
    const ftRate = w.ftAtt > 0 ? (w.ftMade / w.ftAtt) * 100 : 0;
    const grade = gradeWorkout(midRate, threeRate, ftRate);

    return `
      <article class="workout-card">
        <div class="card-header">
          <div>
            <h3>${escapeHtml(w.name)}</h3>
            <p class="small-copy">${escapeHtml(w.drill)} • Mid ${w.midMade}/${w.midAtt} • 3PT ${w.threeMade}/${w.threeAtt} • FT ${w.ftMade}/${w.ftAtt}</p>
          </div>
          <span class="status-pill ${grade.style}">${grade.label}</span>
        </div>
        <div class="workout-stats">
          <span>Mid ${midRate.toFixed(1)}%</span>
          <span>3PT ${threeRate.toFixed(1)}%</span>
          <span>FT ${ftRate.toFixed(1)}%</span>
        </div>
      </article>
    `;
  }).join('');

  const overallGrade = gradeWorkout(midPct, threePct, ftPct);

  chartStats.innerHTML = `
    <div class="stat-grid">
      <div class="stat-item">
        <strong>${totalMidMade}/${totalMidAtt}</strong>
        Midrange
      </div>
      <div class="stat-item">
        <strong>${totalThreeMade}/${totalThreeAtt}</strong>
        3PT
      </div>
      <div class="stat-item">
        <strong>${totalFtMade}/${totalFtAtt}</strong>
        Free Throws
      </div>
    </div>
    <div class="stat-grid" style="margin-top: 16px;">
      <div class="stat-item">
        <strong>${midPct.toFixed(1)}%</strong>
        Midrange FG%
      </div>
      <div class="stat-item">
        <strong>${threePct.toFixed(1)}%</strong>
        3PT FG%
      </div>
      <div class="stat-item">
        <strong>${ftPct.toFixed(1)}%</strong>
        FT FG%
      </div>
    </div>
  `;

  const drillDetails = gradeWorkout(midPct, threePct, ftPct);
  const drillReview = document.getElementById('drillReview');
  drillReview.innerHTML = `
    <h3>Drill Feedback</h3>
    <p class="small-copy">${drillDetails.message}</p>
    <div class="stat-grid" style="margin-top: 14px;">
      <div class="stat-item">
        <strong>${drillDetails.label}</strong>
        Performance level
      </div>
      <div class="stat-item">
        <strong>${drillDetails.tip}</strong>
        Recommendation
      </div>
    </div>
  `;

  renderStreaks();
  renderGraph();
  // If rankings panel is visible, refresh it
  if (rankingsSection && rankingsSection.style.display !== 'none') {
    renderRankings();
  }
  // persist any changes to workouts
  saveWorkouts();
}

function getCurrentStreak() {
  const uniqueDates = [...new Set(workouts.map(w => w.date))].sort();
  if (uniqueDates.length === 0) return 0;
  let tempStreak = 1;
  for (let i = 1; i < uniqueDates.length; i++) {
    const prevDate = new Date(uniqueDates[i - 1]);
    const currDate = new Date(uniqueDates[i]);
    const diffDays = Math.floor((currDate - prevDate) / (1000 * 60 * 60 * 24));
    if (diffDays === 1) tempStreak++; else tempStreak = 1;
  }
  const today = new Date().toISOString().split('T')[0];
  const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
  const lastDate = uniqueDates[uniqueDates.length - 1];
  if (lastDate === today || lastDate === yesterday) return tempStreak;
  return 0;
}

function computeRankingForScope(streak, scope) {
  // Simulated maxima and population sizes per scope
  const config = {
    city: { max: 30, total: 120 },
    state: { max: 60, total: 2400 },
    national: { max: 150, total: 65000 },
    global: { max: 400, total: 2000000 },
  };
  const c = config[scope] || config.city;
  const pct = Math.min(1, streak / (c.max || 1));
  const rank = Math.max(1, Math.round((1 - pct) * c.total));
  const top = c.max;
  return { rank, total: c.total, top };
}

function renderRankings() {
  const streak = getCurrentStreak();
  const scope = (rankingScope && rankingScope.value) || 'city';
  const { rank, total, top } = computeRankingForScope(streak, scope);
  const content = `
    <div class="stat-grid">
      <div class="stat-item">
        <strong>${streak}</strong>
        Current Streak (days)
      </div>
      <div class="stat-item">
        <strong>#${rank}</strong>
        Rank in ${scope.charAt(0).toUpperCase() + scope.slice(1)} of ${total}
      </div>
      <div class="stat-item">
        <strong>${top} days</strong>
        Top recorded streak (sample)
      </div>
    </div>
    <p class="small-copy" style="margin-top:12px;">This ranking is an approximate simulation based on your streak relative to sample populations. For real leaderboards, connect to an online service.</p>
  `;
  const el = document.getElementById('rankingsContent');
  if (el) el.innerHTML = content;
}

if (toggleRankingsBtn) {
  toggleRankingsBtn.addEventListener('click', () => {
    if (!rankingsSection) return;
    const showing = rankingsSection.style.display !== 'none';
    rankingsSection.style.display = showing ? 'none' : 'block';
    toggleRankingsBtn.textContent = showing ? 'Show Rankings' : 'Hide Rankings';
    if (!showing) renderRankings();
  });
}

if (rankingScope) {
  rankingScope.addEventListener('change', () => {
    if (rankingsSection && rankingsSection.style.display !== 'none') renderRankings();
  });
}

// Initial render from any persisted data
render();

function renderStreaks() {
  const uniqueDates = [...new Set(workouts.map(w => w.date))].sort();
  let currentStreak = 0;
  let longestStreak = 0;
  let tempStreak = 1;

  for (let i = 0; i < uniqueDates.length; i++) {
    if (i > 0) {
      const prevDate = new Date(uniqueDates[i - 1]);
      const currDate = new Date(uniqueDates[i]);
      const diffDays = Math.floor((currDate - prevDate) / (1000 * 60 * 60 * 24));
      if (diffDays === 1) {
        tempStreak++;
      } else {
        longestStreak = Math.max(longestStreak, tempStreak);
        tempStreak = 1;
      }
    }
  }
  longestStreak = Math.max(longestStreak, tempStreak);

  const today = new Date().toISOString().split('T')[0];
  const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
  if (uniqueDates.length > 0 && (uniqueDates[uniqueDates.length - 1] === today || uniqueDates[uniqueDates.length - 1] === yesterday)) {
    currentStreak = tempStreak;
  } else {
    currentStreak = 0;
  }

  currentStreakEl.textContent = currentStreak;
  longestStreakEl.textContent = longestStreak;
  totalWorkoutsEl.textContent = workouts.length;
}

function renderGraph() {
  if (workouts.length === 0) {
    graphContainer.innerHTML = '<p class=\"empty-state\">Add a workout to see your performance graph.</p>';
    return;
  }

  const recentWorkouts = workouts.slice(-10);
  const maxAttempts = Math.max(...recentWorkouts.map(w => {
    const total = w.midAtt + w.threeAtt + w.ftAtt;
    return total || 1;
  }));

  const bars = recentWorkouts.map((w, i) => {
    const totalMakes = w.midMade + w.threeMade + w.ftMade;
    const totalAttempts = w.midAtt + w.threeAtt + w.ftAtt;
    const makePct = totalAttempts > 0 ? (totalMakes / totalAttempts) * 100 : 0;

    return `
      <div class=\"graph-bar\">
        <div style=\"position: relative; height: 180px; width: 100%; display: flex; flex-direction: column-reverse; gap: 2px;\">
          <div class=\"bar-attempts\" style=\"height: ${(totalAttempts / maxAttempts) * 180}px;\" title=\"${totalAttempts} attempts\"></div>
          <div class=\"bar-makes\" style=\"height: ${(totalMakes / (maxAttempts * (totalAttempts > 0 ? totalAttempts : 1))) * 180}px;\" title=\"${totalMakes} makes\"></div>
        </div>
        <div class=\"graph-label\">W${workouts.length - recentWorkouts.length + i + 1}</div>
      </div>
    `;
  }).join('');

  graphContainer.innerHTML = `
    <div class=\"graph-bars\">
      ${bars}
    </div>
    ${renderLineChart()}
    <p class="small-copy" style="margin-top: 12px; text-align: center;">🟩 Makes (green), 🟦 Attempts (blue) - Last 10 workouts — line shows Good/OK/Bad per workout</p>
  `;
}

function renderLineChart() {
  if (!workouts || workouts.length === 0) {
    return '';
  }

  const recent = workouts.slice(-12);
  const points = [];
  const labels = [];
  // Map grade to numeric: Elite=2, On Track=1, Needs Work=0
  recent.forEach((w, i) => {
    const midRate = w.midAtt > 0 ? (w.midMade / w.midAtt) * 100 : 0;
    const threeRate = w.threeAtt > 0 ? (w.threeMade / w.threeAtt) * 100 : 0;
    const ftRate = w.ftAtt > 0 ? (w.ftMade / w.ftAtt) * 100 : 0;
    const grade = gradeWorkout(midRate, threeRate, ftRate).label;
    let v = 0;
    if (grade === 'Elite') v = 2;
    else if (grade === 'On Track') v = 1;
    else v = 0;
    points.push(v);
    labels.push(w.name || (`W${workouts.length - recent.length + i + 1}`));
  });

  // Build SVG polyline coordinates
  const w = 600; // viewBox width
  const h = 140; // viewBox height
  const pad = 24;
  const step = (w - pad * 2) / Math.max(1, points.length - 1);
  const coords = points.map((v, i) => {
    const x = pad + i * step;
    // Map v(0..2) to y (bottom to top)
    const y = h - pad - (v / 2) * (h - pad * 2);
    return `${x},${y}`;
  }).join(' ');

  // Build colored circles for points
  const circles = points.map((v, i) => {
    const x = pad + i * step;
    const y = h - pad - (v / 2) * (h - pad * 2);
    const cls = v === 2 ? 'status-green' : (v === 1 ? 'status-yellow' : 'status-sky');
    return `<circle cx="${x}" cy="${y}" r="5" class="line-point ${cls}" />`;
  }).join('');

  // X labels
  const xlabels = labels.map((lab, i) => {
    const x = pad + i * step;
    return `<text x="${x}" y="${h - 6}" class="small-copy" text-anchor="middle">${lab}</text>`;
  }).join('');

  return `
    <div class="line-chart">
      <svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid meet">
        <polyline points="${coords}" fill="none" stroke="rgba(56,189,248,0.9)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
        ${circles}
        ${xlabels}
        <!-- y-axis labels -->
        <text x="8" y="${pad}" class="small-copy">Good</text>
        <text x="8" y="${h / 2}" class="small-copy">OK</text>
        <text x="8" y="${h - pad}" class="small-copy">Bad</text>
      </svg>
    </div>
  `;
}

function gradeWorkout(midPct, threePct, ftPct) {
  if (midPct >= 50 && threePct >= 40 && ftPct >= 90) {
    return {
      style: 'status-green',
      label: 'Elite',
      message: 'This workout is hitting strong target performance across all zones. Keep the pace and shot selection sharp.',
      tip: 'Stay aggressive and repeat this routine.',
    };
  }

  if (midPct >= 45 && threePct >= 35 && ftPct >= 85) {
    return {
      style: 'status-yellow',
      label: 'On Track',
      message: 'You are close to target efficiency. A few more reps and better focus in one zone will push this to green.',
      tip: 'Hone the weakest shot zone next session.',
    };
  }

  return {
    style: 'status-sky',
    label: 'Needs Work',
    message: 'This workout is off target. Focus on shot quality, pace, and consistency to improve your percentages.',
    tip: 'Dial in form and shoot fewer contested attempts.',
  };
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

render();
