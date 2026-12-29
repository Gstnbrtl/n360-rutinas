import { ExercisePlayer, type Mistake, type Sex } from './reproductor'

interface Ejercicio { id: string; nombre: string; musculos: { n: string; p: number }[]; errores: (Mistake & { t: string })[] }
interface Datos { nombre: string; s?: string; r?: string; d?: string; i?: string; desc?: string }

const BASE = new URL('.', import.meta.url).href.replace(/\/$/, '')
const CSS = `
#ov3D{position:fixed;inset:0;z-index:10005;display:none;background:rgba(5,6,10,.92);overflow-y:auto;-webkit-overflow-scrolling:touch}
#ov3D.on{display:block}
#ov3D *{box-sizing:border-box}
#ov3D [hidden]{display:none!important}
.n3-caja{position:relative;width:100%;max-width:560px;min-height:100%;margin:0 auto;background:var(--surface);display:flex;flex-direction:column}
.n3-top{display:flex;align-items:center;gap:.75rem;padding:.8rem 1rem;padding-top:calc(.8rem + env(safe-area-inset-top));border-bottom:2px solid var(--red)}
.n3-top b{font-family:var(--font-display);font-weight:400;font-size:1.05rem;letter-spacing:.08em;color:var(--red)}
.n3-top h2{flex:1;min-width:0;margin:0;font-family:var(--font-display);font-weight:400;font-size:1.5rem;line-height:1.05;letter-spacing:.04em;color:var(--text)}
.n3-x{flex-shrink:0;width:44px;height:44px;border-radius:50%;border:1px solid var(--border2);background:var(--surface2);color:var(--text);font-size:1.1rem;cursor:pointer}
.n3-escena{position:relative;width:100%;height:min(54vh,480px);min-height:300px;background:radial-gradient(ellipse at 50% 42%,var(--surface3) 0%,var(--card2) 45%,var(--bg) 100%)}
.n3-escena canvas{position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none;cursor:grab}
.n3-aviso{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;text-align:center;padding:1.5rem;font-family:var(--font-cond);font-size:1rem;font-weight:600;color:var(--text);pointer-events:none}
.n3-cartel{position:absolute;left:.75rem;top:.75rem;padding:.35rem .75rem;border-radius:8px;font-family:var(--font-cond);font-weight:800;font-size:.95rem;letter-spacing:.06em;text-transform:uppercase;color:#fff;background:var(--green);pointer-events:none}
.n3-cartel.mal{background:#C81E12}
.n3-gira{position:absolute;right:.75rem;bottom:.6rem;font-family:var(--font-cond);font-size:.82rem;color:var(--gray);pointer-events:none}
.n3-ctrl{display:flex;align-items:center;gap:.6rem;padding:.7rem 1rem;background:var(--card2);border-bottom:1px solid var(--border)}
.n3-ctrl input{flex:1;min-width:0;accent-color:var(--red);height:32px}
.n3-play{width:46px;height:46px;flex-shrink:0;border:none;border-radius:50%;background:var(--red);color:#fff;font-size:1.05rem;cursor:pointer}
.n3-b{min-height:44px;padding:.45rem .85rem;border-radius:10px;border:1px solid var(--border2);background:var(--surface2);color:var(--text);font-family:var(--font-cond);font-weight:700;font-size:.95rem;letter-spacing:.03em;cursor:pointer;text-align:left}
.n3-b[aria-pressed=true]{background:var(--red);border-color:var(--red);color:#fff}
.n3-cuerpo{padding:1rem 1rem calc(2rem + env(safe-area-inset-bottom));display:flex;flex-direction:column;gap:1.25rem}
.n3-cuerpo h3{margin:0 0 .55rem;font-family:var(--font-cond);font-size:.85rem;font-weight:700;letter-spacing:.09em;text-transform:uppercase;color:var(--gray)}
.n3-fila{display:flex;flex-wrap:wrap;gap:.5rem}
.n3-datos{display:flex;gap:1.75rem;flex-wrap:wrap}
.n3-datos span{display:block;font-size:.75rem;color:var(--gray)}
.n3-datos strong{font-family:var(--font-cond);font-size:1.35rem;color:var(--text)}
.n3-m{position:relative;overflow:hidden;flex:1 1 45%;min-width:0}
.n3-m i{position:absolute;left:0;bottom:0;height:4px;background:var(--red)}
.n3-m[aria-pressed=true] i{background:#fff}
.n3-sino{display:flex;gap:.5rem;margin-top:.6rem}
.n3-sino .n3-b{flex:1;text-align:center}
.n3-sino [data-f=mal][aria-pressed=true]{background:#C81E12;border-color:#C81E12}
.n3-sino [data-f=bien][aria-pressed=true]{background:#15803D;border-color:#15803D}
.n3-txt{margin:0;font-family:var(--font-body);font-size:.95rem;line-height:1.6;color:var(--text)}
.n3-ctrl button:focus-visible,.n3-b:focus-visible,.n3-x:focus-visible{outline:2px solid #fff;outline-offset:2px}
@media(min-width:700px){.n3-caja{min-height:0;margin:2rem auto;border-radius:16px;overflow:hidden}}`

