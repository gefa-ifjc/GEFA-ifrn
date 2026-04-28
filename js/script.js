// ===== GUARD: require user identification =====
(function () {
  const user = localStorage.getItem('gefaUsuario');
  if (!user) {
    window.location.href = 'entrada.html';
    return;
  }
  try {
    const d = JSON.parse(user);
    if (!d.nome || !d.curso) {
      window.location.href = 'entrada.html';
    }
  } catch {
    window.location.href = 'entrada.html';
  }
})();

// ===== USER WELCOME =====
function initUser() {
  const raw = localStorage.getItem('gefaUsuario');
  if (!raw) return;
  const { nome, curso } = JSON.parse(raw);
  document.getElementById('welcomeName').textContent = nome;
  document.getElementById('welcomeCurso').textContent = curso;
  document.getElementById('welcomeBar').classList.add('show');
  document.getElementById('mainContent').style.paddingTop = '102px';
}

function sairUsuario() {
  localStorage.removeItem('gefaUsuario');
  window.location.href = 'entrada.html';
}

// ===== NAVIGATION =====
let currentSection = 'home';

function navTo(section, linkEl) {
  document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
  const target = document.getElementById('sec-' + section);
  if (target) {
    target.classList.add('active');
    currentSection = section;
  }

  document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
  if (linkEl) {
    linkEl.classList.add('active');
  } else {
    document.querySelectorAll('.nav-link').forEach(l => {
      if (l.textContent.toLowerCase().includes(section.slice(0, 4).toLowerCase())) {
        l.classList.add('active');
      }
    });
  }

  closeMenu();
  window.scrollTo({ top: 0, behavior: 'smooth' });
  renderSection(section);
}

function renderSection(section) {
  switch (section) {
    case 'home': renderHome(); break;
    case 'relatorios': renderRelatorios(); break;
    case 'financeiro': renderFinanceiro(); break;
    case 'calendario': renderCalendario(); break;
    case 'propostas': renderPropostas(); break;
  }
}

// ===== HAMBURGER MENU =====
function toggleMenu() {
  const menu = document.getElementById('navMenu');
  const btn = document.getElementById('hamburger');
  menu.classList.toggle('open');
  btn.classList.toggle('open');
}

function closeMenu() {
  document.getElementById('navMenu').classList.remove('open');
  document.getElementById('hamburger').classList.remove('open');
}

document.addEventListener('click', function (e) {
  const nav = document.getElementById('navMenu');
  const ham = document.getElementById('hamburger');
  if (nav && ham && !nav.contains(e.target) && !ham.contains(e.target)) {
    nav.classList.remove('open');
    ham.classList.remove('open');
  }
});

// ===== DATA HELPERS =====
function getData(key) {
  try {
    return JSON.parse(localStorage.getItem(key)) || [];
  } catch {
    return [];
  }
}

function setData(key, data) {
  localStorage.setItem(key, JSON.stringify(data));
}

