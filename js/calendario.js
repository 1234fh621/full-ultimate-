// ═══════════════════════════════════════════════════════════════════════════
// CALENDARIO ITM ENERO–MAYO 2026 — reglas por defecto
// ═══════════════════════════════════════════════════════════════════════════
const FESTIVOS_BASE = [
  // 1–6 enero (inicio de año / sin clases)
  '2026-01-01','2026-01-02','2026-01-03','2026-01-04','2026-01-05','2026-01-06',
  // 2 febrero — Día de la Constitución
  '2026-02-02',
  // 23 febrero — Suspensión ITM
  '2026-02-23',
  // 16 marzo — Suspensión ITM
  '2026-03-16',
  // 28 marzo – 12 abril — Periodo vacacional / Semana Santa ITM
  '2026-03-28','2026-03-29','2026-03-30','2026-03-31',
  '2026-04-01','2026-04-02','2026-04-03','2026-04-04','2026-04-05',
  '2026-04-06','2026-04-07','2026-04-08','2026-04-09','2026-04-10',
  '2026-04-11','2026-04-12',
  // 1 mayo — Día del Trabajo
  '2026-05-01',
  // 5 mayo — Batalla de Puebla
  '2026-05-05',
  // 15 mayo — Día del Maestro
  '2026-05-15',
  // ── Agosto–Noviembre 2026: feriados e inhábiles ajenos a la institución ──
  // (estos días no deben aparecer en el reporte)
  '2026-08-28',  // suspensión por falta de energía
  '2026-08-31',  // suspensión por falta de energía
  '2026-09-10',  // suspensión por indicaciones GobBC (altas temperaturas)
  '2026-09-11',  // suspensión por indicaciones GobBC (altas temperaturas)
  '2026-09-16',  // Día de la Independencia Nacional
  '2026-09-25',  // Día del Administrativo
  '2026-10-12',  // Suspensión de labores físicas por órdenes de la gobernadora de BC
];

const FESTIVOS_LABELS = {
  '2026-01-01':'Sin clases','2026-01-02':'Sin clases','2026-01-03':'Sin clases',
  '2026-01-04':'Sin clases','2026-01-05':'Sin clases','2026-01-06':'Sin clases',
  '2026-02-02':'Constitución','2026-02-23':'Suspensión ITM',
  '2026-03-16':'Suspensión ITM',
  '2026-03-28':'Vacaciones ITM','2026-03-29':'Vacaciones ITM',
  '2026-03-30':'Vacaciones ITM','2026-03-31':'Vacaciones ITM',
  '2026-04-01':'Vacaciones ITM','2026-04-02':'Jue. Santo','2026-04-03':'Vie. Santo',
  '2026-04-04':'Vacaciones ITM','2026-04-05':'Vacaciones ITM',
  '2026-04-06':'Vacaciones ITM','2026-04-07':'Vacaciones ITM',
  '2026-04-08':'Vacaciones ITM','2026-04-09':'Vacaciones ITM','2026-04-10':'Vacaciones ITM',
  '2026-04-11':'Vacaciones ITM','2026-04-12':'Vacaciones ITM',
  '2026-05-01':'Día del Trabajo','2026-05-05':'Batalla de Puebla',
  '2026-05-15':'Día del Maestro',
  '2026-08-28':'Suspensión: falta de energía','2026-08-31':'Suspensión: falta de energía',
  '2026-09-09':'Suspensión turno vespertino: altas temperaturas (GobBC)',
  '2026-09-10':'Suspensión: altas temperaturas (GobBC)','2026-09-11':'Suspensión: altas temperaturas (GobBC)',
  '2026-09-15':'Festejo 15 de septiembre (justificar solo al personal de la lista FESTEJO15.PDF)',
  '2026-09-16':'Día de la Independencia','2026-09-25':'Día del Administrativo',
  '2026-10-12':'Suspensión de labores físicas (gobernadora de BC)',
  '2026-10-30':'Checador E desincronizado 7–8 am',
  '2026-11-03':'Checadores desincronizados por cambio de hora 7–9 am',
  '2026-11-17':'Todo el personal libre después de las 17:00 hrs',
};

