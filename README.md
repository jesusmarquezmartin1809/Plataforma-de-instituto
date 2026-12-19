# iPasen · réplica para clase (2º DAW)

Web app (HTML + CSS + JavaScript, sin librerías) que imita la app iPasen en modo oscuro.
Se puede instalar en el móvil como si fuera una app (PWA). Todos los datos son de demostración: no se conecta a Séneca.

## Cómo entrar
- **PIN:** `1234` (o "Acceder con huella", que está simulado).
- **Cambiar de usuario:** usuario `jmarmar`, contraseña `daw2026`.

## Cómo abrirla en el móvil
Necesita estar en un servidor (no vale abrir el `index.html` con doble clic en el móvil).

1. **GitHub Pages (recomendado):** subid la carpeta a un repositorio y en *Settings → Pages* elegid la rama `main`.
   Os da una dirección `https://usuario.github.io/repositorio/` que se abre en cualquier móvil.
2. **Netlify Drop:** arrastrad la carpeta a https://app.netlify.com/drop y os da un enlace al momento.
3. **En vuestra red wifi:** en el ordenador, dentro de la carpeta, ejecutad `python -m http.server 8000`
   y en el móvil abrid `http://IP-DEL-ORDENADOR:8000`.

Para instalarla: en Chrome (Android), menú ⋮ → *Añadir a pantalla de inicio*. En iPhone (Safari), Compartir → *Añadir a pantalla de inicio*.

## Estructura
```
index.html              página única
css/styles.css          todo el diseño (colores sacados de las capturas)
js/data.js              TODOS los datos: horario, notas, faltas, mensajes...
js/app.js               navegación y pantallas
js/icons.js             iconos SVG
img/foto.jpg            foto del alumno
img/logo.svg            logo PROVISIONAL (cambiadlo por la imagen oficial si os dejan)
manifest.webmanifest    datos para instalarla como app
sw.js                   service worker (funciona sin conexión)
fonts/                  tipografía Source Sans 3 (licencia OFL)
```

## Cambiar los datos
Todo está en `js/data.js`. Después de cambiarlo, subid el número de `DATA_VERSION`
para que el móvil olvide los datos que tenía guardados.
Dentro de la app también está **Inicio → Restablecer datos de la demo**.

## Pantallas
- Acceso con PIN y con usuario/contraseña.
- Inicio, Agenda y Mensajes (barra inferior).
- **Alumnado:** Nuevo mensaje, Comunicar falta, Pedir tutoría, Horario, Claves de acceso,
  Faltas de asistencia (con justificación), Actividades evaluables, Calificaciones,
  Observaciones, Conductas contrarias, Autorizaciones, Bandeja de Firmas y Autorizaciones de recogida.

Lo que se hace en la app (justificar faltas, firmar, autorizar, enviar mensajes, pedir tutoría)
se guarda en el propio móvil con `localStorage`.
