// Los botoncitos de 88 x 31 de las tecnologías (el tamaño clásico de los botones que se ponían en las páginas).
// Los nombres salen de `habilidades` en cv.js. Acá va solo lo que cada botón necesita aparte: un ícono de
// dibujos.js o el texto partido en renglones. El color y la letra de cada uno están en styles/botones.css.
// Una tecnología nueva que no esté en ninguno de los dos lados sale igual, con el botón gris de siempre.
export const botones = {
  Java: { icono: 'cafe' },
  'Spring Boot': { icono: 'hoja', renglones: ['Spring', 'Boot'] },
  React: { icono: 'atomo' },
  'React Native': { icono: 'celu', renglones: ['React', 'Native'] },
  JHipster: { icono: 'monio' },
  'JSF / PrimeFaces': { renglones: ['JSF /', 'PrimeFaces'] },
  'Apache Wicket': { icono: 'pluma', renglones: ['Apache', 'Wicket'] },
  PostgreSQL: { icono: 'elefante' },
  MySQL: { renglones: ['My', 'SQL'] }, // no son renglones: es para que cada mitad tenga su color
  Git: { icono: 'rama' },
  GitHub: { icono: 'gato' },
  JIRA: { icono: 'rombos' },
  'Metodologías ágiles': { renglones: ['Metodologías', 'ágiles'] },
  'QA Testing': { icono: 'bichito', renglones: ['QA', 'Testing'] },
};
