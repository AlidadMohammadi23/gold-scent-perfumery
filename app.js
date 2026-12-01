const $ = (selector, parent = document) => parent.querySelector(selector);
const $$ = (selector, parent = document) => [...parent.querySelectorAll(selector)];

const cart = [];
const bagCount = $('.bag-count');
const drawer = $('.cart-drawer');
const screen = $('.screen');
const cartItems = $('.cart-items');
const cartTotal = $('.cart-total');
const toast = $('.toast');
const toFa = value => String(value).replace(/,/g, '٬').replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[d]);
const fromFa = value => Number(String(value).replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[٬,]/g, ''));

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  window.setTimeout(() => toast.classList.remove('show'), 2500);
}
function openCart() {
  drawer.classList.add('open');
  drawer.setAttribute('aria-hidden', 'false');
  screen.classList.add('show');
}
function closeCart() {
  drawer.classList.remove('open');
  drawer.setAttribute('aria-hidden', 'true');
  screen.classList.remove('show');
}
function renderCart() {
  const count = cart.reduce((total, item) => total + item.quantity, 0);
  bagCount.textContent = count ? toFa(count) : '';
  if (!cart.length) {
    cartItems.innerHTML = '<p class="empty-cart">سبد شما هنوز خالی است.</p>';
    cartTotal.textContent = '۰ افغانی';
    return;
  }
  cartItems.innerHTML = cart.map((item, index) => `<article class="cart-item"><div class="cart-thumb"></div><div><h3 class="cart-name">${item.name}</h3><p class="cart-price">${item.price} افغانی × ${toFa(item.quantity)}</p></div><button class="remove-item" type="button" data-index="${index}">حذف</button></article>`).join('');
  const total = cart.reduce((sum, item) => sum + item.rawPrice * item.quantity, 0);
  cartTotal.textContent = `${toFa(total.toLocaleString('en-US'))} افغانی`;
  $$('.remove-item').forEach(button => button.addEventListener('click', () => {
    cart.splice(Number(button.dataset.index), 1);
    renderCart();
  }));
}
$$('.add-to-bag').forEach(button => button.addEventListener('click', () => {
  const existing = cart.find(item => item.name === button.dataset.product);
  if (existing) existing.quantity += 1;
  else cart.push({ name: button.dataset.product, price: button.dataset.price, rawPrice: fromFa(button.dataset.price), quantity: 1 });
  renderCart();
  openCart();
  showToast('به سبد شما اضافه شد.');
}));
$('.bag-trigger').addEventListener('click', openCart);
$('.drawer-close').addEventListener('click', closeCart);
screen.addEventListener('click', closeCart);
$('.checkout-button').addEventListener('click', () => showToast(cart.length ? 'درگاه پرداخت به‌زودی فعال می‌شود.' : 'ابتدا یک عطر به سبدتان اضافه کنید.'));

const searchDialog = $('.search-dialog');
$('.search-trigger').addEventListener('click', () => searchDialog.showModal());
$('.search-dialog form').addEventListener('submit', event => {
  event.preventDefault();
  const input = $('#search-input').value.trim();
  searchDialog.close();
  if (input) showToast(`جست‌وجوی «${input}» در نسخه‌ی فروشگاه انجام می‌شود.`);
});

const menuButton = $('.menu-trigger');
const menuPanel = $('.menu-panel');
menuButton.addEventListener('click', () => {
  const expanded = menuButton.getAttribute('aria-expanded') === 'true';
  menuButton.setAttribute('aria-expanded', String(!expanded));
  menuPanel.classList.toggle('open', !expanded);
  menuPanel.setAttribute('aria-hidden', String(expanded));
});
$$('.menu-panel a').forEach(link => link.addEventListener('click', () => {
  menuPanel.classList.remove('open');
  menuButton.setAttribute('aria-expanded', 'false');
}));

const moods = {
  light: ['سپیده', 'نرولی · چای سفید · مشک'],
  warm: ['سایه', 'زعفران · رز دمشقی · صندل'],
  green: ['موج', 'انجیر · مریم‌گلی · سرو'],
  soft: ['خاموش', 'ایریس · عنبر · تونکا']
};
$$('.mood-choice').forEach(button => button.addEventListener('click', () => {
  $$('.mood-choice').forEach(choice => choice.classList.remove('active'));
  button.classList.add('active');
  const [name, notes] = moods[button.dataset.mood];
  $('.mood-result h3').textContent = name;
  $('.mood-result span').textContent = notes;
}));

$('#newsletter').addEventListener('submit', event => {
  event.preventDefault();
  $('.form-message').textContent = 'سپاس؛ شما به فهرست نوا اضافه شدید.';
  event.currentTarget.reset();
});

renderCart();

