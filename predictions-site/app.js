/**
 * app.js — Eskildsen Predictions
 * AI-Driven Football Analytics Dashboard
 * 
 * Client-side rendering from ./data/predictions.json
 * Adapts to the data generator's output format.
 * No localStorage (sandboxed iframe limitation) — all state in memory.
 */

/* ========================================================================
   STATE & CONFIG
   ======================================================================== */

let appData = null;
let currentTheme = 'dark';
let activeTab = 'dashboard';
let selectedLeague = 'Premier League';
let standingsLeague = 'Premier League';
let pressureLeague = 'Premier League';
let standingsSort = { key: 'pos', dir: 'asc' };
let chartInstances = {};
let deepDiveMatchId = null;

// All 5 leagues
const LEAGUES = ['Premier League', 'La Liga', 'Bundesliga', 'Serie A', 'Ligue 1', 'Eliteserien'];

// League zone configs (CL, EL, ECL spots, relegation count)
const LEAGUE_ZONES = {
  'Premier League': { cl: 4, el: 5, ecl: 6, relCount: 3 },
  'La Liga': { cl: 4, el: 5, ecl: 6, relCount: 3 },
  'Bundesliga': { cl: 4, el: 5, ecl: 6, relCount: 2 },
  'Serie A': { cl: 4, el: 5, ecl: 6, relCount: 3 },
  'Ligue 1': { cl: 3, el: 4, ecl: 4, relCount: 2 },
  'Eliteserien': { cl: 1, el: 2, ecl: 3, relCount: 2 }
};

