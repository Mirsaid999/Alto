let lastY = window.scrollY;
const header = document.getElementById('siteHeader');
window.addEventListener('scroll', () => {
  const y = window.scrollY;
  if (y > 140 && y > lastY) header.classList.add('hide');
  else header.classList.remove('hide');
  lastY = y;

  const toTop = document.getElementById('toTop');
  if (y > 600) toTop.classList.add('show'); else toTop.classList.remove('show');
}, {passive:true});

document.getElementById('toTop').addEventListener('click', () => window.scrollTo({top:0, behavior:'smooth'}));


document.getElementById('langBtn').addEventListener('click', function(){
  this.textContent = this.textContent === 'RU / EN' ? 'EN / RU' : 'RU / EN';
});


const io = new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('in'); });
}, {threshold:.12});
document.querySelectorAll('.reveal').forEach(el => io.observe(el));

/* ===== Process step progress on scroll ===== */
const stepsEl = document.getElementById('processSteps');
const line = document.getElementById('processLine');
const steps = stepsEl.querySelectorAll('.step');
const stepIO = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting){
      line.style.width = (stepsEl.offsetWidth - 48) + 'px';
      steps.forEach((s,i)=> setTimeout(()=> s.classList.add('active'), i*220));
    }
  });
}, {threshold:.4});
stepIO.observe(stepsEl);

document.querySelectorAll('.stat-num').forEach(el => {
  const target = parseInt(el.dataset.count, 10);
  const suffix = el.dataset.suffix || '';
  const counterIO = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting){
        let cur = 0;
        const steps = Math.max(target, 1);
        const dur = 1100;
        const stepTime = dur / steps;
        const tick = () => {
          cur += Math.ceil(target/30) || 1;
          if (cur >= target){ el.textContent = target + suffix; }
          else { el.textContent = cur + suffix; requestAnimationFrame(()=>setTimeout(tick, 16)); }
        };
        tick();
        counterIO.disconnect();
      }
    });
  }, {threshold:.5});
  counterIO.observe(el);
});


document.querySelectorAll('.faq-item').forEach(item => {
  const q = item.querySelector('.faq-q');
  const a = item.querySelector('.faq-a');
  if (item.classList.contains('open')) a.style.maxHeight = a.scrollHeight + 'px';
  q.addEventListener('click', () => {
    const isOpen = item.classList.contains('open');
    document.querySelectorAll('.faq-item.open').forEach(o => {
      o.classList.remove('open');
      o.querySelector('.faq-a').style.maxHeight = null;
    });
    if (!isOpen){
      item.classList.add('open');
      a.style.maxHeight = a.scrollHeight + 'px';
    }
  });
});


document.getElementById('playBtn').addEventListener('click', function(){
  this.style.transform = 'scale(.9)';
  setTimeout(()=> this.style.transform = '', 150);
});


/* =========================================================
   INFINITE SEAMLESS MARQUEE HELPER (без остановки на hover)
   ========================================================= */
function buildSeamlessMarquee(container, itemsHtmlArray){
  if (!container) return;

  // 1) Вставляем один базовый набор, чтобы измерить его ширину
  container.innerHTML = itemsHtmlArray.join('');
  const baseWidth = container.scrollWidth;
  const viewportWidth = container.parentElement
    ? container.parentElement.getBoundingClientRect().width
    : window.innerWidth;

  if (baseWidth === 0) return;

  // 2) Сколько раз нужно повторить набор, чтобы суммарная ширина
  //    была минимум в 2.2 раза больше видимой области.
  const neededWidth = viewportWidth * 2.2;
  const repeats = Math.max(2, Math.ceil(neededWidth / baseWidth));

  let html = '';
  for (let r = 0; r < repeats; r++){
    html += itemsHtmlArray.join('');
  }
  container.innerHTML = html;

  // 3) Подгоняем длительность анимации под итоговую ширину,
  //    чтобы скорость (px/sec) была одинаковой при любом числе повторов.
  const totalWidth = container.scrollWidth;
  const pxPerSecond = 46;
  const duration = (totalWidth / 2) / pxPerSecond;
  container.style.animationDuration = duration + 's';
}