let catalogo: Promise<Record<string, Ejercicio>> | null = null
let player: ExercisePlayer | null = null
let actual: Ejercicio | null = null
let sexo: Sex = localStorage.getItem('n360_3d_cuerpo') === 'female' ? 'female' : 'male'
let musculo = 0
let error: Mistake | null = null
let mal = false
let lento = false
let antes: Element | null = null
let ov: HTMLElement

const $ = <T extends HTMLElement = HTMLElement>(s: string) => ov.querySelector<T>(s)!

function boton(texto: string, alTocar: () => void, clase = 'n3-b') {
  const b = document.createElement('button')
  b.type = 'button'
  b.className = clase
  b.textContent = texto
  b.onclick = alTocar
  return b
}

function armar() {
  const css = document.createElement('style')
  css.textContent = CSS
  document.head.append(css)
  ov = document.createElement('div')
  ov.id = 'ov3D'
  ov.setAttribute('role', 'dialog')
  ov.setAttribute('aria-modal', 'true')
  ov.setAttribute('aria-labelledby', 'n3Nombre')
  ov.innerHTML = `<div class="n3-caja">
    <div class="n3-top"><b>N360</b><h2 id="n3Nombre"></h2><button type="button" class="n3-x" aria-label="Cerrar">&#x2715;</button></div>
    <div class="n3-escena"><canvas aria-label="Ejercicio en 3D"></canvas><div class="n3-cartel" hidden></div><div class="n3-gira">Arrastrá para girar</div><div class="n3-aviso" role="status"></div></div>
    <div class="n3-ctrl"><button type="button" class="n3-play"></button><input type="range" min="0" value="0" aria-label="Avance del movimiento"><button type="button" class="n3-b" data-lento>Lento</button></div>
    <div class="n3-cuerpo">
      <div class="n3-datos"></div>
      <div class="n3-fila"><button type="button" class="n3-b" data-sexo="male">Hombre</button><button type="button" class="n3-b" data-sexo="female">Mujer</button></div>
      <div data-zona="musculos"><h3>Músculos que trabajan</h3><div class="n3-fila"></div></div>
      <div data-zona="errores"><h3>Errores comunes</h3><div class="n3-fila"></div><div class="n3-sino" hidden><button type="button" class="n3-b" data-f="mal">Así no</button><button type="button" class="n3-b" data-f="bien">Así sí</button></div></div>
      <div data-zona="notas"><h3>Indicaciones para vos</h3><p class="n3-txt"></p></div>
      <div data-zona="desc"><h3>Consejos del entrenador</h3><p class="n3-txt"></p></div>
    </div></div>`
  document.body.append(ov)
  $('.n3-x').onclick = cerrar
  ov.onclick = (e) => { if (e.target === ov) cerrar() }
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && ov.classList.contains('on')) cerrar() })
  $('.n3-play').onclick = () => { if (player?.playing) player.pause(); else player?.play(); pintar() }
  $<HTMLInputElement>('.n3-ctrl input').oninput = (e) => { player?.pause(); player?.seek(Number((e.target as HTMLInputElement).value)); pintar() }
  $('[data-lento]').onclick = () => { lento = !lento; if (player) player.speed = lento ? 0.4 : 1; pintar() }
  for (const b of ov.querySelectorAll<HTMLElement>('[data-sexo]')) b.onclick = () => {
    sexo = b.dataset.sexo as Sex
    localStorage.setItem('n360_3d_cuerpo', sexo)
    void cargar()
  }
  for (const b of ov.querySelectorAll<HTMLElement>('[data-f]')) b.onclick = () => comparar(error, b.dataset.f === 'mal')
}

function comparar(e: Mistake | null, conError: boolean) {
  error = e
  mal = Boolean(e) && conError
  player?.compare(e, mal)
  pintar()
  ov.scrollTo({ top: 0, behavior: 'smooth' })
}

