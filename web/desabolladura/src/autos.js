// Los dos autos de la página. El mismo archivo alimenta la escena viva y sus pósters.
export const PORTADA = { carroceria: 'suv', color: '#dfe3e7', angulo: 40 };
export const AVANCE = { carroceria: 'sedan', color: '#2f6db3', angulo: 232 };

// Etapas de la demo (desabolladura/src/pages/Landing.tsx).
export const ETAPAS = [
  { hasta: 24, foto: 'recibido', texto: 'Recibido. La maletera y el parachoque esperan reparación.', e: { maletera: 'pendiente', parachoque_tras: 'pendiente' } },
  { hasta: 49, foto: 'trabajo', texto: 'Desabolladura en curso: la maletera ya está en aparejo.', e: { maletera: 'proceso', parachoque_tras: 'pendiente' } },
  { hasta: 74, foto: 'trabajo', texto: 'Maletera pintada. El parachoque entra a preparación.', e: { maletera: 'listo', parachoque_tras: 'proceso' } },
  { hasta: 99, foto: 'listo', texto: 'Todas las piezas pintadas. Falta el control de calidad.', e: { maletera: 'listo', parachoque_tras: 'listo' } },
  { hasta: 100, foto: 'listo', texto: 'Listo para retirar.', e: { maletera: 'listo', parachoque_tras: 'listo' } },
];
