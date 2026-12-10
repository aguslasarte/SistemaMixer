/* NEXO — Simulador interactivo */

/* Accesorios, tomas y estado inicial */
const A = {
    batidor: { n: 'Batidor', u: 'BATIDORA', t: 'lat', f: 'Batir' },
    amasador: { n: 'Amasador', u: 'AMASADOR', t: 'lat', f: 'Amasar' },
    cuchilla: { n: 'Triturador / cuchilla', u: 'TRITURADOR', t: 'inf', f: 'Triturar' },
    recipiente: { n: 'Recipiente triturador', u: 'RECIPIENTE', t: 'inf', f: 'Procesar' }
};
const T = { lat: 'superior / frontal', inf: 'inferior' };
const $ = id => document.getElementById(id);
let s, demoT = [];
const init = () => ({ out: false, sel: null, on: null, dirty: null, power: false, vel: 0, used: false, done: false });

/* Estado del equipo y acciones del usuario */

function say(text, bad) {
    $('msg').textContent = text;
    $('msg').classList.toggle('bad', !!bad);
    if (bad) {
        const d = $('device');
        d.classList.remove('shake');
        void d.offsetWidth;
        d.classList.add('shake');
    }
}

function motor() {
    if (!s.out) {
        s.out = true;
        s.done = false;
        say('Retiraste la unidad motriz. Elegí un accesorio.');
    }
    else if (s.power)
        say('Apagá el equipo antes de guardarlo.', true);
    else if (s.on)
        say('Separá el accesorio antes de guardar el motor.', true);
    else {
        s.out = false;
        s.sel = null;
        s.done = true;
        say(s.dirty ? 'Motor guardado. Falta limpiar el accesorio.' : 'Motor en la base. El conjunto quedó reunido y ordenado.');
    }
    draw();
}

function pick(k) {
    if (!s.out)
        return say('Primero retirá la unidad motriz de la base.', true);
    if (s.on)
        return say('Ya hay un accesorio acoplado. Separalo para cambiar.', true);
    if (s.dirty)
        return say('Limpiá y guardá el accesorio usado antes de elegir otro.', true);
    s.sel = k;
    say(`${A[k].n}: sirve para ${A[k].f.toLowerCase()}. Elegí en qué toma acoplarlo.`);
    draw();
}

function couple(t) {
    if (!s.sel)
        return say('Elegí un accesorio de la base.', true);
    if (A[s.sel].t !== t)
        return say(`Encastre bloqueado. ${A[s.sel].n} va en la toma ${T[A[s.sel].t]}.`, true);
    s.on = s.sel;
    s.sel = null;
    say(`Accesorio reconocido: ${A[s.on].n}. ${s.power ? 'Pulsá para elegir la velocidad.' : 'Mantené presionado el botón para encender.'}`);
    draw();
}

function sep() {
    if (!s.on)
        return say('No hay ningún accesorio acoplado.', true);
    if (s.power)
        return say('Bloqueado: apagá el equipo antes de separar el accesorio.', true);
    if (s.used) {
        s.dirty = s.on;
        say('Accesorio separado. Limpialo y guardalo.');
    }
    else
        say('Accesorio devuelto a la base.');
    s.on = null;
    s.used = false;
    draw();
}

function wash() {
    if (!s.dirty) return;
    say(`${A[s.dirty].n} limpio y en su alojamiento.${s.out ? ' Guardá el motor o elegí otro accesorio.' : ''}`);
    s.dirty = null;
    draw();
}

function hold() {
    if (!s.out)
        return say('El motor está en la base. Retiralo para encenderlo.', true);
    s.power = !s.power;
    s.vel = 0;
    say(s.power ? (s.on ? 'Equipo encendido. 1 pulsación: velocidad 1. 2 pulsaciones: velocidad 2.' : 'Encendido sin accesorio: las velocidades están bloqueadas.') : 'Equipo apagado.');
    draw();
}

