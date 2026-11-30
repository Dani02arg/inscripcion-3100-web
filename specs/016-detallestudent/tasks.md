# Tareas — Spec 016: Alumnos a cargo en el detalle de usuario

**Spec:** `specs/016-detallestudent/spec.md` (aprobada)  
**Plan:** `specs/016-detallestudent/plan.md`

## Tareas

- [x] **T1. Extender tipos de detalle de usuario con alumnos a cargo.** RF-1, RF-4, RF-8
  - Hecho cuando: existen tipos tipados para alumno a cargo y `UserDetail` incluye `students` como colección readonly tipada; `pnpm typecheck` pasa sin `any`.

- [x] **T2. Parsear `students` en el detalle de usuario.** RF-3, RF-4, RF-8, RF-9, RF-13, RNF-5
  - Hecho cuando: `parseUserDetail`/helpers normalizan `students` válido, ausente/no array como `[]`, campos opcionales nulos/vacíos como `null`, y omiten entradas inválidas sin invalidar el detalle; tests de `tests/api/users.test.ts` cubren estos casos en verde.

- [x] **T3. Agregar composición pura de campos del alumno.** RF-8, RF-9, RF-10, RNF-1
  - Hecho cuando: existe una función pura que devuelve los 10 campos del detalle expandido en orden (DNI, CUIL, correo, teléfono, fecha nacimiento, género, lugar nacimiento, domicilio, fecha creación, última actualización), usando «No informado» y formateadores existentes; tests unitarios pasan.

- [x] **T4. Crear la sección UI «Hijos/alumnos a cargo» con estado vacío y lista.** RF-1, RF-3, RF-4, RF-5, RNF-1, RNF-3
  - Hecho cuando: la sección muestra mensaje informativo cuando no hay alumnos y, con alumnos, lista nombre y apellido con acción visible «Ver más detalles» por alumno; estilos coherente con el detalle existente y sin desborde horizontal.

- [x] **T5. Implementar expansión/colapso accesible del detalle del alumno.** RF-6, RF-7, RF-8, RF-9, RF-10, RF-11, RF-12, RNF-2
  - Hecho cuando: activar «Ver más detalles» muestra debajo del alumno sus campos; volver a activarlo lo oculta; el control es operable por teclado y expone nombre accesible, `aria-expanded` y `aria-controls`/panel asociado; tests cubren expansión y atributos.

- [x] **T6. Integrar la sección en el detalle de usuario sin regresión.** RF-1, RF-2, RF-13, RNF-1, RNF-5
  - Hecho cuando: `UserDetailView` muestra «Hijos/alumnos a cargo» además de las cuatro secciones existentes; `getUserDetailSections` y el comportamiento de secciones actuales permanecen sin cambios funcionales; tests de regresión de `user-detail` pasan.

- [x] **T7. Ajustar esqueleto y verificación de accesibilidad/responsive.** RF-2, RNF-1, RNF-2, RNF-3, RNF-5
  - Hecho cuando: el skeleton del detalle contempla la nueva sección sin datos ficticios; la sección es usable por teclado y visible correctamente en anchos 320–1920 px sin desborde de página.

- [x] **T8. Verificación final y cierre SDD.** RNF-5, Criterios de finalización
  - Hecho cuando: `pnpm lint`, `pnpm typecheck`, `pnpm build` y `pnpm test` pasan en verde; no hay regresiones en detalle de usuario/usuarios; `spec.md` queda implementada al cerrar implementación y `MEMORY.md` se actualiza.