// ── Marcas por defecto que SÍ se pueden quitar con un clic (a diferencia de los festivos,
//    que se pueden cambiar a "se trabaja" con un clic normal) ─────────────────────────────
// Suspensión SOLO del turno vespertino: 'HH:MM' = hora desde la cual un horario se considera
// vespertino. Quien tenga TODO su horario de ese día desde esa hora, no cuenta falta ni retardo.
const VESPERTINO_BASE = {
  '2026-09-09': '13:00',   // altas temperaturas (GobBC), solo turno vespertino
};
// Ventana en que el checador estuvo desincronizado: los retardos y omisiones de entrada de
// los horarios que empiezan dentro de la ventana no se cuentan.
const VENTANAS_BASE = {
  '2026-10-30': {ini:'07:00', fin:'08:00'},   // Checador E desincronizado
  '2026-11-03': {ini:'07:00', fin:'09:00'},   // cambio de hora
};

// Suspensión PARCIAL por defecto: 'HH:MM' = hora de corte; después de ella todo el personal está libre.
const PARCIAL_BASE = {
  '2026-11-17': '17:00',   // todo el personal después de las 17:00 hrs está libre
};

const MESES_CORTOS = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio',
  'Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
const DIAS_SEMANA_CORTOS = ['L','M','X','J','V','S','D']; // empieza en lunes

// diasOverride[iso] = true (verde, SÍ se trabaja) | false (negro, NO se trabaja)
// Solo contiene los días donde el usuario dio clic para cambiar la regla por
// defecto (fin de semana / festivo ITM = negro; resto = verde).
let diasOverride = {};

// diasParcial[iso] = 'HH:MM' — suspensión PARCIAL (ej. día de calor): ese día SÍ
// se trabaja, pero solo hasta la hora indicada. Los bloques de horario que
// empiezan a esa hora o después NO cuentan (no hay falta ni retardo); los que
// empiezan antes siguen contando normal. Si un docente solo tiene clase en la
// mañana y no vino, se le sigue contando la falta.
let diasParcial = {};

// Marcas del usuario sobre las bases VESPERTINO_BASE / VENTANAS_BASE. Un valor `null` significa
// "quité la marca que venía por defecto"; si el día no está aquí, vale lo de la base.
let diasVespertino = {};   // iso → 'HH:MM' | null
let diasVentana = {};      // iso → {ini:'HH:MM', fin:'HH:MM'} | null

// ═══════════════════════════════════════════════════════════════════════════
// PERSISTENCIA LOCAL — periodo y el calendario marcado a mano sobreviven a
// recargar la página o cerrar el navegador (localStorage del dispositivo).
// ═══════════════════════════════════════════════════════════════════════════
const LS_KEY_OVERRIDE = 'itmAsist_diasOverride';
const LS_KEY_PARCIAL = 'itmAsist_diasParcial';
const LS_KEY_VESPERTINO = 'itmAsist_diasVespertino';
const LS_KEY_VENTANA = 'itmAsist_diasVentana';
const LS_KEY_PERIODO_INI = 'itmAsist_periodoInicio';
const LS_KEY_PERIODO_FIN = 'itmAsist_periodoFin';

function guardarOverrideLS(){
  try{
    localStorage.setItem(LS_KEY_OVERRIDE, JSON.stringify(diasOverride));
    localStorage.setItem(LS_KEY_PARCIAL, JSON.stringify(diasParcial));
    localStorage.setItem(LS_KEY_VESPERTINO, JSON.stringify(diasVespertino));
    localStorage.setItem(LS_KEY_VENTANA, JSON.stringify(diasVentana));
  }catch(e){}
}