function pintar() {
  const marca = (b: Element, si: boolean) => b.setAttribute('aria-pressed', String(si))
  const jugando = player?.playing ?? true
  $('.n3-play').innerHTML = jugando ? '&#10074;&#10074;' : '&#9654;'
  $('.n3-play').setAttribute('aria-label', jugando ? 'Pausar' : 'Reproducir')
  marca($('[data-lento]'), lento)
  for (const b of ov.querySelectorAll<HTMLElement>('[data-sexo]')) marca(b, b.dataset.sexo === sexo)
  ;[...$('[data-zona=musculos] .n3-fila').children].forEach((b, i) => marca(b, musculo === i + 1))
  ;[...$('[data-zona=errores] .n3-fila').children].forEach((b, i) => marca(b, error?.id === actual?.errores[i].id))
  $('.n3-sino').hidden = !error
  for (const b of ov.querySelectorAll<HTMLElement>('[data-f]')) marca(b, (b.dataset.f === 'mal') === mal)
  const cartel = $('.n3-cartel')
  cartel.hidden = !error
  cartel.textContent = mal ? 'Así no' : 'Así sí'
  cartel.classList.toggle('mal', mal)
}

async function cargar() {
  const ej = actual
  if (!ej) return
  musculo = 0
  error = null
  mal = false
  const aviso = $('.n3-aviso')
  aviso.textContent = 'Cargando ejercicio…'
  try {
    // El nombre del piso se dibuja con la tipografía de N360.
    await document.fonts?.load('150px "Bebas Neue"').catch(() => [])
    const barra = $<HTMLInputElement>('.n3-ctrl input')
    player ??= new ExercisePlayer($<HTMLCanvasElement>('canvas'), {
      data: BASE + '/datos',
      onFrame: (f) => (barra.value = String(f)),
      onMuscle: (m) => elegir(m === musculo ? 0 : m),
    })
    player.speed = lento ? 0.4 : 1
    player.play()
    pintar()
    const listo = await player.load(ej.id, sexo, ej.musculos.map((m) => m.p))
    if (!listo || actual !== ej) return
    barra.max = String(player.frames - 1)
    aviso.textContent = ''
  } catch (e) {
    if (actual !== ej || (e instanceof DOMException && e.name === 'AbortError')) return
    console.error(e)
    aviso.textContent = 'No se pudo cargar el ejercicio en 3D. Revisá tu conexión y volvé a abrirlo.'
  }
}

function elegir(m: number) {
  if (error) comparar(null, false)
  musculo = m
  player?.select(m)
  pintar()
  if (m) ov.scrollTo({ top: 0, behavior: 'smooth' })
}

/** Abre el visor con un ejercicio del catálogo y los datos de la rutina. */
export async function abrir(id: string, datos: Datos) {
  if (!ov) armar()
  antes = document.activeElement
  ov.classList.add('on')
  ov.scrollTop = 0
  document.documentElement.style.overflow = 'hidden'
  $('#n3Nombre').textContent = datos.nombre
  $('.n3-aviso').textContent = 'Cargando ejercicio…'
  $('.n3-x').focus()
  const cajas: [string, string | undefined][] = [['Series', datos.s], ['Reps', datos.r], ['Descanso', datos.d && /^\d+$/.test(datos.d) ? datos.d + ' seg' : datos.d]]
  $('.n3-datos').replaceChildren(...cajas.filter(([, v]) => v).map(([t, v]) => {
    const d = document.createElement('div')
    const s = document.createElement('span')
    const b = document.createElement('strong')
    s.textContent = t
    b.textContent = v!
    d.append(s, b)
    return d
  }))
  $('.n3-datos').hidden = !cajas.some(([, v]) => v)
  for (const [zona, texto] of [['notas', datos.i], ['desc', datos.desc]] as const) {
    $(`[data-zona=${zona}]`).hidden = !texto
    $(`[data-zona=${zona}] p`).textContent = texto ?? ''
  }
  try {
    catalogo ??= fetch(BASE + '/catalogo.json').then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json() })
    const ej = (await catalogo)[id]
    if (!ej) throw new Error('No existe ' + id)
    actual = ej
    $('[data-zona=musculos] .n3-fila').replaceChildren(...ej.musculos.map((m, i) => {
      const b = boton(m.n, () => elegir(musculo === i + 1 ? 0 : i + 1), 'n3-b n3-m')
      const l = document.createElement('i')
      l.style.width = Math.round(100 * m.p) + '%'
      b.append(l)
      return b
    }))
    $('[data-zona=errores]').hidden = !ej.errores.length
    $('[data-zona=errores] .n3-fila').replaceChildren(...ej.errores.map((e) => boton(e.t, () => (error?.id === e.id ? comparar(null, false) : comparar(e, true)))))
    await cargar()
  } catch (e) {
    catalogo = null
    console.error(e)
    $('.n3-aviso').textContent = 'No se pudo cargar el ejercicio en 3D. Revisá tu conexión y volvé a abrirlo.'
  }
}

export function cerrar() {
  ov.classList.remove('on')
  document.documentElement.style.overflow = ''
  actual = null
  // Libera la placa de video del celular mientras no se usa.
  player?.dispose()
  player = null
  const c = $('canvas')
  c.replaceWith(c.cloneNode())
  if (antes instanceof HTMLElement) antes.focus()
}
