'use strict';

// ====== À PERSONNALISER ======
const CONFIG = { githubUser: 'Yashly-coder', email: 'youbiashly@gmail.com' };

const projects = [
  { title: 'Assurance La Colombe', desc: "Site vitrine d'une compagnie d'assurance à Douala : 7 catégories de garanties, devis via WhatsApp, FAQ.", tags: ['Site web', 'WhatsApp', 'Vercel'], link: 'https://assurance-la-colombe.vercel.app/', label: 'Voir le site', grad: 'linear-gradient(135deg,#9e1b22,#3a0b24)', initial: 'La Colombe' },
  { title: 'Todo', desc: "Application de tâches qui recrée les fonctions d'un Google Todo.", tags: ['HTML', 'CSS'], link: 'https://github.com/Yashly-coder/Todo', label: 'Voir le code', grad: 'linear-gradient(135deg,#5b3bd1,#241049)', initial: 'Todo' },
  { title: 'Portfolio', desc: 'Mon portfolio personnel, responsive, en HTML, CSS et JavaScript sans framework.', tags: ['HTML', 'CSS', 'JavaScript'], link: 'https://ashly-portfolio-alpha.vercel.app', label: 'Voir le site', grad: 'linear-gradient(135deg,#c0399a,#3b1457)', initial: 'Portfolio' },
];

const skills = [
  { name: 'HTML5 / CSS3', level: 75, state: 'acquis' },
  { name: 'Python', level: 60, state: 'acquis' },
  { name: 'MySQL', level: 55, state: 'acquis' },
  { name: 'Git / GitHub', level: 55, state: 'acquis' },
  { name: 'JavaScript ES6+', level: 40, state: 'cours' },
  { name: 'Angular / TypeScript', level: 20, state: 'cours' },
  { name: 'FastAPI', level: 15, state: 'cours' },
  { name: 'Java / Spring Boot', level: 10, state: 'cours' },
];

const steps = [
  ['Comprendre', 'Lire le besoin et les consignes.'],
  ['Concevoir', 'Faire la maquette et le plan.'],
  ['Coder', 'Écrire le code, avec des commits réguliers.'],
  ['Tester', 'Vérifier sur mobile et ordinateur.'],
  ['Publier', 'Mettre en ligne sur GitHub et Vercel.'],
];
// =============================

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

$('#year').textContent = new Date().getFullYear();

// Menu mobile
const nav = $('#nav'), btn = $('#menuBtn');
btn.addEventListener('click', () => btn.setAttribute('aria-expanded', nav.classList.toggle('open')));
nav.addEventListener('click', e => { if (e.target.tagName === 'A') { nav.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); } });

// Projets
$('#projects').innerHTML = projects.map(p => `
  <article class="card">
    <div class="thumb" style="background:${p.grad}">${p.initial}</div>
    <div class="card-body">
      <h3>${p.title}</h3>
      <p>${p.desc}</p>
      <div class="tags">${p.tags.map(t => `<span>${t}</span>`).join('')}</div>
      <a href="${p.link}" target="_blank" rel="noopener">${p.label} →</a>
    </div>
  </article>`).join('');

// Compétences avec filtre
const renderSkills = (f = 'all') => {
  $('#skills').innerHTML = skills.filter(s => f === 'all' || s.state === f).map(s => `
    <li><strong>${s.name}</strong><small>${s.state === 'acquis' ? 'Acquise' : 'En apprentissage'}</small>
    <div class="bar" role="img" aria-label="Niveau ${s.level} sur 100"><i style="width:${s.level}%"></i></div></li>`).join('');
};
$$('.chip').forEach(c => c.addEventListener('click', () => {
  $$('.chip').forEach(x => x.classList.remove('on'));
  c.classList.add('on');
  renderSkills(c.dataset.f);
}));
renderSkills();

// Méthode
$('#steps').innerHTML = steps.map(([t, d]) => `<li><strong>${t}</strong><span>${d}</span></li>`).join('');

// Dépôts GitHub (Fetch API + async/await)
const loadRepos = async () => {
  const status = $('#repoStatus');
  try {
    const res = await fetch(`https://api.github.com/users/${CONFIG.githubUser}/repos?sort=updated&per_page=6`);
    if (!res.ok) throw new Error(res.status);
    const repos = await res.json();
    if (!repos.length) { status.textContent = 'Aucun dépôt public pour le moment.'; return; }
    status.textContent = '';
    $('#repoCount').textContent = `${repos.length} dépôt(s) public(s)`;
    $('#repos').innerHTML = repos.map(r => `
      <article class="glass-card">
        <h3>${r.name}</h3>
        <p class="muted">${r.description ?? 'Pas de description.'}</p>
        <p class="tags">${r.language ? `<span>${r.language}</span>` : ''}</p>
        <a href="${r.html_url}" target="_blank" rel="noopener">Voir sur GitHub →</a>
      </article>`).join('');
  } catch {
    status.innerHTML = `Impossible de charger les dépôts. Consulte directement <a href="https://github.com/${CONFIG.githubUser}" target="_blank" rel="noopener">mon GitHub</a>.`;
  }
};
loadRepos();