function rebuildAllMarquees(){
  const tickerData = [
    {sym:'ETH/RUB', val:'121 865 ₽', coin:'eth'},
    {sym:'USDT/RUB', val:'75 ₽', coin:'usdt'},
    {sym:'USDC/RUB', val:'75 ₽', coin:'usdc'},
    {sym:'BTC/RUB', val:'4 523 715 ₽', coin:'btc'},
  ];
  function coinLetter(c){ return c==='eth' ? 'Ξ' : c==='btc' ? '₿' : c==='usdt' ? '₮' : '$'; }
  const tickerItems = tickerData.map(t => `<div class="ticker-item">
        <div class="coin-badge ${t.coin}">${coinLetter(t.coin)}</div>
        <span class="ticker-sym">${t.sym}</span>
        <span class="ticker-val">${t.val}</span>
        <span class="ticker-up">▲</span>
      </div>`);
  buildSeamlessMarquee(document.getElementById('tickerTrack'), tickerItems);

  const logos = ['HELION','MERIDIAN','AURUM CAPITAL','VERTEX','ATLAS','ORION','ZENITH','NOVA'];
  const logoItems = logos.map(l => `<div class="logo-item">${l}</div>`);
  buildSeamlessMarquee(document.getElementById('logoStrip'), logoItems);
}

rebuildAllMarquees();

// Пересобираем ленты при изменении размера окна (debounce)
let marqueeResizeTimer = null;
window.addEventListener('resize', () => {
  clearTimeout(marqueeResizeTimer);
  marqueeResizeTimer = setTimeout(rebuildAllMarquees, 250);
});

/* =========================================================
   ПРИНУДИТЕЛЬНО ОТКЛЮЧАЕМ ЛЮБУЮ ПАУЗУ АНИМАЦИИ НА HOVER.
   В CSS-файле есть правила вида:
     .ticker-wrap:hover .ticker-track{animation-play-state:paused;}
     .media-section:hover .logo-strip{animation-play-state:paused;}
   Эти правила могли оставлять слайдер "зависшим", если курсор
   просто проходил над секцией (а не только над самой лентой).
   Здесь мы явно и постоянно держим анимацию в состоянии "running",
   независимо от того, что задаёт CSS через :hover.
   ========================================================= */
function forceRunningAlways(el){
  if (!el) return;
  el.style.animationPlayState = 'running';
  el.addEventListener('mouseenter', () => { el.style.animationPlayState = 'running'; });
  el.addEventListener('mouseleave', () => { el.style.animationPlayState = 'running'; });
  if (el.parentElement){
    el.parentElement.addEventListener('mouseenter', () => { el.style.animationPlayState = 'running'; });
    el.parentElement.addEventListener('mouseleave', () => { el.style.animationPlayState = 'running'; });
  }
  // постоянная подстраховка — на случай других CSS-правил, которые могли бы поставить паузу
  setInterval(() => {
    if (el.style.animationPlayState !== 'running') el.style.animationPlayState = 'running';
  }, 500);
}
forceRunningAlways(document.getElementById('tickerTrack'));
forceRunningAlways(document.getElementById('logoStrip'));


const rates = { BTC: 4523715, ETH: 121865, USDT: 74.79, USDC: 74.79 };
const fiatMult = { RUB: 1, USD: 0.0123, EUR: 0.0113, AED: 0.0452 };
const fiatSym = { RUB:'₽', USD:'$', EUR:'€', AED:'AED' };
let currentCoin = 'USDT';
let currentFiat = 'RUB';

