
const intro=document.getElementById('intro');
const navbar=document.querySelector('.navbar');
const isMainIntro=!!(intro && intro.classList.contains('intro-main'));
let introFinished=false;
function finishIntro(){
 if(introFinished || !document.body.classList.contains('loading'))return;
 introFinished=true;
 if(intro)intro.classList.add('hide');
 document.body.classList.remove('loading');
 setTimeout(()=>navbar && navbar.classList.add('is-assembled'),isMainIntro?450:350);
}
window.addEventListener('load',()=>setTimeout(finishIntro,isMainIntro?5900:1550),{once:true});
setTimeout(finishIntro,isMainIntro?8500:4000);
if(isMainIntro){
 const percent=document.querySelector('.intro-percent');
 const started=performance.now();
 const duration=5600;
 function updateIntroProgress(now){
  if(introFinished)return;
  const progress=Math.min(100,Math.round(((now-started)/duration)*100));
  if(percent)percent.textContent=String(progress).padStart(2,'0')+'%';
  if(progress<100)requestAnimationFrame(updateIntroProgress);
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
let theme='dark';
try{
 if(localStorage.getItem('hcase-theme-default-v2')!=='1'){
  localStorage.removeItem('hcase-theme');
  localStorage.setItem('hcase-theme-default-v2','1');
 }
 const saved=localStorage.getItem('hcase-theme');
 if(saved==='light'||saved==='dark')theme=saved;
}catch(e){}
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
