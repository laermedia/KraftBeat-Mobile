# KraftBeat Mobile

## Descripción

KraftBeat Mobile es una aplicación móvil desarrollada para Android utilizando Vite, Capacitor y p5.js.

La aplicación permite configurar una sesión de entrenamiento indicando el número de series, repeticiones y tiempo de descanso. Durante el ejercicio, la app guía al usuario mediante distintos estados: LISTO, ARRIBA, ABAJO, DESCANSO y FINAL.

La idea principal es que el entrenamiento no dependa solo de un contador numérico, sino también de estímulos visuales y físicos. Para ello se utiliza una animación generativa creada con p5.js y vibración nativa del dispositivo.

---

## Objetivos

Los objetivos principales del proyecto son:

- Crear una aplicación móvil híbrida con Capacitor.
- Utilizar Vite como entorno base del proyecto.
- Integrar una animación generativa con p5.js.
- Usar una funcionalidad nativa del dispositivo.
- Guardar y recuperar el estado del entrenamiento.
- Probar la aplicación en un dispositivo Android real.

---

## Funcionamiento

Antes de empezar, el usuario puede configurar:

- Número de series.
- Número de repeticiones.
- Tiempo de descanso entre series.

Una vez iniciado el entrenamiento, la aplicación pasa por diferentes estados:

- **LISTO:** fase previa al inicio del ejercicio.
- **ARRIBA:** fase de subida del movimiento.
- **ABAJO:** fase de bajada del movimiento.
- **DESCANSO:** pausa entre series.
- **FINAL:** entrenamiento terminado.

Durante la sesión se muestra la serie y repetición actual. También es posible pausar o cancelar el entrenamiento.

---

## Funcionalidad nativa

La funcionalidad nativa utilizada es la vibración del dispositivo.

Durante la fase **ARRIBA**, el móvil vibra de forma continua para acompañar el movimiento y ayudar al usuario a seguir el ritmo del ejercicio sin depender únicamente de la pantalla.

Al finalizar el entrenamiento se ejecuta una secuencia de vibraciones para indicar que la sesión ha terminado.

---

## Persistencia de datos

La aplicación guarda automáticamente el estado del entrenamiento mediante `localStorage`.

Se guarda información como:

- Estado actual.
- Serie actual.
- Repetición actual.
- Tiempo restante.
- Configuración introducida por el usuario.
- Estado de pausa.

Esto permite cerrar la aplicación o pasarla a segundo plano y volver después sin perder el progreso.

---

## Animación generativa

La parte visual está desarrollada con p5.js.

La animación representa una especie de núcleo de energía que cambia según el estado del entrenamiento. Para crear este efecto se utilizan:

- Partículas.
- Pulsos de luz.
- Rayos generativos.
- Capas de brillo.
- Movimiento basado en tiempo y ruido.

Durante el desarrollo se intentó acercar el resultado a una estética más cinematográfica de plasma o energía eléctrica. Tras investigar y consultar referencias, se concluyó que ese tipo de efecto suele trabajarse con shaders o motores gráficos más avanzados. Por ello se optó por una solución procedural adaptada a p5.js.

---

## Tecnologías utilizadas

- HTML
- CSS
- JavaScript
- Vite
- Capacitor
- Android Studio
- p5.js
- localStorage
- Capacitor Haptics / vibración nativa

---

## Estructura del proyecto

### main.js

Contiene la lógica principal de la aplicación:

- Gestión de estados.
- Temporizador.
- Botones de interacción.
- Persistencia local.
- Vibración.
- Restauración del estado al volver a abrir la app.

### sketch.js

Contiene la parte visual realizada con p5.js:

- Canvas.
- Animación generativa.
- Partículas.
- Rayos.
- Cambios visuales según el estado del entrenamiento.

### style.css

Contiene la parte visual de la interfaz:

- Layout móvil.
- Colores.
- Botones.
- Pantallas.
- Adaptación visual a dispositivo móvil.

---

## Instalación

Instalar dependencias:

```bash
npm install
```

Ejecutar en navegador durante el desarrollo:

```bash
npm run dev
```

Generar la versión de producción:

```bash
npm run build
```

Sincronizar con Android:

```bash
npx cap sync android
```

Abrir el proyecto Android:

```bash
npx cap open android
```

También se puede abrir manualmente la carpeta `android` desde Android Studio.

---

## Ejecución en Android

Para probar la aplicación en un dispositivo real:

1. Activar las opciones de desarrollador en Android.
2. Activar la depuración USB.
3. Conectar el móvil al ordenador.
4. Abrir la carpeta `android` en Android Studio.
5. Seleccionar el dispositivo.
6. Pulsar Run.

La aplicación ha sido probada en un Samsung Galaxy A53 5G con Android 14.

---

## Problemas encontrados

Uno de los principales problemas fue conseguir que la vibración funcionara correctamente al cerrar y volver a abrir la aplicación. Aunque el estado del entrenamiento se restauraba, la vibración no se reactivaba correctamente.

Para solucionarlo fue necesario guardar el estado completo del entrenamiento y controlar también el ciclo de vida de la app, de forma que la vibración volviera a activarse cuando correspondía.

Otro problema fue el ajuste del diseño a pantalla completa. Al trabajar con una app híbrida, fue necesario evitar que la interfaz se comportara como una página web con scroll y conseguir una experiencia más cercana a una app móvil nativa.

También se realizaron varias pruebas con la animación de p5.js para conseguir un resultado visual más atractivo y coherente con la idea de energía y ritmo.

---

## Aprendizajes

Durante el desarrollo de esta práctica he aprendido:

- Cómo crear una app móvil híbrida con Capacitor.
- Cómo conectar un proyecto web con Android Studio.
- Cómo probar una app en un dispositivo Android real.
- Cómo utilizar vibración nativa desde JavaScript.
- Cómo integrar p5.js dentro de una app móvil.
- Cómo guardar y restaurar el estado de una aplicación.
- Cómo adaptar una interfaz web a una experiencia móvil.

---

## Posibles mejoras futuras

Algunas mejoras que podrían añadirse en futuras versiones son:

- Crear perfiles de entrenamiento personalizados.
- Guardar estadísticas de sesiones.
- Añadir sonidos configurables.
- Permitir crear rutinas completas.
- Integrar una API externa en la siguiente práctica.
- Explorar WebGL o shaders para mejorar el efecto visual.
- Añadir más opciones de personalización para el usuario.

---

## Capturas

- Pantalla de configuración.

![Pantalla de configuración](docs/config.jpeg)

- Pantalla previa al entrenamiento.

![Estado listo](docs/listo.jpeg)

- Pantalla de entrenamiento.

![Estado arriba](docs/arriba.jpeg)

![Estado abajo](docs/abajo.jpeg)

- Pantalla de descanso

![Estado descanso](docs/descanso.jpeg)

- Pantalla final.

![Pantalla final](docs/final.png)

- Pantalla de Android Studio

![Pantalla Android Studio](docs/android-studio.jpeg)

- Prueba en dispositivo Android real.

![Pantalla Android real 1](docs/real-mobile-1.jpeg)

![Pantalla Android real](docs/real-mobile.jpeg)

---

## Autor

Germán Abril

Grado Multimedia - UOC