function press(n) {
    if (!s.power)
        return say('El equipo está apagado. Mantené presionado el botón para encenderlo.', true);
    if (!s.on)
        return say('Velocidad bloqueada: no se detecta ningún accesorio.', true);
    s.vel = n > 1 ? 2 : 1;
    s.used = true;
    say(`${A[s.on].f}: velocidad ${s.vel}.`);
    draw();
}
/* Ícono 3D de cada accesorio, para identificarlo en la base y en las tarjetas */

function icon(k) {
    const id = 'g' + k, M = `url(#${id}m)`, B = `url(#${id}b)`;
    const defs = `<defs><linearGradient id="${id}m" x1="0" x2="1"><stop offset="0" stop-color="#7d8689"/><stop offset=".5" stop-color="#f2f4f4"/><stop offset="1" stop-color="#5d6467"/></linearGradient><linearGradient id="${id}b" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#5b6568"/><stop offset="1" stop-color="#171b1d"/></linearGradient></defs>`;
    const P = {
        batidor: `<g fill="none" stroke="${M}" stroke-width="4"><ellipse cx="60" cy="58" rx="16" ry="40"/><ellipse cx="60" cy="58" rx="6" ry="40"/></g><rect x="55" y="96" width="10" height="14" rx="4" fill="${B}"/>`,
        amasador: `<path d="M60 14v54q0 22-22 22" fill="none" stroke="${M}" stroke-width="9" stroke-linecap="round"/><rect x="52" y="6" width="16" height="12" rx="4" fill="${B}"/>`,
        cuchilla: `<path d="M60 12L70 52L108 60L70 68L60 108L50 68L12 60L50 52Z" fill="${M}"/><circle cx="60" cy="60" r="9" fill="${B}"/>`,
        recipiente: `<path d="M34 40h52v56q0 12-12 12H46q-12 0-12-12Z" fill="#fff" fill-opacity=".35" stroke="#4a5356" stroke-width="2.5"/><rect x="30" y="26" width="60" height="14" rx="4" fill="${B}"/><path d="M60 34v38" stroke="#4a5356" stroke-width="3"/><path d="M46 82h28l-4 6H50Z" fill="${M}"/>`
    };
    return `<svg viewBox="0 0 120 120" role="img" aria-label="${A[k].n}">${defs}<ellipse cx="60" cy="110" rx="38" ry="5" fill="#000" opacity=".25"/>${P[k]}</svg>`;
}
/* Render 3D: gradientes de sombreado, brillos y sombra de piso */
const DEFS = `<defs>
<linearGradient id="gb" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#5b6568"/><stop offset=".4" stop-color="#242a2d"/><stop offset="1" stop-color="#060708"/></linearGradient>
<linearGradient id="gm" x1="0" x2="1"><stop offset="0" stop-color="#7d8689"/><stop offset=".5" stop-color="#f2f4f4"/><stop offset="1" stop-color="#5d6467"/></linearGradient>
<linearGradient id="gw" x1="0" x2="1"><stop offset="0" stop-color="#e6e9e9"/><stop offset=".5" stop-color="#ffffff"/><stop offset="1" stop-color="#b9bebf"/></linearGradient>
<radialGradient id="gs"><stop offset="0" stop-color="#000" stop-opacity=".5"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
</defs>`;

