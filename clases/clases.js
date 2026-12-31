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

  let clase = 'funcional', semana = 0, parte = 'c', nivel = leer('n360_clases_nivel', 0), entrenador = false, ov, rl

  /** Número de semana desde el arranque: puede ser negativo si todavía no empezó. */
  function semanaDe(c, hoy = new Date()) { return Math.round((lunes(hoy) - fecha(P[c].inicio)) / DIA / 7) }
  const contenido = () => { const s = P[clase].semanas; return s[semana % s.length] }
  const sesion = () => (clase === 'funcional' ? contenido() : contenido()[parte])
  const lunesDe = (n) => mas(fecha(P[clase].inicio), 7 * n)
  // Lleva la fecha para que las marcas de ciclos distintos no se pisen.
  const idSesion = () => clase + '|' + P[clase].inicio + '|' + semana + '|' + (clase === 'hyrox' ? parte : '')
  const dosis = (e) => { const d = Array.isArray(e[1]) ? e[1][nivel] : e[1]; return /^\d+$/.test(d) ? d + ' repeticiones' : d }

  function regla(b) {
    if (b.tipo === 'intervalo') return `${b.trab} segundos de trabajo, ${b.desc} de descanso. ${b.vueltas} vueltas${b.pausa ? ', con ' + reloj(b.pausa) + ' entre vueltas' : ''}.`
    if (b.tipo === 'emom') return `${b.cada === 60 ? 'Cada minuto' : 'Cada ' + b.cada + ' segundos'}, el ejercicio que sigue. ${b.vueltas} vueltas.`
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
    addEventListener('keydown', (e) => {
      if (e.key !== 'Escape' || document.querySelector('#ov3D.on')) return
      if (rl.classList.contains('on')) cerrarReloj()
      else if (ov.classList.contains('on')) cerrar()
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
      <div><strong>${hx ? esc(contenido().n) : 'Miércoles ' + corta(dia)}</strong>${semana === ahora ? 'Esta semana' : 'Semana del ' + corta(lunesDe(semana))}</div>
      <button type="button" class="cl-b" data-a="semana" data-v="1" aria-label="Semana siguiente" ${semana >= tope ? 'disabled' : ''}>&#8594;</button></div>`
    if (ahora < 0) h += `<p class="cl-aviso">${hx ? `Hyrox arranca la semana del ${corta(fecha(P.hyrox.inicio))}. La primera clase es el sábado ${corta(mas(fecha(P.hyrox.inicio), 5))}. Mientras tanto, mirá cómo viene la primera semana.` : `La primera clase es el miércoles ${corta(mas(fecha(P.funcional.inicio), 2))}.`}</p>`
    if (hx) h += `<div class="cl-seg">${boton('parte', 'a', 'Rutina A', parte === 'a')}${boton('parte', 'b', 'Rutina B', parte === 'b')}${boton('parte', 'c', 'Sábado', parte === 'c')}</div>`
    h += `<h3 class="cl-h">${esc(ses.n)}</h3><p class="cl-foco">${esc(ses.foco)}. Dura unos ${total} minutos.</p>`
    if (hx && parte !== 'c') h += '<p class="cl-nota">Hacela el día que quieras de lunes a jueves. Dejá un día libre entre la A y la B, y llegá descansado al sábado.</p>'
    h += `<div class="cl-seg" role="group" aria-label="Nivel">${NIVELES.map((n, i) => boton('nivel', i, n, nivel === i)).join('')}</div>`
    ses.bloques.forEach((b, i) => {
      h += `<section class="cl-bl ${b.tipo === 'libre' ? '' : 'fuerte'}"><header><h3>${esc(b.t)}</h3><span>${b.m} min</span></header>`
      if (regla(b)) h += `<p class="cl-regla">${regla(b)}</p>`
      if (b.nota) h += `<p class="cl-nota">${esc(b.nota)}</p>`
      h += '<ol>' + b.ex.map((e, j) => `<li><i>${j + 1}</i><div><b>${esc(e[0])}</b><em>${esc(dosis(e))}</em>${e[2] ? `<small>${esc(e[2])}</small>` : ''}</div>${btn3D(e[0], { i: dosis(e) })}</li>`).join('') + '</ol>'
      if (BOTON[b.tipo]) h += `<button type="button" class="cl-go" data-a="reloj" data-v="${i}">${BOTON[b.tipo]}</button>`
      h += '</section>'
    })
    if (!entrenador) h += marcas()
    if (hx) h += `<section class="cl-bl"><header><h3>Pesos oficiales de carrera</h3></header><p class="cl-nota">Son la meta, no el punto de partida. El trineo incluye su propio peso. Son 8 runs de 1 km, uno antes de cada estación.</p><div class="cl-tabla"><table>
      <tr><th>Estación</th><th>Mujeres</th><th>Varones</th></tr><tr><td>SkiErg</td><td>1000 m</td><td>1000 m</td></tr><tr><td>Empuje de trineo, 50 m</td><td>102 kg</td><td>152 kg</td></tr><tr><td>Arrastre de trineo, 50 m</td><td>78 kg</td><td>103 kg</td></tr><tr><td>Burpee con salto largo</td><td>80 m</td><td>80 m</td></tr><tr><td>Remo</td><td>1000 m</td><td>1000 m</td></tr><tr><td>Granjero, 200 m</td><td>2 x 16 kg</td><td>2 x 24 kg</td></tr><tr><td>Zancadas, 100 m</td><td>10 kg</td><td>20 kg</td></tr><tr><td>Wall ball, 100</td><td>4 kg</td><td>6 kg</td></tr></table></div></section>`
    h += '<p class="cl-nota">Si sentís dolor, mareo o falta de aire que no afloja, pará y avisale al profe.</p></div>'
    ov.innerHTML = h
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
      for (let v = 1; v <= b.vueltas; v++) b.ex.forEach((e, i) => {
        const ultimo = i === b.ex.length - 1
        fases.push({ f: 'trabajo', d: b.tipo === 'emom' ? b.cada : b.trab, e, v })
        if (b.tipo === 'emom' || (ultimo && v === b.vueltas)) return
        fases.push({ f: 'descanso', d: ultimo && b.pausa ? b.desc + b.pausa : b.desc, e: ultimo ? b.ex[0] : b.ex[i + 1], v: ultimo ? v + 1 : v })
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
    sonar(...(f.f === 'trabajo' ? [[880, 0, 0.5]] : [[440, 0, 0.35]]))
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
      if (f.f === 'listo' || tipo === 'intervalo' || tipo === 'emom') poner('Saltar', () => { pasar(); cuadro() }, true)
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
    texto('.re-fase', { listo: 'Preparate', trabajo: porTurno ? 'Trabajo' : 'En marcha', descanso: 'Descanso' }[f.f])
    texto('.re-num', f.sube ? reloj(seg) : porTurno || f.f === 'listo' ? (queda > 99 ? reloj(queda) : String(queda)) : reloj(queda))
    let e = f.e, sig = ''
    if (porTurno && f.f === 'trabajo') { const n = R.fases[R.i + 1]; sig = n ? 'Después: ' + n.e[0] : 'Es el último' }
    if (porTurno && f.f === 'descanso') sig = 'Es lo que viene'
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
      const n = semanaDe(c), s = P[c].semanas[Math.max(0, n) % P[c].semanas.length], hx = c === 'hyrox', d = mas(fecha(P[c].inicio), 7 * Math.max(0, n) + DIA_CLASE[c])
      const sub = hoy === (hx ? 6 : 3) && n >= 0 ? 'Hoy hay clase: ' + (hx ? s.c.n.replace('Sábado: ', '') : s.n) : n < 0 ? 'Arranca el ' + corta(d) : hx ? '2 rutinas y la clase del sábado' : 'Esta semana: ' + s.n
      return `<button type="button" class="cl-tarjeta" style="background-image:url(media/GYM${hx ? 4 : 2}.jpeg)" onclick="N360Clases.abrir('${c}')"><span class="cl-dia">${d.getDate()}<small>${hx ? 'Sáb' : 'Mié'}</small></span><span><b>${hx ? 'Mi Hyrox' : 'Funcional'}</b><span class="cl-sub">${esc(sub)}</span></span></button>`
    }
    caja.innerHTML = una('funcional') + una('hyrox')
  }

  window.N360Clases = { abrir, tarjetas, semanaDe }
})()
