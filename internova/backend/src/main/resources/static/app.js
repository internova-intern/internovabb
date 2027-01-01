const API = location.port === '5500' ? 'http://localhost:8080/api' : '/api';
const view = document.getElementById('view');
let jobs = [], query = '', category = 'All', back = '#home';
const user = () => JSON.parse(sessionStorage.getItem('user'));
const auth = () => ({Authorization: user()?.token || ''});

const sample = [
 ['Frontend Developer Intern','PixelWave Technologies','Software','Internship','Remote'],
 ['Graduate Software Engineer','Northstar Digital','Software','Full-time','Hybrid'],
 ['Java Backend Intern','CodeHarbor Labs','Software','Internship','On-site'],
 ['UI/UX Design Intern','DesignPath','Design','Internship','Remote']
].map(([title,company,category,type,location],i)=>({id:i+1,title,company,category,type,location,description:'Sample listing.'}));

// Escape text before putting it into HTML
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const tags = j => [j.category,j.type,j.location].map(t=>`<span class="tag">${esc(t)}</span>`).join('');
const card = j => `<div class="col-md-6 col-xl-4"><div class="box">${tags(j)}
  <h3 class="h5 mt-2">${esc(j.title)}</h3><p class="muted">${esc(j.company)}</p>
  <a href="#job/${j.id}">View details</a></div></div>`;

function home() {
  view.innerHTML = `<section class="hero"><p>✦ Your next step starts here</p>
  <h1>Find opportunities.<span>Build your future.</span></h1>
  <p>Discover internships and jobs, then apply in a few minutes.</p>
  <a class="btn btn-light fw-bold mt-2" href="#jobs">Explore opportunities</a>
  <div class="float"><b>You're on your way!</b><br><small class="muted">One opportunity at a time.</small><div></div></div></section>
  <h2 class="h4 my-4">Latest openings</h2><div class="row g-3">${jobs.slice(0,3).map(card).join('')}</div>`;
}

function list() {
  view.innerHTML = `<h2>Available jobs</h2>
  <input id="search" class="form-control my-3" placeholder="Search by title, company or location" value="${esc(query)}">
  <div id="filters" class="mb-3"></div><div id="results" class="row g-3"></div>`;
  const draw = () => {
    filters.innerHTML = ['All', ...new Set(jobs.map(j=>j.category))].map(c =>
      `<button class="btn btn-sm me-2 ${c===category?'btn-primary':'btn-outline-secondary'}" data-c="${esc(c)}">${esc(c)}</button>`).join('');
    const found = jobs.filter(j => (category==='All' || j.category===category) &&
      `${j.title} ${j.company} ${j.location}`.toLowerCase().includes(query.toLowerCase()));
    results.innerHTML = found.map(card).join('') || '<p class="muted">No jobs match. Try another word or choose All.</p>';
  };
  const filters = document.getElementById('filters'), results = document.getElementById('results');
  document.getElementById('search').oninput = e => { query = e.target.value; draw(); };
  filters.onclick = e => { if (e.target.dataset.c) { category = e.target.dataset.c; draw(); } };
  draw();
}

function detail(id) {
  const j = jobs.find(x => x.id == id);
  if (!j) return view.innerHTML = '<p>Job not found. <a href="#jobs">See all jobs</a></p>';
  const field = (name,label,type='text') => `<label class="form-label w-100">${label}<input class="form-control" name="${name}" type="${type}" required></label>`;
  view.innerHTML = `<a href="#jobs">Back to jobs</a><div class="row g-3 mt-1">
  <div class="col-lg-7"><div class="box">${tags(j)}<h2>${esc(j.title)}</h2><p class="muted">${esc(j.company)}</p><p>${esc(j.description)}</p></div></div>
  <div class="col-lg-5"><form class="box" id="apply"><h3 class="h5">Apply for this job</h3>
  ${field('name','Full name')}${field('email','Email','email')}${field('phone','Phone','tel')}${field('resumeLink','Resume link (Google Drive etc.)','url')}
  <label class="form-label w-100">Why should we hire you?<textarea class="form-control" name="coverNote" maxlength="1000"></textarea></label>
  <button class="btn btn-primary w-100">Send application</button><p id="msg" class="mt-2" role="status"></p></form></div></div>`;
  const form = document.getElementById('apply');
  if (!user()) return form.innerHTML = '<h3 class="h5">Apply for this job</h3><p>Log in to send your application.</p><a class="btn btn-primary" href="#login">Log in</a>';
  form.elements.name.value = user().name;
  form.elements.email.value = user().email;
  form.elements.email.readOnly = true;
  form.onsubmit = async e => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(form)), msg = document.getElementById('msg');
    try {
      const r = await fetch(`${API}/applications?jobId=${j.id}`, {method:'POST', headers:{'Content-Type':'application/json', ...auth()}, body:JSON.stringify(data)});
      if (r.status === 409) return msg.textContent = 'You have already applied for this job.';
      if (r.status === 401) return logout();
      if (!r.ok) throw new Error();
      form.reset(); msg.textContent = 'Application sent. Check My applications.';
    } catch { msg.textContent = 'Could not send. Check your details and that the server is running.'; }
  };
}