// Hero scene: mouse parallax, scroll depth, and lightweight canvas particles.
const hero = $('.hero');
const particleCanvas = $('#hero-particles');
if (hero && particleCanvas) {
  const context = particleCanvas.getContext('2d');
  const particles = Array.from({ length: 38 }, () => ({
    x: Math.random(), y: Math.random(), z: .25 + Math.random() * .9,
    speed: .00005 + Math.random() * .0002, size: 1 + Math.random() * 1.8
  }));
  let canvasWidth = 0;
  let canvasHeight = 0;
  let sceneFrame;

  const resizeScene = () => {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvasWidth = particleCanvas.clientWidth;
    canvasHeight = particleCanvas.clientHeight;
    particleCanvas.width = canvasWidth * ratio;
    particleCanvas.height = canvasHeight * ratio;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
  };
  const drawParticles = time => {
    context.clearRect(0, 0, canvasWidth, canvasHeight);
    particles.forEach(particle => {
      particle.y -= particle.speed * (1 + particle.z);
      if (particle.y < -.04) { particle.y = 1.04; particle.x = Math.random(); }
      const shimmer = .38 + Math.sin(time * .0014 + particle.x * 12) * .2;
      context.beginPath();
      context.fillStyle = `rgba(255, ${190 + Math.round(particle.z * 45)}, 110, ${shimmer})`;
      context.arc(particle.x * canvasWidth, particle.y * canvasHeight, particle.size * particle.z, 0, Math.PI * 2);
      context.fill();
    });
    sceneFrame = requestAnimationFrame(drawParticles);
  };
  hero.addEventListener('pointermove', event => {
    const box = hero.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width - .5;
    const y = (event.clientY - box.top) / box.height - .5;
    hero.style.setProperty('--scene-x', `${x * -38}px`);
    hero.style.setProperty('--scene-y', `${y * 24}px`);
    hero.style.setProperty('--scene-rotate-y', `${x * -15}deg`);
    hero.style.setProperty('--scene-rotate-x', `${y * -7}deg`);
  });
  hero.addEventListener('pointerleave', () => {
    hero.style.setProperty('--scene-x', '0px');
    hero.style.setProperty('--scene-y', '0px');
    hero.style.setProperty('--scene-rotate-y', '0deg');
    hero.style.setProperty('--scene-rotate-x', '0deg');
  });
  window.addEventListener('scroll', () => {
    const box = hero.getBoundingClientRect();
    const progress = Math.max(0, Math.min(1, -box.top / box.height));
    hero.style.setProperty('--scene-lift', `${-progress * 95}px`);
  }, { passive: true });
  window.addEventListener('resize', resizeScene);
  resizeScene();
  sceneFrame = requestAnimationFrame(drawParticles);
}

// A pinned product sequence: the bottle rotates as the visitor moves through its scent notes.
const scrollReveal = $('.scroll-reveal');
const scrollBottle = $('.scroll-bottle');
if (scrollReveal && scrollBottle && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const orbitA = $('.ring-a', scrollReveal);
  const orbitB = $('.ring-b', scrollReveal);
  const revealNotes = $$('.scroll-note', scrollReveal);
  const storySteps = $$('[data-scroll-step]', scrollReveal);
  const progressFill = $('.scroll-progress span', scrollReveal);
  let scrollScheduled = false;

  const updateBottleStory = () => {
    scrollScheduled = false;
    const box = scrollReveal.getBoundingClientRect();
    const maxTravel = Math.max(1, box.height - window.innerHeight);
    const progress = Math.max(0, Math.min(1, -box.top / maxTravel));
    const degrees = -26 + progress * 326;
    const driftX = (progress - .5) * -105;
    const driftY = Math.sin(progress * Math.PI) * -34;
    const scale = .83 + Math.sin(progress * Math.PI) * .2;

    scrollBottle.style.transform = `translate3d(${driftX}px, ${driftY}px, 0) rotateZ(${degrees}deg) rotateY(${progress * 20 - 10}deg) scale(${scale})`;
    orbitA.style.transform = `rotateX(69deg) rotateZ(${progress * 185}deg) scale(${.95 + progress * .13})`;
    orbitB.style.transform = `rotateY(69deg) rotateZ(${-progress * 190}deg) scale(${1.04 - progress * .16})`;
    progressFill.style.width = `${progress * 100}%`;
    revealNotes.forEach((note, index) => {
      const peak = index / (revealNotes.length - 1 || 1);
      const distance = Math.abs(progress - peak);
      note.style.opacity = String(Math.max(0, 1 - distance * 3.4));
    });
    const activeStep = Math.min(storySteps.length - 1, Math.floor(progress * storySteps.length));
    storySteps.forEach((step, index) => step.classList.toggle('active', index === activeStep));
  };
  const scheduleBottleStory = () => {
    if (!scrollScheduled) {
      scrollScheduled = true;
      requestAnimationFrame(updateBottleStory);
    }
  };
  window.addEventListener('scroll', scheduleBottleStory, { passive: true });
  window.addEventListener('resize', scheduleBottleStory);
  updateBottleStory();
}
