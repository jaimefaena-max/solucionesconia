export type Carroceria = 'sedan' | 'hatchback' | 'suv' | 'pickup';

export type PiezaId =
  | 'capot' | 'techo' | 'maletera' | 'parachoque_del' | 'parachoque_tras'
  | 'tapabarro_del_izq' | 'tapabarro_del_der'
  | 'puerta_del_izq' | 'puerta_del_der' | 'puerta_tras_izq' | 'puerta_tras_der'
  | 'costado_tras_izq' | 'costado_tras_der'
  | 'espejo_izq' | 'espejo_der';

export type EstadoPieza = 'pendiente' | 'proceso' | 'listo';
export type Estados = Partial<Record<PiezaId, EstadoPieza>>;

/** Medidas exteriores, en metros. */
export interface Medidas { largo: number; ancho: number; alto: number; entreEjes: number }
