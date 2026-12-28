// Todo el contenido sale de acá: el sitio (index.astro) y el CV en PDF para RRHH (cv.astro).

// Los de abajo, los MVPs y los otros en los que colaboré. Va en "En números" y al pie de la grilla de proyectos.
const totalProyectos = '+10';

export const cv = {
  nombre: 'Matías Ganino',
  iniciales: 'MG',
  roles: ['Desarrollador Full Stack', 'Analista DBA', 'QA Tester'],
  bajada: 'Construyo y pongo en producción sistemas web y móviles, del modelo de datos al deploy.',
  estado: 'Disponible', // Al lado del nombre en el recuadro de contacto del sitio, como en el MSN
  disponibilidad: 'Abierto a nuevas oportunidades',
  ubicacion: 'CABA, Argentina',
  email: 'mati.ganino@gmail.com',
  telefono: '', // Si lo completás, aparece en el PDF y en Contacto (el sitio es público)
  linkedin: 'https://www.linkedin.com/in/matias-ganino-743690192/',
  web: 'https://matiasganino.github.io',
  pdf: 'CV-Matias-Ganino.pdf',

  perfil:
    'Hago sistemas web y apps móviles de punta a punta para la UNSAM y la Municipalidad de General San Martín, y también ' +
    'como freelance: turnos, programas sociales, empleo y salud. Trabajo con Java, Spring Boot, Angular, React Native, ' +
    'Go y PostgreSQL, y me especializo en modernizar sistemas legados sin perder datos ni funcionalidad. En 2025 sumé ' +
    'una diplomatura en Seguridad de la Información.',

  totalProyectos,
  // unidad: opcional, va en chico al lado del número. Los habitantes son del Censo 2022 (INDEC).
  stats: [
    { valor: totalProyectos, label: 'sistemas, apps y MVPs' },
    { valor: '2', label: 'apps móviles publicadas' },
    { valor: '450', unidad: 'mil', label: 'habitantes en el municipio para el que desarrollo' },
  ],

  // En el sitio no se muestra (se quitó a pedido); va en el CV en PDF, que es lo que lee RRHH.
  // La primera es la actual: en el PDF lleva adentro los proyectos que no son freelance, y al final sus items.
  experiencia: [
    {
      rol: 'Desarrollador Full Stack · Analista DBA · QA Tester',
      lugar: 'Universidad Nacional de San Martín (UNSAM)',
      periodo: '2022 — Actualidad',
      resumen:
        'Sistemas web, apps móviles y MVPs para la universidad y para la Municipalidad de General San Martín, ' +
        'un municipio de 450 mil habitantes.',
      items: [
        'Otros MVPs y colaboración en más proyectos de la UNSAM, en simultáneo con estos.',
        'Optimización de consultas y análisis de rendimiento en PostgreSQL.',
        'Mantenimiento correctivo y evolutivo, con pruebas funcionales y de regresión antes de cada versión.',
      ],
    },
    {
      rol: 'Operador de Datos (temporal, en elecciones nacionales)',
      lugar: 'Randstad',
      periodo: '2019 — 2023',
      items: ['Carga y verificación de datos en sistemas de procesamiento de votos.'],
    },
    {
      rol: 'Optimizador de Procesos · Atención al Cliente',
      lugar: 'Fase M Agronomía',
      periodo: '2018 — 2022',
      items: [
        'Mejora de procesos internos para reducir tiempos de atención y gestión.',
        'Soporte y asesoramiento al cliente en productos electrónicos.',
      ],
    },
  ],

  // tipo: 'Desde cero' | 'Migración' | 'Mantenimiento' · dispositivo: 'movil' | 'web'
  // url: opcional, solo para sitios públicos; aparece como link en el proyecto y en el PDF.
  // freelance: opcional; lo aclara al lado del tipo para separarlo del trabajo en relación de dependencia.
  // dibujo: el ícono en pixel art, de src/data/dibujos.js.
  // color: 'muni' | 'apps' | 'empleos' | 'recafe'; el fondo del dibujo. Los proyectos del mismo grupo lo comparten.
  // hice: lo que hiciste en el proyecto. Los dos primeros también salen en el CV en PDF: van primero los más fuertes.
  proyectos: [
    {
      nombre: 'RECAFE',
      cliente: 'Cafetería en Agronomía, CABA',
      tipo: 'Desde cero',
      color: 'recafe',
      dibujo: 'taza',
      freelance: true,
      dispositivo: 'web',
      url: 'https://www.recafe.com.ar',
      descripcion: 'Sitio web de la cafetería con la carta online, horarios y ubicación.',
      hice: [
        'Desarrollo completo del sitio y deploy.',
        'Panel con login para que el local edite la carta.',
        'Carta online con filtro por categoría.',
      ],
      stack: ['Astro', 'TypeScript', 'Redis', 'Vercel'],
    },
    {
      nombre: 'CogniGym',
      cliente: 'UNSAM · publicada en Google Play y App Store',
      tipo: 'Desde cero',
      color: 'apps',
      dibujo: 'juegos',
      dispositivo: 'movil',
      descripcion:
        'App de entrenamiento cognitivo con 10 juegos para ejercitar la mente.',
      hice: [
        'Backend en Go con API REST: registro anónimo, puntajes y estadísticas de uso.',
        'Backoffice web para gestionar juegos, anuncios y métricas de la app.',
        'App móvil en React Native con juegos como sudoku, ajedrez, crucigrama y adivinar canciones.',
        'Notificaciones push y tareas programadas.',
      ],
      stack: ['React Native', 'Expo', 'Go', 'PostgreSQL'],
    },
    {
      nombre: 'ePill',
      cliente: 'UNSAM · publicada en Google Play',
      tipo: 'Desde cero',
      color: 'apps',
      dibujo: 'pastillas',
      dispositivo: 'movil',
      descripcion: 'App de recordatorio de medicamentos que organiza el tratamiento del paciente en un solo lugar.',
      hice: [
        'Desarrollo completo de la aplicación móvil.',
        'Autenticación e integración con el backend.',
        'Agenda de tomas, gestión de medicamentos y pedidos.',
      ],
      stack: ['React Native', 'Expo', 'TypeScript'],
    },
    {
      nombre: 'Portal de Empleos',
      cliente: 'Escuela de Ciencia y Tecnología · UNSAM',
      tipo: 'Desde cero',
      color: 'empleos',
      dibujo: 'avisos',
      dispositivo: 'web',
      descripcion: 'Bolsa de trabajo que conecta a estudiantes y graduados de la ECyT con ofertas laborales.',
      hice: [
        'Desarrollo full stack, del modelo de datos al deploy.',
        'Publicación de ofertas laborales y gestión de postulaciones.',
        'Perfil y CV del usuario: estudios, carreras, idiomas y experiencia.',
      ],
      stack: ['Angular', 'Spring Boot', 'Java', 'JHipster', 'PostgreSQL'],
    },
    {
      nombre: 'Turnero Municipal',
      cliente: 'Municipalidad de General San Martín',
      tipo: 'Migración',
      color: 'muni',
      dibujo: 'turno',
      dispositivo: 'web',
      descripcion:
        'Sistema de turnos del municipio: backoffice donde cada sede atiende su cola por puesto, y formulario público donde los vecinos sacan y anulan turnos.',
      hice: [
        'Migración del backoffice de JSF + PrimeFaces a Spring Boot + Angular, sobre la misma base de datos y con el sistema en uso.',
        'Nuevo formulario público en React + Go, con los mismos mails y constancias que el anterior.',
        'Notificaciones por mail y SMS, informes de atención y auditoría.',
        'Mejoras y soporte del sistema en producción.',
      ],
      stack: ['Java', 'Spring Boot', 'Angular', 'React', 'Go', 'JSF', 'PrimeFaces', 'PostgreSQL'],
    },
    {
      nombre: 'Destinatarios de Programas',
      cliente: 'Municipalidad de General San Martín',
      tipo: 'Migración',
      color: 'muni',
      dibujo: 'planilla',
      dispositivo: 'web',
      descripcion:
        'Sistema de los programas sociales del municipio: los vecinos se inscriben desde un formulario público y el backoffice gestiona destinatarios, beneficios, sedes y presupuesto.',
      hice: [
        'Migración del backoffice de JSF + PrimeFaces a Spring Boot + Angular.',
        'Preinscripciones desde el formulario, importaciones masivas, reportes y auditoría.',
        'Mejoras y soporte del sistema en producción y de su formulario público (Apache Wicket), con domicilio georreferenciado y adjuntos.',
      ],
      stack: ['Java', 'Spring Boot', 'Angular', 'JSF', 'PrimeFaces', 'Apache Wicket', 'PostgreSQL'],
    },
  ],

  // periodo: el año en que lo terminaste
  formacion: [
    { titulo: 'Licenciatura en Desarrollo de Software', lugar: 'Universidad Nacional de San Martín', periodo: 'En curso' },
    { titulo: 'Diplomatura en Seguridad de la Información', lugar: 'Universidad Nacional de San Martín', periodo: '2025' },
    { titulo: 'Tecnicatura Universitaria en Programación Informática', lugar: 'Universidad Nacional de San Martín', periodo: '2024' },
  ],

  // En el sitio cada una es un botoncito de 88 x 31; el diseño de cada botón está en botones.js y botones.css.
  habilidades: [
    { grupo: 'Lenguajes', items: ['Java', 'Go', 'TypeScript', 'JavaScript', 'SQL', 'HTML', 'CSS'] },
    { grupo: 'Frameworks', items: ['Spring Boot', 'Angular', 'React', 'React Native', 'Expo', 'Astro', 'JHipster', 'JSF / PrimeFaces', 'Apache Wicket'] },
    { grupo: 'Bases de datos', items: ['PostgreSQL', 'MySQL', 'Redis'] },
    { grupo: 'Herramientas y métodos', items: ['Git', 'GitHub', 'Vercel', 'JIRA', 'Metodologías ágiles', 'QA Testing'] },
  ],

  // Ejemplo: [{ idioma: 'Inglés', nivel: 'Intermedio (lectura técnica)' }]. Vacío = no se muestra.
  idiomas: [{ idioma: 'Inglés', nivel: 'Intermedio' }],

  // dibujo: ícono de src/data/dibujos.js
  especialidades: [
    { titulo: 'Full stack', dibujo: 'ventana', texto: 'Del modelo de datos al deploy, en web y en móvil: desde un MVP hasta el sistema en producción.' },
    { titulo: 'Bases de datos', dibujo: 'cilindro', texto: 'Optimización de consultas y análisis de rendimiento en PostgreSQL y MySQL.' },
    { titulo: 'Calidad (QA)', dibujo: 'vaquita', texto: 'Pruebas funcionales y de regresión antes de cada versión.' },
    { titulo: 'Modernización', dibujo: 'disquete', texto: 'Migración de sistemas legados a tecnologías actuales, sin perder datos ni funcionalidad.' },
  ],
};