function cargarOverrideLS(){
  const leer = (clave, actual) => {
    try{
      const raw = localStorage.getItem(clave);
      if(raw){ const obj = JSON.parse(raw); if(obj && typeof obj==='object') return obj; }
    }catch(e){ /* ignorar si el navegador bloquea localStorage */ }
    return actual;
  };
  diasOverride = leer(LS_KEY_OVERRIDE, diasOverride);
  diasParcial = leer(LS_KEY_PARCIAL, diasParcial);
  diasVespertino = leer(LS_KEY_VESPERTINO, diasVespertino);
  diasVentana = leer(LS_KEY_VENTANA, diasVentana);
}

const tieneProp = (o, k) => Object.prototype.hasOwnProperty.call(o, k);

/** Hora desde la que un horario cuenta como "vespertino" ese día ('HH:MM'), o null si no hay suspensión vespertina. */
function vespertinoCorte(iso){
  const v = tieneProp(diasVespertino, iso) ? diasVespertino[iso] : VESPERTINO_BASE[iso];
  return v || null;
}
/** Igual, en minutos desde medianoche (13:00 → 780), o null. */
function vespertinoCorteMin(iso){
  const c = vespertinoCorte(iso);
  if(!c) return null;
  const [h, m] = c.split(':').map(Number);
  return (isNaN(h) || isNaN(m)) ? null : h*60 + m;
}
/** Ventana de checador desincronizado de ese día: {ini,fin} en 'HH:MM', o null. */
function ventanaDia(iso){
  const v = tieneProp(diasVentana, iso) ? diasVentana[iso] : VENTANAS_BASE[iso];
  return (v && v.ini && v.fin) ? v : null;
}
/** Ventana en minutos desde medianoche: {iniMin, finMin} o null. */
function ventanaDiaMin(iso){
  const v = ventanaDia(iso);
  if(!v) return null;
  const a = v.ini.split(':').map(Number), b = v.fin.split(':').map(Number);
  return {iniMin: a[0]*60+a[1], finMin: b[0]*60+b[1]};
}
/** ¿La marca de este día difiere de la que viene por defecto? (para contarla como "modificada a mano") */
function marcaManual(mapaUsuario, base, iso){
  return tieneProp(mapaUsuario, iso) && JSON.stringify(mapaUsuario[iso] ?? null) !== JSON.stringify(base[iso] ?? null);
}
/** Guarda una marca del usuario; si coincide con la base, simplemente la borra del mapa del usuario. */
function fijarMarca(mapaUsuario, base, iso, valor){
  if(JSON.stringify(valor ?? null) === JSON.stringify(base[iso] ?? null)) delete mapaUsuario[iso];
  else mapaUsuario[iso] = valor;   // valor null = quitar la que venía por defecto
}

function guardarPeriodoLS(){
  if(validarPeriodo()) return;   // no guardar ni dibujar un periodo inválido
  try{
    localStorage.setItem(LS_KEY_PERIODO_INI, document.getElementById('periodoInicio').value);
    localStorage.setItem(LS_KEY_PERIODO_FIN, document.getElementById('periodoFin').value);
  }catch(e){}
  renderCalendario();
}

function cargarPeriodoLS(){
  try{
    const ini = localStorage.getItem(LS_KEY_PERIODO_INI);
    const fin = localStorage.getItem(LS_KEY_PERIODO_FIN);
    const valida = v => /^(20\d{2})-\d{2}-\d{2}$/.test(v||'');   // ignora un año erróneo guardado antes
    if(valida(ini)) document.getElementById('periodoInicio').value = ini;
    if(valida(fin)) document.getElementById('periodoFin').value = fin;
  }catch(e){}
}

function initConfigPeriodo(){
  cargarOverrideLS();
  cargarPeriodoLS();
  renderCalendario();
}

// ═══════════════════════════════════════════════════════════════════════════
// REGLA DE DÍA HÁBIL
// ═══════════════════════════════════════════════════════════════════════════
function isoDay(d){
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
}

/** Regla por defecto SIN overrides: Lun-Vie y no festivo ITM = se trabaja. */
function reglaBaseTrabaja(iso, dow){
  if(dow===0||dow===6) return false;
  return !FESTIVOS_BASE.includes(iso);
}

