/* Clases grupales de N360, armadas sobre los circuitos reales de los miércoles y sábados (oct a dic 2026).
   FUNCIONAL: miércoles, 70 a 90 min. HYROX: rutinas A y B + sábado (hasta 60 min).
   Al terminar la última semana vuelve a empezar sola desde la primera.

   Bloque: { t: título, m: minutos en total, tipo, nota, ex: [ejercicios], ... }
     intervalo: trab, desc (seg), vueltas, pausa (seg entre vueltas)
                run: [Inicial, Medio, Fuerte] = run al terminar cada vuelta; runMin: minutos que lleva; runAlt: opción sin correr
                mitades: true = vueltas impares con la primera mitad de los ejercicios, pares con la segunda
                activa: 'A, B, C' = qué hacer en cada pausa, uno por vez
     emom:      cada (seg), vueltas        → un ejercicio por turno, en orden
     amrap:     tope (min)                 → todas las vueltas que salgan
     tiempo:    vueltas, tope (min)        → terminarlo lo antes posible
     simulacro: tope (min)                 → cada ejercicio es un tramo, con parciales
     libre:     sin reloj
   Ejercicio: [nombre, texto igual para todos  o  [Inicial, Medio, Fuerte], opción sin correr / alternativa]
   Medio es la clase tal como se da. M = mujeres, V = varones. */
