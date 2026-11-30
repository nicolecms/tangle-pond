export type ShapeType = "circle" | "ellipse" | "organic" | "rounded";

export interface Point {
  x: number;
  y: number;
}

export interface CanvasShape {
  id: string;
  type: ShapeType;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  seed: number;
}

export interface CanvasState {
  shapes: CanvasShape[];
}