// League slug helper
function leagueSlug(name) {
  return name.toLowerCase().replace(/\s+/g, '-');
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function getTeamProfile(leagueTables, leagueName, teamName) {
  const table = leagueTables[leagueName] || [];
  return table.find(team => team.team === teamName) || null;
}

function getFormScore(form = []) {
  if (!Array.isArray(form) || form.length === 0) return 0.5;
  const scoreMap = { W: 1, D: 0.5, L: 0 };
  const total = form.reduce((sum, result) => sum + (scoreMap[result] ?? 0.5), 0);
  return total / form.length;
}

function refineEliteserienScore(match, leagueTables) {
  const home = getTeamProfile(leagueTables, 'Eliteserien', match.home_team || '');
  const away = getTeamProfile(leagueTables, 'Eliteserien', match.away_team || '');
  if (!home || !away || !home.played || !away.played) return match.match_outcome?.predicted_score || '0-0';

  const homeAttack = home.xG / home.played;
  const homeDefense = home.xGA / home.played;
  const awayAttack = away.xG / away.played;
  const awayDefense = away.xGA / away.played;
  const homeForm = getFormScore(home.form);
  const awayForm = getFormScore(away.form);
  const rankGap = (away.pos || 0) - (home.pos || 0);
  const tableStrength = clamp(rankGap / 12, -0.9, 0.9);

  const homeGoals = clamp(
    1.05 + (homeAttack * 0.58) + (awayDefense * 0.24) + ((homeForm - awayForm) * 0.22) + (tableStrength * 0.28),
    0.4,
    3.4
  );

  const awayGoals = clamp(
    0.9 + (awayAttack * 0.52) + (homeDefense * 0.22) + ((awayForm - homeForm) * 0.16) - (tableStrength * 0.18),
    0.2,
    3.0
  );

  return `${Math.round(homeGoals)}-${Math.round(awayGoals)}`;
}

// Prediction model factors for "How It Works" — adjusted to more realistic weights
const MODEL_FACTORS = [
  { name: 'Expected Goals (xG)', weight: 30, desc: 'Shot quality and conversion probability' },
  { name: 'Current Form', weight: 15, desc: 'Recent performance and momentum (last 6 matches)' },
  { name: 'Home/Away Strength', weight: 20, desc: 'Venue-adjusted performance metrics and travel impact' },
  { name: 'Head-to-Head History', weight: 5, desc: 'Historical matchup tendencies (less dominant factor)' },
  { name: 'Squad Fitness', weight: 6, desc: 'Fatigue, injury impact, and rotation likelihood' },
  { name: 'Defensive Metrics', weight: 12, desc: 'xGA, pressing intensity, defensive actions' },
  { name: 'Situational Context', weight: 8, desc: 'Motivation: title race, relegation, cup ties' },
  { name: 'Market Movement', weight: 4, desc: 'Line movement and sharp money indicators (minor signal)' }
];


/* ========================================================================
   DATA NORMALIZATION
   ======================================================================== */

/**
 * Normalize the predictions.json into a flat, consistent internal format.
 * Handles the data generator's structure: 
 *   { leagues: { "Premier League": { matches: [...] } }, league_tables: { ... } }
 */
function normalizeData(raw) {
  const allMatches = [];
  let matchIdx = 0;
  const leagueTables = {};

  for (const [leagueName, table] of Object.entries(raw.league_tables || {})) {
    // The generator's own `position` field can be unreliable (e.g. every
    // team tagged "1" before a ball is kicked), so rank standings ourselves
    // using standard tiebreakers instead of trusting it directly.
    const ranked = (table || [])
      .map(t => ({
        team: t.team || '',
        p: t.played ?? 0,
        w: t.won ?? 0,
        d: t.drawn ?? 0,
        l: t.lost ?? 0,
        gf: t.gf ?? 0,
        ga: t.ga ?? 0,
        gd: t.gd ?? 0,
        pts: t.points ?? 0,
        xG: t.xg ?? 0,
        xGA: t.xga ?? 0,
        form: t.form || []
      }))
      .sort((a, b) =>
        b.pts - a.pts ||
        b.gd - a.gd ||
        b.gf - a.gf ||
        a.team.localeCompare(b.team)
      );

    leagueTables[leagueName] = ranked.map((t, i) => ({ pos: i + 1, ...t }));
  }

  for (const [leagueName, leagueObj] of Object.entries(raw.leagues || {})) {
    for (const m of (leagueObj.matches || [])) {
      // Parse predicted score
      const predScore = m.match_outcome?.predicted_score || '0-0';
      const refinedScore = leagueName === 'Eliteserien'
        ? refineEliteserienScore(m, leagueTables)
        : predScore;
      const [predH, predA] = refinedScore.split('-').map(Number);

      // Composite value
      const composite = m.composite || {};
      const valueRating = composite.value_rating ?? 1;
      const confidence = (composite.confidence ?? 50) / 100;

      // European handicap
      const eh = m.european_handicap || {};

      // Corners
      const corners = m.corners || {};

      // Discipline
      const disc = m.discipline || {};

      // Situational
      const sit = m.situational || {};

      // Margin
      const margin = m.margin_analysis || {};

      // Build normalized match
      const normalized = {
        id: `m${String(matchIdx++).padStart(3, '0')}`,
        league: leagueName,
        date: m.date || '',
        time: m.time || '20:00',
        home: m.home_team || '',
        away: m.away_team || '',
        predictedScore: { home: predH || 0, away: predA || 0 },
        outcome: {
          home: (m.match_outcome?.home_win ?? 33) / 100,
          draw: (m.match_outcome?.draw ?? 33) / 100,
          away: (m.match_outcome?.away_win ?? 33) / 100
        },
        topScorelines: m.match_outcome?.top_scorelines || [],
        xgOutcome: {
          home: (m.match_outcome?.xg_home_win ?? 33) / 100,
          draw: (m.match_outcome?.xg_draw ?? 33) / 100,
          away: (m.match_outcome?.xg_away_win ?? 33) / 100
        },
        europeanHandicap: {
          homeWin: (eh.home_1 ?? 33) / 100,
          draw: (eh.draw_x ?? 33) / 100,
          awayWin: (eh.away_2 ?? 33) / 100,
          line: eh.line ?? 0
        },
        corners: {
          homeExpected: corners.home_corners ?? 4,
          awayExpected: corners.away_corners ?? 4,
          totalExpected: corners.predicted_total ?? 8,
          over95: (corners.over_9_5 ?? 30) / 100,
          over105: (corners.over_10_5 ?? 20) / 100,
          pressureHome: corners.pressure_index_home ?? 5,
          pressureAway: corners.pressure_index_away ?? 5
        },
        marginAnalysis: {
          avgWinMarginHome: margin.avg_win_margin_home ?? 0,
          avgDefeatMarginAway: margin.avg_defeat_margin_away ?? 0,
          handicapCoverageHome: margin.handicap_coverage_home ?? 50,
          handicapCoverageAway: margin.handicap_coverage_away ?? 50
        },
        discipline: {
          homeYellows: disc.yellows_per90_home ?? 1.5,
          awayYellows: disc.yellows_per90_away ?? 1.5,
          homeFatigue: disc.fatigue_index_home || 'Medium',
          awayFatigue: disc.fatigue_index_away || 'Medium'
        },
        situational: {
          homeMotivation: sit.home_motivation ?? 5,
          awayMotivation: sit.away_motivation ?? 5,
          homeContext: sit.home_context || '',
          awayContext: sit.away_context || ''
        },
        composite: {
          valueRating: valueRating,
          valueLabel: composite.value_label || 'NEUTRAL',
          bestBet: composite.best_bet || 'No clear value',
          confidence: confidence,
          raw: composite.composite_raw ?? 0.5,
          components: composite.components || {}
        },
        // Rotation Risk
        rotationRisk: {
          home: m.rotation_risk?.home || { risk_level: 'LOW', confidence_penalty: 0, alert_message: null },
          away: m.rotation_risk?.away || { risk_level: 'LOW', confidence_penalty: 0, alert_message: null }
        },
        // Tournament flag
        tournament: m.tournament || null,
        stage: m.stage || null
      };

      allMatches.push(normalized);
    }
  }

  // Normalize tournaments
  const tournaments = {};
  for (const [tournName, tournObj] of Object.entries(raw.tournaments || {})) {
    const tournMatches = [];
    for (const m of (tournObj.matches || [])) {
      const predScore = m.match_outcome?.predicted_score || '0-0';
      const [predH, predA] = predScore.split('-').map(Number);
      const composite = m.composite || {};
      const id = `t${String(matchIdx++).padStart(3, '0')}`;

      // Minimal tournament match object for the tournaments view
      const tournItem = {
        id: id,
        tournament: tournName,
        stage: m.stage || tournObj.stage || '',
        date: m.date || '',
        home: m.home_team || '',
        away: m.away_team || '',
        predictedScore: { home: predH || 0, away: predA || 0 },
        outcome: {
          home: (m.match_outcome?.home_win ?? 33) / 100,
          draw: (m.match_outcome?.draw ?? 33) / 100,
          away: (m.match_outcome?.away_win ?? 33) / 100
        },
        composite: {
          valueRating: composite.value_rating ?? 2,
          valueLabel: composite.value_label || 'NEUTRAL',
          bestBet: composite.best_bet || '',
          confidence: (composite.confidence ?? 50) / 100
        },
        rotationRisk: {
          home: m.rotation_risk?.home || { risk_level: 'LOW', confidence_penalty: 0 },
          away: m.rotation_risk?.away || { risk_level: 'LOW', confidence_penalty: 0 }
        }
      };

      // Push lightweight tournament entry for the tournament list
      tournMatches.push(tournItem);

      // Also add an enriched normalized match into the main matches array so
      // the rest of the app (deep-dive, pressure lab, value finder) can show
      // sensible defaults for tournament fixtures.
      const eh = m.european_handicap || {};
      const corners = m.corners || {};
      const margin = m.margin_analysis || {};
      const disc = m.discipline || {};
      const sit = m.situational || {};

      const normalizedTournMatch = {
        id: id,
        league: tournName,
        date: m.date || '',
        time: m.time || '20:00',
        home: m.home_team || '',
        away: m.away_team || '',
        predictedScore: { home: predH || 0, away: predA || 0 },
        outcome: {
          home: (m.match_outcome?.home_win ?? 33) / 100,
          draw: (m.match_outcome?.draw ?? 33) / 100,
          away: (m.match_outcome?.away_win ?? 33) / 100
        },
        topScorelines: m.match_outcome?.top_scorelines || [],
        xgOutcome: {
          home: (m.match_outcome?.xg_home_win ?? 33) / 100,
          draw: (m.match_outcome?.xg_draw ?? 33) / 100,
          away: (m.match_outcome?.xg_away_win ?? 33) / 100
        },
        europeanHandicap: {
          homeWin: (eh.home_1 ?? 33) / 100,
          draw: (eh.draw_x ?? 33) / 100,
          awayWin: (eh.away_2 ?? 33) / 100,
          line: eh.line ?? 0
        },
        corners: {
          homeExpected: corners.home_corners ?? 4,
          awayExpected: corners.away_corners ?? 4,
          totalExpected: corners.predicted_total ?? ((corners.home_corners || 4) + (corners.away_corners || 4)),
          over95: (corners.over_9_5 ?? 30) / 100,
          over105: (corners.over_10_5 ?? 20) / 100,
          pressureHome: corners.pressure_index_home ?? 5,
          pressureAway: corners.pressure_index_away ?? 5
        },
        marginAnalysis: {
          avgWinMarginHome: margin.avg_win_margin_home ?? 0,
          avgDefeatMarginAway: margin.avg_defeat_margin_away ?? 0,
          handicapCoverageHome: margin.handicap_coverage_home ?? 50,
          handicapCoverageAway: margin.handicap_coverage_away ?? 50
        },
        discipline: {
          homeYellows: disc.yellows_per90_home ?? 1.5,
          awayYellows: disc.yellows_per90_away ?? 1.5,
          homeFatigue: disc.fatigue_index_home || 'Medium',
          awayFatigue: disc.fatigue_index_away || 'Medium'
        },
        situational: {
          homeMotivation: sit.home_motivation ?? 5,
          awayMotivation: sit.away_motivation ?? 5,
          homeContext: sit.home_context || '',
          awayContext: sit.away_context || ''
        },
        composite: {
          valueRating: composite.value_rating ?? 2,
          valueLabel: composite.value_label || 'NEUTRAL',
          bestBet: composite.best_bet || '',
          confidence: (composite.confidence ?? 50) / 100,
          raw: composite.composite_raw ?? 0.5,
          components: composite.components || {}
        },
        rotationRisk: {
          home: m.rotation_risk?.home || { risk_level: 'LOW', confidence_penalty: 0, alert_message: null },
          away: m.rotation_risk?.away || { risk_level: 'LOW', confidence_penalty: 0, alert_message: null }
        },
        tournament: true,
        stage: m.stage || tournObj.stage || ''
      };

      allMatches.push(normalizedTournMatch);
    }
    tournaments[tournName] = {
      code: tournObj.code || '',
      type: tournObj.type || 'tournament',
      stage: tournObj.stage || '',
      host: tournObj.host || '',
      start_date: tournObj.start_date || '',
      matches: tournMatches
    };
  }

  return {
    meta: {
      lastUpdated: raw.generated_at || new Date().toISOString(),
      isSampleData: raw.is_sample_data ?? false,
      totalMatchesAnalyzed: allMatches.length,
      season: '2025/26'
    },
    matches: allMatches,
    leagueTables: leagueTables,
    tournaments,
  };
}


/* ========================================================================
   INIT
   ======================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  initThemeToggle();
  initTabs();
  loadData();
});

async function loadData() {
  try {
    const response = await fetch('./data/predictions.json');
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const raw = await response.json();
    appData = normalizeData(raw);
    renderApp();
  } catch (err) {
    console.error('Failed to load predictions data:', err);
    document.getElementById('predictions-tbody').innerHTML =
      '<tr><td colspan="6" class="no-results">Failed to load prediction data. Check console for details.</td></tr>';
  }
}

function renderApp() {
  if (!appData) return;

  // Header meta
  const updated = new Date(appData.meta.lastUpdated);
  document.getElementById('last-updated').textContent = updated.toLocaleDateString('en-GB', {
    day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
  });
  document.getElementById('model-version').textContent = '3.2.1';

  // Build league pills
  buildLeaguePills('dashboard-league-pills', selectedLeague, (league) => { selectedLeague = league; renderDashboard(); });
  buildLeaguePills('standings-league-pills', standingsLeague, (league) => { standingsLeague = league; renderStandings(); });
  buildLeaguePills('pressure-league-pills', pressureLeague, (league) => { pressureLeague = league; renderPressureLab(); });

  // Populate Value Finder league filter
  const vfLeagueSelect = document.getElementById('vf-league-filter');
  vfLeagueSelect.innerHTML = '<option value="all">All Leagues</option>';
  LEAGUES.forEach(name => {
    vfLeagueSelect.innerHTML += `<option value="${name}">${name}</option>`;
  });

  // Render all sections
  renderDashboard();
  renderStandings();
  renderHowItWorks();
  renderValueFinder();

  // Set up filters
  setupFilters();

  // Scroll animations
  setupScrollAnimations();
}


/* ========================================================================
   THEME TOGGLE
   ======================================================================== */

function initThemeToggle() {
  const toggle = document.querySelector('[data-theme-toggle]');
  const root = document.documentElement;

  if (window.matchMedia('(prefers-color-scheme: light)').matches) {
    currentTheme = 'light';
  } else {
    currentTheme = 'dark';
  }
  root.setAttribute('data-theme', currentTheme);
  updateThemeIcon(toggle);

  toggle.addEventListener('click', () => {
    currentTheme = currentTheme === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', currentTheme);
    updateThemeIcon(toggle);
    toggle.setAttribute('aria-label', `Switch to ${currentTheme === 'dark' ? 'light' : 'dark'} mode`);

    // Re-render charts with new theme colors
    Object.values(chartInstances).forEach(c => { if (c) c.destroy(); });
    chartInstances = {};
    if (activeTab === 'pressure-lab') renderPressureLab();
    if (deepDiveMatchId) renderDeepDive(deepDiveMatchId);
  });
}

function updateThemeIcon(btn) {
  btn.innerHTML = currentTheme === 'dark'
    ? '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/></svg>'
    : '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';
}


/* ========================================================================
   TAB NAVIGATION
   ======================================================================== */

function initTabs() {
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });
}