/** true = verde (se trabaja, cuenta falta si no hay checada) · false = negro (no se trabaja) */
function trabajaDia(iso, dow){
  // Suspensión parcial: el día se trabaja (hasta la hora de corte)
  if(parcialCorte(iso)) return true;
  // Suspensión solo del turno vespertino: el día se trabaja (los demás turnos laboran normal)
  if(vespertinoCorte(iso)) return true;
  if(Object.prototype.hasOwnProperty.call(diasOverride, iso)) return diasOverride[iso];
  return reglaBaseTrabaja(iso, dow);
}

/** Hora de corte de una suspensión parcial, en minutos desde medianoche (ej. 13:00 → 780).
 *  Devuelve null si ese día no tiene suspensión parcial. Recibe la fecha en formato 'AAAA-MM-DD'. */
/** Hora de corte parcial de ese día ('HH:MM'): lo que el usuario marcó o, si no, la marca por defecto. */
function parcialCorte(iso){ return (tieneProp(diasParcial, iso) ? diasParcial[iso] : PARCIAL_BASE[iso]) || null; }
function corteParcialMin(iso){
  const c = parcialCorte(iso);
  if(!c) return null;
  const [h, m] = c.split(':').map(Number);
  if(isNaN(h) || isNaN(m)) return null;
  return h*60 + m;
}

function esDiaHabil(d){
  return trabajaDia(isoDay(d), d.getDay());
}

function fmtIso(iso){
  const [y,m,d] = iso.split('-');
  return `${d}/${m}/${y}`;
}

/** Valida el periodo: fechas completas, años 2000-2100, inicio <= fin y máximo ~13 meses.
 *  Evita bloqueos y datos guardados erróneos al teclear un año a mano (el campo pasa por 0002, 0020, 0202…). Devuelve '' si es válido. */
function validarPeriodo(){
  const vi=document.getElementById('periodoInicio').value, vf=document.getElementById('periodoFin').value, forma=/^\d{4}-\d{2}-\d{2}$/;
  let msg='';
  if(!forma.test(vi)||!forma.test(vf)) msg='Escribe la fecha de inicio y la de fin completas (día, mes y año).';
  else{
    const ini=new Date(vi+'T12:00:00'), fin=new Date(vf+'T12:00:00'), dias=(fin-ini)/86400000;
    if(isNaN(ini)||isNaN(fin)) msg='Alguna de las fechas del periodo no es válida.';
    else if(ini.getFullYear()<2000||ini.getFullYear()>2100||fin.getFullYear()<2000||fin.getFullYear()>2100) msg='El año del periodo parece incorrecto ('+vi.slice(0,4)+' / '+vf.slice(0,4)+'). Revísalo.';
    else if(dias<0) msg='La fecha de inicio es posterior a la fecha de fin.';
    else if(dias>400) msg='El periodo es demasiado largo (más de 13 meses). Revisa los años.';
  }
  let a=document.getElementById('avisoPeriodo');
  if(!a){a=document.createElement('div');a.id='avisoPeriodo';a.style.cssText='color:#c62828;font-weight:600;margin:6px 0';document.getElementById('periodoFin').parentNode.appendChild(a);}
  a.textContent=msg;return msg;
}

function getDiasHabilesPeriodo(){
  const _msg=validarPeriodo(); if(_msg) throw new Error(_msg);
  const ini = new Date(document.getElementById('periodoInicio').value+'T12:00:00');
  const fin = new Date(document.getElementById('periodoFin').value+'T12:00:00');
  const dias = [];
  for(let d=new Date(ini); d<=fin; d.setDate(d.getDate()+1)){
    if(esDiaHabil(new Date(d))) dias.push(isoDay(new Date(d)));
  }
  return dias;
}

// ═══════════════════════════════════════════════════════════════════════════
// CALENDARIO VISUAL — clic en un día para alternar verde (labora) / negro (no labora)
// ═══════════════════════════════════════════════════════════════════════════