async function applications() {
  if (!user()) return location.hash = '#login';
  view.innerHTML = '<h2>My applications</h2><div id="apps">Loading...</div>';
  const out = document.getElementById('apps');
  try {
    const r = await fetch(`${API}/applications`, {headers: auth()});
    if (r.status === 401) return logout();
    if (!r.ok) throw new Error();
    out.innerHTML = (await r.json()).map(a => `<div class="box mb-3"><h3 class="h5">${esc(a.job.title)}</h3>
      <p class="muted">${esc(a.job.company)}</p><span class="tag">${esc(a.status)}</span>
      <small>${esc(a.name)}, ${esc(a.phone)}, applied ${esc(a.appliedOn)}</small></div>`).join('') || '<p>No applications yet. <a href="#jobs">Find a job</a></p>';
  } catch { out.textContent = 'Could not load. Start the server and try again.'; }
}

function login(signup = false) {
  const input = (name, label, type, extra='') => `<label class="form-label w-100">${label}<input class="form-control" name="${name}" type="${type}" ${extra} required></label>`;
  view.innerHTML = `<form class="box mx-auto" style="max-width:420px;height:auto" id="auth">
    <h2>${signup ? 'Create account' : 'Log in'}</h2>${signup ? input('name','Full name','text') : ''}
    ${input('email','Email','email')}${input('password','Password (8 characters or more)','password','minlength="8" maxlength="64"')}
    <button class="btn btn-primary w-100">${signup ? 'Create account' : 'Log in'}</button>
    <button type="button" class="btn btn-link w-100" id="swap">${signup ? 'I already have an account' : 'New here? Create an account'}</button>
    <p id="msg" role="status"></p></form>`;
  document.getElementById('swap').onclick = () => login(!signup);
  document.getElementById('auth').onsubmit = async e => {
    e.preventDefault();
    const msg = document.getElementById('msg');
    try {
      const r = await fetch(`${API}/auth/${signup ? 'register' : 'login'}`, {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(Object.fromEntries(new FormData(e.target)))});
      if (r.status === 409) return msg.textContent = 'This email already has an account. Log in instead.';
      if (r.status === 401) return msg.textContent = 'Wrong email or password.';
      if (!r.ok) throw new Error();
      sessionStorage.setItem('user', JSON.stringify(await r.json()));
      location.hash = back;
    } catch { msg.textContent = 'Could not continue. Check your details and that the server is running.'; }
  };
}

function logout() {
  sessionStorage.removeItem('user');
  back = '#home';
  location.hash = '#login';
  route();
}

function route() {
  const [page, id] = (location.hash.slice(1) || 'home').split('/');
  if (page !== 'login') back = location.hash || '#home';
  document.getElementById('authLink').textContent = user() ? '⎋ Log out' : '⎆ Log in';
  ({home, jobs:list, job:()=>detail(id), applications, login:()=>login()}[page] || home)();
  document.querySelectorAll('nav a').forEach(a => a.classList.toggle('active', a.hash === '#'+page));
}

document.getElementById('authLink').onclick = e => { if (user()) { e.preventDefault(); logout(); } };

fetch(`${API}/jobs`).then(r => { if (!r.ok) throw new Error(); return r.json(); })
  .catch(() => { document.getElementById('notice').classList.remove('d-none'); return sample; })
  .then(data => { jobs = data; window.onhashchange = route; route(); });
