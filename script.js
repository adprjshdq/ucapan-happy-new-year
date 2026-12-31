const $ = s => document.querySelector(s);
const cv = $('#fx'),
    cx = cv.getContext('2d');
let W, H, mode = 'confetti',
    parts = [],
    rockets = [],
    timer, wait;
const resize = () => { W = cv.width = innerWidth;
    H = cv.height = innerHeight; };
addEventListener('resize', resize);
resize();
const colors = ['#fff', '#ffe135', '#b98cff', '#ff7ab8', '#4fffd2'];
const pick = () => colors[Math.random() * colors.length | 0];
const flakes = Array.from({ length: 70 }, () => ({ x: Math.random(), y: Math.random(), v: .3 + Math.random(), c: pick(), s: 2 + Math.random() * 4 }));

function launch(x = W * (.1 + Math.random() * .8), y = H * (.1 + Math.random() * .45)) {
    rockets.push({ x, y: H, ty: y, c: pick() });
}

function explode(r) {
    for (let i = 0; i < 70; i++) {
        const a = i / 70 * 6.283,
            v = i % 2 ? 4.5 : 2.5 + Math.random() * 2;
        parts.push({ x: r.x, y: r.ty, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, c: r.c });
    }
}
const dot = (x, y, s, c) => { cx.fillStyle = c;
    cx.beginPath();
    cx.arc(x, y, s, 0, 7);
    cx.fill(); };

function loop() {
    if (mode === 'sky') {
        // jejak memudar
        cx.globalCompositeOperation = 'destination-out';
        cx.fillStyle = 'rgba(0,0,0,.18)';
        cx.fillRect(0, 0, W, H);
        cx.globalCompositeOperation = 'lighter';
        rockets = rockets.filter(r => {
            r.y -= 9;
            dot(r.x, r.y, 3, '#fff');
            if (r.y > r.ty) return true;
            explode(r);
            return false;
        });
        parts = parts.filter(p => {
            p.x += p.vx;
            p.y += p.vy;
            p.vx *= .97;
            p.vy = p.vy * .97 + .04;
            p.life -= .012;
            cx.globalAlpha = Math.max(p.life, 0);
            dot(p.x, p.y, 2.4, p.c);
            cx.globalAlpha = 1;
            return p.life > 0;
        });
        cx.globalCompositeOperation = 'source-over';
    } else {
        cx.clearRect(0, 0, W, H);
        flakes.forEach(f => {
            f.y = (f.y + f.v / 900) % 1;
            cx.fillStyle = f.c;
            cx.fillRect(f.x * W, f.y * H, f.s, f.s * .7);
        });
    }
    requestAnimationFrame(loop);
}

const music = CONFIG.musik ? new Audio(CONFIG.musik) : null;

function show(id) {
    document.querySelectorAll('.screen').forEach(s => s.classList.toggle('on', s.id === id));
    clearInterval(timer);
    clearTimeout(wait);
    mode = id === 's2' ? 'sky' : 'confetti';
    document.body.classList.toggle('sky', mode === 'sky');
    parts = [];
    rockets = [];
    cx.clearRect(0, 0, W, H);
    scrollTo(0, 0);
    if (mode === 'sky') {
        $('#open').classList.remove('show');
        launch();
        launch();
        launch();
        timer = setInterval(() => { launch(); if (Math.random() > .5) launch(); }, 650);
        wait = setTimeout(() => $('#open').classList.add('show'), 3500);
    }
}
$('#unwrap').onclick = () => {
    if (music) { music.loop = true;
        music.play().catch(() => {}); }
    $('.gift').classList.add('open');
    setTimeout(() => { show('s2');
        $('.gift').classList.remove('open'); }, 700);
};
$('#s2').onclick = e => { if (e.target.id !== 'open') launch(e.clientX, e.clientY); };
$('#open').onclick = () => show('s3');
$('#again').onclick = () => show('s2');
$('#regift').onclick = () => show('s1');

CONFIG.foto.forEach(f => {
    const fig = document.createElement('figure');
    fig.innerHTML = `<img src="${f.file}" alt=""><figcaption>${f.judul}</figcaption>`;
    fig.onclick = () => {
        const z = document.createElement('div');
        z.id = 'zoom';
        z.innerHTML = `<img src="${f.file}" alt="">`;
        z.onclick = () => z.remove();
        document.body.append(z);
    };
    $('#grid').append(fig);
});
$('#judul').textContent = CONFIG.judulSurat;
$('#isi').innerHTML = CONFIG.isiSurat.map(t => `<p>${t}</p>`).join('');
$('#ttd').textContent = CONFIG.tandaTangan;

const target = new Date(2027, 0, 1);

function tick() {
    const t = Math.max(0, target - new Date()) / 1000 | 0;
    const v = [t / 86400, t / 3600 % 24, t / 60 % 60, t % 60].map(n => String(n | 0).padStart(2, '0'));
    $('#mini').textContent = t ? `⏳ ${v[0]} Hari · ${v[1]}:${v[2]}:${v[3]} menuju 2027` : '🎉 Selamat datang 2027!';
    $('#count').innerHTML = ['HARI', 'JAM', 'MENIT', 'DETIK'].map((l, i) => `<div><b>${v[i]}</b><small>${l}</small></div>`).join('');
}
tick();
setInterval(tick, 1000);
loop();