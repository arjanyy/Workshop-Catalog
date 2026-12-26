import { Workshop, filterWorkshops, summarize, chartData } from './catalog.js';
const $ = s => document.querySelector(s);
const refs = {
  query: $('#query'), category: $('#category'), sort: $('#sort'),
  cards: $('#cards'), chart: $('#chart'), status: $('#status')
};
let workshops = [];
const FAVORITES_KEY = 'www-ch10-favorites';
let favorites = new Set();
try { favorites = new Set(JSON.parse(localStorage.getItem(FAVORITES_KEY) || '[]')); }
catch { favorites = new Set(); }
function setStatus(message, error = false) {
  refs.status.textContent = message;
  refs.status.classList.toggle('error', error);
}

// TODO 5: Promise.all + fetch + response.ok + response.json + find() për ligjëruesin.
export async function loadCatalog() {
  /* TODO_5_START */
  const urls = ['data/workshops.json', 'data/speakers.json'];
  // Promise.all i nis të dyja kërkesat paralelisht dhe pret që të përfundojnë të dyja.
  const [workshopRows, speakerRows] = await Promise.all(
    urls.map(async url => {
      const response = await fetch(url);
      if (!response.ok) throw new Error(`${url} → HTTP ${response.status}`);
      return response.json(); // edhe json() kthen Promise
    })
  );
  return workshopRows.map(item => {
    const speaker = speakerRows.find(s => s.id === item.speakerId);
    return new Workshop({ ...item, speaker: speaker ? speaker.name : 'I panjohur' });
  });
  /* TODO_5_END */
}

// TODO 6: map() -> nyje DOM; përdorni textContent, jo innerHTML me të dhëna nga JSON.
export function renderCards(rows) {
  /* TODO_6_START */
  refs.cards.replaceChildren(...rows.map(row => {
    const workshop = row instanceof Workshop ? row : new Workshop(row);
    const card = document.createElement('article');
    card.className = 'card';

    const pill = document.createElement('span');
    pill.className = 'pill';
    pill.textContent = workshop.category;

    const title = document.createElement('h3');
    title.textContent = workshop.getLabel();

    const speaker = document.createElement('p');
    speaker.className = 'meta';
    speaker.textContent = `Ligjërues: ${workshop.speaker ?? '—'}`;

    const level = document.createElement('p');
    level.className = 'meta';
    level.textContent = `Niveli: ${workshop.level ?? '—'}`;

    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.id = workshop.id;
    const selected = favorites.has(workshop.id);
    button.classList.toggle('selected', selected);
    button.setAttribute('aria-pressed', String(selected));
    button.textContent = selected ? '★ E preferuar' : '☆ Shto te të preferuarat';

    card.append(pill, title, speaker, level, button);
    return card;
  }));
  if (rows.length === 0) refs.cards.textContent = 'Asnjë punëtori nuk përputhet me kërkimin.';
  /* TODO_6_END */
}

// TODO 7: localStorage; favoritet duhet të mbijetojnë refresh.
export function toggleFavorite(id) {
  /* TODO_7_START */
  if (favorites.has(id)) favorites.delete(id); else favorites.add(id);
  try {
    // localStorage ruan vetëm tekst, prandaj array-n e kthejmë në JSON string.
    localStorage.setItem(FAVORITES_KEY, JSON.stringify([...favorites]));
  } catch {
    setStatus('Të preferuarat nuk mund të ruhen në këtë shfletues.', true);
  }
  renderDashboard();
  /* TODO_7_END */
}

// TODO 8: bar chart lokal nga chartData(), me elemente DOM të krijuara me JS.
export function drawChart(rows) {
  /* TODO_8_START */
  const data = chartData(rows);
  if (data.length === 0) {
    refs.chart.textContent = 'Nuk ka të dhëna për grafikun.';
    return;
  }
  const max = Math.max(...data.map(d => d.hours));
  refs.chart.replaceChildren(...data.map(({ category, hours }) => {
    const row = document.createElement('div');
    row.className = 'bar-row';

    const label = document.createElement('span');
    label.textContent = category;

    const track = document.createElement('div');
    track.className = 'bar-track';
    const fill = document.createElement('div');
    fill.className = 'bar-fill';
    fill.style.width = `${(hours / max) * 100}%`; // proporcional me kategorinë më të madhe
    track.append(fill);

    const value = document.createElement('strong');
    value.textContent = hours;

    row.append(label, track, value);
    return row;
  }));
  /* TODO_8_END */
}

function renderDashboard() {
  const visible = filterWorkshops(workshops, refs.query.value, refs.category.value, refs.sort.value);
  const stats = summarize(visible);
  $('#count').textContent = stats.count;
  $('#hours').textContent = stats.hours;
  $('#average').textContent = stats.average;
  $('#favCount').textContent = favorites.size;
  renderCards(visible);
  drawChart(visible);
}
async function start() {
  setStatus('Duke marrë të dhënat…');
  $('#reload').disabled = true;
  try {
    workshops = await loadCatalog();
    renderDashboard();
    setStatus(`${workshops.length} punëtori u ngarkuan me sukses.`);
  } catch (err) {
    workshops = []; renderDashboard();
    setStatus(`Ngarkimi dështoi: ${err.message}`, true);
  } finally { $('#reload').disabled = false; }
}
refs.query.addEventListener('input', renderDashboard);
refs.category.addEventListener('change', renderDashboard);
refs.sort.addEventListener('change', renderDashboard);
$('#reload').addEventListener('click', start);
refs.cards.addEventListener('click', event => {
  const button = event.target.closest('button[data-id]');
  if (button) toggleFavorite(Number(button.dataset.id));
});
$('#speak').addEventListener('click', () => {
  if (!('speechSynthesis' in window)) return setStatus('Web Speech nuk mbështetet në këtë shfletues.', true);
  const stats = summarize(workshops);
  speechSynthesis.cancel();
  speechSynthesis.speak(new SpeechSynthesisUtterance(`Katalogu ka ${stats.count} punëtori me gjithsej ${stats.hours} orë.`));
});
start();
