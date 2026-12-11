# ¿tocamos? · Fases del proyecto

Documento de trabajo del proyecto del curso de Product Builder. Recoge qué es el prototipo actual y
cuáles serían los siguientes pasos para convertirlo en un producto sostenible.

## Visión

Una sola plataforma que acompaña al músico que empieza **desde su primera clase hasta su primer
concierto**: encuentra profe o escuela que enseña tocando, forma banda con gente de su nivel y
encuentra sitio donde ensayar y tocar.

- **Alumnos:** encuentran profes y locales fiables, cerca y a su nivel.
- **Profes y escuelas:** consiguen alumnos sin tener que buscarlos.
- **Locales:** llenan horas de ensayo y fechas de jams y conciertos.

**Métrica principal (estrella guía):** alumnos que completan una clase con un profe o escuela cada mes.

## Principios

1. **Accesible primero.** Nada debe frenar a quien llega: sin cuotas para alumnos, ficha gratis para
   profes y locales.
2. **Ganar dinero solo cuando aportamos valor.** Cobrar cuando la plataforma resuelve algo (reserva,
   pago, gestión), no por estar.
3. **Que usar la plataforma compense.** Si al profe le resulta más cómodo gestionarlo todo aquí que
   por fuera, no tendrá motivos para saltarse la plataforma.

---

## Fase 0 · Prototipo (actual)

Objetivo: **validar la idea** y poder enseñarla. Todo gratis y sin comisiones.

- Portada que explica qué es y cómo empezar, centrada en el alumno.
- Buscador de profes, escuelas y locales (con mapa) por instrumento, zona, nivel y modalidad.
- Perfil único de músico: instrumento, nivel, gustos (incluido Spotify), zona y disponibilidad.
- Fichas de profe, escuela y local; verificación de profes por el equipo.
- Petición de clase o ensayo: el profe/local acepta o rechaza y el alumno paga con tarjeta (en modo
  de prueba, sin comisión).
- Panel de administración: usuarios, roles, verificación y registro de acciones.
- Match de bandas: presentado como **"Muy pronto"**.

## Fase 1 · Producto base (MVP)

Objetivo: que la experiencia funcione de principio a fin sin ayuda.

- **Avisos por correo:** nueva solicitud, solicitud aceptada (con enlace de pago), pago recibido,
  cancelación y recordatorio 24 h antes.
- **Cancelaciones y devoluciones:** cada profe/local elige entre 2-3 políticas fijas (flexible,
  moderada, estricta) y la devolución es automática.
- **Reseñas solo de reservas pagadas** en la plataforma: dan confianza al alumno y reputación al profe.
- **Match de bandas:** sugerencias de músicos compatibles por instrumento, nivel, gustos, zona y
  horario; bandas abiertas que buscan músicos; bandas propuestas por escuelas.
- **Contacto tras la reserva:** con la reserva confirmada, profe y alumno pueden hablar para
  acordar detalles.

## Fase 2 · Monetización

Objetivo: ingresos sin romper la accesibilidad.

- **Comisión por reserva pagada** (orientativa: ~10 %), descontada al profe/local, nunca un recargo
  al alumno. **0 % los primeros meses** para atraer a los primeros profes y locales.
- **Pago directo al profe/local** con Stripe Connect: el dinero va a su cuenta y la comisión se
  separa automáticamente. La plataforma nunca guarda dinero de terceros.
- **Por qué pagarían por la plataforma y no por fuera:** cobro garantizado, cancelaciones
  gestionadas, recordatorios, reseñas verificadas y más visibilidad.
- **Antes de activar:** revisar con una gestoría la facturación de la comisión (IVA) y las
  obligaciones de las plataformas en la UE (DAC7).

## Fase 3 · App de gestión (versión Pro)

Objetivo: que el profe y el local tengan **todo centralizado** en un solo sitio.

- App móvil (primero web instalable con notificaciones; después, app en las tiendas si hay demanda).
- Agenda y calendario de clases y ensayos.
- Gestión de alumnos, **incluidos los que no vienen de la plataforma**.
- Cobros, recordatorios automáticos, bonos de clases y seguimiento del progreso de cada alumno.
- **Versión Pro de pago** (suscripción mensual) para quien quiera estas herramientas; la ficha básica
  sigue siendo gratis.

## Fase 4 · Visibilidad y anuncios

Objetivo: nuevas fuentes de ingresos cuando haya muchos usuarios.

- **Perfiles destacados:** pagar para aparecer arriba en el buscador o resaltado en el mapa, siempre
  con la etiqueta "Destacado".
- **Planes para escuelas y locales:** varias salas, estadísticas de visitas y solicitudes.
- **Anuncios de marcas afines:** tiendas de instrumentos, festivales, academias. Pocos y relevantes.

---

## Riesgos principales

| Riesgo | Cómo reducirlo |
|---|---|
| Profe y alumno pagan por fuera para evitar la comisión | Que pagar aquí aporte más (cobro garantizado, reseñas, gestión); comisión baja |
| Pocos profes y locales al principio | Ficha gratis, 0 % de comisión inicial, captación local por ciudad |
| Desconfianza del alumno | Verificación de profes, reseñas solo de alumnos reales |
| Obligaciones legales y fiscales de los pagos | Stripe Connect y asesoría antes de cobrar comisiones |