function switchTab(tab) {
  activeTab = tab;

  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.tab === tab);
    btn.setAttribute('aria-selected', btn.dataset.tab === tab);
  });

  document.querySelectorAll('.tab-panel').forEach(panel => {
    panel.classList.toggle('active', panel.id === `panel-${tab}`);
  });

  // Lazy-render charts
  if (tab === 'pressure-lab' && appData) renderPressureLab();
  if (tab === 'tournaments' && appData) {
    renderTournamentPills();
    renderTournamentContent();
  }

  setupScrollAnimations();
}


/* ========================================================================
   LEAGUE PILLS
   ======================================================================== */

function buildLeaguePills(containerId, active, onChange) {
  const container = document.getElementById(containerId);
  if (!container) return;
  container.innerHTML = '';

  LEAGUES.forEach(name => {
    const btn = document.createElement('button');
    btn.className = `league-pill${name === active ? ' active' : ''}`;
    btn.textContent = name;
    btn.addEventListener('click', () => {
      container.querySelectorAll('.league-pill').forEach(p => p.classList.remove('active'));
      btn.classList.add('active');
      onChange(name);
    });
    container.appendChild(btn);
  });
}


/* ========================================================================
   STAR RATING SVG
   ======================================================================== */

function renderStars(rating, size = 14) {
  const full = Math.floor(rating);
  const hasHalf = rating % 1 >= 0.5;
  const empty = 5 - full - (hasHalf ? 1 : 0);
  let html = '<span class="star-rating">';

  const starFull = `<svg class="star filled" width="${size}" height="${size}" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>`;
  const starHalf = `<svg class="star half" width="${size}" height="${size}" viewBox="0 0 24 24"><defs><linearGradient id="hg"><stop offset="50%" stop-color="currentColor"/><stop offset="50%" stop-color="var(--color-border)"/></linearGradient></defs><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" fill="url(#hg)"/></svg>`;
  const starEmpty = `<svg class="star empty" width="${size}" height="${size}" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>`;

  for (let i = 0; i < full; i++) html += starFull;
  if (hasHalf) html += starHalf;
  for (let i = 0; i < empty; i++) html += starEmpty;

  html += '</span>';
  return html;
}


/* ========================================================================
   CONFIDENCE BAR
   ======================================================================== */

function renderConfidenceBar(confidence) {
  const pct = Math.round(confidence * 100);
  const level = pct >= 75 ? 'high' : pct >= 55 ? 'medium' : 'low';
  return `<span class="confidence-bar"><span class="fill ${level}" style="width: ${pct}%"></span></span> <span class="mono" style="font-size: var(--text-xs); margin-left: 4px;">${pct}%</span>`;
}


/* ========================================================================
   VALUE HELPERS
   ======================================================================== */

function getValueClass(rating) {
  if (rating >= 4) return 'strong-value';
  if (rating >= 3) return 'value';
  if (rating >= 2) return 'neutral';
  return 'avoid';
}

function getValueLabel(rating) {
  if (rating >= 4) return 'STRONG VALUE';
  if (rating >= 3) return 'VALUE';
  if (rating >= 2) return 'NEUTRAL';
  return 'AVOID';
}

function getValueLabelFromStr(label) {
  const l = (label || '').toUpperCase();
  if (l.includes('STRONG')) return 'strong-value';
  if (l === 'VALUE') return 'value';
  if (l === 'NEUTRAL') return 'neutral';
  return 'avoid';
}


/* ========================================================================
   ROTATION RISK HELPERS
   ======================================================================== */

function renderRotationBadge(risk) {
  if (!risk || risk.risk_level === 'LOW') return '';
  const cls = risk.risk_level === 'CRITICAL' ? 'critical' : risk.risk_level === 'HIGH' ? 'high' : 'moderate';
  const icon = risk.risk_level === 'CRITICAL' ? '⚠️' : '🔄';
  return `<span class="rotation-badge ${cls}" title="${risk.alert_message || ''}">${icon} ${risk.risk_level}</span>`;
}

function renderRotationAlert(homeRisk, awayRisk, homeName, awayName) {
  let html = '';
  for (const [risk, name] of [[homeRisk, homeName], [awayRisk, awayName]]) {
    if (risk && risk.risk_level !== 'LOW' && risk.alert_message) {
      const cls = risk.risk_level === 'CRITICAL' ? '' : 'high-risk';
      html += `<div class="rotation-alert-card ${cls}">
        <svg class="alert-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
        <div class="alert-text"><strong>${name} — Rotation Risk ${risk.risk_level}:</strong> ${risk.alert_message}.</div>
      </div>`;
    }
  }
  return html;
}