function drawing() {
    const k = s.on, run = s.power && s.vel, spin = run ? `class="spin" style="--t:${s.vel == 1 ? '.5s' : '.18s'}"` : '';
    const shadow = '<ellipse cx="200" cy="214" rx="165" ry="12" fill="url(#gs)"/>';
    if (!s.out)
        return DEFS + shadow + '<text x="200" y="120" text-anchor="middle" font-size="18" fill="#101213">Motor en reposo sobre la base</text>';
    const label = t => `<text x="14" y="222" font-size="13" fill="#3d4447">${t}</text>`;
    if (k && A[k].t === 'lat') {
        const tool = x => k === 'batidor'
            ? `<g ${spin} fill="none" stroke="url(#gm)" stroke-width="3.5"><ellipse cx="${x}" cy="167" rx="20" ry="36"/><ellipse cx="${x}" cy="167" rx="8" ry="36"/></g>`
            : `<g ${spin} fill="none" stroke="url(#gm)" stroke-width="7" stroke-linecap="round"><path d="M${x} 130v30q-28 10 -10 28t6 20"/></g>`;
        return DEFS + shadow + `<path d="M70 78Q90 40 190 45L330 62Q345 90 320 105L120 112Q75 110 70 78Z" fill="url(#gb)"/><path d="M120 46Q190 5 285 35L292 57L265 53Q195 28 140 52Z" fill="url(#gb)"/><path d="M100 66Q150 50 230 56" stroke="#fff" stroke-opacity=".22" stroke-width="3" fill="none" stroke-linecap="round"/><rect x="150" y="108" width="28" height="22" fill="url(#gm)"/>${tool(164)}${label('Posición horizontal · toma superior / frontal')}`;
    }
    const body = '<path d="M170 8h62v22l-12 8q-8 40 6 74l-8 18h-36l-8-18q14-34 4-74l-8-8Z" fill="url(#gb)"/><path d="M228 18h24v82l-14 4v-74h-12Z" fill="url(#gb)"/><path d="M180 16q6 40 -2 80" stroke="#fff" stroke-opacity=".18" stroke-width="3" fill="none"/><rect x="182" y="124" width="36" height="12" fill="url(#gm)"/>';
    let tool = '';
    if (k === 'cuchilla')
        tool = `<path d="M188 136h24l-3 40q4 18 24 28v8h-66v-8q20-10 24-28Z" fill="url(#gm)"/><g ${spin}><path d="M176 214h48l-14 6h-20Z" fill="#33383a"/></g>`;
    if (k === 'recipiente')
        tool = `<path d="M184 134h32l36 24v12H148v-12Z" fill="url(#gb)"/><path d="M152 170h96l-8 52h-80Z" fill="url(#gw)" fill-opacity=".55" stroke="#4a5356" stroke-width="2"/><path d="M200 170v40" stroke="#4a5356" stroke-width="4"/><g ${spin}><path d="M168 206l32 4 32-4-26 12h-12Z" fill="#33383a"/></g>`;
    return DEFS + shadow + body + tool + label(k ? 'Posición vertical · toma inferior' : 'Unidad motriz sin accesorio');
}

/* Actualización de la interfaz */

function draw() {
    const l = $('lcd'), a = s.on && A[s.on];
    l.classList.toggle('off', !s.power);
    l.innerHTML = !s.power ? '<span>Pantalla apagada</span>' :
        `<div><em>MOTOR:</em><b>${a ? (a.t === 'lat' ? 'LATERAL' : 'INFERIOR') : '—'}</b></div><div><em>USANDO:</em><b>${a ? a.u : 'SIN ACCESORIO'}</b></div><div><em>VELOCIDAD:</em><b>${a ? s.vel : 'BLOQUEADA'}${a ? `<span class="bars"><i class="${s.vel > 0 ? 'f' : ''}"></i><i class="${s.vel > 1 ? 'f' : ''}"></i></span>` : ''}</b></div>`;
    $('svg').innerHTML = drawing();
    $('motor').textContent = s.out ? 'Guardar unidad motriz' : 'Retirar unidad motriz';
    $('slots').innerHTML = Object.entries(A).map(([k, v]) => {
        const st = s.on === k ? 'Acoplado' : s.dirty === k ? 'Para limpiar' : s.sel === k ? 'Seleccionado' : 'En la base';
        return `<button data-k="${k}" aria-pressed="${s.sel === k}"><span class="mini">${icon(k)}</span>${v.n}<small>${st} · ${v.f}</small></button>`;
    }).join('');
    $('wash').disabled = !s.dirty;
    $('sep').disabled = !s.on;
    const step = s.power ? 2 : s.on ? (s.used ? 3 : 2) : s.dirty || s.done ? 3 : s.sel ? 1 : 0;
    [...$('steps').children].forEach((li, i) => li.classList.toggle('on', i === step));
}