/** Devuelve [{year,month}] de cada mes que toca el rango periodoInicio..periodoFin */
function mesesDelPeriodo(ini, fin){
  const meses = [];
  let y = ini.getFullYear(), m = ini.getMonth();
  const yFin = fin.getFullYear(), mFin = fin.getMonth();
  while(y < yFin || (y===yFin && m<=mFin)){
    meses.push({year:y, month:m});
    m++;
    if(m>11){ m=0; y++; }
  }
  return meses;
}

/** Modo de clic elegido en el panel del calendario: 'alternar' (verde/negro), 'parcial', 'vespertino' o 'ventana'. */
function modoCalendario(){
  return document.querySelector('input[name="calModo"]:checked')?.value || 'alternar';
}

function toggleDia(iso, dow){
  const modo = modoCalendario();
  const valorInput = id => document.getElementById(id)?.value;

  if(modo==='parcial'){
    // Suspensión parcial: el día se trabaja solo hasta la hora de corte.
    const corte = valorInput('calCorte');
    if(!corte){ showAlert('Indica a partir de qué hora se suspende (ej. 13:00).', 'warning'); return; }
    if(parcialCorte(iso)===corte){
      fijarMarca(diasParcial, PARCIAL_BASE, iso, null);   // mismo corte otra vez = quitar la marca
    } else {
      fijarMarca(diasParcial, PARCIAL_BASE, iso, corte);
    }
    delete diasOverride[iso];           // la suspensión parcial reemplaza la marca verde/negro
    fijarMarca(diasVespertino, VESPERTINO_BASE, iso, null);   // y no se combina con la vespertina
    guardarOverrideLS();
    renderCalendario();
    return;
  }

  if(modo==='vespertino'){
    // Suspensión solo del turno vespertino: los demás turnos laboran normal.
    const corte = valorInput('calCorteVesp');
    if(!corte){ showAlert('Indica desde qué hora se considera turno vespertino (ej. 13:00).', 'warning'); return; }
    fijarMarca(diasVespertino, VESPERTINO_BASE, iso, vespertinoCorte(iso)===corte ? null : corte);   // misma hora otra vez = quitar
    fijarMarca(diasParcial, PARCIAL_BASE, iso, null);
    delete diasOverride[iso];
    guardarOverrideLS();
    renderCalendario();
    return;
  }

  if(modo==='ventana'){
    // Checador desincronizado: no se cuentan retardos/omisiones de entrada de los horarios que empiezan en la ventana.
    const ini = valorInput('calVentIni'), fin = valorInput('calVentFin');
    if(!ini || !fin || ini>=fin){ showAlert('Indica la ventana del checador: hora de inicio menor que la de fin (ej. 07:00 a 08:00).', 'warning'); return; }
    const actual = ventanaDia(iso);
    const igual = actual && actual.ini===ini && actual.fin===fin;
    fijarMarca(diasVentana, VENTANAS_BASE, iso, igual ? null : {ini, fin});   // misma ventana otra vez = quitar
    guardarOverrideLS();                // no cambia el color verde/negro del día
    renderCalendario();
    return;
  }

  const actual = trabajaDia(iso, dow);
  fijarMarca(diasParcial, PARCIAL_BASE, iso, null);              // un clic normal siempre sale de la suspensión parcial
  fijarMarca(diasVespertino, VESPERTINO_BASE, iso, null);   // ...y de la vespertina
  diasOverride[iso] = !actual;
  guardarOverrideLS();
  renderCalendario();
}

async function resetCalendario(){
  const hayMarcas = Object.keys(diasOverride).length || Object.keys(diasParcial).length ||
                    Object.keys(diasVespertino).length || Object.keys(diasVentana).length;
  if(!hayMarcas) return;
  if(!(await showConfirm('¿Restablecer el calendario a los días festivos/fines de semana por defecto?\nSe perderán tus marcas manuales (suspensiones parciales, turno vespertino y ventanas del checador); volverán las que vienen cargadas por defecto.'))) return;
  diasOverride = {};
  diasParcial = {};
  diasVespertino = {};
  diasVentana = {};
  guardarOverrideLS();
  renderCalendario();
}