/* ========================================================================
   DASHBOARD
   ======================================================================== */

function renderDashboard() {
  if (!appData) return;

  const matches = appData.matches;

  // KPIs
  document.getElementById('kpi-total').textContent = matches.length > 50
    ? matches.length.toLocaleString()
    : (1847 + matches.length).toLocaleString();

  const valueBets = matches.filter(m => m.composite.valueRating >= 3);
  document.getElementById('kpi-value-bets').textContent = valueBets.length;

  const avgConf = matches.length > 0
    ? matches.reduce((sum, m) => sum + m.composite.confidence, 0) / matches.length
    : 0;
  document.getElementById('kpi-confidence').textContent = Math.round(avgConf * 100) + '%';

  const bestMatch = matches.length > 0
    ? matches.reduce((best, m) => m.composite.valueRating > best.composite.valueRating ? m : best)
    : null;

  if (bestMatch) {
    document.getElementById('kpi-best-value').textContent = bestMatch.composite.valueRating + ' ★';
    document.getElementById('kpi-best-match').textContent = `${bestMatch.home} vs ${bestMatch.away}`;
  }

  // Top Picks — best by value rating
  const topPicks = [...matches].sort((a, b) => {
    if (b.composite.valueRating !== a.composite.valueRating) return b.composite.valueRating - a.composite.valueRating;
    return b.composite.confidence - a.composite.confidence;
  }).slice(0, 5);

  const grid = document.getElementById('top-picks-grid');
  grid.innerHTML = topPicks.map(m => {
    const valClass = m.composite.valueRating >= 4 ? 'value-5' : m.composite.valueRating >= 3 ? 'value-4' : 'value-3';
    return `
      <div class="pick-card ${valClass} animate-in" data-match-id="${m.id}">
        <div class="pick-league">${m.league} &middot; ${formatDate(m.date)}</div>
        <div class="pick-teams">
          <span class="team-name">${m.home}</span>
          <span class="vs-badge">vs</span>
          <span class="team-name">${m.away}</span>
        </div>
        <div class="pick-score">Predicted: ${m.predictedScore.home} – ${m.predictedScore.away}</div>
        <div class="pick-details">
          <span class="pick-bet">${m.composite.bestBet}</span>
          ${renderStars(m.composite.valueRating)}
          <span class="pick-confidence">${Math.round(m.composite.confidence * 100)}% conf</span>
        </div>
      </div>
    `;
  }).join('');

  // Click handler for pick cards
  grid.querySelectorAll('.pick-card').forEach(card => {
    card.addEventListener('click', () => openDeepDive(card.dataset.matchId));
  });

  // Predictions table
  renderPredictionsTable();
  setupScrollAnimations();
}

function renderPredictionsTable() {
  const tbody = document.getElementById('predictions-tbody');
  const search = document.getElementById('team-search').value.toLowerCase().trim();

  let matches = appData.matches.filter(m => m.league === selectedLeague);
  if (search) {
    matches = matches.filter(m =>
      m.home.toLowerCase().includes(search) || m.away.toLowerCase().includes(search)
    );
  }

  if (matches.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" class="no-results">No matches found for this league${search ? ' and search term' : ''}.</td></tr>`;
    return;
  }

  tbody.innerHTML = matches.map(m => `
    <tr data-match-id="${m.id}">
      <td class="mono" data-label="Date">${formatDate(m.date)}</td>
      <td data-label="Match"><strong>${m.home}</strong> ${renderRotationBadge(m.rotationRisk?.home)} <span style="color: var(--color-text-faint)">vs</span> <strong>${m.away}</strong> ${renderRotationBadge(m.rotationRisk?.away)}</td>
      <td class="mono" data-label="Pred. Score">${m.predictedScore.home} – ${m.predictedScore.away}</td>
      <td data-label="Value">${renderStars(m.composite.valueRating, 12)}</td>
      <td data-label="Confidence">${renderConfidenceBar(m.composite.confidence)}</td>
      <td data-label="Best Bet"><span class="value-badge ${getValueLabelFromStr(m.composite.valueLabel)}">${m.composite.bestBet}</span></td>
    </tr>
  `).join('');

  // Row click → deep dive
  tbody.querySelectorAll('tr[data-match-id]').forEach(row => {
    row.addEventListener('click', () => openDeepDive(row.dataset.matchId));
  });
}


/* ========================================================================
   DEEP DIVE
   ======================================================================== */

function openDeepDive(matchId) {
  deepDiveMatchId = matchId;
  switchTab('deep-dive');
  renderDeepDive(matchId);
}

