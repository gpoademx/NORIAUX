/**
 * A dónde llevan las acciones sobre una orden en toda la app. Al cambiarlas aquí cambian en todos lados.
 * - "Ver orden": el resumen de la orden (solo lectura).
 * - "Revisar" (Pendientes del aprobador): la revisión y aprobación, paso 6.
 */
export const rutaOrden = (orden: string) => `/resumen-orden?orden=${encodeURIComponent(orden)}`;
export const rutaRevision = (orden: string) => `/aprobacion?orden=${encodeURIComponent(orden)}`;
