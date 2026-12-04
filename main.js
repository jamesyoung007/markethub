const menu = document.querySelector('.menu');
const nav = document.getElementById('nav');
const setMenu = (open) => { nav.classList.toggle('open', open); menu.setAttribute('aria-expanded', open); };
menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
nav.addEventListener('click', () => setMenu(false));

// Buttons that name a plan pre-select it in the enquiry form.
const form = document.getElementById('enquiry');
document.querySelectorAll('[data-service]').forEach((a) =>
  a.addEventListener('click', () => { if (form) form.elements.service.value = a.dataset.service; }));

if (form) {
  const status = form.querySelector('.status');
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(form));
    if (data.botcheck) return;
    const { endpoint, key, email } = form.dataset;
    // No form service connected yet: open the visitor's email app with the enquiry filled in.
    if (!endpoint) {
      const body = [`Name: ${data.first_name} ${data.last_name}`, `Email: ${data.email}`, `Phone: ${data.phone}`,
        `Company: ${data.company}`, `Interested in: ${data.service}`, '', data.message].join('\n');
      location.href = `mailto:${email}?subject=${encodeURIComponent('Website enquiry: ' + data.service)}&body=${encodeURIComponent(body)}`;
      status.textContent = `Your email app should open with the enquiry ready to send. If it doesn't, email ${email}.`;
      return;
    }
    const button = form.querySelector('button');
    button.disabled = true;
    status.textContent = 'Sending…';
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(key ? { access_key: key, ...data } : data),
      });
      if (!res.ok) throw new Error(res.status);
      form.reset();
      status.textContent = 'Thank you. Your enquiry has been sent.';
    } catch {
      status.textContent = `Sorry, that didn't send. Please email ${email}.`;
    } finally {
      button.disabled = false;
    }
  });
}

// Flowing dot waves behind the headline, drawn in code (replaces the background video).
const canvas = document.getElementById('waves');
if (canvas) {
  const ctx = canvas.getContext('2d');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let w, h, visible = true;
  const draw = (ms) => {
    const t = ms / 4000;
    ctx.clearRect(0, 0, w, h);
    for (let row = 0; row < 26; row++) {
      for (let x = 0; x <= w; x += 9) {
        const p = x / w;
        const y = h * 0.62 - p * h * 0.22 + Math.sin(p * 7 + t + row * 0.09) * h * 0.2 * Math.sin(p * 3 - t * 0.6 + row * 0.05) + (row - 13) * 7 * (0.4 + p);
        const glow = 0.5 + 0.5 * Math.sin(p * 9 - t * 1.7 + row * 0.22);
        ctx.fillStyle = `hsla(${228 + glow * 40}, 95%, ${52 + glow * 22}%, ${0.25 + glow * 0.7})`;
        ctx.fillRect(x, y, 2.4, 2.4);
      }
    }
  };
  const size = () => {
    const r = devicePixelRatio || 1;
    w = canvas.clientWidth; h = canvas.clientHeight;
    canvas.width = w * r; canvas.height = h * r;
    ctx.setTransform(r, 0, 0, r, 0, 0);
    draw(performance.now());
  };
  addEventListener('resize', size);
  size();
  if (!still) {
    new IntersectionObserver(([en]) => { visible = en.isIntersecting; }).observe(canvas);
    const loop = (ms) => { if (visible) draw(ms); requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
  }
}