// Graphique de contributions GitHub (Fetch API), même présentation que sur GitHub
const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const MONTHS_SHORT = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const ordinal = n => n + ((n % 100 >= 11 && n % 100 <= 13) ? 'th' : ({ 1: 'st', 2: 'nd', 3: 'rd' }[n % 10] || 'th'));
const tipText = d => {
  const dt = new Date(d.date + 'T00:00:00');
  const when = `${MONTHS[dt.getMonth()]} ${ordinal(dt.getDate())}`;
  return d.count === 0 ? `No contributions on ${when}.` : `${d.count} contribution${d.count > 1 ? 's' : ''} on ${when}.`;
};

const loadGraph = async () => {
  const status = $('#graphStatus');
  try {
    const res = await fetch(`https://github-contributions-api.jogruber.de/v4/${CONFIG.githubUser}?y=last`);
    if (!res.ok) throw new Error(res.status);
    const days = (await res.json()).contributions;
    const pad = new Date(days[0].date + 'T00:00:00').getDay(); // la 1re colonne commence le dimanche
    const cells = Array.from({ length: pad }, () => '<i style="visibility:hidden"></i>');
    days.forEach((d, k) => cells.push(`<i class="l${d.level}" data-k="${k}"></i>`));
    $('#graph').innerHTML = cells.join('');

    // Mois : une étiquette à chaque changement de mois, espacée d'au moins 3 semaines
    const weeks = Math.ceil((days.length + pad) / 7);
    let last = -1, lastCol = -10, labels = '';
    for (let w = 0; w < weeks; w++) {
      const d = days[Math.max(0, w * 7 - pad)];
      const m = new Date(d.date + 'T00:00:00').getMonth();
      if (m !== last && w - lastCol >= 3) { labels += `<span style="grid-column:${w + 1}">${MONTHS_SHORT[m]}</span>`; lastCol = w; }
      last = m;
    }
    $('#months').innerHTML = labels;
    $('#months').style.gridTemplateColumns = `repeat(${weeks},12px)`;

    $('#graphTotal').textContent = `${days.reduce((s, d) => s + d.count, 0)} contribution(s) sur la dernière année`;
    status.textContent = '';
    const wrap = $('#graphWrap');
    wrap.scrollLeft = wrap.scrollWidth; // comme GitHub : on voit les semaines récentes

    // Info-bulle
    const tip = $('#ghTip');
    const show = e => {
      const c = e.target.closest('i[data-k]');
      if (!c) { tip.hidden = true; return; }
      const r = c.getBoundingClientRect();
      tip.textContent = tipText(days[c.dataset.k]);
      tip.style.left = `${r.left + r.width / 2}px`;
      tip.style.top = `${r.top - 8}px`;
      tip.hidden = false;
    };
    const g = $('#graph');
    g.addEventListener('mouseover', show);
    g.addEventListener('click', show);
    g.addEventListener('mouseleave', () => { tip.hidden = true; });
    wrap.addEventListener('scroll', () => { tip.hidden = true; });
  } catch {
    status.innerHTML = `Graphique indisponible. Voir <a href="https://github.com/${CONFIG.githubUser}" target="_blank" rel="noopener">mon profil GitHub</a>.`;
  }
};
loadGraph();

// Formulaire : validation puis ouverture du client mail
const form = $('#contactForm');
const rules = {
  nom: v => v.trim().length >= 2 || 'Entre ton nom.',
  email: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) || 'Email invalide.',
  message: v => v.trim().length >= 10 || 'Écris au moins 10 caractères.',
};
form.addEventListener('submit', e => {
  e.preventDefault();
  let ok = true;
  Object.entries(rules).forEach(([n, check]) => {
    const f = form.elements[n], r = check(f.value);
    f.classList.toggle('bad', r !== true);
    $(`.err[data-for="${n}"]`).textContent = r === true ? '' : r;
    if (r !== true) ok = false;
  });
  const st = $('#formStatus');
  if (!ok) { st.textContent = ''; return; }
  const { nom, email, message } = form.elements;
  const body = encodeURIComponent(`${message.value}\n\n— ${nom.value} (${email.value})`);
  window.location.href = `mailto:${CONFIG.email}?subject=${encodeURIComponent('Contact via portfolio')}&body=${body}`;
  st.textContent = 'Ton application mail va s’ouvrir avec le message prêt.';
  form.reset();
});
