/* =========================================================================
   DATOS DE LA DEMO (cuenta de Jesús, 2º DAW)
   Todo lo que muestra la app sale de este archivo. No hay conexión con Séneca.
   Si cambiáis la estructura, subid DATA_VERSION para que el móvil olvide
   los datos guardados de la versión anterior.
   ========================================================================= */

const DATA_VERSION = 13;

const DEMO = {
  usuario: {
    nombre: 'Jesús',
    apellidos: 'Márquez Martín',
    usuario: 'jmarmar',          // usuario de ejemplo para "Cambiar de usuario"
    clave: 'daw2026',            // contraseña de ejemplo
    pin: '1234',                 // PIN de la pantalla de acceso
    foto: 'img/foto.jpg',
    email: 'jmarmar@ejemplo.educa',
    telefono: '600 000 000'
  },

  matricula: {
    curso: '2º G.D.C.F.G.S.(Desarrollo de Aplicaciones Web)',
    unidad: '2º DAW AULA',
    anio: '2026/2027',
    tutor: 'Navarro Gil, Antonio',
    atencion: 'Martes de 16:00 a 17:00'
  },

  centro: {
    nombre: 'I.E.S. - Francisco Ayala',
    tipo: 'Instituto de Educación Secundaria',
    direccion: 'Dirección de ejemplo',
    telefono: '900 000 000',     // número de ejemplo
    email: 'centro@ejemplo.educa'
  },

  /* Módulos del curso (nombres, profesorado y colores de la iPasen real de Jesús)
     dark: true -> el recuadro de la hora lleva texto blanco */
  materias: {
    OPT:  { nombre: 'Optativa-Desarrollo Full Stack, Control de Versiones y Pruebas de Software', profe: 'Francisco Manuel Molina Luzón', color: '#333333', dark: true },
    DWEC: { nombre: 'Desarrollo web en entorno cliente', profe: 'Juan Carlos Jiménez Masegosa', color: '#e3ce65' },
    DWES: { nombre: 'Desarrollo web en entorno servidor', profe: 'Jose Antonio Alférez Piñar', color: '#72b1c3' },
    DAW:  { nombre: 'Despliegue de aplicaciones web', profe: 'Francisco Manuel Molina Luzón', color: '#69b4ad' },
    DIW:  { nombre: 'Diseño de interfaces Web', profe: 'Alejandro Viana Ríos', color: '#8e9954' },
    IPE:  { nombre: 'Itinerario Personal para la Empleabilidad II', profe: 'Joaquín Fulleda Marhuenda', color: '#094d1c', dark: true },
    ING:  { nombre: 'Inglés Profesional GS', profe: 'Isabel Pastor González', color: '#b87390' },
    PRO:  { nombre: 'Proyecto Intermodular de Desarrollo de Aplicaciones Web', profe: 'Francisco Manuel Molina Luzón', color: '#d3af8d' }
  },

  /* Orden en el que salen los módulos en Calificaciones */
  ordenModulos: ['OPT', 'DWEC', 'DWES', 'DAW', 'DIW', 'IPE', 'ING', 'PRO'],

  tramos: [
    { ini: '08:15', fin: '09:15' },
    { ini: '09:15', fin: '10:15' },
    { ini: '10:15', fin: '11:15' },
    { ini: '11:45', fin: '12:45' },
    { ini: '12:45', fin: '13:45' },
    { ini: '13:45', fin: '14:45' }
  ],

  horario: {
    L: ['OPT', 'OPT', 'IPE', 'IPE', 'DWEC', 'DWEC'],
    M: ['OPT', 'DWEC', 'DWEC', 'DWES', 'DWES', 'DWES'],
    X: ['ING', 'ING', 'DIW', 'DIW', 'DWES', 'DWES'],
    J: ['DAW', 'DAW', 'PRO', 'PRO', 'DWES', 'DWES'],
    V: ['IPE', 'DWEC', 'DWEC', 'DIW', 'DIW', 'DIW']
  },

  /* null = todavía no hay notas publicadas en esa evaluación */
  calificaciones: {
    'Evaluación inicial': null,
    '1ª Evaluación': { OPT: 6, DWEC: 5, DWES: 6, DAW: 7, DIW: 6, IPE: 8, ING: 7, PRO: 8 },
    '2ª Evaluación': null,
    'Final 1ºFP': null,
    'Final 2ºFP': null,
    'Final Excepcional 1ª Convocatoria': null,
    'Final Excepcional 2ª Convocatoria': null
  },
  /* Pestaña que se abre al entrar en Calificaciones (en la app real, la evaluación en curso) */
  evaluacionActual: '2ª Evaluación',

  /* tramo = posición en "tramos" (0 = 1ª hora). La materia sale del horario. */
  faltas: [
    /* accion: true -> sale en "Tienes X acciones pendientes" de Inicio (como en la app real) */
    { id: 'f1',  fecha: '2026-12-16', tramo: 0, tipo: 'Injustificada', accion: true },
    { id: 'f2',  fecha: '2026-12-11', tramo: 3, tipo: 'Injustificada', accion: true },
    { id: 'f3',  fecha: '2026-12-11', tramo: 4, tipo: 'Injustificada', accion: true },
    { id: 'f4',  fecha: '2026-12-11', tramo: 5, tipo: 'Injustificada', accion: true },
    { id: 'f5',  fecha: '2026-12-10', tramo: 4, tipo: 'Injustificada', accion: true },
    { id: 'f6',  fecha: '2026-12-10', tramo: 5, tipo: 'Injustificada', accion: true },
    { id: 'f7',  fecha: '2026-12-02', tramo: 3, tipo: 'Injustificada' },
    { id: 'f8',  fecha: '2026-12-02', tramo: 4, tipo: 'Injustificada' },
    { id: 'f9',  fecha: '2026-12-02', tramo: 5, tipo: 'Injustificada' },
    { id: 'f10', fecha: '2026-11-30', tramo: 0, tipo: 'Injustificada' },
    { id: 'f11', fecha: '2026-11-30', tramo: 1, tipo: 'Injustificada' },
    { id: 'f12', fecha: '2026-11-24', tramo: 4, tipo: 'Injustificada' },
    { id: 'f13', fecha: '2026-11-24', tramo: 5, tipo: 'Injustificada' },
    { id: 'f14', fecha: '2026-10-21', tramo: 0, tipo: 'Justificada', motivo: 'Enfermedad' },
    { id: 'f15', fecha: '2026-10-21', tramo: 1, tipo: 'Justificada', motivo: 'Enfermedad' },
    { id: 'f16', fecha: '2026-10-21', tramo: 2, tipo: 'Justificada', motivo: 'Enfermedad' }
  ],

  actividades: [
    { id: 'a1',  fecha: '2026-10-14', m: 'DWEC', tipo: 'Práctica', titulo: 'Práctica 1: DOM y eventos', nota: 8.5 },
    { id: 'a2',  fecha: '2026-10-23', m: 'DWES', tipo: 'Examen', titulo: 'Examen: fundamentos de PHP', nota: 7 },
    { id: 'a3',  fecha: '2026-11-05', m: 'DAW',  tipo: 'Práctica', titulo: 'Despliegue en servidor Apache', nota: 6.5 },
    { id: 'a4',  fecha: '2026-11-13', m: 'DIW',  tipo: 'Práctica', titulo: 'Maquetación responsive con Flexbox y Grid', nota: 9 },
    { id: 'a5',  fecha: '2026-11-26', m: 'DWES', tipo: 'Práctica', titulo: 'CRUD con PHP y MySQL', nota: 7.5 },
    { id: 'a6',  fecha: '2026-12-04', m: 'DWEC', tipo: 'Examen', titulo: 'Examen: JavaScript', nota: 8 },
    { id: 'a7',  fecha: '2026-12-09', m: 'DIW',  tipo: 'Proyecto', titulo: 'Guía de estilos de una web', nota: 9.25 },
    { id: 'a8',  fecha: '2027-01-13', m: 'DWEC', tipo: 'Práctica', titulo: 'Consumo de APIs con fetch' },
    { id: 'a9',  fecha: '2027-01-21', m: 'DAW',  tipo: 'Examen', titulo: 'Examen: Docker y contenedores' },
    { id: 'a10', fecha: '2027-01-27', m: 'DIW',  tipo: 'Práctica', titulo: 'Accesibilidad web (WCAG)' },
    { id: 'a11', fecha: '2027-02-05', m: 'DWES', tipo: 'Examen', titulo: 'Examen: framework MVC' },
    { id: 'a12', fecha: '2027-02-24', m: 'PRO',  tipo: 'Entrega', titulo: 'Entrega del anteproyecto' },
    { id: 'a13', fecha: '2027-03-12', m: 'DWEC', tipo: 'Proyecto', titulo: 'Proyecto final: aplicación SPA' },
    { id: 'a14', fecha: '2027-06-10', m: 'PRO',  tipo: 'Exposición', titulo: 'Defensa del proyecto intermodular' }
  ],

  observaciones: [
    { id: 'o1', fecha: '2026-11-18', m: 'DIW', texto: 'Muy buen trabajo en las prácticas de maquetación. Cuida la entrega en plazo.' },
    { id: 'o2', fecha: '2026-12-03', m: 'DAW', texto: 'Debe repasar la configuración de hosts virtuales antes del próximo examen.' }
  ],

  conductas: [],

  autorizaciones: [
    { id: 'z1', titulo: 'Visita a una empresa de desarrollo de software', fecha: '2027-01-28', limite: '2027-01-20', descripcion: 'Salida con el grupo de 2º DAW. Salida del centro a las 9:00 y regreso a las 14:00.', estado: 'Pendiente' },
    { id: 'z2', titulo: 'Asistencia a una jornada de ciberseguridad', fecha: '2027-02-11', limite: '2027-02-01', descripcion: 'Jornada técnica organizada por el departamento de Informática.', estado: 'Pendiente' },
    { id: 'z3', titulo: 'Cesión de datos para la formación en empresa', fecha: '2027-03-01', limite: '2027-02-15', descripcion: 'Autorización para comunicar tus datos de contacto a la empresa colaboradora.', estado: 'Pendiente' },
    { id: 'z4', titulo: 'Uso de la imagen del alumnado', fecha: '2026-09-15', limite: '2026-09-30', descripcion: 'Publicación de fotografías de actividades en la web del centro.', estado: 'Autorizada', respuesta: '2026-09-16' }
  ],

  firmas: [
    { id: 's1', titulo: 'Acuerdo de formación en empresa', fecha: '2026-12-10', estado: 'Pendiente' },
    { id: 's2', titulo: 'Compromiso de uso de los equipos informáticos', fecha: '2026-11-03', estado: 'Pendiente' },
    { id: 's3', titulo: 'Programa formativo del proyecto intermodular', fecha: '2026-12-15', estado: 'Pendiente' },
    { id: 's4', titulo: 'Resguardo de matrícula 2026/2027', fecha: '2026-07-10', estado: 'Firmado' }
  ],

  recogida: [],

  claves: [
    { servicio: 'Usuario iPasen / Séneca', usuario: 'jmarmar', clave: '********' },
    { servicio: 'Correo educativo', usuario: 'jmarmar@ejemplo.educa', clave: '********' },
    { servicio: 'Aula virtual (Moodle Centros)', usuario: 'jmarmar', clave: '********' }
  ],

  citas: [],

  /* Festivos, eventos del centro y evaluaciones */
  eventos: [
    { fecha: '2026-09-15', titulo: 'Inicio de las clases', tipo: 'centro' },
    { fecha: '2026-10-12', titulo: 'Festivo nacional: Fiesta Nacional de España', tipo: 'festivo' },
    { fecha: '2026-12-07', titulo: 'Día no lectivo', tipo: 'festivo' },
    { fecha: '2026-12-08', titulo: 'Festivo nacional: Inmaculada Concepción', tipo: 'festivo' },
    { fecha: '2026-12-21', titulo: 'Sesión de evaluación: 1ª evaluación', tipo: 'evaluacion' },
    { fecha: '2026-12-23', fin: '2027-01-06', titulo: 'Vacaciones de Navidad', tipo: 'festivo' },
    { fecha: '2027-02-26', titulo: 'Celebración del Día de Andalucía en el centro', tipo: 'centro' },
    { fecha: '2027-03-01', titulo: 'Día no lectivo', tipo: 'festivo' },
    { fecha: '2027-03-19', titulo: 'Sesión de evaluación: 2ª evaluación', tipo: 'evaluacion' },
    { fecha: '2027-03-22', fin: '2027-03-28', titulo: 'Vacaciones de Semana Santa', tipo: 'festivo' },
    { fecha: '2027-06-18', titulo: 'Sesión de evaluación final', tipo: 'evaluacion' }
  ],

  mensajes: [
    /* --- los cuatro primeros son los de la captura --- */
    { id: 'm1', carpeta: 'recibidos', leido: false, fecha: '2026-12-13T18:57',
      de: 'Martínez-Echevarría Romero, Francisco', cargo: 'Dirección',
      asunto: 'Reparación en el depósito de gasóleo',
      cuerpo: 'Buenas tardes durante los próximos días se realizarán trabajos de reparación en el depósito de gasóleo del centro. Es posible que la calefacción no funcione con normalidad en algunas aulas.\n\nDisculpad las molestias.' },
    { id: 'm2', carpeta: 'recibidos', leido: false, fecha: '2026-12-03T10:54',
      de: 'González Gómez, María Pilar', cargo: 'Dirección', noResponder: true,
      asunto: 'Puente de la Constitución y la Inmaculada',
      cuerpo: 'Estimados miembros de la comunidad educativa:\n\nOs recordamos que los días 7 y 8 de diciembre no son lectivos. Las clases se reanudan el miércoles 9 de diciembre.\n\nUn saludo,\nLa Dirección' },
    { id: 'm3', carpeta: 'recibidos', leido: true, fecha: '2026-11-29T19:40',
      de: 'Jiménez Masegosa, Juan Carlos', cargo: 'Profesorado',
      asunto: 'Notas del primer trimestre',
      cuerpo: 'Hola a todos,\n\nya tenéis publicadas en el aula virtual las notas de las prácticas del primer trimestre. Si tenéis cualquier duda, la vemos en clase.\n\nUn saludo.' },
    { id: 'm4', carpeta: 'recibidos', leido: false, fecha: '2026-11-27T12:39',
      de: 'Jiménez Masegosa, Juan Carlos', cargo: 'Profesorado',
      asunto: 'Ultima llamada entrega de tareas',
      cuerpo: 'Hola a todos,\n\nos recuerdo que el plazo para entregar las tareas pendientes termina este domingo a las 23:59. No se admitirán entregas fuera de plazo.\n\nUn saludo.' },
    /* --- mensajes de ejemplo (inventados) --- */
    { id: 'm5', carpeta: 'recibidos', leido: false, fecha: '2026-11-20T09:30',
      de: 'Navarro Gil, Antonio', cargo: 'Tutor',
      asunto: 'Reunión informativa sobre la formación en empresa',
      cuerpo: 'Buenos días:\n\nEl próximo jueves a las 12:45 tendremos en el aula una reunión informativa sobre la formación en empresa del segundo trimestre. Es importante que asistáis todos.\n\nUn saludo,\nAntonio' },
    { id: 'm6', carpeta: 'recibidos', leido: false, fecha: '2026-11-12T16:00',
      de: 'Secretaría', cargo: 'Administración', noResponder: true,
      asunto: 'Plazo para solicitar el título',
      cuerpo: 'Se informa al alumnado de segundo curso de que ya está abierto el plazo para iniciar la solicitud del título. Podéis consultar la documentación necesaria en la secretaría del centro.' },
    { id: 'm10', carpeta: 'recibidos', leido: true, fecha: '2026-09-15T09:00',
      de: 'Navarro Gil, Antonio', cargo: 'Tutor',
      asunto: 'Bienvenida al curso 2026/2027',
      cuerpo: '¡Bienvenidos y bienvenidas a segundo curso!\n\nSoy Antonio, vuestro tutor este año. Mi horario de atención es el martes de 16:00 a 17:00. Podéis escribirme por aquí para cualquier cosa.\n\nUn saludo.' },
    /* --- enviados --- */
    { id: 'e1', carpeta: 'enviados', leido: true, fecha: '2026-11-30T21:15',
      para: 'Navarro Gil, Antonio', cargo: 'Tutor',
      asunto: 'Falta del lunes',
      cuerpo: 'Hola Antonio,\n\nhoy no he podido ir a primera hora por un problema con el transporte. Mañana te lo comento.\n\nUn saludo,\nJesús' },
    { id: 'e2', carpeta: 'enviados', leido: true, fecha: '2026-10-29T18:02',
      para: 'Vega Soto, Miguel Ángel', cargo: 'Profesorado',
      asunto: 'Duda práctica guía de estilos',
      cuerpo: 'Buenas tardes,\n\n¿la guía de estilos hay que entregarla en PDF o vale con un enlace a Figma?\n\nGracias.' }
  ],

  /* Número que sale en "Tienes X mensajes pendientes" (en la app real de Jesús son 40).
     Pon null para que cuente solo los mensajes sin leer de esta lista. */
  contadorMensajes: 40,

  /* Tablón de novedades (Inicio). Las imágenes son provisionales:
     sustituid los archivos de img/novedades/ por los carteles reales si queréis. */
  novedades: [
    { id: 'nv1', fecha: '2026-11-10', titulo: 'Recreos inclusivos', centro: 'I.E.S. Francisco Ayala', imagen: 'img/novedades/novedad1.jpg' },
    { id: 'nv2', fecha: '2026-11-09', titulo: 'Jornadas esquí en Sierra Nevada', centro: 'I.E.S. Francisco Ayala', imagen: 'img/novedades/novedad2.jpg' }
  ],

  /* Notificaciones (icono de la campana) */
  avisos: [
    { id: 'n1', fecha: '2026-12-16T14:00', leido: false, enlace: 'calificaciones', titulo: 'Calificaciones publicadas', texto: 'Ya están disponibles las calificaciones de la 1ª evaluación.' },
    { id: 'n2', fecha: '2026-12-14T08:30', leido: false, enlace: 'faltas', titulo: 'Nueva falta de asistencia', texto: 'Se han registrado faltas de asistencia el 14 de diciembre.' },
    { id: 'n3', fecha: '2026-12-15T10:00', leido: false, enlace: 'firmas', titulo: 'Documento pendiente de firma', texto: 'Tienes un nuevo documento en la bandeja de firmas.' },
    { id: 'n4', fecha: '2026-12-03T09:00', leido: true, enlace: 'observaciones', titulo: 'Nueva observación', texto: 'El profesorado ha compartido una observación contigo.' }
  ]
};
