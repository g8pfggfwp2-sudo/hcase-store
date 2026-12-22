
const intro = document.getElementById('intro');
const navbar = document.querySelector('.navbar');
const isMainIntro = !!(intro && intro.classList.contains('intro-main'));
let introFinished = false;

function finishIntro() {
  if (introFinished || !document.body.classList.contains('loading')) return;

  introFinished = true;

  if (intro) intro.classList.add('hide');
  document.body.classList.remove('loading');

  setTimeout(() => {
    if (navbar) navbar.classList.add('is-assembled');
  }, isMainIntro ? 350 : 300);
}

window.addEventListener('load', () => {
  setTimeout(finishIntro, isMainIntro ? 3300 : 1200);
}, { once: true });

setTimeout(finishIntro, isMainIntro ? 4500 : 4000);

if (isMainIntro) {
  const percent = document.querySelector('.intro-percent');
  const started = performance.now();
  const duration = 3000;

  function updateIntroProgress(now) {
    if (introFinished) return;

    const progress = Math.min(
      100,
      Math.round(((now - started) / duration) * 100)
    );

    if (percent) {
      percent.textContent = String(progress).padStart(2, '0') + '%';
    }

    if (progress < 100) {
      requestAnimationFrame(updateIntroProgress);
    }
  }

  requestAnimationFrame(updateIntroProgress);
}


const menuToggle=document.getElementById('menuToggle');
const navLinks=document.getElementById('navLinks');
menuToggle.addEventListener('click',()=>{
 const opened=navLinks.classList.toggle('open');
 menuToggle.textContent=opened?'×':'☰';
 menuToggle.setAttribute('aria-expanded',opened);
});
document.querySelectorAll('.nav-links a').forEach(a=>a.addEventListener('click',()=>{
 navLinks.classList.remove('open');menuToggle.textContent='☰';menuToggle.setAttribute('aria-expanded','false');
}));

const root=document.documentElement;
const themeToggle=document.getElementById('themeToggle');
function setTheme(theme){
 const light=theme==='light';root.classList.toggle('light-mode',light);
 themeToggle.textContent=light?'☾':'☀';
 themeToggle.setAttribute('aria-label',light?'Ativar modo escuro':'Ativar modo claro');
 const meta=document.querySelector('meta[name="theme-color"]');
 if(meta)meta.setAttribute('content',light?'#f3f3f3':'#050505');
 try{localStorage.setItem('hcase-theme',theme)}catch(e){}
}
const theme = 'dark';
try {
  localStorage.setItem('hcase-theme', 'dark');
} catch(e) {}
setTheme(theme);
themeToggle.addEventListener('click',()=>setTheme(root.classList.contains('light-mode')?'dark':'light'));


// Navegação interna: mantém um histórico próprio para o botão Voltar funcionar
// mesmo quando a página é aberta diretamente ou o navegador não fornece referrer.
const pageName = location.pathname.split('/').pop() || 'index.html';
const internalPages = ['index.html','produtos.html','anime.html','funko-pops.html','games.html','cubos-magicos.html','sobre.html'];
let pageStack = [];
try {
  pageStack = JSON.parse(sessionStorage.getItem('hcase-page-stack') || '[]');
  if (!Array.isArray(pageStack)) pageStack = [];
} catch (e) { pageStack = []; }
if (pageStack[pageStack.length - 1] !== pageName) {
  pageStack.push(pageName);
  if (pageStack.length > 30) pageStack = pageStack.slice(-30);
  try { sessionStorage.setItem('hcase-page-stack', JSON.stringify(pageStack)); } catch (e) {}
}
const backButton = document.getElementById('backButton');
if (backButton) {
  backButton.addEventListener('click', () => {
    let stack = [];
    try { stack = JSON.parse(sessionStorage.getItem('hcase-page-stack') || '[]'); } catch (e) {}
    if (!Array.isArray(stack)) stack = [];
    if (stack[stack.length - 1] === pageName) stack.pop();
    const previous = stack.pop();
    try { sessionStorage.setItem('hcase-page-stack', JSON.stringify(stack)); } catch (e) {}
    location.href = internalPages.includes(previous) ? previous : 'index.html';
  });
}