function renderCalendario(){
  const cont = document.getElementById('calCalendar');
  const resumen = document.getElementById('periodoResumen');
  if(!cont) return;

  const iniVal = document.getElementById('periodoInicio')?.value;
  const finVal = document.getElementById('periodoFin')?.value;
  if(!iniVal || !finVal){ cont.innerHTML=''; return; }
  const ini = new Date(iniVal+'T12:00:00');
  const fin = new Date(finVal+'T12:00:00');

  cont.innerHTML = '';
  const meses = mesesDelPeriodo(ini, fin);
  let nCambios = 0;

  for(const {year,month} of meses){
    const wrap = document.createElement('div');
    wrap.className = 'cal-month';

    const titulo = document.createElement('div');
    titulo.className = 'cal-month-title';
    titulo.textContent = `${MESES_CORTOS[month]} ${year}`;
    wrap.appendChild(titulo);

    const gridHead = document.createElement('div');
    gridHead.className = 'cal-month-grid cal-month-head';
    for(const dl of DIAS_SEMANA_CORTOS){
      const c = document.createElement('span');
      c.textContent = dl;
      gridHead.appendChild(c);
    }
    wrap.appendChild(gridHead);

    const grid = document.createElement('div');
    grid.className = 'cal-month-grid';

    const primerDia = new Date(year, month, 1);
    // offset: 0=lunes ... 6=domingo
    let offset = primerDia.getDay()-1; if(offset<0) offset=6;
    for(let i=0;i<offset;i++){
      const blank = document.createElement('span');
      blank.className = 'cal-day cal-day-blank';
      grid.appendChild(blank);
    }

    const diasEnMes = new Date(year, month+1, 0).getDate();
    for(let dia=1; dia<=diasEnMes; dia++){
      const d = new Date(year, month, dia, 12,0,0);
      const iso = isoDay(d);
      const dow = d.getDay();
      const dentroPeriodo = d>=new Date(ini.getFullYear(),ini.getMonth(),ini.getDate()) && d<=new Date(fin.getFullYear(),fin.getMonth(),fin.getDate());

      const celda = document.createElement('span');
      celda.textContent = dia;
      const trabaja = trabajaDia(iso, dow);
      const corte = parcialCorte(iso);
      const corteVesp = vespertinoCorte(iso);
      const vent = ventanaDia(iso);
      const esOverride = Object.prototype.hasOwnProperty.call(diasOverride, iso) || !!corte
                         || marcaManual(diasVespertino, VESPERTINO_BASE, iso)
                         || marcaManual(diasVentana, VENTANAS_BASE, iso);
      if(esOverride) nCambios++;

      const claseColor = corte ? 'cal-day-parcial'
                       : corteVesp ? 'cal-day-vespertino'
                       : (trabaja ? 'cal-day-on' : 'cal-day-off');
      celda.className = 'cal-day ' + claseColor + (vent?' cal-day-ventana':'') + (dentroPeriodo?'':' cal-day-fuera') + (esOverride?' cal-day-marcado':'');
      let tip = corte ? `Suspensión parcial: se trabaja hasta las ${corte}`
              : corteVesp ? `Suspensión solo del turno vespertino (horarios desde las ${corteVesp}); los demás turnos laboran normal`
              : (trabaja ? 'Se trabaja' : 'No se trabaja');
      if(vent) tip += ` · Checador desincronizado de ${vent.ini} a ${vent.fin}: no se cuentan retardos ni omisión de entrada en ese rango`;
      if(FESTIVOS_LABELS[iso]) tip += ` — ${FESTIVOS_LABELS[iso]}`;
      if(!dentroPeriodo) tip += ' (fuera del periodo)';
      tip += ' · clic para cambiar';
      celda.title = tip;
      celda.onclick = () => toggleDia(iso, dow);
      grid.appendChild(celda);
    }
    wrap.appendChild(grid);
    cont.appendChild(wrap);
  }

  if(resumen){
    resumen.textContent = `${fmtIso(iniVal)} → ${fmtIso(finVal)}${nCambios?` · ${nCambios} día(s) modificado(s) a mano`:''}`;
  }
}
