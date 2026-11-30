import { useMemo, useState } from "react";
import {
  Circle,
  Download,
  Ellipse,
  Redo2,
  RotateCcw,
  Scribble,
  Square,
  Undo2,
  Waves,
} from "lucide-react";
import type { CanvasShape, ShapeType } from "./types/shape";

const CANVAS_SIZE = 800;

const shapeOptions: { type: ShapeType; label: string; icon: typeof Circle }[] = [
  { type: "circle", label: "Circle", icon: Circle },
  { type: "ellipse", label: "Ellipse", icon: Ellipse },
  { type: "organic", label: "Organic", icon: Scribble },
  { type: "rounded", label: "Rounded", icon: Square },
];

const initialSizes: Record<ShapeType, [number, number]> = {
  circle: [92, 92],
  ellipse: [126, 78],
  organic: [112, 96],
  rounded: [108, 88],
};

function makeShape(type: ShapeType, x: number, y: number): CanvasShape {
  const [width, height] = initialSizes[type];
  return {
    id: crypto.randomUUID(),
    type,
    x,
    y,
    width,
    height,
    rotation: Math.random() * 24 - 12,
    seed: Math.floor(Math.random() * 1_000_000),
  };
}

function ShapePath({ shape }: { shape: CanvasShape }) {
  const { width, height, type, seed } = shape;
  if (type === "circle") {
    return <ellipse cx="0" cy="0" rx={width / 2} ry={height / 2} />;
  }
  if (type === "ellipse") {
    return <ellipse cx="0" cy="0" rx={width / 2} ry={height / 2} />;
  }
  if (type === "rounded") {
    return <rect x={-width / 2} y={-height / 2} width={width} height={height} rx="22" />;
  }
  const points = Array.from({ length: 8 }, (_, index) => {
    const angle = (index / 8) * Math.PI * 2;
    const variation = 0.84 + (((seed >> (index % 16)) & 15) / 100);
    return [
      Math.cos(angle) * (width / 2) * variation,
      Math.sin(angle) * (height / 2) * variation,
    ] as const;
  });
  const path = points.map(([x, y], index) => `${index === 0 ? "M" : "L"} ${x} ${y}`).join(" ") + " Z";
  return <path d={path} />;
}

