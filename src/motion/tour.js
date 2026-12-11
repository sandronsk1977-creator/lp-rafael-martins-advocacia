import { irPara } from './rolagem.js';

const PASSOS = [
  { alvo: '#inicio', titulo: 'Início', texto: 'Apresentação principal do escritório e acesso rápido ao WhatsApp.' },
  { alvo: '#sobre', titulo: 'Sobre', texto: 'Conheça a forma de atendimento: humana, clara e responsável.' },
  { alvo: '#areas', titulo: 'Áreas de atuação', texto: 'Veja as áreas jurídicas e clique nos cards para abrir os detalhes.' },
  { alvo: '#como-funciona', titulo: 'Como funciona', texto: 'Entenda o passo a passo do atendimento, da análise ao encaminhamento.' },
  { alvo: '#equipe', titulo: 'Quem atende', texto: 'Apresentação do advogado responsável pelo atendimento.' },
  { alvo: '#artigos', titulo: 'Orientações', texto: 'Conteúdos informativos para tirar dúvidas comuns.' },
  { alvo: '#contato', titulo: 'Contato', texto: 'Canais para falar no WhatsApp, ligar ou ver o endereço no mapa.' }
];

let ativo = false;
let indice = 0;
let timer = null;
let ui = null;

function criarBotao() {
  if (document.querySelector('[data-tour-fab]')) return;
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'tour-fab';
  b.setAttribute('data-tour-start', '');
  b.setAttribute('data-tour-fab', '');
  b.setAttribute('aria-label', 'Iniciar tour pelo site');
  b.innerHTML = '<span class="tour-fab__play" aria-hidden="true"><svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor"><path d="M8 5.5v13l11-6.5L8 5.5Z"/></svg></span><span class="tour-fab__txt">Tour</span>';
  document.body.appendChild(b);
}

function criarUI() {
  const el = document.createElement('div');
  el.className = 'tour';
  el.innerHTML = `
    <div class="tour__card" role="status" aria-live="polite">
      <p class="tour__etapa"></p>
      <h3 class="tour__titulo"></h3>
      <p class="tour__texto"></p>
      <div class="tour__acoes">
        <button type="button" class="tour__btn tour__btn--ghost" data-tour-prev>Anterior</button>
        <button type="button" class="tour__btn" data-tour-next>Próximo</button>
        <button type="button" class="tour__btn tour__btn--stop" data-tour-stop>Encerrar tour</button>
      </div>
    </div>`;
  document.body.appendChild(el);
  el.querySelector('[data-tour-stop]').addEventListener('click', parar);
  el.querySelector('[data-tour-next]').addEventListener('click', () => { ir(indice + 1, true); });
  el.querySelector('[data-tour-prev]').addEventListener('click', () => { ir(indice - 1, true); });
  return el;
}

function mostrar() {
  if (!ui) ui = criarUI();
  const p = PASSOS[indice];
  ui.classList.add('ativo');
  ui.querySelector('.tour__etapa').textContent = `Passo ${indice + 1} de ${PASSOS.length}`;
  ui.querySelector('.tour__titulo').textContent = p.titulo;
  ui.querySelector('.tour__texto').textContent = p.texto;
  ui.querySelector('[data-tour-prev]').disabled = indice === 0;
  ui.querySelector('[data-tour-next]').textContent = indice === PASSOS.length - 1 ? 'Concluir' : 'Próximo';
}

function agendar() {
  clearTimeout(timer);
  timer = setTimeout(() => ir(indice + 1, false), 4200);
}

function ir(i, manual) {
  if (!ativo) return;
  if (i < 0) i = 0;
  if (i >= PASSOS.length) { parar(); return; }
  indice = i;
  const passo = PASSOS[indice];
  const alvo = document.querySelector(passo.alvo);
  if (alvo) {
    try { irPara(alvo); } catch { alvo.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
  }
  mostrar();
  agendar();
}

function iniciar() {
  if (ativo) { parar(); }
  ativo = true;
  document.documentElement.classList.add('tour-ativo');
  ir(0, false);
}

function parar() {
  ativo = false;
  clearTimeout(timer);
  timer = null;
  document.documentElement.classList.remove('tour-ativo');
  if (ui) ui.classList.remove('ativo');
}

export function tour() {
  criarBotao();
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-tour-start]');
    if (!btn) return;
    e.preventDefault();
    const menu = document.getElementById('menu');
    if (menu && menu.open) menu.close();
    iniciar();
  });
}