window.N360_CLASES = (function () {
  /* Cómo se adapta cada ejercicio: [Inicial, Medio, Fuerte] */
  const V = {
    'Wall ball': ['Pelota de 4 kg', 'M 6 kg, V 9 kg', '9 kg, sin soltarla'], 'Burpee': ['Sin salto, manos en banco', 'Completo', 'Al plato, sin parar'],
    'Pasadas de cajón': ['Subir y bajar, cajón bajo', 'Pasar por arriba', 'Con mancuernas'], 'Saltos al cajón': ['Subir caminando', 'Salto, bajar caminando', 'Cajón alto'],
    'Granjero': ['2 x 12 kg', 'M 2 x 16 kg, V 2 x 24 kg', 'M 2 x 24 kg, V 2 x 32 kg'], 'Swing ruso': ['12 kg', 'M 16 kg, V 24 kg', 'M 24 kg, V 32 kg'],
    'Swing americano': ['Ruso, 12 kg', 'M 12 kg, V 16 kg', 'M 16 kg, V 24 kg'], 'Thruster': ['Mancuernas de 4 kg', 'Mancuernas de 8 kg', 'Barra o 12 kg'],
    'Desplantes con core bag': ['Sin peso', 'M 10 kg, V 20 kg', '20 kg, sin apoyar'], 'Caminata en estocada': ['Sin peso', 'M 10 kg, V 20 kg', '20 kg o más'],
    'Estocadas explosivas': ['Sin salto', 'Cambio con salto', 'Salto alto'], 'Estocada cruzada': ['Sin peso', 'Con pesa', 'Pesa pesada'], 'Pistol': ['A un banco', 'Con TRX', 'Libre'],
    'Sentadilla copa': ['12 kg', 'M 16 kg, V 24 kg', 'M 24 kg, V 32 kg'], 'Sentadilla con salto': ['Sin salto', 'Con salto', 'Con disco'],
    'Push up': ['Rodillas apoyadas', 'Completo', 'Con despegue de manos'], 'Push up mano-pie': ['Rodillas apoyadas', 'Completo', 'Rápido'], 'Fondos': ['En banco', 'En paralelas', 'Con pausa abajo'],
    'Remo invertido': ['Cuerpo más parado', 'Cuerpo a 45 grados', 'Pies elevados'], 'TRX': ['Remo, más parado', 'Remo a 45 grados', 'Remo casi horizontal'], 'Remo con barra': ['Mancuernas livianas', 'Barra con 5 kg por lado', 'Barra con 10 kg por lado'],
    'Plancha con remo': ['Plancha alta quieta', 'Con 6 a 8 kg', 'Con 10 a 12 kg'], 'Press militar de rodillas': ['4 kg', '8 kg', '12 kg'], 'Press Arnold': ['4 kg', '8 kg', '12 kg'], 'Desplantes con curl de bíceps': ['Sin peso', '6 a 8 kg', '10 a 12 kg'],
    'Snatch con mancuerna': ['6 a 8 kg', 'M 10 kg, V 15 kg', 'M 15 kg, V 22 kg'], 'Devil press': ['Sin push up, 5 kg', 'M 8 kg, V 12 kg', 'M 12 kg, V 15 kg'], 'Clean y press': ['Mancuernas livianas', 'Barra con 5 kg por lado', 'Barra con 10 kg por lado'],
    'Battle rope': ['Ondas alternadas', 'Ondas dobles', 'Dobles con sentadilla'], 'Rotaciones con banda': ['Banda liviana', 'Banda media', 'Banda fuerte'], 'Ski con bandas': ['Banda liviana', 'Banda media', 'Banda fuerte'], 'Jalón al pecho': ['Con banda', 'Peso medio', 'Pesado'],
    'Rueda abdominal': ['Recorrido corto', 'Completo', 'Con pausa'], 'Abdominales en V': ['Una pierna por vez', 'Completo', 'Con disco'], 'Twist ruso': ['Pies apoyados', 'Disco de 5 kg', '10 kg, pies en el aire'], 'Crunch con disco': ['Sin disco', '5 kg', '10 kg'],
    'Abdominal bicicleta': ['Lento', 'Constante', 'Rápido'], 'Elevación de piernas': ['Rodillas flexionadas', 'Piernas estiradas', 'Colgado de la barra'], 'Plancha lateral': ['Rodilla apoyada', 'Completa', 'Con elevación de cadera'], 'Plancha frontal': ['Rodillas apoyadas', 'Completa', 'Con toque de hombros'],
    'Pullover con pelota': ['4 kg', '6 kg', '9 kg'], 'Hollow hold': ['Rodillas flexionadas', 'Completo', 'Con disco'], 'Mountain climber': ['Manos en banco', 'En el piso', 'A fondo'], 'Vitalizaciones': ['Disco de 5 kg', 'Disco de 10 kg', 'Disco de 15 kg'],
    'Colgado de la barra': ['Con pies apoyados', 'Colgado', 'Con rodillas arriba'], 'Jumping jacks': ['Paso al costado', 'Completos', 'Rápidos'], 'Skipping': ['Marcha', 'Rodillas arriba', 'A fondo'], 'Toques al costado': ['Caminando', 'Rápido', 'A fondo'],
    'Slam con pelota': ['4 kg', '6 kg', '9 kg'], 'Remo ergómetro': ['Suave', 'Constante', 'Fuerte'], 'Bicicleta fija': ['Suave', 'Constante', 'Fuerte'], 'Puente de isquios': ['Dos piernas', 'Pies elevados', 'Una pierna'], 'Skaters laterales': ['Paso al costado', 'Con salto', 'Salto largo'],
  }
  const c = (...n) => n.map((x) => { if (!V[x]) throw new Error('Falta adaptar: ' + x); return [x, V[x]] })
  // En pareja: cantidades a completar entre los dos.
  const p = (n, a, b, d) => [n, [a, b, d].map((q, i) => q + '. ' + V[n][i])]
  const cort = 'Sin correr: el mismo tiempo de bici, remo o soga', larg = 'Sin correr: remo, bici o elíptico el mismo tiempo, a ritmo fuerte'
  const R = (a, b, d, alt = cort) => ['Run', [a, b, d], alt]
  const movil = (m = 6) => ({ t: 'Movilidad', m, tipo: 'libre', nota: 'Rápida y sin enfriarse.', ex: [['El mejor estiramiento del mundo', '5 por lado'], ['Sentadilla aérea', '20'], ['Movilidad de cadera 90/90', '6 por lado']] })
  const calma = (m = 6) => ({ t: 'Vuelta a la calma', m, tipo: 'libre', nota: 'Caminá hasta bajar pulsaciones.', ex: [['Caminata', '2 minutos'], ['Estiramiento de psoas', '45 segundos por lado'], ['Cobra', '5 lentas']] })
  const runB = (t, m, a, b, d, nota) => ({ t, m, tipo: 'tiempo', vueltas: 1, tope: m, nota, ex: [R(a, b, d, larg)] })
  const inter = (t, m, trab, desc, vueltas, nota, ex, mas = {}) => ({ t, m, tipo: 'intervalo', trab, desc, vueltas, pausa: 0, nota, ex, ...mas })
  const amrap = (t, tope, nota, ex, m = tope) => ({ t, m, tipo: 'amrap', tope, nota, ex })
  const conRun = (a, b, d, runMin) => ({ run: [a, b, d], runMin, runAlt: cort })

  /* ───────── FUNCIONAL ───────── */
  const funcional = [
    { n: 'Circuito 16 + run', foco: '3 vueltas y 4,3 km de carrera', bloques: [
      movil(), runB('Run de entrada', 15, '1.500 m', '2.500 m', '3.000 m', 'Trote parejo. El que termina antes, arranca con jumping jacks.'),
      inter('Circuito: 16 ejercicios', 49, 30, 15, 3, 'Al terminar cada vuelta, todos salen a correr.', c('Wall ball', 'Battle rope', 'Desplantes con core bag', 'Rueda abdominal', 'Pasadas de cajón', 'Remo invertido', 'Swing ruso', 'Abdominales en V', 'Burpee', 'Granjero', 'Thruster', 'Rotaciones con banda', 'Fondos', 'Skaters laterales', 'Snatch con mancuerna', 'Twist ruso'), conRun('300 m', '600 m', '800 m', 4)),
      calma()] },

    { n: 'En pareja', foco: '4 vueltas de a dos y 5 km de carrera', bloques: [
      movil(5), runB('Run de entrada', 6, '600 m', '1.000 m', '1.200 m', 'Juntos, al ritmo del que va más lento.'),
      inter('Circuito: 10 estaciones a completar', 69, 60, 10, 4, 'El objetivo es por pareja: se lo reparten. Si terminan antes, siguen sumando.', [
        p('Wall ball', 16, 24, 30), p('Pasadas de cajón', 14, 22, 28), ['Granjero', ['40 m con 2 x 12 kg', '70 m, M 2 x 16 kg, V 2 x 24 kg', '80 m, M 2 x 24 kg, V 2 x 32 kg']], p('Push up', 14, 22, 28), p('Caminata en estocada', '20 pasos', '32 pasos', '40 pasos'),
        p('Abdominales en V', 14, 22, 28), p('Thruster', 14, 20, 26), p('Burpee', 8, 14, 18), p('Swing ruso', 20, 30, 36), p('Rueda abdominal', 12, 20, 24)], conRun('500 m', '1.000 m', '1.200 m', 5.5)),
      calma()] },

    { n: 'Mitad A, mitad B', foco: '6 rondas, 24 ejercicios y 4,5 km de carrera', bloques: [
      movil(), runB('Run de entrada', 9, '1.000 m', '1.500 m', '2.000 m', 'Entrada en calor larga: que ya se transpire.'),
      inter('Circuito: 12 por ronda', 59, 25, 10, 6, 'Rondas 1, 3 y 5 con la mitad A. Rondas 2, 4 y 6 con la mitad B. Cambio rápido de estación.', c(
        'Desplantes con core bag', 'Battle rope', 'Crunch con disco', 'Saltos al cajón', 'Remo invertido', 'Elevación de piernas', 'Slam con pelota', 'Fondos', 'Mountain climber', 'Sentadilla copa', 'Plancha con remo', 'Toques al costado',
        'Wall ball', 'Swing americano', 'Pullover con pelota', 'Burpee', 'Rotaciones con banda', 'Pistol', 'Push up', 'Granjero', 'Abdominales en V', 'Thruster', 'Colgado de la barra', 'Estocadas explosivas'), { mitades: true, ...conRun('300 m', '500 m', '600 m', 2.8) }),
      calma()] },

    { n: 'A, B y C', foco: 'Tres grupos que rotan, dos vueltas', bloques: [
      movil(5), runB('Run de entrada', 9, '1.000 m', '1.500 m', '1.800 m', 'Se arman tres grupos. Cada uno arranca en un bloque distinto y rota: A, B, C.'),
      amrap('Vuelta 1, bloque A', 10, 'Sin parar: ritmo que puedas sostener.', [['Desplantes con core bag', ['8', '12', '16']], ['Jumping jacks', ['20', '30', '40']], ['Push up', ['6 con rodillas', '10', '15']], ['Vitalizaciones', ['8 con 5 kg', '10 con 10 kg', '12 con 15 kg']]]),
      { t: 'Vuelta 1, bloque B', m: 10, tipo: 'amrap', tope: 10, nota: 'Diez minutos corriendo. Anotá hasta dónde llegaste.', ex: [R('1.200 m', '1.800 m', '2.200 m', larg)] },
      inter('Vuelta 1, bloque C', 10, 30, 15, 1, 'Una pasada por las 13 estaciones.', c('Wall ball', 'Swing ruso', 'Abdominales en V', 'Pasadas de cajón', 'Fondos', 'Burpee', 'Rueda abdominal', 'Thruster', 'Battle rope', 'Twist ruso', 'Granjero', 'Remo invertido', 'Sentadilla con salto')),
      amrap('Vuelta 2, bloque A', 10, 'Antes de arrancar, 3 minutos de pausa.', [['Burpee', ['5 sin salto', '8', '12']], ['Sentadilla aérea', ['12', '20', '25']], ['Plancha frontal', ['20 segundos', '30 segundos', '40 segundos']], ['Swing ruso', ['12', '15', '20']]], 13),
      { t: 'Vuelta 2, bloque B', m: 10, tipo: 'amrap', tope: 10, nota: 'La meta: igualar los metros de la primera vuelta.', ex: [R('1.200 m', '1.800 m', '2.200 m', larg)] },
      inter('Vuelta 2, bloque C', 10, 30, 15, 1, 'Otras 13 estaciones.', c('Snatch con mancuerna', 'Saltos al cajón', 'Crunch con disco', 'Devil press', 'Estocada cruzada', 'Push up mano-pie', 'Slam con pelota', 'Colgado de la barra', 'Skaters laterales', 'Pullover con pelota', 'Remo con barra', 'Mountain climber', 'Wall ball')),
      calma(5)] },

    { n: 'AMRAP, intermitente y pasadas', foco: 'Dos rondas de tres partes, 5,2 km de carrera', bloques: [
      movil(5), runB('Run de entrada', 12, '1.200 m', '2.000 m', '2.500 m', 'Se arman dos grupos: uno arranca en el AMRAP y el otro en el intermitente. A los 10 minutos cambian.'),
      amrap('Ronda 1: AMRAP', 10, 'Todas las vueltas posibles.', [['Desplantes', ['6', '10', '14']], ['Jumping jacks', ['15', '25', '35']], ['Plancha con remo', ['6', '10', '14']], ['Toques al costado', ['10', '16', '20']]]),
      inter('Ronda 1: intermitente', 10, 25, 15, 1, '15 estaciones de corrido.', c('Wall ball', 'Fondos', 'Twist ruso', 'Swing ruso', 'Desplantes con core bag', 'Rueda abdominal', 'Thruster', 'Saltos al cajón', 'Push up', 'Burpee', 'Rotaciones con banda', 'Snatch con mancuerna', 'Crunch con disco', 'Estocada cruzada', 'Battle rope')),
      { t: 'Ronda 1: pasadas', m: 11, tipo: 'emom', cada: 160, vueltas: 4, nota: 'Una pasada cada 2:40. Cuanto más rápido vuelvas, más descansás.', ex: [R('250 m', '400 m', '500 m', 'Sin correr: 90 segundos de remo o bici fuerte')] },
      amrap('Ronda 2: AMRAP', 10, 'Antes, 3 minutos de pausa.', [['Burpee', ['4 sin salto', '6', '10']], ['Swing ruso', ['10', '15', '20']], ['Abdominales en V', ['8', '12', '16']], ['Skipping', ['20 segundos', '20 segundos', '30 segundos']]], 13),
      inter('Ronda 2: intermitente', 10, 25, 15, 1, 'Las mismas 15, buscando más repeticiones.', c('Wall ball', 'Fondos', 'Twist ruso', 'Swing ruso', 'Desplantes con core bag', 'Rueda abdominal', 'Thruster', 'Saltos al cajón', 'Push up', 'Burpee', 'Rotaciones con banda', 'Snatch con mancuerna', 'Crunch con disco', 'Estocada cruzada', 'Battle rope')),
      { t: 'Ronda 2: pasadas', m: 11, tipo: 'emom', cada: 160, vueltas: 4, nota: 'La última, la más rápida.', ex: [R('250 m', '400 m', '500 m', 'Sin correr: 90 segundos de remo o bici fuerte')] },
      calma(5)] },

    { n: 'Escalera de run', foco: '3, 2 y 1 km con circuito en el medio', bloques: [
      movil(5), runB('Run 1', 17, '1.800 m', '3.000 m', '3.500 m', 'El más largo, a ritmo cómodo.'),
      inter('Circuito, vuelta 1', 15, 30, 15, 1, 'En cada pausa no se frena: movete con lo que indica el reloj.', c('Sentadilla copa', 'Fondos', 'Swing ruso', 'Wall ball', 'Abdominal bicicleta', 'Mountain climber', 'Vitalizaciones', 'Crunch con disco', 'Pasadas de cajón', 'Rotaciones con banda', 'Push up', 'Burpee', 'Snatch con mancuerna', 'Press militar de rodillas', 'Estocadas explosivas', 'Twist ruso', 'Desplantes con curl de bíceps', 'Remo invertido'), { activa: 'Jumping jacks, Skipping, Toques al costado' }),
      runB('Run 2', 12, '1.200 m', '2.000 m', '2.300 m', 'Un poco más rápido que el primero.'),
      inter('Circuito, vuelta 2', 15, 30, 15, 1, 'Mismas estaciones, misma pausa activa.', c('Sentadilla copa', 'Fondos', 'Swing ruso', 'Wall ball', 'Abdominal bicicleta', 'Mountain climber', 'Vitalizaciones', 'Crunch con disco', 'Pasadas de cajón', 'Rotaciones con banda', 'Push up', 'Burpee', 'Snatch con mancuerna', 'Press militar de rodillas', 'Estocadas explosivas', 'Twist ruso', 'Desplantes con curl de bíceps', 'Remo invertido'), { activa: 'Jumping jacks, Skipping, Toques al costado' }),
      runB('Run 3', 6, '600 m', '1.000 m', '1.200 m', 'Con todo lo que quede.'),
      { t: 'Cierre: 21, 15 y 9', m: 9, tipo: 'tiempo', vueltas: 1, tope: 9, nota: '21 de cada uno, después 15 y después 9. En nivel inicial: 15, 12 y 9.', ex: c('Thruster', 'Burpee') },
      calma(5)] },

    { n: 'Relevos de a tres', foco: 'Uno corre, dos trabajan', bloques: [
      movil(5), runB('Run de entrada', 12, '1.200 m', '2.000 m', '2.500 m', 'Se arman equipos de tres, mezclando niveles.'),
      inter('Circuito: 12 estaciones', 25, 40, 20, 2, 'Todo el equipo arranca junto, en estaciones seguidas.', c('Wall ball', 'Remo invertido', 'Desplantes con core bag', 'Battle rope', 'Rueda abdominal', 'Clean y press', 'Pasadas de cajón', 'Fondos', 'Swing americano', 'Plancha lateral', 'Devil press', 'Ski con bandas')),
      amrap('Relevos', 28, 'Uno corre y los otros dos avanzan en la lista, en orden. Cuando vuelve el que corre, sale otro. Se suman las repeticiones del equipo.', [
        R('250 m', '400 m', '500 m', 'Sin correr: 20 calorías de remo o bici para dar el relevo'), p('Wall ball', 30, 50, 60), p('Burpee', 15, 25, 35), ['Granjero', ['80 m con 2 x 12 kg', '120 m, M 2 x 16 kg, V 2 x 24 kg', '160 m, M 2 x 24 kg, V 2 x 32 kg']], p('Abdominales en V', 30, 50, 60), p('Swing ruso', 40, 60, 80)], 31),
      calma(5)] },

    { n: 'Desafío N360', foco: '20 estaciones, 3 vueltas. La más dura del ciclo', bloques: [
      movil(5), runB('Run de entrada', 3, '300 m', '500 m', '600 m', 'Corto y para arriba.'),
      inter('Circuito: 20 estaciones', 69, 40, 20, 3, 'Contá tus wall balls en cada vuelta: la meta es que no bajen.', c('Ski con bandas', 'Desplantes con core bag', 'Plancha frontal', 'Swing ruso', 'Rueda abdominal', 'Thruster', 'Pasadas de cajón', 'Push up', 'Burpee', 'Remo invertido', 'Wall ball', 'Snatch con mancuerna', 'Twist ruso', 'Fondos', 'Caminata en estocada', 'Press Arnold', 'Crunch con disco', 'Battle rope', 'Granjero', 'Remo ergómetro'), conRun('300 m', '500 m', '600 m', 3)),
      calma(5)] },
  ]

  /* ───────── HYROX ───────── */
  const calorH = { t: 'Entrada en calor', m: 6, tipo: 'libre', nota: 'Llegá 5 minutos antes si necesitás más movilidad.', ex: [['Trote', '3 minutos'], ['El mejor estiramiento del mundo', '4 por lado'], ['Run', '3 aceleraciones de 60 metros']] }
  const calmaH = { t: 'Vuelta a la calma', m: 4, tipo: 'libre', nota: 'No cortes de golpe.', ex: [['Caminata', '2 minutos'], ['Estiramiento de psoas', '45 segundos por lado']] }
  const s = (n, foco, ...b) => ({ n, foco, bloques: [calorH, ...b, calmaH] })
  const q = (n, alt, w) => (a, b, d) => { const e = [n, [a, b, d].map((x, i) => x + (w ? ', ' + w[i] : ''))]; if (alt) e.push(alt); return e }
  const run = q('Run', 'Si no podés correr: la misma distancia en remo o el doble en bici')
  const wb = q('Wall ball', '', ['4 kg', 'M 4 kg, V 6 kg', 'M 6 kg, V 9 kg'])
  const wb9 = q('Wall ball', '', ['4 kg', 'M 6 kg, V 9 kg', '9 kg'])
  const remo = q('Remo ergómetro', 'Si el remo está ocupado: bici fuerte el mismo tiempo'), ski = q('SkiErg', 'Sin SkiErg: 30 slams con pelota cada 500 m')
  const emp = q('Empuje de trineo', 'Sin trineo: hack invertida, 20 repeticiones pesadas cada 25 m', ['liviano', 'M 75 kg, V 125 kg', 'M 102 kg, V 152 kg'])
  const arr = q('Arrastre de trineo', 'Sin trineo: remo con barra, 20 repeticiones cada 25 m', ['liviano', 'M 55 kg, V 80 kg', 'M 78 kg, V 103 kg'])
  const bbj = q('Burpee con salto largo'), gr = q('Granjero', '', ['2 x 12 kg', 'M 2 x 16 kg, V 2 x 24 kg', 'M 2 x 24 kg, V 2 x 32 kg'])
  const lun = q('Zancadas con bolsa', '', ['sin peso', 'M 10 kg, V 20 kg', 'M 20 kg, V 30 kg']), bur = q('Burpee')
  const sna = q('Snatch con mancuerna', '', ['8 kg', 'M 10 kg, V 15 kg', 'M 15 kg, V 22 kg']), thr = q('Thruster', '', ['2 x 5 kg', '2 x 8 kg', '2 x 12 kg'])
  const cj = q('Clean y press', '', ['barra sola', 'M barra + 5 kg por lado, V barra + 10 kg por lado', 'M barra + 10 kg por lado, V barra + 15 kg por lado']), hack = q('Hack invertida', '', ['60 kg', 'M 80 kg, V 120 kg', 'M 100 kg, V 150 kg'])
  const cajon = q('Pasadas de cajón'), hrpu = q('Push up con despegue de manos'), dom = q('Dominadas', 'Con banda, o jalón al pecho')
  const T = (t, vueltas, tope, nota, ...ex) => ({ t, m: tope, tipo: 'tiempo', vueltas, tope, nota, ex })
  const S = (t, tope, nota, ...ex) => ({ t, m: tope, tipo: 'simulacro', tope, nota, ex })
  const E = (t, m, cada, vueltas, nota, ...ex) => ({ t, m, tipo: 'emom', cada, vueltas, nota, ex })
  const core = (m, v) => inter('Zona media', m, 40, 15, v, 'Sin perder la posición.', c('Plancha frontal', 'Abdominales en V', 'Plancha lateral'))
  const dupla = 'En duplas. El run lo hace cada uno, juntos; la estación se la reparten entre los dos. '

  const hyrox = [
    { n: 'Largada', a: s('AMRAP 30', 'Volumen desde el primer día',
        amrap('AMRAP 30', 30, 'La última vuelta tiene que salir igual que la primera.', [run('250 m', '400 m', '500 m'), wb('12', '20', '25'), remo('200 m', '300 m', '350 m'), gr('40 m', '60 m', '80 m'), bur('6 sin salto', '10', '15')]), core(9, 3)),
      b: s('Piernas y run', 'Correr con las piernas cargadas',
        E('Fuerza', 16, 95, 5, 'Peso con el que podrías hacer 2 más.', ['Sentadilla con barra', ['8', '8 pesadas', '6 muy pesadas']], ['Peso muerto rumano', ['10', '8 pesadas', '8 muy pesadas']]),
        T('5 vueltas por tiempo', 5, 28, 'Soltá la bolsa y ya estás corriendo.', run('300 m', '500 m', '600 m'), lun('15 m', '30 m', '30 m'), bur('6 sin salto', '12', '15'))),
      c: s('Sábado: duplas, las 8 estaciones', '4 km de run y cantidades entre los dos',
        S('Hyrox en duplas', 50, dupla + 'Si son muchas, larguen en estaciones distintas.', run('300 m', '500 m', '500 m'), ski('500 m', '1000 m', '1200 m'), run('300 m', '500 m', '500 m'), emp('25 m', '50 m', '75 m'), run('300 m', '500 m', '500 m'), hrpu('30 con rodillas', '60', '80'), run('300 m', '500 m', '500 m'), bbj('20 m', '60 m', '80 m'), run('300 m', '500 m', '500 m'), remo('500 m', '1000 m', '1200 m'), run('300 m', '500 m', '500 m'), gr('150 m', '300 m', '300 m'), run('300 m', '500 m', '500 m'), lun('60 m', '120 m', '120 m'), run('300 m', '500 m', '500 m'), wb9('60', '100', '120'))) },

    { n: 'Cantidades', a: s('Las metas', 'Lista larga, de arriba a abajo',
        T('Metas del día', 1, 42, 'Partí las series antes de fundirte. No se pasa al siguiente sin terminar.', remo('800 m', '1500 m', '2000 m'), wb('50', '100', '100'), run('800 m', '1500 m', '2000 m'), sna('40', '80', '100'), bbj('20 m', '40 m', '60 m'), run('400 m', '1000 m', '1000 m'))),
      b: s('Series y AMRAP', 'Velocidad y después aguante',
        inter('Run por tramos', 24, 120, 60, 8, 'En cinta o afuera. Los 8 a la misma velocidad.', [['Run', ['Trote alegre', 'Ritmo de 5 km', 'Más rápido que 5 km'], 'Si no podés correr: remo fuerte']]),
        amrap('AMRAP 18', 18, 'Sin sentarte.', [lun('10 m', '20 m', '20 m'), bur('6 sin salto', '10', '12'), dom('4', '6', '10'), ['Swing ruso', ['12', '20', '25']]])),
      c: s('Sábado: cada uno la suya', '6 runs de 600 y 6 estaciones, individual',
        S('Individual', 50, 'Todo se hace solo. Medí el primer run: el último tiene que parecerse.', run('300 m', '600 m', '700 m'), remo('300 m', '600 m', '750 m'), run('300 m', '600 m', '700 m'), bbj('15 m', '40 m', '50 m'), run('300 m', '600 m', '700 m'), gr('80 m', '150 m', '200 m'), run('300 m', '600 m', '700 m'), thr('20', '40', '50'), run('300 m', '600 m', '700 m'), lun('20 m', '60 m', '80 m'), run('300 m', '600 m', '700 m'), wb9('30', '60', '75'))) },

    { n: 'Pesado', a: s('Minuto a minuto', '35 minutos contra el reloj',
        E('EMOM 35', 35, 60, 7, 'El quinto minuto es descanso. Si no llegás, sacá 2 repeticiones y no pares.', remo('130 m', '200 m', '230 m'), wb('10', '18', '22'), bur('6 sin salto', '12', '15'), ['Swing ruso', ['12', '20', '25']], ['Caminata', 'Descanso']), T('Run final', 1, 8, 'De menor a mayor.', run('800 m', '1500 m', '1700 m'))),
      b: s('Trineo', 'Empuje, arrastre y salir corriendo',
        E('Fuerza', 16, 95, 5, 'Firme, sin tirones.', ['Hack invertida', ['12', '10 pesadas', '8 muy pesadas']], ['Remo con barra', ['12', '10 pesadas', '8 muy pesadas']]),
        T('6 vueltas por tiempo', 6, 29, 'El run sale trabado: de eso se trata.', emp('10 m', '20 m', '25 m'), arr('10 m', '20 m', '25 m'), run('200 m', '400 m', '400 m'))),
      c: s('Sábado: duplas pesadas', 'Más carga, runs que se acortan',
        S('Duplas con carga', 50, dupla, run('400 m', '700 m', '700 m'), hack('30', '50', '60'), run('400 m', '700 m', '700 m'), lun('60 m', '100 m', '120 m'), run('400 m', '700 m', '700 m'), cj('40', '80', '90'), run('300 m', '500 m', '700 m'), bbj('40 m', '80 m', '100 m'), run('200 m', '400 m', '400 m'), thr('40', '70', '80'), run('200 m', '400 m', '400 m'), gr('150 m', '300 m', '300 m'), run('200 m', '400 m', '400 m'), wb9('60', '100', '120'))) },

    { n: 'Bajar para subir', a: s('Motor largo', 'Semana con menos impacto, pero no fácil',
        inter('Motor', 36, 340, 20, 2, 'Parejo y sin parar: tenés que poder decir una frase corta.', [['Run', ['Trote y caminata', 'Trote', 'Trote'], 'Si no podés correr: elíptico'], ['Remo ergómetro', 'Largo y constante'], ['Bicicleta fija', 'Constante']])),
      b: s('Técnica bajo reloj', 'Pocas repeticiones, perfectas',
        E('EMOM 24', 24, 60, 6, 'Prolijo.', wb('10', '15', '18'), sna('6', '10', '12'), lun('10 m', '15 m', '15 m'), remo('120 m', '180 m', '200 m')), T('Run', 1, 15, 'Suave y sin mirar el reloj.', run('1500 m', '2500 m', '3000 m'))),
      c: s('Sábado: test N360', 'Tu marca del ciclo, individual',
        S('El test', 42, 'Se repite en el próximo ciclo. Guardá tu tiempo.', run('500 m', '1000 m', '1000 m'), remo('500 m', '1000 m', '1000 m'), run('500 m', '1000 m', '1000 m'), bur('25 sin salto', '50', '60'), run('500 m', '1000 m', '1000 m'), wb('40', '75', '100'), run('500 m', '1000 m', '1000 m'))) },

    { n: 'Correr cansado', a: s('Triple AMRAP', 'Tres esfuerzos de 11 minutos',
        amrap('AMRAP 1', 11, 'Después, 2 minutos de pausa.', [run('200 m', '400 m', '400 m'), wb('12', '20', '25')], 13), amrap('AMRAP 2', 11, 'Después, 2 minutos de pausa.', [remo('200 m', '300 m', '350 m'), bbj('8 m', '15 m', '20 m'), ['Swing ruso', ['12', '20', '25']]], 13), amrap('AMRAP 3', 11, 'El último: vaciá el tanque.', [run('200 m', '400 m', '400 m'), sna('8', '14', '20')])),
      b: s('Miles con castigo', '4 km a ritmo de carrera',
        T('4 vueltas por tiempo', 4, 42, 'Los cuatro miles al mismo ritmo.', run('500 m', '1000 m', '1000 m'), lun('15 m', '25 m', '30 m'), wb('15', '25', '30'))),
      c: s('Sábado: la primera mitad real', '4 km y las 4 primeras estaciones completas',
        S('Media carrera A', 50, 'Mismo orden y mismas distancias que la competencia. Individual.', run('500 m', '1000 m', '1000 m'), ski('500 m', '1000 m', '1000 m'), run('500 m', '1000 m', '1000 m'), emp('25 m', '50 m', '50 m'), run('500 m', '1000 m', '1000 m'), arr('25 m', '50 m', '50 m'), run('500 m', '1000 m', '1000 m'), bbj('30 m', '80 m', '80 m'))) },

    { n: 'Agarre y pulmones', a: s('Metas grandes', 'La lista más larga',
        T('Metas del día', 1, 45, 'Cada vez que cortes la serie: 3 respiraciones y seguís.', run('500 m', '1000 m', '1000 m'), wb('50', '100', '120'), gr('100 m', '200 m', '300 m'), sna('30', '60', '80'), remo('500 m', '1000 m', '1000 m'), bur('25 sin salto', '50', '60'), run('500 m', '1000 m', '1000 m'))),
      b: s('Series cortas y agarre', 'Velocidad con poca pausa',
        inter('Run por tramos', 23, 90, 45, 10, 'Si se cae la postura, bajá la velocidad y no la cantidad.', [['Run', ['Trote alegre', 'Más rápido que 5 km', 'Ritmo de 3 km'], 'Si no podés correr: remo fuerte']]),
        amrap('AMRAP 18: agarre', 18, 'Sin apoyar en el medio del recorrido.', [gr('40 m', '60 m', '80 m'), ['Remo con barra', ['10', '15', '20']], cajon('10', '16', '20'), ['Colgado de la barra', ['10 segundos', '20 segundos', '30 segundos']]])),
      c: s('Sábado: la segunda mitad real', '4 km y las 4 últimas estaciones completas',
        S('Media carrera B', 50, 'Donde se define la carrera. Individual y con distancias oficiales.', run('500 m', '1000 m', '1000 m'), remo('500 m', '1000 m', '1000 m'), run('500 m', '1000 m', '1000 m'), gr('100 m', '200 m', '200 m'), run('500 m', '1000 m', '1000 m'), lun('40 m', '100 m', '100 m'), run('500 m', '1000 m', '1000 m'), wb('50', '100', '100'))) },

    { n: 'Ritmo de carrera', a: s('Lista con run', 'Un run entre cada estación',
        T('Lista por tiempo', 1, 43, 'Empezá más lento de lo que te pide el cuerpo.', ski('400 m', '800 m', '1000 m'), run('250 m', '500 m', '600 m'), wb('30', '60', '75'), run('250 m', '500 m', '600 m'), lun('30 m', '60 m', '80 m'), run('250 m', '500 m', '600 m'), bur('20 sin salto', '40', '50'), run('250 m', '500 m', '600 m'), remo('400 m', '800 m', '1000 m'))),
      b: s('Trineo y run', 'Ocho vueltas sin pausa',
        T('8 vueltas por tiempo', 8, 38, 'Transición cero.', emp('10 m', '15 m', '25 m'), run('200 m', '300 m', '400 m'), wb('8', '12', '15')), core(6, 2)),
      c: s('Sábado: otras 8 estaciones', 'Menos run, más trabajo. En duplas',
        S('Duplas N360', 50, dupla + 'Hoy no son las estaciones clásicas.', run('200 m', '300 m', '400 m'), dom('20', '50', '60'), run('200 m', '300 m', '400 m'), ['Devil press', ['24 con 5 kg', '50, M 8 kg, V 12 kg', '60, M 12 kg, V 15 kg']], run('200 m', '300 m', '400 m'), cajon('50', '100', '120'), run('200 m', '300 m', '400 m'), hack('30', '70', '80'), run('200 m', '300 m', '400 m'), ['Slam con pelota', ['50 con 4 kg', '100 con 6 kg', '120 con 9 kg']], run('200 m', '300 m', '400 m'), cj('40', '80', '90'), run('200 m', '300 m', '400 m'), hrpu('40 con rodillas', '80', '100'), run('200 m', '300 m', '400 m'), bbj('40 m', '100 m', '120 m'))) },

    { n: 'Gran simulacro', a: s('Activación con chispa', 'Intenso pero corto: el sábado es lo que importa',
        amrap('AMRAP 24', 24, 'Al 80 %. Guardate algo.', [run('200 m', '400 m', '400 m'), wb('10', '15', '20'), remo('150 m', '250 m', '300 m'), bur('5 sin salto', '8', '10')]), core(9, 3)),
      b: s('Repaso de carrera', 'Tocar cada estación a ritmo real',
        E('Repaso', 30, 60, 5, 'Dosis cortas, ritmo de carrera.', ski('120 m', '180 m', '200 m'), emp('8 m', '12 m', '15 m'), remo('130 m', '200 m', '220 m'), lun('10 m', '15 m', '18 m'), wb('10', '15', '18'), run('120 m', '180 m', '200 m')),
        { t: 'Movilidad', m: 8, tipo: 'libre', nota: 'Llegá suelto al sábado.', ex: [['Movilidad de cadera 90/90', '8 por lado'], ['Estiramiento de psoas', '45 segundos por lado'], ['Movilidad de tobillo', '10 por lado']] }),
      c: s('Sábado: medio Hyrox', '8 runs y 8 estaciones, individual',
        S('Medio Hyrox', 50, 'La mitad exacta de una carrera. Si son muchos, larguen en dos tandas. Guardá tu marca.', run('250 m', '500 m', '500 m'), ski('250 m', '500 m', '500 m'), run('250 m', '500 m', '500 m'), emp('12 m', '25 m', '25 m'), run('250 m', '500 m', '500 m'), arr('12 m', '25 m', '25 m'), run('250 m', '500 m', '500 m'), bbj('15 m', '40 m', '40 m'), run('250 m', '500 m', '500 m'), remo('250 m', '500 m', '500 m'), run('250 m', '500 m', '500 m'), gr('50 m', '100 m', '100 m'), run('250 m', '500 m', '500 m'), lun('20 m', '50 m', '50 m'), run('250 m', '500 m', '500 m'), wb('25', '50', '50'))) },
  ]

  return { funcional: { inicio: '2027-01-04', semanas: funcional }, hyrox: { inicio: '2027-02-01', semanas: hyrox } }
})()