const revealItems=document.querySelectorAll('.reveal');
if('IntersectionObserver'in window){
 const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{
  if(entry.isIntersecting){entry.target.classList.add('visible');observer.unobserve(entry.target)}
 }),{threshold:.12});
 revealItems.forEach(el=>observer.observe(el));
}else revealItems.forEach(el=>el.classList.add('visible'));


/* Reflexo localizado: acompanha o ponteiro nos cartões, sem afetar o toque. */
if (matchMedia('(hover:hover) and (pointer:fine)').matches) {
 document.querySelectorAll('.card,.example-card,.funko-item,.about-panel').forEach(card=>{
  card.addEventListener('pointermove',event=>{
   const rect=card.getBoundingClientRect();
   card.style.setProperty('--light-x',((event.clientX-rect.left)/rect.width*100)+'%');
   card.style.setProperty('--light-y',((event.clientY-rect.top)/rect.height*100)+'%');
  },{passive:true});
 });
}

/* HCASE — Sistema de cliques automáticos */
(() => {
  let audioContext;

  function getAudio() {
    if (!audioContext) {
      const Audio = window.AudioContext || window.webkitAudioContext;
      if (!Audio) return null;
      audioContext = new Audio();
    }
    return audioContext;
  }

  async function playClick() {
    const ctx = getAudio();
    if (!ctx) return;

    try {
      if (ctx.state !== 'running') {
        await ctx.resume();
      }

      const now = ctx.currentTime;
      const oscillator = ctx.createOscillator();
      const gain = ctx.createGain();

      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(850, now);
      oscillator.frequency.exponentialRampToValueAtTime(500, now + 0.06);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.12, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.1);

      oscillator.connect(gain);
      gain.connect(ctx.destination);

      oscillator.start(now);
      oscillator.stop(now + 0.11);
    } catch (error) {
      console.warn('HCASE: não foi possível reproduzir o som.', error);
    }
  }

  document.addEventListener('pointerdown', () => {
    const ctx = getAudio();
    if (ctx && ctx.state === 'suspended') ctx.resume();
  }, { once: true });
console.log('HCASE: sistema de som carregado');
  document.addEventListener('click', event => {
    const button = event.target.closest(
      'button:not(:disabled), input[type="button"]:not(:disabled), input[type="submit"]:not(:disabled), a.button, a.btn, a[role="button"]'
    );

    if (button) playClick();
    console.log('HCASE: botão clicado', button);
  });
})();


/* HCASE — Autenticação compartilhada em todas as páginas */
(async function HCASEAuth() {
  const link = document.getElementById('accountNavLink');
  if (!link) return;

  function loadScript(src) {
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = src;
      script.onload = resolve;
      script.onerror = reject;
      document.head.appendChild(script);
    });
  }

  try {
    // Carrega a biblioteca do Supabase, se necessário.
    if (!window.supabase) {
      await loadScript(
        'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2'
      );
    }

    // Carrega a configuração da HCASE, se necessário.
    if (!window.HCASE_SUPABASE_CONFIG) {
      await loadScript('supabase-config.js');
    }

    const config = window.HCASE_SUPABASE_CONFIG;

    if (!config?.url || !config?.anonKey) {
      throw new Error('Configuração do Supabase não encontrada.');
    }

    // Reutiliza o cliente se já existir.
    const client = window.HCASE_AUTH_CLIENT ||
      window.supabase.createClient(config.url, config.anonKey);

    window.HCASE_AUTH_CLIENT = client;

    function updateMenu(session) {
      link.textContent = session ? 'MINHA CONTA' : 'ENTRAR';
      link.href = session ? 'conta.html' : 'auth.html';
    }

    const { data, error } = await client.auth.getSession();

    if (error) throw error;

    updateMenu(data.session);

    client.auth.onAuthStateChange((event, session) => {
      updateMenu(session);
    });

  } catch (error) {
    console.error('[HCASE Auth]', error);
  }
})();