function formatNum(n){
  return n.toLocaleString('ru-RU', {maximumFractionDigits: n < 10 ? 2 : 0});
}
function recalc(){
  const raw = document.getElementById('amountFrom').value.replace(/[^\d.,]/g,'').replace(',', '.');
  const amount = parseFloat(raw) || 0;
  const rub = amount * rates[currentCoin];
  const result = rub * fiatMult[currentFiat];
  document.getElementById('amountTo').textContent = formatNum(result);
  const rate = (rates[currentCoin] * fiatMult[currentFiat]);
  document.getElementById('rateLabel').textContent = `1 ${currentCoin} = ${formatNum(rate)} ${currentFiat}`;
}
document.getElementById('amountFrom').addEventListener('input', e => {
  let v = e.target.value.replace(/[^\d]/g, '');
  e.target.value = v ? Number(v).toLocaleString('ru-RU') : '';
  recalc();
});
document.querySelectorAll('#coinPills .coin-pill').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('#coinPills .coin-pill').forEach(b=>b.classList.remove('active'));
    btn.classList.add('active');
    currentCoin = btn.dataset.coin;
    recalc();
  });
});
document.querySelectorAll('#fiatPills .coin-pill').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('#fiatPills .coin-pill').forEach(b=>b.classList.remove('active'));
    btn.classList.add('active');
    currentFiat = btn.dataset.fiat;
    recalc();
  });
});


const swapTabs = document.getElementById('swapTabs');
swapTabs.querySelectorAll('button').forEach(btn => {
  btn.addEventListener('click', () => {
    swapTabs.querySelectorAll('button').forEach(b=>b.classList.remove('active'));
    btn.classList.add('active');
    swapTabs.dataset.mode = btn.dataset.tab;
  });
});


document.getElementById('swapDirBtn').addEventListener('click', function(){
  this.style.transform = 'rotate(180deg)';
  setTimeout(()=> this.style.transform = 'rotate(360deg)', 10);
  setTimeout(()=> { this.style.transition='none'; this.style.transform='rotate(0deg)'; requestAnimationFrame(()=>{ this.style.transition=''; }); }, 320);
});


let seconds = 50;
function tickTimer(){
  seconds--;
  if (seconds < 0) seconds = 50;
  const m = String(Math.floor(seconds/60)).padStart(2,'0');
  const s = String(seconds%60).padStart(2,'0');
  document.getElementById('rateTimer').textContent = `${m}:${s}`;
}
setInterval(tickTimer, 1000);


document.getElementById('swapSubmit').addEventListener('click', () => {
  document.getElementById('contacts').scrollIntoView({behavior:'smooth'});
});

recalc();


document.querySelectorAll('.service-card').forEach(card => {
  card.addEventListener('mousemove', e => {
    const r = card.getBoundingClientRect();
    card.style.setProperty('--mx', ((e.clientX - r.left)/r.width*100) + '%');
    card.style.setProperty('--my', ((e.clientY - r.top)/r.height*100) + '%');
  });
});

const burgerBtn = document.getElementById('burgerBtn');
const mobileMenu = document.getElementById('mobileMenu');
const mobileMenuClose = document.getElementById('mobileMenuClose');

function openMobileMenu() {
  mobileMenu.classList.add('open');
  burgerBtn.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeMobileMenu() {
  mobileMenu.classList.remove('open');
  burgerBtn.classList.remove('open');
  document.body.style.overflow = '';
}

burgerBtn.addEventListener('click', openMobileMenu);
mobileMenuClose.addEventListener('click', closeMobileMenu);

// Закрываем при клике на ссылку
document.querySelectorAll('.mobile-nav-link').forEach(link => {
  link.addEventListener('click', closeMobileMenu);
});

// Закрываем кнопки в меню
document.querySelectorAll('.mobile-menu-actions .btn').forEach(btn => {
  btn.addEventListener('click', closeMobileMenu);
});

// Клик на лого в меню
document.getElementById('mobileMenuLogo').addEventListener('click', closeMobileMenu);