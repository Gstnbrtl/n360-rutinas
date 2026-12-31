/* Funcional y Mi Hyrox: pantalla de clases, reloj con sonido y marcas. El contenido está en programa.js */
(function () {
  const P = window.N360_CLASES, DIA = 864e5
  const NIVELES = ['Inicial', 'Medio', 'Fuerte'], MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre']
  const DIA_CLASE = { funcional: 2, hyrox: 5 } // días desde el lunes
  const leer = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d } catch { return d } }
  const guardar = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch { /* modo privado */ } }
  const esc = (t) => String(t ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
  const fecha = (iso) => { const [a, m, d] = iso.split('-').map(Number); return new Date(a, m - 1, d) }
  const mas = (f, n) => new Date(f.getFullYear(), f.getMonth(), f.getDate() + n)
  const lunes = (f) => mas(f, -((f.getDay() + 6) % 7))
  const corta = (f) => f.getDate() + ' de ' + MESES[f.getMonth()]
  const reloj = (s) => { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0') }
  const quien = () => (typeof _portalClientId !== 'undefined' && _portalClientId) || 'entrenador'
  const claveMarcas = () => 'n360_clases_marcas_' + quien()

  let borrador = null, tocado = false
  let clase = 'funcional', semana = 0, parte = 'c', nivel = leer('n360_clases_nivel', 1), entrenador = false, ov, rl

  /** Número de semana desde el arranque: puede ser negativo si todavía no empezó. */
  function semanaDe(c, hoy = new Date()) { return Math.round((lunes(hoy) - fecha(P[c].inicio)) / DIA / 7) }
  /* Lo que edita el entrenador viaja a la nube dentro de ex_videos, en la clave '__clases__':
     { 'hyrox|3|c': sesión, 'hyrox|3|n': nombre de la semana, 'funcional|2|': sesión }. null = volver a la original. */
  const CLAVE = '__clases__'
  const cambios = () => (typeof exVideos === 'object' && exVideos && exVideos[CLAVE]) || {}
  const claveDe = (c, n, p) => c + '|' + n + '|' + (c === 'hyrox' ? p : '')
  const original = (c, n, p) => { const l = P[c].semanas, s = l[n % l.length]; return c === 'hyrox' ? s[p] : s }
  /** Lo editado vale para esa semana y para cuando se repite en los ciclos siguientes. */
  function vigente(c, n, p) {
    const e = cambios(), largo = P[c].semanas.length
    for (let i = n; i >= 0; i -= largo) { const v = e[claveDe(c, i, p)]; if (v) return v; if (v === null) break }
    return original(c, n, p)
  }
  const sesion = () => vigente(clase, semana, parte)
  const lunesDe = (n) => mas(fecha(P[clase].inicio), 7 * n)
  // Lleva la fecha para que las marcas de ciclos distintos no se pisen.
  const idSesion = () => clase + '|' + P[clase].inicio + '|' + semana + '|' + (clase === 'hyrox' ? parte : '')
  const dosis = (e) => { const d = Array.isArray(e[1]) ? e[1][nivel] : e[1]; return /^\d+$/.test(d) ? d + ' repeticiones' : d }

  /** Ejercicios que tocan en la vuelta v (con mitades, impares la A y pares la B). */
  const deVuelta = (b, v) => { if (!b.mitades) return b.ex; const h = Math.ceil(b.ex.length / 2); return v % 2 ? b.ex.slice(0, h) : b.ex.slice(h) }
  const activas = (b) => (b.activa || '').split(',').map((x) => x.trim()).filter(Boolean)

  function regla(b) {
    const v = b.vueltas === 1 ? '1 vuelta' : b.vueltas + ' vueltas', una = b.ex.length === 1
    if (b.tipo === 'intervalo') return `${b.trab} segundos de trabajo, ${b.desc} de ${b.activa ? 'pausa activa' : 'pausa'}. ${v}${b.pausa ? ', con ' + reloj(b.pausa) + ' entre vueltas' : ''}.`
    if (b.tipo === 'emom' && una) return `Una cada ${reloj(b.cada)}. ${b.vueltas} en total.`
    if (b.tipo === 'amrap' && una) return `${b.tope} minutos sin parar.`
    if (b.tipo === 'tiempo' && una && b.vueltas === 1) return `Tope: ${b.tope} minutos.`
    if (b.tipo === 'emom') return `${b.cada === 60 ? 'Cada minuto' : 'Cada ' + b.cada + ' segundos'}, el ejercicio que sigue. ${v}.`
    if (b.tipo === 'amrap') return `Todas las vueltas que puedas en ${b.tope} minutos.`
    if (b.tipo === 'tiempo') return `${b.vueltas > 1 ? b.vueltas + ' vueltas' : 'De arriba a abajo'}, lo antes posible. Tope: ${b.tope} minutos.`
    if (b.tipo === 'simulacro') return `En orden, con parciales. Tope: ${b.tope} minutos.`
    return ''
  }
  const BOTON = { intervalo: 'Abrir reloj', emom: 'Abrir reloj', amrap: 'Abrir reloj', tiempo: 'Abrir cronómetro', simulacro: 'Largar simulacro' }

  function armar() {
    ov = document.createElement('div')
    ov.id = 'ovClases'
    ov.setAttribute('role', 'dialog')
    ov.setAttribute('aria-modal', 'true')
    ov.setAttribute('aria-labelledby', 'clTitulo')
    document.body.append(ov)
    rl = document.createElement('div')
    rl.id = 'ovReloj'
    rl.setAttribute('role', 'dialog')
    rl.setAttribute('aria-modal', 'true')
    rl.setAttribute('aria-label', 'Reloj de la clase')
    document.body.append(rl)
    ov.addEventListener('click', (e) => {
      const b = e.target.closest('[data-a]')
      if (!b) return
      const v = b.dataset.v
      const a = b.dataset.a
      if (a === 'cerrar') return cerrar()
      if (a === 'editar') return editar()
      if (a.startsWith('e-')) return accionEditor(a.slice(2), b)
      if (a === 'reloj') return abrirReloj(sesion().bloques[v])
      if (a === 'marca') return anotar(ov.querySelector('.cl-marca input').value.trim())
      if (a === 'nivel') { nivel = Number(v); guardar('n360_clases_nivel', nivel) }
      if (a === 'parte') parte = v
      if (a === 'semana') semana += Number(v)
      if (a === 'clase') { clase = v; semana = Math.max(0, semanaDe(clase)) }
      pintar()
      if (a !== 'nivel') ov.scrollTop = 0
      ov.querySelector(`[data-a="${a}"][data-v="${v}"]:not(:disabled)`)?.focus()
    })
    ov.addEventListener('input', () => { if (borrador) tocado = true })
    ov.addEventListener('change', cambioEditor)
    addEventListener('keydown', (e) => {
      if (e.key !== 'Escape' || document.querySelector('#ov3D.on')) return
      if (rl.classList.contains('on')) cerrarReloj()
      else if (ov.classList.contains('on')) (borrador ? cancelar() : cerrar())
    })
  }

  function abrir(c, esEntrenador) {
    if (!ov) armar()
    clase = c
    entrenador = Boolean(esEntrenador)
    semana = Math.max(0, semanaDe(c))
    // Se abre en lo que toca: sábado la clase, en la semana la rutina A.
    parte = [6, 0].includes(new Date().getDay()) ? 'c' : 'a'
    pintar()
    ov.classList.add('on')
    ov.scrollTop = 0
    document.documentElement.style.overflow = 'hidden'
    ov.querySelector('[data-a=cerrar]').focus()
  }
  function cerrar() {
    if (borrador && !soltar()) return
    ov.classList.remove('on')
    document.documentElement.style.overflow = ''
  }

  function pintar() {
    const ses = sesion(), ahora = semanaDe(clase), hx = clase === 'hyrox'
    const total = ses.bloques.reduce((s, b) => s + b.m, 0)
    const boton = (a, v, texto, puesto, mudo) => `<button type="button" class="cl-b" data-a="${a}" data-v="${v}" ${puesto === undefined ? '' : `aria-pressed="${puesto}"`} ${mudo ? 'disabled' : ''}>${texto}</button>`
    const tope = entrenador ? Infinity : Math.max(0, ahora)
    const dia = mas(lunesDe(semana), DIA_CLASE[clase])
    let h = `<div class="cl-top"><button type="button" class="cl-b" data-a="cerrar">Volver</button><h2 id="clTitulo">${hx ? 'Mi Hyrox' : 'Funcional'}</h2></div><div class="cl-cuerpo">`
    if (entrenador) h += `<div class="cl-seg">${boton('clase', 'funcional', 'Funcional', !hx)}${boton('clase', 'hyrox', 'Hyrox', hx)}</div>`
    h += `<div class="cl-semana"><button type="button" class="cl-b" data-a="semana" data-v="-1" aria-label="Semana anterior" ${semana <= 0 ? 'disabled' : ''}>&#8592;</button>
      <div><strong>${hx ? esc(vigente('hyrox', semana, 'n')) : 'Miércoles ' + corta(dia)}</strong>${semana === ahora ? 'Esta semana' : 'Semana del ' + corta(lunesDe(semana))}</div>
      <button type="button" class="cl-b" data-a="semana" data-v="1" aria-label="Semana siguiente" ${semana >= tope ? 'disabled' : ''}>&#8594;</button></div>`
    if (ahora < 0) h += `<p class="cl-aviso">${hx ? `Hyrox arranca la semana del ${corta(fecha(P.hyrox.inicio))}. La primera clase es el sábado ${corta(mas(fecha(P.hyrox.inicio), 5))}. ${entrenador ? '' : 'Mientras tanto, mirá cómo viene la primera semana.'}` : `La primera clase es el miércoles ${corta(mas(fecha(P.funcional.inicio), 2))}.`}</p>`
    if (hx) h += `<div class="cl-seg">${boton('parte', 'a', 'Rutina A', parte === 'a')}${boton('parte', 'b', 'Rutina B', parte === 'b')}${boton('parte', 'c', 'Sábado', parte === 'c')}</div>`
    h += `<h3 class="cl-h">${esc(ses.n)}</h3><p class="cl-foco">${esc(ses.foco)}. Dura unos ${total} minutos.</p>`
    if (hx && parte !== 'c') h += '<p class="cl-nota">Hacela el día que quieras de lunes a jueves. Dejá un día libre entre la A y la B, y llegá descansado al sábado.</p>'
    if (entrenador) h += `<button type="button" class="cl-go cl-editar" data-a="editar">Editar esta clase</button>${cambios()[claveDe(clase, semana, parte)] ? '<p class="cl-nota">Esta clase tiene cambios tuyos.</p>' : ''}`
    h += `<div class="cl-seg" role="group" aria-label="Nivel">${NIVELES.map((n, i) => boton('nivel', i, n, nivel === i)).join('')}</div>`
    ses.bloques.forEach((b, i) => {
      h += `<section class="cl-bl ${b.tipo === 'libre' ? '' : 'fuerte'}"><header><h3>${esc(b.t)}</h3><span>${b.m} min</span></header>`
      if (regla(b)) h += `<p class="cl-regla">${regla(b)}</p>`
      if (b.nota) h += `<p class="cl-nota">${esc(b.nota)}</p>`
      h += '<ol>' + b.ex.map((e, j) => `${b.mitades && j % Math.ceil(b.ex.length / 2) === 0 ? `<li class="cl-mitad">${j ? 'Mitad B: vueltas pares' : 'Mitad A: vueltas impares'}</li>` : ''}<li><i>${j + 1}</i><div><b>${esc(e[0])}</b><em>${esc(dosis(e))}</em>${e[2] ? `<small>${esc(e[2])}</small>` : ''}</div>${btn3D(e[0], { i: dosis(e) })}</li>`).join('') + '</ol>'
      if (b.tipo === 'intervalo' && activas(b).length) h += `<p class="cl-extra"><b>Pausa activa</b>${esc(activas(b).join(', '))}. Uno por pausa, en orden.</p>`
      if (b.tipo === 'intervalo' && b.run) h += `<p class="cl-extra run"><b>Run al terminar cada vuelta: ${esc(b.run[nivel])}</b>${esc(b.runAlt)}</p>`
      if (BOTON[b.tipo]) h += `<button type="button" class="cl-go" data-a="reloj" data-v="${i}">${BOTON[b.tipo]}</button>`
      h += '</section>'
    })
    if (!entrenador) h += marcas()
    if (hx) h += `<section class="cl-bl"><header><h3>Pesos oficiales de carrera</h3></header><p class="cl-nota">Son la meta, no el punto de partida. El trineo incluye su propio peso. Son 8 runs de 1 km, uno antes de cada estación.</p><div class="cl-tabla"><table>
      <tr><th>Estación</th><th>Mujeres</th><th>Varones</th></tr><tr><td>SkiErg</td><td>1000 m</td><td>1000 m</td></tr><tr><td>Empuje de trineo, 50 m</td><td>102 kg</td><td>152 kg</td></tr><tr><td>Arrastre de trineo, 50 m</td><td>78 kg</td><td>103 kg</td></tr><tr><td>Burpee con salto largo</td><td>80 m</td><td>80 m</td></tr><tr><td>Remo</td><td>1000 m</td><td>1000 m</td></tr><tr><td>Granjero, 200 m</td><td>2 x 16 kg</td><td>2 x 24 kg</td></tr><tr><td>Zancadas, 100 m</td><td>10 kg</td><td>20 kg</td></tr><tr><td>Wall ball, 100</td><td>4 kg</td><td>6 kg</td></tr></table></div></section>`
    h += '<p class="cl-nota">Si sentís dolor, mareo o falta de aire que no afloja, pará y avisale al profe.</p></div>'
    ov.innerHTML = h
  }

  /* ── Editor del entrenador ── */
  const TIPOS = { libre: 'Sin reloj', intervalo: 'Intermitente (trabajo y descanso)', emom: 'Cada minuto (EMOM)', amrap: 'AMRAP', tiempo: 'Por tiempo', simulacro: 'Simulacro por tramos' }
  // campo: [etiqueta, mínimo, máximo, valor inicial]
  const CAMPOS = { trab: ['Trabajo (seg)', 5, 1800, 40], desc: ['Descanso (seg)', 0, 600, 20], cada: ['Cada cuántos seg', 15, 600, 60], vueltas: ['Vueltas', 1, 50, 3], pausa: ['Pausa entre vueltas (seg)', 0, 900, 60], tope: ['Duración o tope (min)', 1, 120, 15] }
  const USA = { libre: [], intervalo: ['trab', 'desc', 'vueltas', 'pausa'], emom: ['cada', 'vueltas'], amrap: ['tope'], tiempo: ['vueltas', 'tope'], simulacro: ['tope'] }
  const copia = (x) => JSON.parse(JSON.stringify(x))
  const EJ = () => ['', ['', '', ''], '']

  /** Minutos que dura el reloj del bloque. */
  function minutosReloj(b) {
    if (b.tipo === 'intervalo') {
      let n = 0
      for (let v = 1; v <= b.vueltas; v++) n += deVuelta(b, v).length
      return ((b.trab + b.desc) * n - b.desc + b.pausa * (b.vueltas - 1)) / 60 + (b.run ? b.runMin * b.vueltas : 0)
    }
    if (b.tipo === 'emom') return (b.cada * b.vueltas * b.ex.length) / 60
    return b.tipo === 'libre' ? 0 : b.tope
  }
  function nombresEj() {
    const s = new Set()
    P.funcional.semanas.concat(P.hyrox.semanas.flatMap((w) => [w.a, w.b, w.c])).forEach((x) => x.bloques.forEach((b) => b.ex.forEach((e) => s.add(e[0]))))
    Object.values(window.N360_3D?.nombres || {}).forEach((n) => s.add(n))
    return [...s].sort((a, b) => a.localeCompare(b))
  }
  function editar() {
    borrador = copia(sesion())
    if (clase === 'hyrox') borrador.sem = vigente('hyrox', semana, 'n')
    tocado = false
    pintarEditor()
    ov.scrollTop = 0
    ov.querySelector('[data-a=e-cancelar]').focus()
  }
  const soltar = () => { if (tocado && !confirm('Hay cambios sin guardar. ¿Salir igual?')) return false; borrador = null; tocado = false; return true }
  function cancelar() { if (soltar()) { pintar(); ov.scrollTop = 0; ov.querySelector('[data-a=editar]').focus() } }

  function pintarEditor() {
    const d = borrador, hx = clase === 'hyrox'
    const campo = (et, attrs, valor, tipo = 'text') => `<label class="ed-c"><span>${et}</span><input type="${tipo}" ${attrs} value="${esc(valor)}"></label>`
    const bot = (a, txt, attrs = '', et = '') => `<button type="button" class="cl-b" data-a="e-${a}" ${attrs} ${et ? `aria-label="${et}"` : ''}>${txt}</button>`
    const opciones = ['funcional', 'hyrox'].map((c) => `<optgroup label="${c === 'hyrox' ? 'Hyrox' : 'Funcional'}">` + P[c].semanas.map((s, i) => (c === 'hyrox' ? ['a', 'b', 'c'] : ['']).map((p) => `<option value="${c}|${i}|${p}">${esc(`Semana ${i + 1}: ${vigente(c, i, p).n}`)}</option>`).join('')).join('') + '</optgroup>').join('')
    ov.innerHTML = `<div class="cl-top">${bot('cancelar', 'Cancelar')}<h2 id="clTitulo">Editar clase</h2>${bot('guardar', 'Guardar', 'aria-pressed="true"')}</div><div class="cl-cuerpo ed">
      <p class="cl-aviso">${hx ? 'Hyrox, semana del ' + corta(lunesDe(semana)) + ', ' + { a: 'Rutina A', b: 'Rutina B', c: 'Sábado' }[parte] : 'Funcional, miércoles ' + corta(mas(lunesDe(semana), 2))}. Al guardar, tus clientes ven el cambio la próxima vez que abran la app.</p>
      <label class="ed-c"><span>Usar otra clase como base (opcional)</span><select data-base><option value="">Seguir con esta</option>${opciones}</select></label>
      ${hx ? campo('Nombre de la semana', 'data-g="sem" maxlength="60"', d.sem) : ''}${campo('Nombre de la clase', 'data-g="n" maxlength="60"', d.n)}${campo('De qué se trata', 'data-g="foco" maxlength="140"', d.foco)}
      <datalist id="edNombres">${nombresEj().map((n) => `<option value="${esc(n)}">`).join('')}</datalist>
      ${d.bloques.map((b, i) => `<section class="cl-bl" data-b="${i}"><header><h3>Bloque ${i + 1}</h3><div class="ed-m">${bot('subir', '&#8593;', i ? '' : 'disabled', 'Subir bloque ' + (i + 1))}${bot('bajar', '&#8595;', i < d.bloques.length - 1 ? '' : 'disabled', 'Bajar bloque ' + (i + 1))}${bot('sacar', 'Quitar', '', 'Quitar bloque ' + (i + 1))}</div></header>
        ${campo('Título', 'data-f="t" maxlength="70"', b.t)}
        <label class="ed-c"><span>Cómo se hace</span><select data-f="tipo">${Object.entries(TIPOS).map(([k, v]) => `<option value="${k}" ${k === b.tipo ? 'selected' : ''}>${v}</option>`).join('')}</select></label>
        <div class="ed-g">${campo('Minutos en total', 'data-f="m" data-num min="1" max="120" inputmode="numeric"', b.m, 'number')}${USA[b.tipo].map((k) => campo(CAMPOS[k][0], `data-f="${k}" data-num min="${CAMPOS[k][1]}" max="${CAMPOS[k][2]}" inputmode="numeric"`, b[k], 'number')).join('')}</div>
        <label class="ed-c"><span>Indicación para la gente</span><textarea data-f="nota" rows="3" maxlength="300">${esc(b.nota)}</textarea></label>
        ${b.tipo === 'intervalo' ? `<label class="ed-ck"><input type="checkbox" data-mit ${b.mitades ? 'checked' : ''}> Dos mitades: vueltas impares la A, pares la B</label>
        ${campo('Pausa activa, separada por comas (opcional)', 'data-f="activa" maxlength="140" placeholder="Jumping jacks, Skipping"', b.activa || '')}
        <fieldset class="ed-e"><legend>Run entre vueltas (opcional)</legend>${NIVELES.map((n, l) => campo(n, `data-run="${l}" maxlength="40" placeholder="Ej: 500 m"`, b.run ? b.run[l] : '')).join('')}${campo('Minutos que lleva cada run', 'data-runmin min="1" max="30" step="0.1" inputmode="decimal"', b.runMin || 3, 'number')}${campo('Para quien no corre', 'data-runalt maxlength="140"', b.runAlt || '')}</fieldset>` : ''}
        ${b.ex.map((e, j) => { const niv = Array.isArray(e[1]); return `<fieldset class="ed-e" data-e="${j}"><legend>Ejercicio ${j + 1}</legend><div class="ed-m">${bot('esubir', '&#8593;', j ? '' : 'disabled', 'Subir ejercicio')}${bot('ebajar', '&#8595;', j < b.ex.length - 1 ? '' : 'disabled', 'Bajar ejercicio')}${bot('esacar', 'Quitar', '', 'Quitar ejercicio')}</div>
          ${campo('Ejercicio', 'data-x="0" list="edNombres" maxlength="70"', e[0])}
          <label class="ed-ck"><input type="checkbox" data-niv ${niv ? 'checked' : ''}> Distinto para cada nivel</label>
          ${niv ? NIVELES.map((n, l) => campo(n, `data-l="${l}" maxlength="120"`, e[1][l])).join('') : campo('Cantidad', 'data-l="todo" maxlength="120"', e[1])}
          ${campo('Reemplazo, por ejemplo para quien no corre (opcional)', 'data-x="2" maxlength="140"', e[2] || '')}</fieldset>` }).join('')}
        ${bot('emas', '+ Agregar ejercicio')}</section>`).join('')}
      <button type="button" class="cl-go" data-a="e-mas">+ Agregar bloque</button>
      <div class="cl-seg ed-pie">${bot('original', 'Volver a la original')}${bot('guardar', 'Guardar', 'aria-pressed="true"')}</div></div>`
  }

  /** Pasa lo escrito en pantalla al borrador. */
  function leerEditor() {
    const d = borrador
    ov.querySelectorAll('[data-g]').forEach((i) => { d[i.dataset.g] = i.value.trim() })
    ov.querySelectorAll('[data-b]').forEach((s) => {
      const b = d.bloques[s.dataset.b]
      s.querySelectorAll('[data-f]').forEach((i) => {
        const f = i.dataset.f
        if (!('num' in i.dataset)) { b[f] = i.value.trim(); return }
        const n = Math.round(Number(i.value)), min = Number(i.min)
        b[f] = i.value === '' || !Number.isFinite(n) ? (CAMPOS[f] ? CAMPOS[f][3] : 10) : Math.min(Number(i.max), Math.max(min, n))
      })
      USA[b.tipo].forEach((k) => { b[k] ??= CAMPOS[k][3] })
      if (s.querySelector('[data-mit]')) {
        b.mitades = s.querySelector('[data-mit]').checked
        const run = [0, 1, 2].map((l) => s.querySelector(`[data-run="${l}"]`).value.trim()), uno = run[1] || run[0] || run[2]
        // Si se completa un solo nivel, vale para todos.
        b.run = uno ? run.map((x) => x || uno) : null
        b.runMin = Math.min(30, Math.max(1, Number(s.querySelector('[data-runmin]').value) || 3))
        b.runAlt = s.querySelector('[data-runalt]').value.trim()
      }
      s.querySelectorAll('[data-e]').forEach((c) => {
        const e = b.ex[c.dataset.e], v = (q) => c.querySelector(q)?.value.trim() ?? ''
        e[0] = v('[data-x="0"]')
        e[2] = v('[data-x="2"]')
        const una = c.querySelector('[data-l=todo]')
        e[1] = una ? una.value.trim() : [0, 1, 2].map((l) => v(`[data-l="${l}"]`))
        const niv = c.querySelector('[data-niv]').checked
        if (niv && una) e[1] = [e[1], e[1], e[1]]
        if (!niv && !una) e[1] = e[1][1] || e[1][0]
      })
    })
  }
  function cambioEditor(e) {
    if (!borrador) return
    if (e.target.matches('[data-base]')) {
      if (!e.target.value) return
      if (tocado && !confirm('Se reemplaza lo que cambiaste en esta pantalla. ¿Seguir?')) { e.target.value = ''; return }
      const [c, n, p] = e.target.value.split('|'), sem = borrador.sem
      borrador = copia(vigente(c, Number(n), p))
      if (clase === 'hyrox') borrador.sem = sem
      tocado = true
      pintarEditor()
      return
    }
    tocado = true
    if (!e.target.matches('[data-niv], [data-f=tipo]')) return
    const bloque = e.target.closest('[data-b]').dataset.b, ej = e.target.closest('[data-e]')?.dataset.e
    leerEditor()
    pintarEditor()
    ov.querySelector(ej === undefined ? `[data-b="${bloque}"] [data-f=tipo]` : `[data-b="${bloque}"] [data-e="${ej}"] [data-niv]`).focus()
  }
  function accionEditor(a, boton) {
    if (a === 'cancelar') return cancelar()
    if (a === 'guardar') return guardarEdicion()
    if (a === 'original') return volverOriginal()
    const i = Number(boton.closest('[data-b]')?.dataset.b), j = Number(boton.closest('[data-e]')?.dataset.e)
    leerEditor()
    const l = borrador.bloques, ex = l[i]?.ex
    const mover = (lista, de, a2) => lista.splice(a2, 0, lista.splice(de, 1)[0])
    let foco = `[data-b="${i}"] [data-f=t]`
    if (a === 'sacar') { if (!confirm(`¿Quitar el bloque "${l[i].t || i + 1}" con sus ejercicios?`)) return; l.splice(i, 1); foco = '[data-a=e-mas]' }
    if (a === 'subir') { mover(l, i, i - 1); foco = `[data-b="${i - 1}"] [data-f=t]` }
    if (a === 'bajar') { mover(l, i, i + 1); foco = `[data-b="${i + 1}"] [data-f=t]` }
    if (a === 'mas') { l.push({ t: '', m: 10, tipo: 'libre', nota: '', ex: [EJ()] }); foco = `[data-b="${l.length - 1}"] [data-f=t]` }
    if (a === 'emas') { ex.push(EJ()); foco = `[data-b="${i}"] [data-e="${ex.length - 1}"] [data-x="0"]` }
    if (a === 'esacar') { ex.splice(j, 1); foco = `[data-b="${i}"] [data-a=e-emas]` }
    if (a === 'esubir') { mover(ex, j, j - 1); foco = `[data-b="${i}"] [data-e="${j - 1}"] [data-x="0"]` }
    if (a === 'ebajar') { mover(ex, j, j + 1); foco = `[data-b="${i}"] [data-e="${j + 1}"] [data-x="0"]` }
    tocado = true
    pintarEditor()
    ov.querySelector(foco)?.focus()
  }

  /** Guarda en este equipo y en la nube. `cambiar` recibe el mapa de clases editadas. */
  async function subir(cambiar) {
    let nube = null
    if (currentUser) {
      // Se parte de lo último que hay en la nube, por si se editó desde otro equipo.
      const { data, error } = await supa.from('db_overrides').select('ex_videos').eq('user_id', currentUser.id).maybeSingle()
      if (error) throw error
      nube = data
    }
    const todo = { ...(nube?.ex_videos || exVideos) }
    todo[CLAVE] = { ...todo[CLAVE] }
    cambiar(todo[CLAVE])
    if (currentUser) {
      const fila = { ex_videos: todo, updated_at: new Date().toISOString() }
      const t = supa.from('db_overrides')
      const { data, error } = await (nube ? t.update(fila).eq('user_id', currentUser.id) : t.insert({ user_id: currentUser.id, ...fila })).select('user_id')
      if (error) throw error
      if (!data?.length) throw new Error('No se guardó ninguna fila')
    }
    exVideos = todo
    guardar('n360_ex_videos', exVideos)
  }
  async function terminarEdicion(cambiar, mensaje) {
    const botones = ov.querySelectorAll('[data-a^="e-"]')
    botones.forEach((b) => { b.dataset.antes = b.disabled ? '1' : ''; b.disabled = true })
    try {
      await subir(cambiar)
    } catch (e) {
      console.error('clases:', e)
      botones.forEach((b) => { b.disabled = b.dataset.antes === '1' })
      showToast('⚠ No se pudo guardar. Revisá la conexión y probá de nuevo: tus cambios siguen en pantalla.', 6000)
      return
    }
    borrador = null
    tocado = false
    pintar()
    ov.scrollTop = 0
    ov.querySelector('[data-a=editar]').focus()
    showToast(currentUser ? mensaje : 'Guardado solo en este equipo: no hay sesión iniciada')
  }
  function guardarEdicion() {
    leerEditor()
    const d = copia(borrador), sem = d.sem
    delete d.sem
    d.bloques.forEach((b) => {
      b.ex = b.ex.filter((e) => e[0]).map((e) => (e[2] ? e : e.slice(0, 2)))
      Object.keys(CAMPOS).forEach((k) => { if (!USA[b.tipo].includes(k)) delete b[k] })
      if (b.tipo !== 'intervalo' || !b.run) { delete b.run; delete b.runMin; delete b.runAlt }
      if (b.tipo !== 'intervalo' || !b.mitades || b.ex.length < 2) delete b.mitades
      if (b.tipo !== 'intervalo' || !b.activa) delete b.activa
      b.t ||= TIPOS[b.tipo]
      b.m = Math.max(b.m, Math.ceil(minutosReloj(b)))
    })
    d.bloques = d.bloques.filter((b) => b.ex.length)
    if (!d.n) return showToast('⚠ Ponele un nombre a la clase')
    if (!d.bloques.length) return showToast('⚠ La clase necesita al menos un ejercicio')
    const k = claveDe(clase, semana, parte), kn = claveDe(clase, semana, 'n'), semCambio = clase === 'hyrox' && sem && sem !== vigente('hyrox', semana, 'n')
    return terminarEdicion((m) => { m[k] = d; if (semCambio) m[kn] = sem }, '✓ Clase guardada')
  }
  function volverOriginal() {
    if (!confirm('Se pierden tus cambios en esta clase y vuelve la original. ¿Seguir?')) return
    const k = claveDe(clase, semana, parte)
    // null frena también los cambios heredados del ciclo anterior.
    return terminarEdicion((m) => { if (semana >= P[clase].semanas.length) m[k] = null; else delete m[k] }, '✓ Volvió la clase original')
  }

  /* ── Marcas (quedan en este celular) ── */
  function marcas() {
    const todas = leer(claveMarcas(), []), mia = todas.find((m) => m.id === idSesion())
    const otras = todas.filter((m) => m.clase === clase && m.id !== idSesion()).slice(-5).reverse()
    return `<section class="cl-bl"><header><h3>Tu marca</h3></header><p class="cl-nota">Anotá tus vueltas o tu tiempo. Queda guardado en este celular.</p>
      <div class="cl-marca"><input type="text" maxlength="60" aria-label="Tu marca de hoy" placeholder="Ej: 6 vueltas, 32:10" value="${esc(mia?.texto)}"><button type="button" class="cl-b" data-a="marca">Guardar</button></div>
      ${otras.length ? '<ul class="cl-hist">' + otras.map((m) => `<li><span>${esc(m.nombre)}, ${esc(NIVELES[m.nivel])}</span><b>${esc(m.texto)}</b></li>`).join('') + '</ul>' : ''}</section>`
  }
  function anotar(texto, parciales) {
    const todas = leer(claveMarcas(), []).filter((m) => m.id !== idSesion())
    if (texto) todas.push({ id: idSesion(), clase, nombre: sesion().n, nivel, texto, parciales, f: Date.now() })
    guardar(claveMarcas(), todas.slice(-80))
    showToast(texto ? 'Marca guardada' : 'Marca borrada')
    pintar()
  }

  /* ── Reloj ── */
  let R = null, audio = null, bloqueo = null
  function sonar(...notas) {
    if (!audio) return
    notas.forEach(([hz, cuando, dura]) => {
      const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + cuando
      o.frequency.value = hz
      g.gain.setValueAtTime(0.35, t)
      g.gain.exponentialRampToValueAtTime(0.001, t + dura)
      o.connect(g).connect(audio.destination)
      o.start(t)
      o.stop(t + dura)
    })
  }
  async function pantallaPrendida(si) {
    try {
      if (si && navigator.wakeLock) bloqueo = await navigator.wakeLock.request('screen')
      else if (!si && bloqueo) { await bloqueo.release(); bloqueo = null }
    } catch { /* el celular no lo permite */ }
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden && R?.desde) pantallaPrendida(true) })

  function abrirReloj(b) {
    const fases = [{ f: 'listo', d: 10, e: b.ex[0], v: 1 }]
    if (b.tipo === 'intervalo' || b.tipo === 'emom') {
      const act = b.tipo === 'intervalo' ? activas(b) : []
      let np = 0
      for (let v = 1; v <= b.vueltas; v++) deVuelta(b, v).forEach((e, i, lista) => {
        const ultimo = i === lista.length - 1, fin = ultimo && v === b.vueltas, sigue = ultimo ? deVuelta(b, v + 1)[0] : lista[i + 1]
        fases.push({ f: 'trabajo', d: b.tipo === 'emom' ? b.cada : b.trab, e, v })
        if (b.tipo === 'emom') return
        if (ultimo && b.run) {
          // El run no tiene tope: cada uno avisa cuando vuelve.
          fases.push({ f: 'run', d: Infinity, sube: true, e: ['Run', b.run, b.runAlt], v })
          if (!fin) fases.push({ f: 'listo', d: 15 + (b.pausa || 0), e: sigue, v: v + 1 })
        } else if (!fin) {
          const d = ultimo && b.pausa ? b.desc + b.pausa : b.desc
          if (d) fases.push({ f: 'descanso', d, e: sigue, v: ultimo ? v + 1 : v, act: act.length ? act[np++ % act.length] : '' })
        }
      })
    } else fases.push({ f: 'trabajo', d: b.tope * 60, sube: b.tipo !== 'amrap' })
    // `desde` es la hora de inicio de la fase; `pasado`, los segundos ya corridos al pausar.
    R = { b, fases, i: 0, desde: 0, pasado: 0, vueltas: 0, tramo: 0, cortes: [], aviso: -1 }
    try { audio ||= new (window.AudioContext || window.webkitAudioContext)(); audio.resume() } catch { audio = null }
    rl.innerHTML = `<div class="re-top"><span class="re-arriba"></span><button type="button" aria-label="Cerrar reloj">&#x2715;</button></div><div style="width:100%"><div class="re-fase"></div><div class="re-num" role="timer"></div><div class="re-ej"></div><div class="re-dosis"></div><div class="re-sig"></div><ul class="re-lista"></ul></div><div class="re-bot"></div>`
    rl.querySelector('.re-top button').onclick = cerrarReloj
    rl.classList.add('on')
    botones()
    cuadro()
    rl.querySelector('.ppal').focus()
    clearInterval(R.t)
    R.t = setInterval(cuadro, 200)
  }
  function cerrarReloj() {
    if (R?.desde && R.fases[R.i] && !confirm('El reloj está corriendo. ¿Cerrarlo?')) return
    clearInterval(R?.t)
    R = null
    rl.classList.remove('on')
    pantallaPrendida(false)
  }
  const van = () => R.pasado + (R.desde ? (Date.now() - R.desde) / 1000 : 0)
  function marcha() {
    if (R.desde) { R.pasado = van(); R.desde = 0; pantallaPrendida(false) }
    else { R.desde = Date.now(); audio?.resume(); pantallaPrendida(true) }
    botones()
    cuadro()
  }
  function pasar(sobra = 0) {
    R.i++
    R.pasado = 0
    R.aviso = -1
    if (R.desde) R.desde = Date.now() - sobra * 1000
    const f = R.fases[R.i]
    if (!f) return terminar()
    sonar(...(f.f === 'trabajo' || f.f === 'run' ? [[880, 0, 0.5]] : [[440, 0, 0.35]]))
    botones()
  }
  function terminar() {
    R.i = R.fases.length
    R.desde = 0
    pantallaPrendida(false)
    sonar([660, 0, 0.25], [880, 0.25, 0.25], [1100, 0.5, 0.7])
    botones()
  }
  /** Tramo de simulacro o vuelta cumplida. */
  function sumar() {
    const seg = van()
    if (R.b.tipo === 'amrap') R.vueltas++
    else {
      R.cortes.push(seg)
      const meta = R.b.tipo === 'simulacro' ? R.b.ex.length : R.b.vueltas
      if (R.cortes.length >= meta) { R.total = seg; terminar() } else sonar([880, 0, 0.2])
    }
    cuadro()
  }
  function botones() {
    const caja = rl.querySelector('.re-bot'), f = R.fases[R.i], tipo = R.b.tipo
    const poner = (texto, hacer, ppal) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = texto; b.onclick = hacer; if (ppal) b.className = 'ppal'; caja.append(b) }
    caja.replaceChildren()
    if (!f) {
      const texto = tipo === 'amrap' ? R.vueltas + (R.vueltas === 1 ? ' vuelta' : ' vueltas') : R.total ? reloj(R.total) : ''
      if (texto && !entrenador) poner('Guardar ' + texto, () => { const c = R.cortes; cerrarReloj(); anotar(texto, c) }, true)
      poner('Cerrar', cerrarReloj, !texto || entrenador)
      return
    }
    const corre = Boolean(R.desde)
    if (!corre) poner(R.i || R.pasado ? 'Seguir' : 'Empezar', marcha, true)
    else {
      poner('Pausa', marcha)
      if (f.f === 'run') poner('Ya volví', () => { pasar(); cuadro() }, true)
      else if (f.f === 'listo' || tipo === 'intervalo' || tipo === 'emom') poner('Saltar', () => { pasar(); cuadro() }, true)
      else poner(tipo === 'simulacro' ? 'Tramo listo' : tipo === 'amrap' || R.b.vueltas > 1 ? 'Vuelta lista' : 'Terminé', sumar, true)
    }
  }
  function cuadro() {
    if (!R) return
    // Si el celular se durmió, avanza todas las fases que hayan pasado.
    while (R.desde && R.fases[R.i] && van() >= R.fases[R.i].d) pasar(van() - R.fases[R.i].d)
    const $ = (s) => rl.querySelector(s), b = R.b, f = R.fases[R.i], porTurno = b.tipo === 'intervalo' || b.tipo === 'emom'
    const texto = (s, t) => { if ($(s).textContent !== t) $(s).textContent = t }
    rl.dataset.f = f ? f.f : 'fin'
    if (!f) {
      texto('.re-arriba', b.t)
      texto('.re-fase', '¡Terminaste!')
      texto('.re-num', b.tipo === 'amrap' ? String(R.vueltas) : R.total ? reloj(R.total) : '')
      texto('.re-ej', b.tipo === 'amrap' ? (R.vueltas === 1 ? 'vuelta' : 'vueltas') : R.total ? '' : porTurno ? 'Buen trabajo' : 'Se cumplió el tope de tiempo')
      texto('.re-dosis', '')
      texto('.re-sig', '')
      parciales()
      return
    }
    const seg = van(), queda = Math.ceil(f.d - seg)
    if (R.desde && !f.sube && queda <= 3 && queda > 0 && queda !== R.aviso) { R.aviso = queda; sonar([660, 0, 0.12]) }
    texto('.re-arriba', porTurno ? 'Vuelta ' + f.v + ' de ' + b.vueltas : b.t)
    texto('.re-fase', f.act || { listo: 'Preparate', trabajo: porTurno ? 'Trabajo' : 'En marcha', descanso: 'Descanso', run: 'A correr' }[f.f])
    texto('.re-num', f.sube ? reloj(seg) : porTurno || f.f === 'listo' ? (queda > 99 ? reloj(queda) : String(queda)) : reloj(queda))
    let e = f.e, sig = ''
    if (porTurno && f.f === 'trabajo') { const n = R.fases[R.i + 1]; sig = n ? 'Después: ' + (n.f === 'run' ? 'Run ' + b.run[nivel] : n.e[0]) : 'Es el último' }
    if (porTurno && f.f === 'descanso') sig = 'Es lo que viene'
    if (f.f === 'run') sig = b.runAlt || ''
    if (b.tipo === 'simulacro' && f.f === 'trabajo') { e = b.ex[R.cortes.length]; const n = b.ex[R.cortes.length + 1]; sig = `Tramo ${R.cortes.length + 1} de ${b.ex.length}. ` + (n ? 'Después: ' + n[0] : 'Es el último') }
    if (b.tipo === 'amrap' && f.f === 'trabajo') sig = 'Vueltas: ' + R.vueltas
    if (b.tipo === 'tiempo' && f.f === 'trabajo' && b.vueltas > 1) sig = `Vuelta ${R.cortes.length + 1} de ${b.vueltas}`
    texto('.re-ej', e ? e[0] : '')
    texto('.re-dosis', e ? dosis(e) : '')
    texto('.re-sig', sig)
    if (!e) { const html = b.ex.map((x) => `<li><span>${esc(x[0])}</span><span>${esc(dosis(x))}</span></li>`).join(''); if (R.lista !== html) $('.re-lista').innerHTML = R.lista = html }
    else if (R.lista) $('.re-lista').innerHTML = R.lista = ''
  }
  function parciales() {
    const b = R.b, html = R.cortes.length > 1 ? R.cortes.map((c, i) => `<li><span>${esc(b.tipo === 'simulacro' ? b.ex[i][0] : 'Vuelta ' + (i + 1))}</span><span>${reloj(c - (R.cortes[i - 1] || 0))}</span></li>`).join('') : ''
    if (R.lista !== html) rl.querySelector('.re-lista').innerHTML = R.lista = html
  }

  /* ── Tarjetas del inicio ── */
  function tarjetas() {
    const caja = document.getElementById('portalClases')
    if (!caja) return
    const hoy = new Date().getDay()
    const una = (c) => {
      const n = semanaDe(c), hx = c === 'hyrox', s = vigente(c, Math.max(0, n), 'c'), d = mas(fecha(P[c].inicio), 7 * Math.max(0, n) + DIA_CLASE[c])
      const sub = hoy === (hx ? 6 : 3) && n >= 0 ? 'Hoy hay clase: ' + s.n.replace('Sábado: ', '') : n < 0 ? 'Arranca el ' + corta(d) : hx ? '2 rutinas y la clase del sábado' : 'Esta semana: ' + s.n
      return `<button type="button" class="cl-tarjeta" style="background-image:url(media/GYM${hx ? 4 : 2}.jpeg)" onclick="N360Clases.abrir('${c}')"><span class="cl-dia">${d.getDate()}<small>${hx ? 'Sáb' : 'Mié'}</small></span><span><b>${hx ? 'Mi Hyrox' : 'Funcional'}</b><span class="cl-sub">${esc(sub)}</span></span></button>`
    }
    caja.innerHTML = una('funcional') + una('hyrox')
  }

  window.N360Clases = { abrir, tarjetas, semanaDe }
})()