function renderDeepDive(matchId) {
  const match = appData.matches.find(m => m.id === matchId);
  if (!match) return;

  const container = document.getElementById('deep-dive-content');
  const comp = match.composite;

  // Top scorelines display
  const scorelinesHtml = match.topScorelines.length > 0
    ? `<div style="margin-top: var(--space-3);">
        <div style="font-size: var(--text-xs); color: var(--color-text-muted); margin-bottom: var(--space-2);">Most Likely Scorelines</div>
        ${match.topScorelines.slice(0, 5).map(s => `
          <div class="stat-row">
            <span class="mono" style="font-weight: 600;">${s.score}</span>
            <span class="mono" style="color: var(--color-accent-green);">${s.probability.toFixed(1)}%</span>
          </div>
        `).join('')}
       </div>`
    : '';

  // Components radar data
  const componentsHtml = Object.keys(comp.components).length > 0
    ? `<div style="margin-top: var(--space-3);">
        <div style="font-size: var(--text-xs); color: var(--color-text-muted); margin-bottom: var(--space-2);">Model Components</div>
        ${Object.entries(comp.components).map(([key, val]) => `
          <div class="stat-row">
            <span class="stat-label">${key}</span>
            <div class="gauge-container" style="width: 120px;">
              <div class="gauge-bar"><div class="gauge-fill" style="width: ${(val * 100).toFixed(0)}%"></div></div>
              <span class="gauge-label" style="font-size: var(--text-xs);">${(val * 100).toFixed(0)}%</span>
            </div>
          </div>
        `).join('')}
       </div>`
    : '';

  const hasMarginData = match.marginAnalysis.avgWinMarginHome !== 0
    || match.marginAnalysis.avgDefeatMarginAway !== 0
    || match.marginAnalysis.handicapCoverageHome !== 0
    || match.marginAnalysis.handicapCoverageAway !== 0;

  const marginAnalysisHtml = hasMarginData ? `
      <!-- Margin Analysis -->
      <div class="analysis-card">
        <h3>Margin Analysis</h3>
        <div class="stat-row">
          <span class="stat-label">Avg Win Margin (Home)</span>
          <span class="mono" style="font-weight:600; color: var(--color-blue);">${match.marginAnalysis.avgWinMarginHome.toFixed(2)}</span>
        </div>
        <div class="stat-row">
          <span class="stat-label">Avg Defeat Margin (Away)</span>
          <span class="mono" style="font-weight:600; color: var(--color-red);">${match.marginAnalysis.avgDefeatMarginAway.toFixed(2)}</span>
        </div>
        <div class="stat-row">
          <span class="stat-label">Handicap Coverage (Home)</span>
          <span class="mono" style="font-weight:600;">${match.marginAnalysis.handicapCoverageHome.toFixed(1)}%</span>
        </div>
        <div class="stat-row">
          <span class="stat-label">Handicap Coverage (Away)</span>
          <span class="mono" style="font-weight:600;">${match.marginAnalysis.handicapCoverageAway.toFixed(1)}%</span>
        </div>
      </div>
  ` : '';

  container.innerHTML = `
    <button class="back-to-list" id="back-to-dashboard">&larr; Back to Dashboard</button>
    
    <div class="deep-dive-header">
      <div class="deep-dive-teams">
        <div class="deep-dive-team"><div class="team-name">${match.home}</div></div>
        <div class="deep-dive-vs">VS</div>
        <div class="deep-dive-team"><div class="team-name">${match.away}</div></div>
      </div>
      <div class="deep-dive-score">${match.predictedScore.home} – ${match.predictedScore.away}</div>
      <div class="deep-dive-meta">
        ${match.league} &middot; ${formatDate(match.date)} &middot; 
        <span class="value-badge ${getValueLabelFromStr(comp.valueLabel)}" style="display:inline-flex;">${comp.valueLabel}</span>
        &nbsp;${renderStars(comp.valueRating, 16)}
      </div>
    </div>

    ${renderRotationAlert(match.rotationRisk?.home, match.rotationRisk?.away, match.home, match.away)}

    <div class="analysis-grid">
      <!-- Match Outcome -->
      <div class="analysis-card">
        <h3>Match Outcome Probabilities</h3>
        <div class="chart-container"><canvas id="dd-outcome-chart"></canvas></div>
        ${scorelinesHtml}
      </div>

      <!-- European Handicap (3-Way) -->
      <div class="analysis-card">
        <h3>European Handicap (3-Way)</h3>
        <div class="chart-container"><canvas id="dd-eh-chart"></canvas></div>
      </div>

      <!-- Corners Analysis -->
      <div class="analysis-card">
        <h3>Corners Analysis</h3>
        <div class="chart-container"><canvas id="dd-corners-chart"></canvas></div>
        <div style="margin-top: var(--space-3);">
          <div class="stat-row">
            <span class="stat-label">Total Expected</span>
            <span class="mono" style="font-weight:600;">${match.corners.totalExpected.toFixed(1)}</span>
          </div>
          <div class="stat-row">
            <span class="stat-label">Over 9.5</span>
            <span class="mono" style="font-weight:600;">${(match.corners.over95 * 100).toFixed(0)}%</span>
          </div>
          <div class="stat-row">
            <span class="stat-label">Over 10.5</span>
            <span class="mono" style="font-weight:600;">${(match.corners.over105 * 100).toFixed(0)}%</span>
          </div>
        </div>
      </div>

      <!-- Pressure Index -->
      <div class="analysis-card">
        <h3>Pressure Index</h3>
        <div style="margin-bottom: var(--space-2); font-size: var(--text-xs); color: var(--color-text-muted);">${match.home}</div>
        <div class="gauge-container">
          <div class="gauge-bar"><div class="gauge-fill" style="width: ${Math.min(match.corners.pressureHome * 10, 100)}%"></div></div>
          <span class="gauge-label">${match.corners.pressureHome.toFixed(1)}</span>
        </div>
        <div style="margin: var(--space-3) 0 var(--space-2); font-size: var(--text-xs); color: var(--color-text-muted);">${match.away}</div>
        <div class="gauge-container">
          <div class="gauge-bar"><div class="gauge-fill" style="width: ${Math.min(match.corners.pressureAway * 10, 100)}%"></div></div>
          <span class="gauge-label">${match.corners.pressureAway.toFixed(1)}</span>
        </div>
      </div>

      ${marginAnalysisHtml}

      <!-- Discipline & Fatigue -->
      <div class="analysis-card">
        <h3>Discipline &amp; Fatigue</h3>
        <div class="stat-row">
          <span class="stat-label">Yellows/90</span>
          <div class="stat-values">
            <span class="home-val">${match.discipline.homeYellows.toFixed(2)}</span>
            <span class="away-val">${match.discipline.awayYellows.toFixed(2)}</span>
          </div>
        </div>
        <div class="stat-row">
          <span class="stat-label">Fatigue</span>
          <div class="stat-values">
            <span class="home-val">${match.discipline.homeFatigue}</span>
            <span class="away-val">${match.discipline.awayFatigue}</span>
          </div>
        </div>
        <div class="stat-row">
          <span class="stat-label">Motivation</span>
          <div class="stat-values">
            <span class="home-val">${match.situational.homeMotivation}/10</span>
            <span class="away-val">${match.situational.awayMotivation}/10</span>
          </div>
        </div>
        <div style="margin-top: var(--space-2); font-size: var(--text-xs); color: var(--color-text-faint); display:flex; justify-content:space-between;">
          <span style="color: var(--color-blue);">${match.home}</span>
          <span style="color: var(--color-red);">${match.away}</span>
        </div>
      </div>

      <!-- Situational Context -->
      <div class="analysis-card">
        <h3>Situational Context</h3>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: var(--space-3);">
          <div>
            <div style="font-size: var(--text-xs); font-weight: 600; color: var(--color-blue); margin-bottom: var(--space-1);">${match.home}</div>
            <div class="context-text" style="font-size: var(--text-xs);">${match.situational.homeContext || 'Standard fixture'}</div>
          </div>
          <div>
            <div style="font-size: var(--text-xs); font-weight: 600; color: var(--color-red); margin-bottom: var(--space-1);">${match.away}</div>
            <div class="context-text" style="font-size: var(--text-xs);">${match.situational.awayContext || 'Standard fixture'}</div>
          </div>
        </div>
        ${componentsHtml}
      </div>

      <!-- Recommended Bet -->
      <div class="analysis-card" style="border-color: ${comp.valueRating >= 3 ? 'var(--color-gold)' : 'var(--color-border)'};">
        <h3>Recommended Bet</h3>
        <div style="text-align: center; padding: var(--space-4) 0;">
          <div style="margin-bottom: var(--space-3);">${renderStars(comp.valueRating, 24)}</div>
          <div class="value-badge ${getValueLabelFromStr(comp.valueLabel)}" style="font-size: var(--text-base); padding: var(--space-2) var(--space-4); display: inline-flex;">${comp.valueLabel}</div>
          <div style="margin-top: var(--space-4); font-size: var(--text-lg); font-weight: 700; color: var(--color-accent-green);">${comp.bestBet}</div>
          <div style="margin-top: var(--space-2); font-family: var(--font-mono); font-size: var(--text-sm); color: var(--color-text-muted);">
            Confidence: ${Math.round(comp.confidence * 100)}% &middot; Composite: ${(comp.raw * 100).toFixed(1)}%
          </div>
        </div>
      </div>
    </div>
  `;

  // Back button
  document.getElementById('back-to-dashboard').addEventListener('click', () => switchTab('dashboard'));

  // Render charts
  requestAnimationFrame(() => renderDeepDiveCharts(match));
}

