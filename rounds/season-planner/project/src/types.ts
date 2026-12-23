export type StyleStatus = 'draft' | 'approved' | 'dropped';

/** One material in a style's bill of materials, with how much of it one garment uses. */
export interface BomLine {
  materialId: string;
  quantity: number;
  unitCostCents: number;
}

/** Units to buy in each size, such as { S: 40, M: 80, L: 60 }. */
export type SizeRun = Record<string, number>;

export interface Colourway {
  code: string;
  name: string;
  status: 'active' | 'dropped';
  sizeRun: SizeRun;
}

export interface Style {
  id: string;
  name: string;
  season: string;
  status: StyleStatus;
  bom: BomLine[];
  colourways: Colourway[];
  /** Set on a style that was carried over from an earlier season. */
  carriedOverFrom?: string;
}

export type NewStyle = Omit<Style, 'id'>;
