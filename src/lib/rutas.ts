/**
 * A dónde lleva "Ver orden" / "Revisar" en toda la app (resumen de la orden).
 * Pendiente con el usuario: definir la pantalla de FLUJO con el resumen completo de la orden;
 * mientras, lleva a Aprobación. Al cambiarla aquí cambia en todos lados.
 */
export const rutaOrden = (orden: string) => `/aprobacion?orden=${encodeURIComponent(orden)}`;
