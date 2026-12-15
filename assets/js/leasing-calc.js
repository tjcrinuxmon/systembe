// ===== Calculadora de Software Leasing =====
// Simulación ilustrativa. TODOS los parámetros comerciales viven aquí:
// cámbialos en este bloque y la calculadora se ajusta sola.
const LEASING = {
  tasaMensual: 0.015,     // tasa mensual sobre el importe financiado (NO se muestra en la página)
  residual: 0.10,         // opción de compra final, como fracción del valor del desarrollo
  soporteMensual: 1500,   // soporte incluido en cada renta (MXN)
  monto: { min: 50000, max: 1000000, paso: 10000, inicial: 150000 },
  plazos: [12, 24, 36, 48],
  plazoInicial: 24,
  pagoInicial: { min: 10, max: 30, paso: 5, inicial: 20 }, // porcentaje (nunca 0)
};

(function () {
  const root = document.getElementById('leaseCalc');
  if (!root) return;

  const $ = (sel) => root.querySelector(sel);
  const fmt = new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN', maximumFractionDigits: 0 });
  const peso = (n) => fmt.format(Math.round(n)).replace('MX', '');

  const monto = $('#lcMonto');
  const inicial = $('#lcInicial');
  const plazosWrap = $('#lcPlazos');
  let plazo = LEASING.plazoInicial;

  // Configurar controles desde LEASING
  Object.assign(monto, { min: LEASING.monto.min, max: LEASING.monto.max, step: LEASING.monto.paso, value: LEASING.monto.inicial });
  Object.assign(inicial, { min: LEASING.pagoInicial.min, max: LEASING.pagoInicial.max, step: LEASING.pagoInicial.paso, value: LEASING.pagoInicial.inicial });

  LEASING.plazos.forEach((m) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'lc-seg__btn';
    b.textContent = `${m} meses`;
    b.dataset.meses = m;
    b.setAttribute('aria-pressed', String(m === plazo));
    b.addEventListener('click', () => {
      plazo = m;
      plazosWrap.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      calcular();
    });
    plazosWrap.appendChild(b);
  });

  // Renta de arrendamiento con valor residual (pagos vencidos):
  // PMT = (PV − FV / (1+r)^n) · r / (1 − (1+r)^−n)
  function renta(pv, fv, r, n) {
    if (r === 0) return (pv - fv) / n;
    const f = Math.pow(1 + r, n);
    return (pv - fv / f) * r / (1 - 1 / f);
  }

  function pintarRango(el) {
    const p = ((el.value - el.min) / (el.max - el.min)) * 100;
    el.style.setProperty('--lc-fill', `${p}%`);
  }

  function calcular() {
    const valor = Number(monto.value);
    const pct = Number(inicial.value);
    const pago0 = valor * pct / 100;
    const residual = valor * LEASING.residual;
    const base = renta(valor - pago0, residual, LEASING.tasaMensual, plazo);
    const mensual = base + LEASING.soporteMensual;

    $('#lcMontoOut').textContent = peso(valor);
    $('#lcInicialOut').textContent = `${pct}%`;
    $('#lcRenta').textContent = peso(mensual);
    $('#lcPlazoOut').textContent = `${plazo} rentas mensuales`;
    $('#lcPago0').textContent = peso(pago0);
    $('#lcSoporte').textContent = peso(LEASING.soporteMensual);
    $('#lcCompra').textContent = peso(residual);
    pintarRango(monto);
    pintarRango(inicial);

    // El botón lleva los valores al formulario de contacto del home
    const q = new URLSearchParams({
      leasing: '1',
      monto: String(valor),
      plazo: String(plazo),
      inicial: String(pct),
      renta: String(Math.round(mensual)),
    });
    $('#lcCta').href = `../?${q}#contacto`;
  }

  monto.addEventListener('input', calcular);
  inicial.addEventListener('input', calcular);
  calcular();
})();
