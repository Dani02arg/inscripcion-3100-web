# Spec 016 — Alumnos a cargo en el detalle de usuario

Estado: implementada (2026-11-30)

## Contexto y objetivo

El detalle de usuario del panel privado ya muestra las secciones «Datos personales», «Datos de contacto», «Información adicional» e «Información de la cuenta» para usuarios consultados por personal con rol `ADMINISTRADOR` o `ADMINISTRATIVO`. El servicio de detalle de usuario devuelve, además, la colección de alumnos a cargo asociados al usuario.

El objetivo es incorporar en esa vista una sección «Hijos/alumnos a cargo» que permita al personal administrativo identificar rápidamente si el usuario tiene alumnos registrados y consultar los datos de cada alumno sin abandonar la pantalla de detalle, sin modificar el comportamiento existente de las secciones actuales ni de otras funcionalidades del módulo.

## Usuarios

- Personas con rol `ADMINISTRADOR` que consultan el detalle de un usuario.
- Personas con rol `ADMINISTRATIVO` que consultan el detalle de un usuario.

## Historias de usuario

- HU-1. Como administrador o administrativo, quiero ver en el detalle de un usuario la sección «Hijos/alumnos a cargo» para saber si tiene alumnos registrados.
- HU-2. Como administrador o administrativo, quiero ver un mensaje claro cuando el usuario no tiene alumnos registrados o cargados para evitar interpretar la ausencia de datos como un error.
- HU-3. Como administrador o administrativo, quiero ver nombre y apellido de cada alumno a cargo para identificarlo rápidamente.
- HU-4. Como administrador o administrativo, quiero expandir el detalle de un alumno para consultar todos sus datos disponibles sin salir del detalle del usuario.

## Definiciones

- **Alumno a cargo**: estudiante asociado al usuario consultado, devuelto por el servicio de detalle de usuario dentro de la colección de alumnos.
- **Detalle expandido del alumno**: bloque de información que se muestra debajo del alumno seleccionado, dentro de la misma pantalla, al activar la acción «Ver más detalles».
- **Sin alumnos registrados**: situación en la que la colección de alumnos a cargo está ausente, vacía o no contiene alumnos válidos para mostrar.

## Requisitos funcionales

### Sección «Hijos/alumnos a cargo»

- **RF-1.** CUANDO un usuario con rol `ADMINISTRADOR` o `ADMINISTRATIVO` abre el detalle de un usuario, EL SISTEMA muestra la sección «Hijos/alumnos a cargo» además de las secciones «Datos personales», «Datos de contacto», «Información adicional» e «Información de la cuenta».
- **RF-2.** EL SISTEMA muestra la sección «Hijos/alumnos a cargo» sin modificar el contenido, la estructura ni el comportamiento de las secciones existentes del detalle de usuario.
- **RF-3.** SI el usuario consultado no tiene alumnos registrados o cargados, ENTONCES EL SISTEMA muestra en la sección un mensaje informativo que indique que no tiene alumnos registrados o cargados.
- **RF-4.** CUANDO el usuario consultado tiene alumnos a cargo, EL SISTEMA muestra una lista con el nombre y apellido de cada alumno.
- **RF-5.** EL SISTEMA muestra para cada alumno de la lista una acción visible «Ver más detalles».

### Detalle expandido del alumno

- **RF-6.** CUANDO la persona activa «Ver más detalles» de un alumno, EL SISTEMA muestra debajo de ese alumno, en la misma pantalla, un detalle expandido con la información del alumno.
- **RF-7.** CUANDO la persona activa nuevamente la acción del alumno ya expandido, EL SISTEMA oculta el detalle expandido de ese alumno.
- **RF-8.** EL SISTEMA muestra en el detalle expandido del alumno los campos: DNI del alumno, CUIL del alumno, correo electrónico del alumno, teléfono del alumno, fecha de nacimiento, género, lugar de nacimiento, domicilio, fecha de creación y fecha de última actualización.
- **RF-9.** SI un campo del alumno no tiene valor informado, ENTONCES EL SISTEMA muestra «No informado» para ese campo.
- **RF-10.** EL SISTEMA presenta las fechas del alumno en un formato legible para personas, consistente con el formato de fechas ya usado en el detalle de usuario.

