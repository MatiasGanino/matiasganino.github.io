// Las épocas del selector. Todas usan el mismo HTML: lo que cambia es la hoja de estilos (y cómo se dibujan las teclas).
// Es la idea del CSS Zen Garden, de 2003: el mismo contenido con diseños completamente distintos.
//
// Para sumar una época: su CSS en styles/epocas/, una entrada acá y, si hace falta, un acabado para las teclas en scripts/teclas/.
// anio: el lugar en la regla · tecnica: "los materiales", como en el cartelito de un museo · fuente: de dónde salen sus rasgos
// color (y noche): la barra del navegador en el celular · abiertos: muestra todos los proyectos desplegados · teclas: su acabado
import css1993 from '../styles/epocas/1993.css?url';
import css1997 from '../styles/epocas/1997.css?url';
import css2001 from '../styles/epocas/2001.css?url';
import css2004 from '../styles/epocas/2004.css?url';
import css2007 from '../styles/epocas/2007.css?url';
import css2011 from '../styles/epocas/2011.css?url';
import css2013 from '../styles/epocas/2013.css?url';

export const inicial = '2004';

export const epocas = [
  {
    id: '1993', anio: 1993, css: css1993, color: '#c0c0c0', abiertos: true,
    nombre: 'Sin estilos',
    tecnica: 'HTML y nada más',
    texto: 'El CSS no existía: la letra, los colores y los márgenes los ponía el navegador. Los links son azules desde Mosaic, que los pintó así en abril de ese año.',
    fuente: { titulo: 'Olia Lialina, «Prof. Dr. Style»', url: 'https://contemporary-home-computing.org/prof-dr-style/' },
  },
  {
    id: '1997', anio: 1997, css: css1997, teclas: 'gif', color: '#000000', abiertos: true,
    nombre: 'GeoCities',
    tecnica: 'Tablas, GIF animados y letras de colores',
    texto: 'Cada uno se hacía su página: cielo estrellado de fondo, separadores arcoíris, texto que corre, contador de visitas y el cartel de «en construcción».',
    fuente: { titulo: 'Olia Lialina, «A Vernacular Web»', url: 'https://art.teleportacia.org/observation/vernacular/' },
  },
  {
    id: '2001', anio: 2001, css: css2001, teclas: 'flash', color: '#1b2430',
    nombre: 'Flash',
    tecnica: 'Una película en lugar de una página',
    texto: 'Sitios enteros hechos en Flash, con intro animada, música y botones que se movían solos. Todos aprendimos a buscar el «saltar intro».',
    fuente: { titulo: 'Web Design Museum, sitios en Flash', url: 'https://www.webdesignmuseum.org/flash-websites-in-the-early-00s' },
  },
  {
    id: '2004', anio: 2004, css: css2004, teclas: 'gif', color: '#cfd8ea', noche: '#080c1f',
    nombre: 'Página personal',
    tecnica: 'CSS en lugar de tablas',
    texto: 'Columna centrada de ancho fijo, links subrayados y botoncitos de 88 x 31. Un año antes, el CSS Zen Garden había mostrado que un mismo HTML podía tener cualquier diseño: esta barra hace lo mismo.',
    fuente: { titulo: 'CSS Zen Garden', url: 'https://csszengarden.com/pages/about' },
  },
  {
    id: '2007', anio: 2007, css: css2007, teclas: 'brillo', color: '#5c9ccc',
    nombre: 'Web 2.0',
    tecnica: 'Degradés, brillos y reflejos',
    texto: 'Colores alegres, letra grande, puntas redondeadas y botones de vidrio, todo apoyado en una mesa mojada. Y una estrella que gritaba «gratis» o «beta».',
    fuente: { titulo: 'Web Design From Scratch, «Web 2.0 Design Guide»', url: 'http://webdesignfromscratch.com/web-design/web-2-0-design-style-guide/' },
  },
  {
    id: '2011', anio: 2011, css: css2011, teclas: 'mesa', color: '#5b3a22',
    nombre: 'Texturas',
    tecnica: 'Madera, papel, tela y costuras',
    texto: 'La pantalla imitaba objetos: costuras, cintas dobladas, bordes en zigzag y letras hundidas en el papel, como las apps del iPhone de esos años.',
    fuente: { titulo: 'Smashing Magazine, «Symptoms of an Epidemic»', url: 'https://www.smashingmagazine.com/2012/03/symptoms-of-epidemic-web-design-trends/' },
  },
  {
    id: '2013', anio: 2013, css: css2013, teclas: 'plano', color: '#34495e', abiertos: true,
    nombre: 'Plano',
    tecnica: 'Color pleno y letra fina',
    texto: 'La reacción a lo anterior: afuera sombras, degradés y texturas. Quedaron los colores plenos, los íconos simples, la letra finita y los botones que son solo un borde.',
    fuente: { titulo: 'Nielsen Norman Group, «Flat Design»', url: 'https://www.nngroup.com/articles/flat-design/' },
  },
];