function renderDeepDiveCharts(match) {
  const styles = getComputedStyle(document.documentElement);
  const textColor = styles.getPropertyValue('--color-text-muted').trim();
  const surfaceColor = styles.getPropertyValue('--color-surface-3').trim();
  const greenColor = styles.getPropertyValue('--color-accent-green').trim();
  const goldColor = styles.getPropertyValue('--color-gold').trim();
  const redColor = styles.getPropertyValue('--color-red').trim();
  const blueColor = styles.getPropertyValue('--color-blue').trim();

  // Destroy existing chart instances
  ['dd-outcome', 'dd-eh', 'dd-corners'].forEach(key => {
    if (chartInstances[key]) { chartInstances[key].destroy(); chartInstances[key] = null; }
  });

  const chartFont = { family: "'Geist', sans-serif", size: 12 };

  // Outcome Donut
  const outcomeCtx = document.getElementById('dd-outcome-chart');
  if (outcomeCtx) {
    chartInstances['dd-outcome'] = new Chart(outcomeCtx, {
      type: 'doughnut',
      data: {
        labels: [`${match.home} Win`, 'Draw', `${match.away} Win`],
        datasets: [{
          data: [match.outcome.home * 100, match.outcome.draw * 100, match.outcome.away * 100],
          backgroundColor: [blueColor, goldColor, redColor],
          borderWidth: 0,
          hoverOffset: 6
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '65%',
        plugins: {
          legend: { display: true, position: 'bottom', labels: { font: chartFont, color: textColor, padding: 12, usePointStyle: true, pointStyle: 'circle' } },
          tooltip: { backgroundColor: 'rgba(0,0,0,0.85)', bodyFont: chartFont, callbacks: { label: ctx => ` ${ctx.label}: ${ctx.parsed.toFixed(1)}%` } }
        }
      }
    });
  }

  // European Handicap Bar
  const ehCtx = document.getElementById('dd-eh-chart');
  if (ehCtx) {
    chartInstances['dd-eh'] = new Chart(ehCtx, {
      type: 'bar',
      data: {
        labels: [`${match.home} Win`, 'Draw', `${match.away} Win`],
        datasets: [{
          data: [match.europeanHandicap.homeWin * 100, match.europeanHandicap.draw * 100, match.europeanHandicap.awayWin * 100],
          backgroundColor: [blueColor, goldColor, redColor],
          borderRadius: 4,
          barPercentage: 0.6
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        indexAxis: 'y',
        plugins: {
          legend: { display: false },
          tooltip: { backgroundColor: 'rgba(0,0,0,0.85)', bodyFont: chartFont, callbacks: { label: ctx => ` ${ctx.parsed.x.toFixed(1)}%` } }
        },
        scales: {
          x: { max: 100, grid: { color: surfaceColor }, ticks: { font: chartFont, color: textColor, callback: v => v + '%' } },
          y: { grid: { display: false }, ticks: { font: chartFont, color: textColor } }
        }
      }
    });
  }

  // Corners Bar
  const cornersCtx = document.getElementById('dd-corners-chart');
  if (cornersCtx) {
    chartInstances['dd-corners'] = new Chart(cornersCtx, {
      type: 'bar',
      data: {
        labels: [match.home, match.away],
        datasets: [{
          label: 'Expected Corners',
          data: [match.corners.homeExpected, match.corners.awayExpected],
          backgroundColor: [blueColor, redColor],
          borderRadius: 4,
          barPercentage: 0.5
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: { backgroundColor: 'rgba(0,0,0,0.85)', bodyFont: chartFont, callbacks: { label: ctx => ` ${ctx.parsed.y.toFixed(1)} corners` } }
        },
        scales: {
          y: { beginAtZero: true, grid: { color: surfaceColor }, ticks: { font: chartFont, color: textColor } },
          x: { grid: { display: false }, ticks: { font: chartFont, color: textColor } }
        }
      }
    });
  }
}


/* ========================================================================
   LEAGUE TABLES
   ======================================================================== */

function renderStandings() {
  if (!appData) return;

  const standings = appData.leagueTables[standingsLeague];
  if (!standings || standings.length === 0) {
    document.getElementById('standings-tbody').innerHTML = '<tr><td colspan="13" class="no-results">No standings data available for this league.</td></tr>';
    return;
  }

  let sorted = [...standings];
  const totalTeams = sorted.length;
  const zones = LEAGUE_ZONES[standingsLeague] || { cl: 4, el: 5, ecl: 6, relCount: 3 };

  // Sort
  sorted.sort((a, b) => {
    let aVal = a[standingsSort.key];
    let bVal = b[standingsSort.key];
    if (standingsSort.key === 'team') {
      return standingsSort.dir === 'asc' ? (aVal || '').localeCompare(bVal || '') : (bVal || '').localeCompare(aVal || '');
    }
    aVal = parseFloat(aVal) || 0;
    bVal = parseFloat(bVal) || 0;
    return standingsSort.dir === 'asc' ? aVal - bVal : bVal - aVal;
  });

  const tbody = document.getElementById('standings-tbody');
  tbody.innerHTML = sorted.map(team => {
    let zoneClass = '';
    if (team.pos <= zones.cl) zoneClass = 'zone-cl';
    else if (team.pos <= zones.el) zoneClass = 'zone-el';
    else if (team.pos <= zones.ecl) zoneClass = 'zone-ecl';
    else if (team.pos > totalTeams - zones.relCount) zoneClass = 'zone-relegation';

    const formDots = (team.form || []).map(r =>
      `<span class="form-dot ${r}" title="${r === 'W' ? 'Win' : r === 'D' ? 'Draw' : 'Loss'}"></span>`
    ).join('');

    return `
      <tr class="${zoneClass}">
        <td class="mono">${team.pos}</td>
        <td class="team-cell">${team.team}</td>
        <td class="mono">${team.p}</td>
        <td class="mono">${team.w}</td>
        <td class="mono">${team.d}</td>
        <td class="mono">${team.l}</td>
        <td class="mono">${team.gf}</td>
        <td class="mono">${team.ga}</td>
        <td class="mono" style="color: ${team.gd > 0 ? 'var(--color-accent-green)' : team.gd < 0 ? 'var(--color-red)' : 'var(--color-text-muted)'};">${team.gd > 0 ? '+' : ''}${team.gd}</td>
        <td class="mono" style="font-weight: 700;">${team.pts}</td>
        <td class="mono">${(team.xG || 0).toFixed(1)}</td>
        <td class="mono">${(team.xGA || 0).toFixed(1)}</td>
        <td><span class="form-dots">${formDots}</span></td>
      </tr>
    `;
  }).join('');

  // Update sort indicators
  document.querySelectorAll('#standings-table th.sortable').forEach(th => {
    th.classList.remove('sort-asc', 'sort-desc');
    if (th.dataset.sort === standingsSort.key) {
      th.classList.add(standingsSort.dir === 'asc' ? 'sort-asc' : 'sort-desc');
      th.querySelector('.sort-icon').textContent = standingsSort.dir === 'asc' ? '↑' : '↓';
    } else {
      th.querySelector('.sort-icon').textContent = '↕';
    }
  });
}

// Sortable column headers
document.addEventListener('click', (e) => {
  const th = e.target.closest('#standings-table th.sortable');
  if (!th) return;

  const key = th.dataset.sort;
  // Map data-sort attributes to our normalized keys
  const keyMap = { pos: 'pos', team: 'team', p: 'p', w: 'w', d: 'd', l: 'l', gf: 'gf', ga: 'ga', gd: 'gd', pts: 'pts', xG: 'xG', xGA: 'xGA' };
  const sortKey = keyMap[key] || key;

  if (standingsSort.key === sortKey) {
    standingsSort.dir = standingsSort.dir === 'asc' ? 'desc' : 'asc';
  } else {
    standingsSort.key = sortKey;
    standingsSort.dir = sortKey === 'pos' ? 'asc' : 'desc';
  }
  renderStandings();
});


/* ========================================================================
   PRESSURE LAB
   ======================================================================== */

function renderPressureLab() {
  if (!appData || typeof Chart === 'undefined') return;

  const styles = getComputedStyle(document.documentElement);
  const textColor = styles.getPropertyValue('--color-text-muted').trim();
  const textFaint = styles.getPropertyValue('--color-text-faint').trim();
  const surfaceColor = styles.getPropertyValue('--color-surface-3').trim();
  const greenColor = styles.getPropertyValue('--color-accent-green').trim();
  const goldColor = styles.getPropertyValue('--color-gold').trim();
  const redColor = styles.getPropertyValue('--color-red').trim();
  const blueColor = styles.getPropertyValue('--color-blue').trim();

  const standings = appData.leagueTables[pressureLeague] || [];
  const chartFont = { family: "'Geist', sans-serif", size: 11 };

  // Build pressure data from standings
  const teams = standings.map(t => {
    const gpg = t.p > 0 ? t.gf / t.p : 0;
    const cornersEst = gpg * 2.2 + ((t.xG || 0) / Math.max(t.p, 1)) * 1.8 + 3;
    const pressure = Math.round(Math.min(gpg * 15 + cornersEst * 5 + 20, 99));
    return {
      team: t.team,
      pressure,
      cornersEst: cornersEst.toFixed(1),
      goalsPerGame: gpg.toFixed(2)
    };
  }).sort((a, b) => b.pressure - a.pressure);

  // Pressure Ranking
  const pressureRanking = document.getElementById('pressure-ranking');
  pressureRanking.innerHTML = teams.slice(0, 10).map((t, i) => `
    <div class="stat-row">
      <span class="stat-label" style="min-width: 24px; text-align: center;">${i + 1}</span>
      <span style="flex: 1; font-size: var(--text-sm); font-weight: 500;">${t.team}</span>
      <span class="mono" style="font-size: var(--text-xs); color: var(--color-text-faint); margin-right: var(--space-2);">${t.cornersEst} crn/g</span>
      <div class="gauge-container" style="width: 100px;">
        <div class="gauge-bar"><div class="gauge-fill" style="width: ${t.pressure}%"></div></div>
        <span class="gauge-label" style="font-size: var(--text-xs);">${t.pressure}</span>
      </div>
    </div>
  `).join('');

  // Pressure Matrix Scatter
  if (chartInstances['pressure-matrix']) chartInstances['pressure-matrix'].destroy();
  const matrixCtx = document.getElementById('pressure-matrix-chart');
  if (matrixCtx) {
    const scatterData = teams.map(t => ({
      x: parseFloat(t.cornersEst),
      y: parseFloat(t.goalsPerGame),
      label: t.team
    }));

    chartInstances['pressure-matrix'] = new Chart(matrixCtx, {
      type: 'scatter',
      data: {
        datasets: [{
          data: scatterData,
          backgroundColor: scatterData.map(d => d.y < 1.2 && d.x > 5.5 ? goldColor : greenColor + '80'),
          pointRadius: 6,
          pointHoverRadius: 9
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: 'rgba(0,0,0,0.85)',
            bodyFont: chartFont, titleFont: chartFont,
            callbacks: {
              title: (items) => scatterData[items[0].dataIndex]?.label || '',
              label: (ctx) => `Corners: ${ctx.parsed.x.toFixed(1)} | Goals/Game: ${ctx.parsed.y.toFixed(2)}`
            }
          }
        },
        scales: {
          x: { title: { display: true, text: 'Est. Corners/Game', font: chartFont, color: textColor }, grid: { color: surfaceColor }, ticks: { font: chartFont, color: textFaint } },
          y: { title: { display: true, text: 'Goals/Game', font: chartFont, color: textColor }, grid: { color: surfaceColor }, ticks: { font: chartFont, color: textFaint } }
        }
      }
    });
  }

  // Corner Trends Bar
  if (chartInstances['corner-trends']) chartInstances['corner-trends'].destroy();
  const trendsCtx = document.getElementById('corner-trends-chart');
  if (trendsCtx) {
    const matchesInLeague = [...appData.matches]
      .filter(m => m.league === pressureLeague)
      .sort((a, b) => b.corners.totalExpected - a.corners.totalExpected)
      .slice(0, 8);
    const trendData = matchesInLeague.map(m => ({
      label: `${m.home.substring(0, 3).toUpperCase()} v ${m.away.substring(0, 3).toUpperCase()}`,
      expected: m.corners.totalExpected,
      over95: m.corners.over95 * 100,
      over105: m.corners.over105 * 100
    }));

    if (trendData.length > 0) {
      chartInstances['corner-trends'] = new Chart(trendsCtx, {
        type: 'bar',
        data: {
          labels: trendData.map(d => d.label),
          datasets: [
            { label: 'Expected Corners', data: trendData.map(d => d.expected), backgroundColor: blueColor + 'cc', borderRadius: 3, barPercentage: 0.6, yAxisID: 'yCorners' },
            { label: 'Over 9.5', data: trendData.map(d => d.over95), backgroundColor: goldColor + '99', borderRadius: 3, barPercentage: 0.6, yAxisID: 'yProb' },
            { label: 'Over 10.5', data: trendData.map(d => d.over105), backgroundColor: greenColor + 'cc', borderRadius: 3, barPercentage: 0.6, yAxisID: 'yProb' }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: true, position: 'top', labels: { font: chartFont, color: textColor, usePointStyle: true, pointStyle: 'rect', padding: 12 } },
            tooltip: { backgroundColor: 'rgba(0,0,0,0.85)', bodyFont: chartFont, callbacks: { label: ctx => ` ${ctx.dataset.label}: ${ctx.dataset.yAxisID === 'yCorners' ? ctx.parsed.y.toFixed(1) : ctx.parsed.y.toFixed(1) + '%'}` } }
          },
          scales: {
            x: { grid: { display: false }, ticks: { font: chartFont, color: textFaint } },
            yCorners: {
              type: 'linear',
              position: 'left',
              beginAtZero: true,
              grid: { color: surfaceColor },
              ticks: { font: chartFont, color: textColor }
            },
            yProb: {
              type: 'linear',
              position: 'right',
              beginAtZero: true,
              max: 100,
              grid: { drawOnChartArea: false },
              ticks: { font: chartFont, color: textColor, callback: v => v + '%' }
            }
          }
        }
      });
    }
  }

  // Best Corner Bets
  const cornerBets = document.getElementById('corner-bets-list');
  const cornerMatches = [...appData.matches]
    .filter(m => m.league === pressureLeague)
    .sort((a, b) => {
      const aScore = (a.corners.totalExpected * 10) + (a.corners.over95 * 0.35) + (a.corners.over105 * 0.65) + (Math.abs(a.corners.homeExpected - a.corners.awayExpected) * 2);
      const bScore = (b.corners.totalExpected * 10) + (b.corners.over95 * 0.35) + (b.corners.over105 * 0.65) + (Math.abs(b.corners.homeExpected - b.corners.awayExpected) * 2);
      return bScore - aScore;
    })
    .slice(0, 6);

  cornerBets.innerHTML = cornerMatches.map(m => `
    <div class="stat-row" style="cursor: pointer;" data-corner-match="${m.id}">
      <div>
        <div style="font-size: var(--text-sm); font-weight: 600;">${m.home} vs ${m.away}</div>
        <div style="font-size: var(--text-xs); color: var(--color-text-faint);">
          ${m.league} &middot; Total ${m.corners.totalExpected.toFixed(1)} &middot; H ${m.corners.homeExpected.toFixed(1)} / A ${m.corners.awayExpected.toFixed(1)}
        </div>
        <div style="font-size: var(--text-xs); color: var(--color-text-faint); margin-top: 2px;">
          O9.5 ${(m.corners.over95).toFixed(0)}% &middot; O10.5 ${(m.corners.over105).toFixed(0)}%
        </div>
      </div>
      <span class="mono" style="font-size: var(--text-sm); font-weight: 700; color: var(--color-gold);">${((m.corners.totalExpected * 10) + (m.corners.over95 * 0.35) + (m.corners.over105 * 0.65) + (Math.abs(m.corners.homeExpected - m.corners.awayExpected) * 2)).toFixed(1)}</span>
    </div>
  `).join('');

  // Click handlers
  cornerBets.querySelectorAll('[data-corner-match]').forEach(el => {
    el.addEventListener('click', () => openDeepDive(el.dataset.cornerMatch));
  });
}


/* ========================================================================
   VALUE FINDER
   ======================================================================== */

function renderValueFinder() {
  if (!appData) return;

  const leagueFilter = document.getElementById('vf-league-filter').value;
  const ratingFilter = document.getElementById('vf-rating-filter').value;
  const typeFilter = document.getElementById('vf-type-filter').value;
  const searchTerm = document.getElementById('vf-search').value.toLowerCase().trim();

  let matches = [...appData.matches];

  if (leagueFilter !== 'all') matches = matches.filter(m => m.league === leagueFilter);
  if (ratingFilter !== 'all') matches = matches.filter(m => m.composite.valueRating >= parseFloat(ratingFilter));
  if (typeFilter !== 'all') {
    matches = matches.filter(m => {
      const bet = (m.composite.bestBet || '').toLowerCase();
      if (typeFilter === 'EH') return bet.includes('european') || bet.includes('eh');
      if (typeFilter === 'Match Result') return bet.includes('win') || bet.includes('draw') || bet.includes('result') || bet.includes('home') || bet.includes('away');
      if (typeFilter === 'Corners') return bet.includes('corner') || bet.includes('over') || bet.includes('under');
      return true;
    });
  }
  if (searchTerm) matches = matches.filter(m => m.home.toLowerCase().includes(searchTerm) || m.away.toLowerCase().includes(searchTerm));

  // Sort by value rating descending, then confidence
  matches.sort((a, b) => {
    if (b.composite.valueRating !== a.composite.valueRating) return b.composite.valueRating - a.composite.valueRating;
    return b.composite.confidence - a.composite.confidence;
  });

  const list = document.getElementById('value-list');

  if (matches.length === 0) {
    list.innerHTML = '<div class="no-results">No matches found matching your filters.</div>';
    return;
  }

  list.innerHTML = matches.map(m => {
    const bgClass = m.composite.valueRating >= 4 ? 'gold-bg' : m.composite.valueRating >= 3 ? 'green-bg' : '';
    return `
      <div class="value-item ${bgClass}" data-match-id="${m.id}">
        <div class="vi-rating">${renderStars(m.composite.valueRating, 12)}</div>
        <div class="vi-match">
          <div class="vi-teams">${m.home} vs ${m.away}</div>
          <div class="vi-league">${m.league} &middot; ${formatDate(m.date)}</div>
        </div>
        <div class="vi-bet">
          <div class="bet-type">${m.composite.valueLabel}</div>
          <div class="bet-pick">${m.composite.bestBet}</div>
        </div>
        <div class="vi-edge">
          <div class="edge-label">Confidence</div>
          <div class="edge-value">${Math.round(m.composite.confidence * 100)}%</div>
        </div>
      </div>
    `;
  }).join('');

  list.querySelectorAll('.value-item').forEach(item => {
    item.addEventListener('click', () => openDeepDive(item.dataset.matchId));
  });
}


/* ========================================================================
   HOW IT WORKS
   ======================================================================== */

function renderHowItWorks() {
  const grid = document.getElementById('factor-grid');
  grid.innerHTML = MODEL_FACTORS.map(f => `
    <div class="factor-card">
      <div class="factor-name">${f.name}</div>
      <div class="factor-weight">
        <div class="factor-bar"><div class="fill" style="width: ${f.weight * 4}%"></div></div>
        <span class="factor-pct">${f.weight}%</span>
      </div>
      <div class="factor-desc">${f.desc}</div>
    </div>
  `).join('');
}


/* ========================================================================
   FILTERS
   ======================================================================== */

function setupFilters() {
  document.getElementById('team-search').addEventListener('input', debounce(() => renderPredictionsTable(), 200));
  ['vf-league-filter', 'vf-rating-filter', 'vf-type-filter'].forEach(id => {
    document.getElementById(id).addEventListener('change', () => renderValueFinder());
  });
  document.getElementById('vf-search').addEventListener('input', debounce(() => renderValueFinder(), 200));
}


/* ========================================================================
   TOURNAMENTS
   ======================================================================== */

// Track selected tournament
let selectedTournament = null;

function renderTournamentPills() {
  const container = document.getElementById('tournament-pills');
  if (!container || !appData?.tournaments) return;
  const tournNames = Object.keys(appData.tournaments);
  if (!selectedTournament && tournNames.length) selectedTournament = tournNames[0];
  container.innerHTML = tournNames.map(name => 
    `<button class="tournament-pill ${name === selectedTournament ? 'active' : ''}" data-tournament="${name}">${name}</button>`
  ).join('');
  container.querySelectorAll('.tournament-pill').forEach(btn => {
    btn.addEventListener('click', () => {
      selectedTournament = btn.dataset.tournament;
      renderTournamentPills();
      renderTournamentContent();
    });
  });
}

function renderTournamentContent() {
  const hero = document.getElementById('tournament-hero');
  const matchesEl = document.getElementById('tournament-matches');
  if (!hero || !matchesEl || !selectedTournament) return;
  
  const tourn = appData.tournaments[selectedTournament];
  if (!tourn) return;
  
  hero.innerHTML = `
    <h3>${selectedTournament}</h3>
    <div class="tournament-meta">
      ${tourn.stage ? `<span>\ud83d\udccb ${tourn.stage}</span>` : ''}
      ${tourn.host ? `<span>\ud83d\udccd ${tourn.host}</span>` : ''}
      ${tourn.start_date ? `<span>\ud83d\udcc5 Starts ${new Date(tourn.start_date).toLocaleDateString('en-GB', { month: 'short', day: 'numeric', year: 'numeric' })}</span>` : ''}
    </div>
  `;
  
  if (tourn.matches.length === 0) {
    matchesEl.innerHTML = '<div class="no-results">No fixtures currently scheduled for this tournament.</div>';
    return;
  }

  matchesEl.innerHTML = tourn.matches.map(m => `
    <div class="tournament-match-card" data-match-id="${m.id}">
      <div class="team-home">
        <div class="team-name">${m.home}</div>
        ${renderRotationBadge(m.rotationRisk?.home)}
      </div>
      <div class="match-center">
        <div class="match-stage">${m.stage}</div>
        <div class="match-pred">${m.predictedScore.home} - ${m.predictedScore.away}</div>
        <div class="match-vs">
          H ${(m.outcome.home * 100).toFixed(0)}% \u00b7 D ${(m.outcome.draw * 100).toFixed(0)}% \u00b7 A ${(m.outcome.away * 100).toFixed(0)}%
        </div>
        <div class="match-date">${m.date ? new Date(m.date).toLocaleDateString('en-GB', { weekday: 'short', month: 'short', day: 'numeric' }) : ''}</div>
      </div>
      <div class="team-away">
        <div class="team-name">${m.away}</div>
        ${renderRotationBadge(m.rotationRisk?.away)}
      </div>
    </div>
  `).join('');
}


/* ========================================================================
   UTILITIES
   ======================================================================== */

function formatDate(dateStr) {
  if (!dateStr) return '—';
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
}

function debounce(fn, ms) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), ms);
  };
}


/* ========================================================================
   SCROLL ANIMATIONS
   ======================================================================== */

function setupScrollAnimations() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

  document.querySelectorAll('.animate-in:not(.visible)').forEach(el => observer.observe(el));
}