### Accesibilidad y estados

- **RF-11.** EL SISTEMA permite operar la acción «Ver más detalles» mediante teclado.
- **RF-12.** EL SISTEMA comunica el estado expandido o contraído de la acción «Ver más detalles» a tecnologías de asistencia.
- **RF-13.** SI la información de alumnos a cargo no puede mostrarse por un error al cargar el detalle del usuario, ENTONCES EL SISTEMA mantiene el comportamiento de error ya definido para la pantalla de detalle de usuario, sin exponer datos parciales inconsistentes.

## Requisitos no funcionales

- **RNF-1.** Consistencia visual: la nueva sección debe mantener la misma identidad visual, jerarquía, espaciados y patrones de componentes ya usados en el detalle de usuario.
- **RNF-2.** Accesibilidad: la sección y el detalle expandido deben ser operables por teclado, con foco visible y nombres/estados accesibles comprensibles.
- **RNF-3.** Responsive: la sección y el detalle expandido deben visualizarse correctamente desde 320 px hasta 1920 px de ancho, sin desborde horizontal de página.
- **RNF-4.** Privacidad: la información de alumnos a cargo solo se muestra en el contexto autorizado del detalle de usuario y no se expone en parámetros de URL.
- **RNF-5.** Sin regresión: la incorporación de la sección no debe alterar el comportamiento de las secciones existentes ni de otras funcionalidades del módulo de usuarios.

## Casos límite

- **CL-1.** El usuario consultado tiene la colección de alumnos vacía: se muestra el mensaje de sin alumnos registrados o cargados.
- **CL-2.** El usuario consultado tiene uno o más alumnos: se muestra la lista con nombre, apellido y acción «Ver más detalles» por cada alumno.
- **CL-3.** La persona expande un alumno y luego expande otro: cada detalle expandido muestra la información del alumno correspondiente; el comportamiento de expansión múltiple debe ser consistente y no mezclar datos entre alumnos.
- **CL-4.** Un alumno tiene campos opcionales nulos o vacíos: esos campos se muestran como «No informado».
- **CL-5.** El usuario consultado no tiene rol `TUTOR` pero el servicio devuelve alumnos: la sección sigue mostrando la información recibida del servicio, porque la vista se muestra al personal administrativo al consultar el detalle del usuario.
- **CL-6.** La carga del detalle de usuario falla: no se muestra una sección de alumnos con datos inventados ni parciales; se conserva el estado de error existente de la pantalla.

## Fuera de alcance

- Crear, editar o eliminar alumnos desde el detalle de usuario.
- Navegar a una pantalla independiente de detalle de alumno.
- Modificar las secciones existentes: «Datos personales», «Datos de contacto», «Información adicional» e «Información de la cuenta».
- Cambiar filtros, listado, acciones, permisos u otras funcionalidades del módulo de usuarios fuera de la sección solicitada.
- Cambios en el backend o en contratos no documentados más allá del consumo del campo de alumnos ya informado para el detalle de usuario.

## Criterios de finalización

- La sección «Hijos/alumnos a cargo» aparece en el detalle de usuario para `ADMINISTRADOR` y `ADMINISTRATIVO`.
- Se muestra el mensaje de ausencia cuando no hay alumnos registrados o cargados.
- Se muestra la lista de alumnos con nombre, apellido y acción «Ver más detalles» cuando hay alumnos.
- El detalle expandido muestra todos los campos definidos, con «No informado» en valores faltantes.
- La acción de expansión funciona por teclado y comunica su estado a tecnologías de asistencia.
- No hay regresiones visibles ni funcionales en las secciones y comportamientos existentes del detalle de usuario.
- `pnpm lint`, `pnpm typecheck`, `pnpm build` y las pruebas relevantes quedan en verde.

## Dudas abiertas

- Ninguna.
