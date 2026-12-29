// Genera todo lo que usa la app a partir de vinculos.txt.
// Uso: node armar.mjs <carpeta del repositorio de ejercicios> <carpeta con node_modules: esbuild, three, fflate>
import fs from 'node:fs'
import path from 'node:path'
import { gzipSync } from 'node:zlib'
import { createRequire } from 'node:module'
import { clave } from './normalizar.mjs'

const [repo, mods] = process.argv.slice(2).map((p) => path.resolve(p))
const aca = import.meta.dirname
const sal = path.join(aca, '..')
const { build } = createRequire(path.join(mods, 'x.js'))('esbuild')
const { musculos, errores } = JSON.parse(fs.readFileSync(path.join(aca, 'traducciones.json'), 'utf8'))
const original = new Map(JSON.parse(fs.readFileSync(path.join(repo, 'data/catalog.json'), 'utf8')).map((e) => [e.id, e]))

const indice = {}, nombres = {}, catalogo = {}, faltan = new Set()
const es = (tabla, t) => tabla[t] ?? (faltan.add(t), t)
for (const linea of fs.readFileSync(path.join(aca, 'vinculos.txt'), 'utf8').split(/\r?\n/)) {
  if (!linea.includes(' = ') || linea.startsWith('#')) continue
  const [id, lista] = linea.split(' = ')
  const e = original.get(id)
  if (!e) throw new Error('No existe el ejercicio ' + id)
  if (nombres[id]) throw new Error('Repetido: ' + id)
  const todos = lista.split('|').map((n) => n.trim())
  nombres[id] = todos[0]
  for (const n of todos) {
    const k = clave(n)
    if (indice[k] && indice[k] !== id) throw new Error(`"${n}" está en ${indice[k]} y en ${id}`)
    indice[k] = id
  }
  catalogo[id] = { id, nombre: todos[0], musculos: e.muscles.map((m) => ({ n: es(musculos, m.name), p: m.share })), errores: e.mistakes.map((m) => ({ id: m.id, region: m.region, t: es(errores, m.label) })) }
}
if (faltan.size) throw new Error('Sin traducir: ' + [...faltan].join(' | '))

const datos = path.join(sal, 'datos')
fs.rmSync(datos, { recursive: true, force: true })
for (const d of ['clips', 'rigs', 'skins', 'equipment']) fs.mkdirSync(path.join(datos, d), { recursive: true })
const comprimir = (de, a) => fs.writeFileSync(path.join(datos, a), gzipSync(fs.readFileSync(path.join(repo, 'data', de)), { level: 9 }))
const pares = new Set()
for (const id of Object.keys(catalogo)) for (const s of ['male', 'female']) {
  const b = fs.readFileSync(path.join(repo, `data/clips/${id}-${s}.bin`))
  const h = JSON.parse(b.subarray(8, b.readUInt32LE(4)).toString())
  comprimir(`clips/${id}-${s}.bin`, `clips/${id}-${s}.n3d`)
  pares.add('rigs/' + h.rig)
  for (const q of [h.prop, h.stationary, ...(h.pieces ?? []).map((p) => p[0]), ...(h.rigid ?? [])]) if (q) pares.add('equipment/' + q)
}
for (const p of pares) {
  comprimir(p + '.bin', p + '.n3d')
  fs.copyFileSync(path.join(repo, 'data', p + '.json'), path.join(datos, p + '.json'))
}
for (const s of ['male', 'female']) fs.copyFileSync(path.join(repo, `data/skins/${s}.jpg`), path.join(datos, `skins/${s}.jpg`))

fs.writeFileSync(path.join(sal, 'catalogo.json'), JSON.stringify(catalogo))
const norm = fs.readFileSync(path.join(aca, 'normalizar.mjs'), 'utf8').replace('export function', 'function')
fs.writeFileSync(path.join(sal, 'indice.js'), `// Generado por fuente/armar.mjs. No editar a mano.\n(function(){\n${norm}
window.N360_3D = { clave: clave, indice: ${JSON.stringify(indice)}, nombres: ${JSON.stringify(nombres)} };\n})();\n`)
await build({ entryPoints: [path.join(aca, 'app.ts')], bundle: true, minify: true, format: 'esm', target: 'es2020', outfile: path.join(sal, 'visor.js'), nodePaths: [path.join(mods, 'node_modules')], legalComments: 'eof', banner: { js: '/* Visor 3D N360. Licencias de terceros: ver LICENCIAS.txt */' } })
const lic = (p) => fs.readFileSync(p, 'utf8').trim()
fs.writeFileSync(path.join(sal, 'LICENCIAS.txt'), ['El visor 3D de N360 usa estos componentes con licencia MIT.',
  '== Movimientos, cuerpos y reproductor (github.com/cihataykas/talktofit-3d-exercises), con cambios ==\n' + lic(path.join(repo, 'LICENSE')),
  '== Máquinas de gimnasio (github.com/devteamdrew/gym3d) ==\n' + lic(path.join(repo, 'data/equipment/gym3d-LICENSE.txt')),
  '== three.js ==\n' + lic(path.join(mods, 'node_modules/three/LICENSE')), '== fflate ==\n' + lic(path.join(mods, 'node_modules/fflate/LICENSE'))].join('\n\n') + '\n')
console.log(Object.keys(catalogo).length, 'ejercicios,', Object.keys(indice).length, 'nombres')
