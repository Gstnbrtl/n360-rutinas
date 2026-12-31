/* Clases grupales de N360. Este es el archivo que se actualiza para cambiar o sumar semanas.
   FUNCIONAL: un circuito por semana (miércoles, 70 a 90 min). HYROX: rutinas A y B + sábado (45 a 60 min).
   Al terminar la última semana vuelve a empezar sola desde la primera.

   Bloque: { t: título, m: minutos en total, tipo, nota, ex: [ejercicios], ... }
     intervalo: trab, desc (seg), vueltas, pausa (seg entre vueltas)
     emom:      cada (seg), vueltas        → un ejercicio por turno, en orden
     amrap:     tope (min)                 → todas las vueltas que salgan
     tiempo:    vueltas, tope (min)        → terminarlo lo antes posible
     simulacro: tope (min)                 → cada ejercicio es un tramo, con parciales
     libre:     sin reloj
   Ejercicio: [nombre, texto igual para todos  o  [Inicial, Medio, Fuerte], opción sin correr / alternativa]
   M = mujeres, V = varones. */
window.N360_CLASES = (function () {
  const REMO = 'Remo ergómetro', SKI = 'SkiErg', EMP = 'Empuje de trineo', ARR = 'Arrastre de trineo', BBJ = 'Burpee con salto largo'
  const GR = 'Caminata del granjero', LUN = 'Zancadas con bolsa', WB = 'Wall ball', RUN = 'Run'
  const sinSki = 'Sin SkiErg: 30 slams con pelota cada 500 m', sinTri = 'Sin trineo: empujá un disco sobre toalla o hacé zancadas con peso', sinSoga = 'Sin trineo: remo con barra, 20 repeticiones'

  /* ───────── FUNCIONAL ───────── */
  const calorF = (m, extra) => ({ t: 'Entrada en calor', m, tipo: 'libre', nota: 'Suave, que se pueda charlar.', ex: [
    ['Trote o caminata', '4 minutos', 'Sin correr: bici o marcha en el lugar'], ['Gato camello', '10 repeticiones'], ['El mejor estiramiento del mundo', '4 por lado'], ['Sentadilla aérea', '2 series de 12'], ...extra] })
  const calmaF = (m) => ({ t: 'Vuelta a la calma', m, tipo: 'libre', nota: 'Bajar pulsaciones respirando por la nariz.', ex: [
    ['Caminata', '2 minutos'], ['Estiramiento de psoas', '45 segundos por lado'], ['Libro abierto', '6 por lado'], ['Cobra', '5 repeticiones lentas']] })

  const funcional = [
    { n: 'Arrancamos', foco: 'Aprender los movimientos y encontrar tu ritmo', bloques: [
      calorF(12, [['Plancha alta', '2 series de 20 segundos']]),
      { t: 'Técnica', m: 10, tipo: 'libre', nota: '3 vueltas sin apuro. El profe corrige.', ex: [
        ['Peso muerto con pesa rusa', ['10 con peso liviano', '10 con peso medio', '10 con peso exigente']], ['Flexiones de brazos', ['8 con manos en banco', '8 con rodillas apoyadas o completas', '10 completas']]] },
      { t: 'Circuito intermitente 30 x 30', m: 29, tipo: 'intervalo', trab: 30, desc: 30, vueltas: 3, pausa: 120, nota: 'Cada persona arranca en una estación distinta y rota en cada descanso.', ex: [
        ['Sentadilla copa', ['Sin peso, a un banco', 'Con pesa rusa', 'Pesada, pausa abajo']], ['Remo TRX', ['Cuerpo más parado', 'Cuerpo a 45 grados', 'Cuerpo casi horizontal']],
        ['Step up', ['Cajón bajo', 'Cajón medio', 'Con mancuernas']], ['Press de hombros', ['Con banda', 'Con mancuernas', 'Push press']],
        ['Swing ruso', ['Peso muerto con pesa', 'Swing liviano', 'Swing pesado']], ['Mountain climbers', ['Manos en banco, lento', 'En el piso', 'Rápido']],
        [REMO, ['Suave', 'Constante', 'Fuerte']], ['Bicho muerto', ['Solo piernas', 'Brazo y pierna', 'Con peso en las manos']]] },
      { t: 'Vueltas con run', m: 12, tipo: 'amrap', tope: 10, nota: 'Ritmo cómodo: tenés que poder decir una frase.', ex: [
        [RUN, ['100 m trote o caminata', '200 m', '300 m'], 'Sin correr: 1:30 de remo o bici a ritmo parejo'], ['Sentadilla aérea', ['8', '12', '16']], ['Caminata del granjero', ['20 m liviano', '30 m medio', '40 m pesado']]] },
      calmaF(9)] },

    { n: 'Ida y vuelta', foco: 'Correr un poco en cada vuelta', bloques: [
      calorF(12, [['Skipping', '2 series de 20 segundos']]),
      { t: 'Fuerza de base', m: 12, tipo: 'emom', cada: 60, vueltas: 5, nota: 'Un ejercicio por minuto. Lo que sobra es descanso.', ex: [
        ['Desplantes', ['5 por pierna sin peso', '6 por pierna con mancuernas', '8 por pierna con mancuernas']], ['Remo con mancuernas', ['10 livianas', '10 medias', '12 pesadas']]] },
      { t: 'Circuito intermitente 40 x 20', m: 27, tipo: 'intervalo', trab: 40, desc: 20, vueltas: 3, pausa: 90, nota: 'En la estación de run salís hasta el cono y volvés las veces que puedas.', ex: [
        [RUN, ['Caminata rápida', 'Trote', 'Ritmo fuerte'], 'Sin correr: skipping en el lugar o soga'], ['Thrusters', ['Con banda o palo', 'Mancuernas livianas', 'Mancuernas medias']],
        ['Remo con banda', ['Banda liviana', 'Banda media', 'Banda fuerte']], ['Sentadilla sobre banco', ['Sin peso', 'Con disco', 'Con pesa pesada']],
        ['Plancha frontal', ['Rodillas apoyadas', 'Completa', 'Tocando hombros']], ['Peso muerto con mancuernas', ['Livianas', 'Medias', 'Pesadas']],
        ['Jumping jacks', ['Paso al costado', 'Completos', 'Rápidos']], ['Puente de glúteos', ['Dos piernas', 'Con peso', 'Una pierna']]] },
      { t: 'En parejas: uno corre, el otro suma', m: 14, tipo: 'amrap', tope: 12, nota: 'Mientras una persona hace el run, la otra suma repeticiones. Cambian al volver.', ex: [
        [RUN, ['150 m', '200 m', '300 m'], 'Sin correr: 20 step ups más 30 segundos de soga'], ['Wall ball', ['Pelota de 3 a 4 kg', 'Pelota de 4 a 6 kg', 'Pelota de 6 a 9 kg']]] },
      calmaF(9)] },

    { n: 'La escalera', foco: 'Subir de a poco sin perder la técnica', bloques: [
      calorF(12, [['Perro de caza', '8 por lado']]),
      { t: 'Escalera de repeticiones', m: 15, tipo: 'amrap', tope: 13, nota: 'Empezá con 2 repeticiones de cada uno. En cada vuelta sumá 2 más: 2, 4, 6, 8…', ex: [
        ['Swing ruso', ['Peso muerto con pesa', 'Peso medio', 'Peso pesado']], ['Sentadilla copa', ['Sin peso', 'Peso medio', 'Peso pesado']], ['Flexiones de brazos', ['Manos en banco', 'Rodillas o completas', 'Completas']]] },
      { t: 'Circuito intermitente 30 x 20', m: 25, tipo: 'intervalo', trab: 30, desc: 20, vueltas: 3, pausa: 90, nota: 'Más estaciones cortas. Cambiá de lugar rápido.', ex: [
        ['Battle rope', ['Ondas suaves', 'Ondas alternadas', 'Ondas dobles fuertes']], ['Caminata en estocada', ['Sin peso, paso corto', 'Sin peso', 'Con mancuernas']],
        ['Remo TRX', ['Más parado', '45 grados', 'Casi horizontal']], ['Skaters laterales', ['Paso al costado', 'Salto corto', 'Salto largo']],
        ['Press Arnold', ['Livianas', 'Medias', 'Pesadas']], ['Twist ruso', ['Pies apoyados', 'Con peso', 'Pies en el aire con peso']],
        ['Bicicleta fija', ['Suave', 'Media', 'Sprint']], ['Superman', ['Alternado', 'Completo', 'Con pausa de 2 segundos']]] },
      { t: 'Run en pirámide', m: 14, tipo: 'tiempo', vueltas: 1, tope: 12, nota: 'Entre tramo y tramo, caminá hasta recuperar el aire.', ex: [
        [RUN, ['100 m', '200 m', '300 m'], 'Sin correr: 1 minuto de remo'], [RUN, ['200 m', '400 m', '600 m'], 'Sin correr: 2 minutos de remo'], [RUN, ['100 m', '200 m', '300 m'], 'Sin correr: 1 minuto de bici fuerte']] },
      calmaF(9)] },

    { n: 'De a dos', foco: 'Clase en parejas, a compartir el trabajo', bloques: [
      calorF(12, [['Abdominales cortos', '15 repeticiones']]),
      { t: 'Fuerza en pareja', m: 12, tipo: 'libre', nota: '4 vueltas. Una persona trabaja y la otra descansa.', ex: [
        ['Peso muerto con mancuernas', ['10 livianas', '10 medias', '10 pesadas']], ['Press de hombros', ['10 con banda', '10 con mancuernas', '8 pesadas']]] },
      { t: 'Intermitente espejo 40 x 20', m: 27, tipo: 'intervalo', trab: 40, desc: 20, vueltas: 4, pausa: 60, nota: 'Las dos personas hacen el mismo ejercicio al mismo tiempo, cada una en su nivel.', ex: [
        ['Sentadilla con salto', ['Sentadilla sin salto', 'Salto corto', 'Salto alto']], ['Plancha alta', ['Rodillas apoyadas', 'Quieta', 'Chocando manos']], ['Remo con banda', ['Liviana', 'Media', 'Fuerte']],
        ['Estocada lateral', ['Paso corto', 'Paso largo', 'Con pesa']], ['Abdominales largos', ['Cortos', 'Completos', 'Con pase de pelota']], ['Burpees', ['Con manos en banco', 'Sin salto', 'Completos']]] },
      { t: 'Relevos: 100 y 100', m: 17, tipo: 'tiempo', vueltas: 1, tope: 15, nota: 'Se reparten todo como quieran. Trabaja una persona por vez, salvo el run, que es juntos.', ex: [
        [RUN, ['200 m juntos', '400 m juntos', '600 m juntos'], 'Sin correr: 2 a 3 minutos de bici mientras vuelve la pareja'], ['Wall ball', ['40 entre los dos', '70 entre los dos', '100 entre los dos']], [REMO, ['500 m', '800 m', '1000 m']], ['Swing ruso', ['40 entre los dos', '70 entre los dos', '100 entre los dos']], [RUN, ['200 m juntos', '400 m juntos', '600 m juntos'], 'Sin correr: 2 a 3 minutos de bici']] },
      calmaF(9)] },

    { n: 'Motor encendido', foco: 'Más trabajo aeróbico, menos pausas', bloques: [
      calorF(12, [['Skaters laterales', '10 por lado, suave']]),
      { t: 'Tres motores', m: 18, tipo: 'intervalo', trab: 100, desc: 20, vueltas: 3, pausa: 0, nota: 'Ritmo que puedas sostener las tres vueltas.', ex: [
        [RUN, ['Caminata rápida o trote', 'Trote constante', 'Ritmo fuerte'], 'Sin correr: elíptico, bici o step up continuo'], [REMO, ['Suave', 'Constante', 'Fuerte']], ['Soga', ['Marcha con brazos', 'Salto simple', 'Salto rápido']]] },
      { t: 'Circuito intermitente 40 x 20', m: 27, tipo: 'intervalo', trab: 40, desc: 20, vueltas: 3, pausa: 90, nota: 'Alterna piernas, brazos y zona media para que puedas seguir.', ex: [
        ['Sentadilla sumo', ['Sin peso', 'Con pesa', 'Pesada']], ['Empujes en TRX', ['Más parado', 'Inclinado', 'Muy inclinado']], ['Elevación de talones', ['Con apoyo', 'Libre', 'Con peso']], ['Remo con mancuernas', ['Livianas', 'Medias', 'Pesadas']],
        ['Saltos al cajón', ['Subir caminando', 'Salto bajo', 'Salto alto']], ['Plancha lateral', ['Rodilla apoyada', 'Completa', 'Con elevación de cadera']], ['Swing ruso', ['Peso muerto', 'Medio', 'Pesado']], ['Abdominales bicicleta', ['Lento', 'Constante', 'Con pausa']]] },
      { t: 'Zona media', m: 8, tipo: 'intervalo', trab: 30, desc: 15, vueltas: 3, pausa: 0, nota: 'Respirá, no aguantes el aire.', ex: [
        ['Hollow hold', ['Rodillas flexionadas', 'Una pierna estirada', 'Completo']], ['Perro de caza', ['Solo piernas', 'Completo', 'Con pausa']], ['Elevación de piernas', ['Una pierna', 'Dos piernas', 'Lento al bajar']]] },
      calmaF(9)] },

    { n: 'Fuerza que corre', foco: 'Carga más alta y run con las piernas cansadas', bloques: [
      calorF(13, [['Buen día con barra', '10 repeticiones sin peso, con palo']]),
      { t: 'Fuerza', m: 18, tipo: 'emom', cada: 90, vueltas: 6, nota: 'Cada 90 segundos toca un ejercicio. Peso con el que podrías hacer 3 más.', ex: [
        ['Sentadilla con barra', ['8 con pesa al pecho', '8 con barra', '6 con barra pesada']], ['Remo con barra', ['10 con mancuernas', '10 con barra', '8 con barra pesada']]] },
      { t: 'Intermitente con run', m: 26, tipo: 'intervalo', trab: 45, desc: 15, vueltas: 4, pausa: 30, nota: 'Cada vuelta empieza corriendo.', ex: [
        [RUN, ['Caminata rápida', 'Trote', 'Ritmo fuerte'], 'Sin correr: battle rope o step up continuo'], ['Desplantes', ['Con apoyo', 'Sin peso', 'Con mancuernas']], ['Flexiones de brazos', ['Manos en banco', 'Rodillas o completas', 'Completas']],
        ['Caminata del granjero', ['Liviano', 'Medio', 'Pesado']], ['Wall ball', ['3 a 4 kg', '4 a 6 kg', '6 a 9 kg']], ['Plancha con remo', ['Plancha alta quieta', 'Peso liviano', 'Peso medio']]] },
      { t: 'Cierre: 21, 15 y 9', m: 11, tipo: 'tiempo', vueltas: 1, tope: 10, nota: 'Primero 21 de cada uno, después 15 y después 9. En nivel inicial: 12, 9 y 6.', ex: [
        ['Swing ruso', ['Peso muerto con pesa', 'Peso medio', 'Peso pesado']], ['Step up', ['Cajón bajo', 'Cajón medio', 'Con mancuernas']]] },
      calmaF(9)] },

    { n: 'Relevos N360', foco: 'Equipos de tres o cuatro, a divertirse', bloques: [
      calorF(12, [['Jumping jacks', '2 series de 20']]),
      { t: 'Circuito intermitente 30 x 30', m: 28, tipo: 'intervalo', trab: 30, desc: 30, vueltas: 3, pausa: 90, nota: 'Contá tus repeticiones en la primera vuelta y tratá de igualarlas en la última.', ex: [
        ['Thrusters', ['Con banda', 'Mancuernas livianas', 'Mancuernas medias']], ['Jalón al pecho', ['Con banda', 'Peso medio', 'Peso exigente']], ['Saltos al cajón', ['Subir caminando', 'Salto bajo', 'Salto alto']], ['Battle rope', ['Suave', 'Alternada', 'Doble']],
        ['Peso muerto con pesa rusa', ['Liviano', 'Medio', 'Pesado']], ['Fondos en cajón', ['Rodillas flexionadas', 'Piernas estiradas', 'Pies elevados']], ['Mountain climbers', ['Manos en banco', 'En el piso', 'Rápido']], [REMO, ['Suave', 'Constante', 'Fuerte']]] },
      { t: 'Relevos por equipos', m: 24, tipo: 'amrap', tope: 21, nota: 'Una persona corre, el resto del equipo suma en las otras postas. Al volver, cambian. Gana el equipo con más vueltas.', ex: [
        [RUN, ['150 m', '300 m', '400 m'], 'Sin correr: 15 calorías de remo o bici para dar el relevo'], ['Wall ball', ['8', '12', '15']], ['Caminata del granjero', ['20 m liviano', '40 m medio', '40 m pesado']], ['Abdominales cortos', ['10', '15', '20']]] },
      calmaF(10)] },

    { n: 'La grande', foco: 'La clase más larga del ciclo: medí cuánto mejoraste', bloques: [
      calorF(13, [['Plancha alta', '2 series de 30 segundos']]),
      { t: 'Circuito intermitente 40 x 20', m: 29, tipo: 'intervalo', trab: 40, desc: 20, vueltas: 3, pausa: 120, nota: 'Las estaciones de la primera semana, ahora con más trabajo y menos pausa.', ex: [
        ['Sentadilla copa', ['Sin peso, a un banco', 'Con pesa rusa', 'Pesada, pausa abajo']], ['Remo TRX', ['Más parado', '45 grados', 'Casi horizontal']], ['Step up', ['Cajón bajo', 'Cajón medio', 'Con mancuernas']], ['Press de hombros', ['Con banda', 'Con mancuernas', 'Push press']],
        ['Swing ruso', ['Peso muerto con pesa', 'Swing liviano', 'Swing pesado']], ['Mountain climbers', ['Manos en banco', 'En el piso', 'Rápido']], [REMO, ['Suave', 'Constante', 'Fuerte']], ['Bicho muerto', ['Solo piernas', 'Brazo y pierna', 'Con peso']]] },
      { t: 'El desafío', m: 27, tipo: 'tiempo', vueltas: 4, tope: 24, nota: 'Anotá tu tiempo: lo repetimos en el próximo ciclo.', ex: [
        [RUN, ['150 m', '300 m', '400 m'], 'Sin correr: 2 minutos de remo, bici o elíptico'], ['Burpees', ['5 con manos en banco', '8', '10']], ['Swing ruso', ['12 peso muerto', '15', '20']], ['Sentadilla aérea', ['10', '15', '20']]] },
      { t: 'Zona media', m: 7, tipo: 'intervalo', trab: 40, desc: 20, vueltas: 2, pausa: 0, nota: 'Últimos minutos: prolijo.', ex: [
        ['Plancha frontal', ['Rodillas apoyadas', 'Completa', 'Con toque de hombros']], ['Twist ruso', ['Pies apoyados', 'Con peso', 'Pies en el aire']], ['Superman', ['Alternado', 'Completo', 'Con pausa']]] },
      calmaF(10)] },
  ]

  /* ───────── HYROX ───────── */
  const calorH = { t: 'Entrada en calor', m: 9, tipo: 'libre', nota: 'Terminala con ganas de arrancar.', ex: [
    ['Trote', '3 a 4 minutos, de suave a medio'], ['El mejor estiramiento del mundo', '4 por lado'], ['Sentadilla aérea', '15 repeticiones'], ['Run', '3 aceleraciones de 40 metros']] }
  const calmaH = { t: 'Vuelta a la calma', m: 5, tipo: 'libre', nota: 'No cortes de golpe.', ex: [['Caminata', '2 minutos'], ['Estiramiento de psoas', '45 segundos por lado']] }
  const s = (n, foco, ...b) => ({ n, foco, bloques: [calorH, ...b, calmaH] })
  const run = (a, b, c) => [RUN, [a + ' m', b + ' m', c + ' m'], 'Si no podés correr: la misma distancia en remo o el doble en bici']
  const pesoWB = ['3 a 4 kg', 'M 4 kg, V 6 kg', 'M 6 kg, V 9 kg']
  const wb = (a, b, c) => [WB, [a + ' con ' + pesoWB[0], b + ' con ' + pesoWB[1], c + ' con ' + pesoWB[2]]]
  const remo = (a, b, c) => [REMO, [a + ' m', b + ' m', c + ' m'], 'Si el remo está ocupado: bici el mismo tiempo']
  const ski = (a, b, c) => [SKI, [a + ' m', b + ' m', c + ' m'], sinSki]
  const emp = (a, b, c) => [EMP, [a + ' m, trineo liviano', b + ' m, peso medio', c + ' m, cerca del peso de carrera'], sinTri]
  const arr = (a, b, c) => [ARR, [a + ' m, trineo liviano', b + ' m, peso medio', c + ' m, cerca del peso de carrera'], sinSoga]
  const bbj = (a, b, c) => [BBJ, [a + ' m, paso en vez de salto', b + ' m', c + ' m']]
  const gr = (a, b, c) => [GR, [a + ' m, 2 pesas livianas', b + ' m, M 2 x 16 kg, V 2 x 24 kg', c + ' m, M 2 x 24 kg, V 2 x 32 kg']]
  const lun = (a, b, c) => [LUN, [a + ' m sin peso', b + ' m, M 10 kg, V 20 kg', c + ' m, M 20 kg, V 30 kg']]
  const rota = 'Si son varios, cada persona arranca en una estación distinta y sigue la ronda. '

  const hyrox = [
    { n: 'Conocé las estaciones', a: s('Primer motor', 'Aprender a dosificar',
        { t: 'AMRAP 20', m: 21, tipo: 'amrap', tope: 20, nota: 'Ritmo parejo: la última vuelta igual que la primera.', ex: [run(200, 300, 400), wb(8, 12, 15), remo(150, 200, 250), gr(30, 40, 50)] },
        { t: 'Zona media', m: 9, tipo: 'intervalo', trab: 40, desc: 20, vueltas: 3, pausa: 0, nota: 'Prolijo.', ex: [['Plancha frontal', 'Completa o con rodillas'], ['Bicho muerto', 'Lento'], ['Plancha lateral', 'Cambiá de lado en cada vuelta']] }),
      b: s('Piernas y run', 'Correr después de la fuerza',
        { t: 'Fuerza', m: 14, tipo: 'emom', cada: 90, vueltas: 4, nota: 'Peso con el que podrías hacer 3 más.', ex: [['Sentadilla con barra', ['8 con pesa al pecho', '8', '6 pesadas']], ['Peso muerto rumano', ['10 con mancuernas', '8', '8 pesadas']]] },
        { t: '4 vueltas por tiempo', m: 21, tipo: 'tiempo', vueltas: 4, tope: 20, nota: 'Salí a correr sin parar después de las zancadas.', ex: [run(200, 400, 500), lun(10, 20, 20)] }),
      c: s('Sábado: las 8 estaciones', 'Pasar por todas y aprender la técnica',
        { t: 'Recorrido completo', m: 38, tipo: 'simulacro', tope: 38, nota: rota + 'Hoy importa la técnica, no el tiempo.', ex: [run(200, 300, 400), ski(200, 300, 400), emp(10, 20, 25), arr(10, 20, 25), run(200, 300, 400), bbj(10, 20, 25), remo(200, 300, 400), run(200, 300, 400), gr(50, 80, 100), lun(10, 20, 30), wb(15, 25, 35)] }) },

    { n: 'Sumamos volumen', a: s('Metas de remo y pelota', 'Cumplir cantidades',
        { t: 'Metas del día', m: 33, tipo: 'tiempo', vueltas: 1, tope: 32, nota: 'Partí las repeticiones como quieras, pero no pases al siguiente sin terminar.', ex: [remo(600, 1000, 1200), wb(30, 50, 70), run(600, 1000, 1200), ['Snatch con mancuerna', ['20 livianos', '40 medios', '50 pesados']], remo(400, 600, 800)] }),
      b: s('Cinta y zancadas', 'Cambios de ritmo',
        { t: 'Run por tramos', m: 16, tipo: 'intervalo', trab: 90, desc: 60, vueltas: 6, pausa: 0, nota: 'En cinta o afuera. Fuerte pero controlado.', ex: [[RUN, ['Trote', 'Ritmo de 5 km', 'Más rápido que 5 km'], 'Si no podés correr: remo fuerte']] },
        { t: 'AMRAP 14', m: 15, tipo: 'amrap', tope: 14, nota: 'Sin sentarte entre ejercicios.', ex: [lun(10, 15, 20), ['Burpees', ['5 con manos en banco', '8', '10']], ['Remo TRX', ['8', '12', '15']]] }),
      c: s('Sábado: cuarto de Hyrox', 'Correr entre estaciones',
        { t: 'Simulacro corto', m: 40, tipo: 'simulacro', tope: 40, nota: rota + 'Un cuarto de cada estación en nivel inicial, media en nivel fuerte.', ex: [run(250, 400, 500), ski(250, 400, 500), run(250, 400, 500), emp(12, 20, 25), run(250, 400, 500), remo(250, 400, 500), run(250, 400, 500), gr(50, 80, 100), run(250, 400, 500), wb(20, 35, 50)] }) },

    { n: 'Piernas de acero', a: s('Minuto a minuto', 'Trabajar con reloj',
        { t: 'EMOM 24', m: 25, tipo: 'emom', cada: 60, vueltas: 6, nota: 'Terminá cada minuto con al menos 15 segundos de descanso. Si no llegás, bajá repeticiones.', ex: [remo(120, 160, 200), wb(8, 12, 15), ['Burpees', ['4', '7', '10']], ['Swing ruso', ['10', '15', '18']]] },
        { t: 'Run final', m: 8, tipo: 'tiempo', vueltas: 1, tope: 8, nota: 'De menor a mayor velocidad.', ex: [run(600, 1000, 1500)] }),
      b: s('Empuje y arrastre', 'Preparar el trineo',
        { t: 'Fuerza', m: 18, tipo: 'emom', cada: 90, vueltas: 4, nota: 'Movimiento firme, sin tirones.', ex: [['Prensa', ['12', '10', '8 pesadas']], ['Remo con barra', ['10 con mancuernas', '10', '8 pesadas']], ['Hip Thrust', ['12', '10', '8 pesadas']]] },
        { t: '5 vueltas por tiempo', m: 19, tipo: 'tiempo', vueltas: 5, tope: 18, nota: 'El run sale con las piernas cargadas: esa es la idea.', ex: [emp(10, 15, 20), arr(10, 15, 20), run(150, 200, 300)] }),
      c: s('Sábado: relevos en parejas', 'Compartir estaciones, correr juntos',
        { t: 'Hyrox en parejas', m: 44, tipo: 'simulacro', tope: 44, nota: rota + 'El run lo hacen juntos. La estación se la reparten como quieran.', ex: [run(300, 500, 600), ski(400, 700, 1000), run(300, 500, 600), emp(20, 35, 50), run(300, 500, 600), bbj(20, 50, 80), run(300, 500, 600), remo(400, 700, 1000), run(300, 500, 600), lun(30, 60, 100), wb(40, 70, 100)] }) },

    { n: 'Semana de descarga', a: s('Aeróbico cómodo', 'Recuperar sin parar',
        { t: 'Motor suave', m: 31, tipo: 'intervalo', trab: 280, desc: 20, vueltas: 2, pausa: 0, nota: 'Tenés que poder hablar todo el tiempo.', ex: [[RUN, ['Caminata y trote', 'Trote', 'Trote'], 'Si no podés correr: elíptico'], [REMO, 'Suave y largo'], ['Bicicleta fija', 'Suave']] }),
      b: s('Técnica y movilidad', 'Pulir detalles',
        { t: 'Técnica', m: 18, tipo: 'emom', cada: 60, vueltas: 4, nota: 'Pocas repeticiones, muy bien hechas.', ex: [wb(6, 8, 10), ['Snatch con mancuerna', ['6', '8', '8']], lun(8, 10, 10), remo(100, 120, 150)] },
        { t: 'Movilidad', m: 12, tipo: 'libre', nota: '2 vueltas lentas.', ex: [['Movilidad de cadera 90/90', '8 por lado'], ['Libro abierto', '8 por lado'], ['Movilidad de tobillo', '10 por lado'], ['Gato camello', '10']] }),
      c: s('Sábado: prueba de control', 'Corto y medible',
        { t: 'El test N360', m: 32, tipo: 'simulacro', tope: 32, nota: 'Lo volvemos a hacer más adelante: guardá tu tiempo.', ex: [run(400, 800, 1000), remo(300, 500, 500), wb(20, 40, 50), run(400, 800, 1000), gr(50, 100, 100), lun(20, 40, 50), run(400, 800, 1000)] }) },

    { n: 'Correr cansado', a: s('Doble AMRAP', 'Dos esfuerzos con pausa en el medio',
        { t: 'AMRAP 12, primera parte', m: 15, tipo: 'amrap', tope: 12, nota: 'Después descansá 3 minutos.', ex: [run(200, 300, 400), wb(10, 15, 20)] },
        { t: 'AMRAP 12, segunda parte', m: 13, tipo: 'amrap', tope: 12, nota: 'Buscá sostener el ritmo de la primera.', ex: [remo(200, 250, 300), bbj(5, 10, 15), ['Swing ruso', ['10', '15', '20']]] }),
      b: s('Miles con castigo', 'Run a ritmo de carrera',
        { t: '3 vueltas por tiempo', m: 34, tipo: 'tiempo', vueltas: 3, tope: 33, nota: 'Corré los tres tramos al mismo ritmo.', ex: [run(400, 800, 1000), lun(15, 25, 25), wb(12, 20, 25)] }),
      c: s('Sábado: la primera mitad', 'Las 4 primeras estaciones, en orden de carrera',
        { t: 'Media carrera A', m: 45, tipo: 'simulacro', tope: 45, nota: 'Mismo orden que la competencia. En nivel fuerte, distancias reales.', ex: [run(400, 700, 1000), ski(400, 700, 1000), run(400, 700, 1000), emp(20, 35, 50), run(400, 700, 1000), arr(20, 35, 50), run(400, 700, 1000), bbj(20, 50, 80)] }) },

    { n: 'Agarre y pulmones', a: s('Metas grandes', 'Acumular repeticiones',
        { t: 'Metas del día', m: 36, tipo: 'tiempo', vueltas: 1, tope: 35, nota: 'Cada vez que cortes la serie, respirá 3 veces y seguí.', ex: [run(400, 800, 1000), wb(40, 60, 80), gr(80, 150, 200), ['Snatch con mancuerna', ['24', '40', '60']], remo(500, 800, 1000), ['Burpees', ['12', '20', '30']]] }),
      b: s('Series de cinta', 'Velocidad con recuperación corta',
        { t: 'Run por tramos', m: 20, tipo: 'intervalo', trab: 120, desc: 60, vueltas: 6, pausa: 0, nota: 'Si perdés la postura, bajá la velocidad.', ex: [[RUN, ['Trote alegre', 'Ritmo de 5 km', 'Más rápido que 5 km'], 'Si no podés correr: remo fuerte']] },
        { t: 'Agarre', m: 14, tipo: 'amrap', tope: 13, nota: 'Pesado y sin apuro.', ex: [gr(30, 40, 50), ['Remo con mancuernas', ['10', '12', '12']], ['Colgado en barra', ['10 segundos', '20 segundos', '30 segundos']]] }),
      c: s('Sábado: la segunda mitad', 'Las 4 últimas estaciones, en orden de carrera',
        { t: 'Media carrera B', m: 45, tipo: 'simulacro', tope: 45, nota: 'Es la parte donde se define la carrera. En nivel fuerte, distancias reales.', ex: [run(400, 700, 1000), remo(400, 700, 1000), run(400, 700, 1000), gr(80, 150, 200), run(400, 700, 1000), lun(30, 60, 100), run(400, 700, 1000), wb(30, 60, 100)] }) },

    { n: 'Ritmo de carrera', a: s('Chipper', 'Bajar una lista larga',
        { t: 'Lista por tiempo', m: 34, tipo: 'tiempo', vueltas: 1, tope: 33, nota: 'Empezá más lento de lo que te pide el cuerpo.', ex: [ski(300, 500, 700), wb(20, 40, 50), run(300, 500, 800), lun(20, 30, 40), run(300, 500, 800), ['Burpees', ['10', '20', '25']], remo(300, 500, 700)] }),
      b: s('Trineo y run', 'Transiciones rápidas',
        { t: '6 vueltas por tiempo', m: 28, tipo: 'tiempo', vueltas: 6, tope: 27, nota: 'Soltá el trineo y ya estás corriendo.', ex: [emp(10, 15, 20), run(200, 300, 400), wb(6, 10, 12)] },
        { t: 'Zona media', m: 6, tipo: 'intervalo', trab: 40, desc: 20, vueltas: 2, pausa: 0, nota: 'Cierre.', ex: [['Plancha frontal', 'Firme'], ['Superman', 'Con pausa'], ['Twist ruso', 'Con peso']] }),
      c: s('Sábado: equipos de cuatro', 'Relevos con todas las estaciones',
        { t: 'Relevo Hyrox', m: 44, tipo: 'simulacro', tope: 44, nota: 'Por equipos: cada tramo lo hace una persona y pasa la posta. Quien espera, camina o alienta. Si vas solo, usá el nivel inicial.', ex: [run(200, 400, 600), ski(250, 700, 1000), run(200, 400, 600), emp(15, 35, 50), run(200, 400, 600), arr(15, 35, 50), run(200, 400, 600), bbj(10, 50, 80), run(200, 400, 600), remo(250, 700, 1000), run(200, 400, 600), gr(50, 150, 200), lun(15, 60, 100), wb(20, 70, 100)] }) },

    { n: 'Gran simulacro', a: s('Activación con chispa', 'Llegar entero al sábado',
        { t: 'AMRAP 16', m: 17, tipo: 'amrap', tope: 16, nota: 'Al 70 %. Guardá energía.', ex: [run(200, 300, 300), wb(8, 10, 12), remo(150, 200, 200)] },
        { t: 'Zona media', m: 9, tipo: 'intervalo', trab: 30, desc: 30, vueltas: 3, pausa: 0, nota: 'Tranquilo.', ex: [['Plancha frontal', 'Firme'], ['Perro de caza', 'Lento'], ['Puente de glúteos', 'Con pausa arriba']] }),
      b: s('Repaso corto', 'Tocar cada estación y listo',
        { t: 'Repaso', m: 21, tipo: 'emom', cada: 60, vueltas: 4, nota: 'Ritmo de carrera, dosis cortas.', ex: [ski(100, 120, 150), emp(8, 10, 10), remo(100, 150, 180), lun(8, 10, 12), wb(6, 10, 12)] },
        { t: 'Movilidad', m: 10, tipo: 'libre', nota: 'Llegá suelto al sábado.', ex: [['Movilidad de cadera 90/90', '8 por lado'], ['Estiramiento de psoas', '45 segundos por lado'], ['Movilidad de tobillo', '10 por lado']] }),
      c: s('Sábado: medio Hyrox', 'Las 8 estaciones y los 8 runs, a la mitad',
        { t: 'Medio Hyrox', m: 46, tipo: 'simulacro', tope: 46, nota: 'Si son muchos, larguen en dos tandas. Es la mitad exacta de una carrera en nivel medio y fuerte. Guardá tu marca.', ex: [run(250, 500, 500), ski(250, 500, 500), run(250, 500, 500), emp(12, 25, 25), run(250, 500, 500), arr(12, 25, 25), run(250, 500, 500), bbj(15, 40, 40), run(250, 500, 500), remo(250, 500, 500), run(250, 500, 500), gr(50, 100, 100), run(250, 500, 500), lun(20, 50, 50), run(250, 500, 500), wb(20, 50, 50)] }) },
  ]

  return { funcional: { inicio: '2027-01-04', semanas: funcional }, hyrox: { inicio: '2027-02-01', semanas: hyrox } }
})()