export default function App() {
  const [shapes, setShapes] = useState<CanvasShape[]>([]);
  const [past, setPast] = useState<CanvasShape[][]>([]);
  const [future, setFuture] = useState<CanvasShape[][]>([]);
  const [pattern, setPattern] = useState("Waves");
  const [colour, setColour] = useState("#45413d");
  const [lineWidth, setLineWidth] = useState(1.5);
  const [density, setDensity] = useState(24);
  const [dragging, setDragging] = useState<ShapeType | null>(null);

  const canUndo = past.length > 0;
  const canRedo = future.length > 0;

  const patternLines = useMemo(
    () => Array.from({ length: density }, (_, index) => {
      const offset = (index / Math.max(1, density - 1)) * CANVAS_SIZE;
      return `M ${offset - 220} 820 C ${offset + 110} 570, ${offset - 130} 240, ${offset + 170} -20`;
    }),
    [density],
  );

  function commit(next: CanvasShape[]) {
    setPast((items) => [...items, shapes]);
    setFuture([]);
    setShapes(next);
  }

  function placeShape(type: ShapeType, clientX: number, clientY: number) {
    const svg = document.getElementById("art-canvas") as SVGSVGElement | null;
    const rect = svg?.getBoundingClientRect();
    if (!svg || !rect) return;
    const x = ((clientX - rect.left) / rect.width) * CANVAS_SIZE;
    const y = ((clientY - rect.top) / rect.height) * CANVAS_SIZE;
    const shape = makeShape(type, x, y);
    commit([...shapes, shape]);
  }

  function onPalettePointerDown(type: ShapeType, event: React.PointerEvent<HTMLButtonElement>) {
    event.currentTarget.setPointerCapture(event.pointerId);
    setDragging(type);
  }

  function onPalettePointerUp(event: React.PointerEvent<HTMLButtonElement>) {
    if (!dragging) return;
    const element = document.elementFromPoint(event.clientX, event.clientY);
    if (element?.closest(".canvas-wrap")) {
      placeShape(dragging, event.clientX, event.clientY);
    }
    setDragging(null);
  }

  function undo() {
    if (!canUndo) return;
    setFuture((items) => [...items, shapes]);
    setShapes(past[past.length - 1]);
    setPast((items) => items.slice(0, -1));
  }

  function redo() {
    if (!canRedo) return;
    setPast((items) => [...items, shapes]);
    setShapes(future[future.length - 1]);
    setFuture((items) => items.slice(0, -1));
  }

  function reset() {
    if (shapes.length === 0) return;
    if (window.confirm("Clear your canvas and start again?")) commit([]);
  }

  function exportSvg() {
    const svg = document.getElementById("art-canvas");
    if (!svg) return;
    const clone = svg.cloneNode(true) as SVGSVGElement;
    clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    const blob = new Blob([new XMLSerializer().serializeToString(clone)], {
      type: "image/svg+xml;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "tangle-pond.svg";
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="/" aria-label="Tangle Pond home">
          <span className="brand-mark"><Waves size={19} /></span>
          <span>Tangle Pond</span>
        </a>
        <div className="header-actions">
          <button className="icon-button" onClick={undo} disabled={!canUndo} aria-label="Undo"><Undo2 /></button>
          <button className="icon-button" onClick={redo} disabled={!canRedo} aria-label="Redo"><Redo2 /></button>
          <button className="icon-button" onClick={reset} disabled={shapes.length === 0} aria-label="Reset canvas"><RotateCcw /></button>
          <button className="export-button" onClick={exportSvg}><Download size={16} /> <span>Export SVG</span></button>
        </div>
      </header>

      <section className="workspace">
        <aside className="shape-panel">
          <div className="panel-heading">SHAPES</div>
          <div className="shape-options">
            {shapeOptions.map(({ type, label, icon: Icon }) => (
              <button
                key={type}
                className={`shape-option ${dragging === type ? "is-dragging" : ""}`}
                onPointerDown={(event) => onPalettePointerDown(type, event)}
                onPointerUp={onPalettePointerUp}
                onPointerCancel={() => setDragging(null)}
                aria-label={`Drag ${label} onto canvas`}
              >
                <Icon size={23} strokeWidth={1.5} />
                <span>{label}</span>
              </button>
            ))}
          </div>
          <p className="panel-hint">Drag a shape onto the paper to begin.</p>
        </aside>

        <section className="canvas-section" aria-label="Artwork canvas">
          <div className="canvas-heading">
            <span>UNTITLED ARTWORK</span>
            <span>{shapes.length} {shapes.length === 1 ? "SHAPE" : "SHAPES"}</span>
          </div>
          <div className="canvas-wrap">
            <svg id="art-canvas" viewBox={`0 0 ${CANVAS_SIZE} ${CANVAS_SIZE}`} role="img" aria-label="Your Tangle Pond artwork">
              <defs>
                <mask id="negative-space-mask">
                  <rect width={CANVAS_SIZE} height={CANVAS_SIZE} fill="white" />
                  {shapes.map((shape) => (
                    <g key={shape.id} transform={`translate(${shape.x} ${shape.y}) rotate(${shape.rotation})`}>
                      <ShapePath shape={shape} />
                    </g>
                  ))}
                </mask>
              </defs>
              <rect width={CANVAS_SIZE} height={CANVAS_SIZE} fill="#f7f4ed" />
              <g mask="url(#negative-space-mask)" fill="none" stroke={colour} strokeWidth={lineWidth}>
                {patternLines.map((path, index) => <path key={index} d={path} />)}
              </g>
              {shapes.map((shape) => (
                <g key={shape.id} transform={`translate(${shape.x} ${shape.y}) rotate(${shape.rotation})`} fill="#f7f4ed" stroke="#514b45" strokeWidth="2">
                  <ShapePath shape={shape} />
                </g>
              ))}
            </svg>
          </div>
          <p className="canvas-caption">Every shape leaves a little room for wonder.</p>
        </section>

        <aside className="style-panel">
          <div className="panel-heading">STYLE</div>
          <label className="field-label" htmlFor="pattern-select">Pattern</label>
          <select id="pattern-select" value={pattern} onChange={(event) => setPattern(event.target.value)}>
            <option>Waves</option><option>Parallel</option><option>Concentric</option><option>Organic</option>
          </select>
          <label className="field-label" htmlFor="colour-select">Ink colour</label>
          <div className="colour-options">
            {["#45413d", "#b75d65", "#788b80", "#b39a72", "#687c99"].map((value) => (
              <button key={value} className={colour === value ? "colour-swatch selected" : "colour-swatch"} style={{ backgroundColor: value }} onClick={() => setColour(value)} aria-label={`Set ink colour ${value}`} />
            ))}
          </div>
          <label className="field-label" htmlFor="line-width">Line thickness <output>{lineWidth.toFixed(1)}px</output></label>
          <input id="line-width" type="range" min="0.7" max="3" step="0.1" value={lineWidth} onChange={(event) => setLineWidth(Number(event.target.value))} />
          <label className="field-label" htmlFor="density">Line density <output>{density}</output></label>
          <input id="density" type="range" min="10" max="50" step="2" value={density} onChange={(event) => setDensity(Number(event.target.value))} />
          <div className="style-note">More patterns and creative controls are coming soon.</div>
        </aside>
      </section>
      <footer className="footer-note">MADE FOR SLOW MOMENTS · TANGLE POND</footer>
    </main>
  );
}