/* Demostración y reinicio */

function stopDemo() {
    demoT.forEach(clearTimeout);
    demoT = [];
}

function reset() {
    stopDemo();
    clearPress();
    s = init();
    say('Empezá retirando la unidad motriz de la base.');
    draw();
}

function demo() {
    reset();
    [motor, () => pick('batidor'), () => couple('lat'), hold, () => press(1), () => press(2), hold, sep, wash, motor]
        .forEach((f, i) => demoT.push(setTimeout(f, 600 + i * 1800)));
}
/* Botón: presión larga = encender/apagar; pulsaciones cortas se cuentan en 350 ms */
let t0 = null, t1 = null, count = 0, down = false, long = false;
const btn = $('btn'), bar = $('hold');

function clearPress() {
    clearTimeout(t0);
    clearTimeout(t1);
    count = 0;
    down = false;
    btn.classList.remove('down');
    bar.classList.remove('go');
}

function start() {
    if (down)
        return;
    stopDemo();
    down = true;
    long = false;
    clearTimeout(t1);
    btn.classList.add('down');
    bar.classList.add('go');
    t0 = setTimeout(() => {
        long = true;
        count = 0;
        bar.classList.remove('go');
        hold();
    }, 800);
}

function end(cancel) {
    if (!down)
        return;
    down = false;
    clearTimeout(t0);
    btn.classList.remove('down');
    bar.classList.remove('go');
    if (long || cancel) {
        count = 0;
        return;
    }
    count++;
    t1 = setTimeout(() => {
        const n = count;
        count = 0;
        press(n);
    }, 350);
}
btn.addEventListener('pointerdown', e => {
    if (e.button) return;
    btn.setPointerCapture(e.pointerId);
    start();
});
btn.addEventListener('pointerup', () => end());
btn.addEventListener('pointercancel', () => end(true));
btn.addEventListener('contextmenu', e => e.preventDefault());
btn.addEventListener('keydown', e => {
    if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        if (!e.repeat) start();
    }
});
btn.addEventListener('keyup', e => {
    if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        end();
    }
});
btn.addEventListener('blur', () => end(true));

/* Eventos de los controles */
const on = (id, f) => $(id).addEventListener('click', () => {
    stopDemo();
    f();
});
on('motor', motor);
on('tLat', () => couple('lat'));
on('tInf', () => couple('inf'));
on('sep', sep);
on('wash', wash);
$('demo').addEventListener('click', demo);
$('reset').addEventListener('click', reset);
$('slots').addEventListener('click', e => {
    const b = e.target.closest('button');
    if (b) {
        stopDemo();
        pick(b.dataset.k);
    }
});
$('cards').innerHTML = Object.entries(A).map(([k, a]) => `<div class="box"><div class="ico">${icon(k)}</div><h3>${a.n}</h3><p><strong>Tarea:</strong> ${a.f}<br><strong>Toma:</strong> ${T[a.t]}<br><strong>Pantalla:</strong> ${a.u}</p></div>`).join('');
/* Inclinación 3D siguiendo el puntero */
const dev = $('device');
if (matchMedia('(hover:hover)').matches && !matchMedia('(prefers-reduced-motion:reduce)').matches) {
    dev.addEventListener('pointermove', e => {
        const r = dev.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        dev.style.setProperty('--ry', (x * 8).toFixed(2) + 'deg');
        dev.style.setProperty('--rx', (-y * 6).toFixed(2) + 'deg');
    });
    dev.addEventListener('pointerleave', () => {
        dev.style.setProperty('--rx', '0deg');
        dev.style.setProperty('--ry', '0deg');
    });
}

/* Navegación por secciones */
const tabs = [...document.querySelectorAll('[data-tab]')];

function show(id) {
    tabs.forEach(b => {
        const x = b.dataset.tab === id;
        b.setAttribute('aria-selected', x);
        $(b.dataset.tab).hidden = !x;
    });
}
tabs.forEach(b => b.addEventListener('click', () => show(b.dataset.tab)));
show('sim');
reset();
