// Convierte un nombre de ejercicio en una clave comparable:
// sin mayúsculas, acentos, plurales, palabras de enlace ni aclaraciones de carga.
const CAMBIOS = { manc:'mancuerna', manuerna:'mancuerna', manucerna:'mancuerna', mancuernna:'mancuerna', kettlebell:'pesa rusa', ketlebell:'pesa rusa', kb:'pesa rusa',
  trust:'thrust', truster:'thruster', trhuster:'thruster', placha:'plancha', copenagen:'copenhagen', copenague:'copenhagen', abd:'abdominal', manos:'mano',
  isquiotibial:'isquio', isquiotibiale:'isquio', gluteo:'gluteo', off:'of', hombro:'hombro' }
const FUERA = new Set(['con','c','de','del','en','el','la','lo','al','a','una','un','liviano','liviana','leve','suave','ligero','ligera','kg','tecnico'])
export function clave(nombre) {
  return String(nombre || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/\([^)]*(triceps)[^)]*\)/g, ' $1 ').replace(/\([^)]*\)/g, ' ')
    .replace(/\d+\s*(kg|cm|min\w*)\b/g, ' ').replace(/[^a-z0-9]+/g, ' ').trim().split(' ')
    .map((p) => p.replace(/(cion|xion|sion)es$/, '$1').replace(/(..)s$/, '$1'))
    .map((p) => CAMBIOS[p] || p).filter((p) => p && !FUERA.has(p)).join(' ')
}
