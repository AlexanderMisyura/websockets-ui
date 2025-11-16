export enum CELL_STATE {
  EMPTY,
  SHIP,
  HIT,
  MISS,
  KILLED,
}

export type Board = CELL_STATE[][];