function formatBRL(value) {
  return 'R$ ' + Number(value).toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

function formatDate(dateStr) {
  if (!dateStr) return '';
  const [year, month, day] = dateStr.split('-');
  return `${day}/${month}/${year}`;
}

function getMonthName(dateStr) {
  if (!dateStr) return '';
  const months = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
  const [, month] = dateStr.split('-');
  return months[parseInt(month) - 1] || '';
}

// ===== RENDER HOME =====
function renderHome() {
  const relatorios = getData('relatorios');
  const eventos = getData('eventos');
  const propostas = getData('propostas');
  const concluidas = propostas.filter(p => p.status === 'Concluído').length;

  document.getElementById('statRelatorios').textContent = relatorios.length;
  document.getElementById('statEventos').textContent = eventos.length;
  document.getElementById('statPropostas').textContent = propostas.length;
  document.getElementById('statConcluidas').textContent = concluidas;

  const container = document.getElementById('homeCards');
  if (!relatorios.length) {
    container.innerHTML = `<div class="empty-state"><div class="empty-icon">📋</div><p>Nenhum relatório publicado ainda.</p></div>`;
    return;
  }
  const latest = relatorios.slice(-6).reverse();
  container.innerHTML = latest.map(r => `
    <div class="card">
      <div class="card-icon">📄</div>
      <h3>${escHtml(r.titulo)}</h3>
      <p>${escHtml(r.descricao || 'Sem descrição.')}</p>
      ${r.data ? `<span class="card-date">${formatDate(r.data)}</span>` : ''}
    </div>
  `).join('');
}

// ===== RENDER RELATÓRIOS =====
function renderRelatorios() {
  const relatorios = getData('relatorios');
  const grid = document.getElementById('relatoriosGrid');
  if (!relatorios.length) {
    grid.innerHTML = `<div class="empty-state"><div class="empty-icon">📄</div><p>Nenhum relatório disponível.</p></div>`;
    return;
  }
  grid.innerHTML = relatorios.slice().reverse().map(r => `
    <div class="card">
      <div class="card-icon">📄</div>
      <h3>${escHtml(r.titulo)}</h3>
      <p>${escHtml(r.descricao || 'Sem descrição.')}</p>
      ${r.data ? `<span class="card-date">${formatDate(r.data)}</span>` : ''}
    </div>
  `).join('');
}

// ===== RENDER FINANCEIRO =====
function renderFinanceiro() {
  const itens = getData('financeiro');
  const receita = itens.filter(i => i.tipo === 'receita').reduce((s, i) => s + Number(i.valor), 0);
  const despesa = itens.filter(i => i.tipo === 'despesa').reduce((s, i) => s + Number(i.valor), 0);
  const saldo = receita - despesa;

  document.getElementById('totalReceita').textContent = formatBRL(receita);
  document.getElementById('totalDespesa').textContent = formatBRL(despesa);
  document.getElementById('totalSaldo').textContent = formatBRL(saldo);

  const lista = document.getElementById('transacoesLista');
  if (!itens.length) {
    lista.innerHTML = `<div class="empty-state"><div class="empty-icon">💳</div><p>Nenhuma transação registrada.</p></div>`;
    return;
  }
  lista.innerHTML = itens.slice().reverse().map(i => `
    <div class="transaction-item">
      <div class="transaction-info">
        <span class="transaction-dot ${i.tipo}"></span>
        <div>
          <div class="transaction-desc">${escHtml(i.descricao)}</div>
          ${i.data ? `<div class="transaction-date">${formatDate(i.data)}</div>` : ''}
        </div>
      </div>
      <span class="transaction-value ${i.tipo}">${i.tipo === 'receita' ? '+' : '-'} ${formatBRL(i.valor)}</span>
    </div>
  `).join('');
}

// ===== RENDER CALENDÁRIO =====
function renderCalendario() {
  const eventos = getData('eventos');
  const lista = document.getElementById('eventosList');
  if (!eventos.length) {
    lista.innerHTML = `<div class="empty-state"><div class="empty-icon">📅</div><p>Nenhum evento agendado.</p></div>`;
    return;
  }
  const sorted = eventos.slice().sort((a, b) => (a.data || '').localeCompare(b.data || ''));
  lista.innerHTML = sorted.map(ev => {
    const day = ev.data ? ev.data.split('-')[2] : '--';
    const month = getMonthName(ev.data);
    return `
      <div class="event-item">
        <div class="event-date-badge">
          <div class="event-date-day">${day}</div>
          <div class="event-date-month">${month}</div>
        </div>
        <div class="event-info">
          <h4>${escHtml(ev.titulo)}</h4>
          <p>${escHtml(ev.descricao || 'Sem descrição.')}</p>
        </div>
      </div>
    `;
  }).join('');
}

// ===== RENDER PROPOSTAS =====
let filtroAtual = 'todos';

function filtrarPropostas(btn) {
  document.querySelectorAll('.filtro-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  filtroAtual = btn.dataset.filtro;
  renderPropostas();
}

function renderPropostas() {
  const propostas = getData('propostas');
  const grid = document.getElementById('propostasGrid');
  const filtered = filtroAtual === 'todos' ? propostas : propostas.filter(p => p.status === filtroAtual);

  if (!filtered.length) {
    grid.innerHTML = `<div class="empty-state"><div class="empty-icon">🚧</div><p>Nenhuma proposta encontrada.</p></div>`;
    return;
  }

  const statusClass = { 'Planejado': 'planejado', 'Em andamento': 'andamento', 'Concluído': 'concluido' };
  grid.innerHTML = filtered.slice().reverse().map(p => `
    <div class="proposta-card ${statusClass[p.status] || ''}">
      <span class="status-badge ${statusClass[p.status] || ''}">${escHtml(p.status)}</span>
      <h4>${escHtml(p.titulo)}</h4>
      <p>${escHtml(p.descricao || 'Sem descrição.')}</p>
    </div>
  `).join('');
}

// ===== UTILS =====
function escHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// ===== FOOTER YEAR =====
document.getElementById('anoFooter').textContent = new Date().getFullYear();

// ===== INIT =====
initUser();
renderHome();
