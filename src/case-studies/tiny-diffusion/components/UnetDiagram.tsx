import { unetLayers, type UnetLayer } from "../content";

interface PlacedNode {
  id: string;
  x: number;
  y: number;
}

const NODE_W = 180;
const NODE_H = 40;

const NODES: PlacedNode[] = [
  { id: "input", x: 20, y: 42 },
  { id: "stem", x: 20, y: 90 },
  { id: "enc1", x: 20, y: 138 },
  { id: "down1", x: 20, y: 186 },
  { id: "enc2", x: 20, y: 234 },
  { id: "down2", x: 20, y: 282 },
  { id: "bottleneck", x: 350, y: 330 },
  { id: "up1", x: 680, y: 330 },
  { id: "concat1", x: 680, y: 282 },
  { id: "dec1", x: 680, y: 234 },
  { id: "up2", x: 680, y: 186 },
  { id: "concat2", x: 680, y: 138 },
  { id: "dec2", x: 680, y: 90 },
  { id: "output", x: 680, y: 42 },
];

function nodeById(id: string) {
  return unetLayers.find((layer) => layer.id === id);
}

function PlaceNode({
  node,
  layer,
  selected,
  onSelect,
}: {
  node: PlacedNode;
  layer: UnetLayer;
  selected: boolean;
  onSelect: (id: string) => void;
}) {
  const centreX = node.x + NODE_W / 2;

  return (
    <g
      className={`td-unet-node td-unet-node--${layer.kind}${
        selected ? " is-selected" : ""
      }`}
      role="button"
      tabIndex={0}
      aria-pressed={selected}
      aria-label={`${layer.stage}, ${layer.resolution}, ${layer.channels} channels, ${layer.params} parameters`}
      onClick={() => onSelect(layer.id)}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onSelect(layer.id);
        }
      }}
    >
      <title>{`${layer.stage} · ${layer.resolution} × ${layer.channels}`}</title>
      <rect
        x={node.x}
        y={node.y}
        width={NODE_W}
        height={NODE_H}
        rx={6}
        className="td-unet-rect"
      />
      <text
        x={centreX}
        y={node.y + 14}
        textAnchor="middle"
        className="td-unet-stage"
      >
        {layer.stage}
      </text>
      <text
        x={centreX}
        y={node.y + 26}
        textAnchor="middle"
        className="td-unet-shape"
      >
        {layer.resolution} × {layer.channels}
      </text>
      <text
        x={centreX}
        y={node.y + 36}
        textAnchor="middle"
        className="td-unet-params"
      >
        {layer.params} params
      </text>
    </g>
  );
}

export function UnetDiagram({
  selectedId,
  onSelect,
}: {
  selectedId: string;
  onSelect: (id: string) => void;
}) {
  return (
    <div className="td-unet-scroll">
      <svg
        viewBox="0 0 880 400"
        className="td-unet-svg"
        role="group"
        aria-label="Tiny U-Net v1 stage diagram. Fourteen stages from a 28 by 28 input to a 28 by 28 velocity output, with a 7 by 7 bottleneck and two skip concatenations."
      >
        {/* Encoder chain */}
        {[0, 1, 2, 3, 4].map((index) => {
          const from = NODES[index];
          const to = NODES[index + 1];
          return (
            <line
              key={`enc-${index}`}
              x1={from.x + NODE_W / 2}
              x2={to.x + NODE_W / 2}
              y1={from.y + NODE_H}
              y2={to.y}
              className="td-unet-link"
              markerEnd="url(#td-arrow)"
            />
          );
        })}

        {/* Down into the bottleneck */}
        <path
          d={`M ${20 + NODE_W / 2} ${282 + NODE_H} V 352 H 350`}
          className="td-unet-link"
          markerEnd="url(#td-arrow)"
          fill="none"
        />

        {/* Bottleneck into the decoder */}
        <line
          x1={350 + NODE_W}
          x2={680}
          y1={352}
          y2={352}
          className="td-unet-link"
          markerEnd="url(#td-arrow)"
        />

        {/* Decoder chain, upwards */}
        {[7, 8, 9, 10, 11, 12].map((index) => {
          const from = NODES[index];
          const to = NODES[index + 1];
          return (
            <line
              key={`dec-${index}`}
              x1={from.x + NODE_W / 2}
              x2={to.x + NODE_W / 2}
              y1={from.y}
              y2={to.y + NODE_H}
              className="td-unet-link"
              markerEnd="url(#td-arrow)"
            />
          );
        })}

        {/* Skip connections */}
        <path
          d={`M 200 ${234 + NODE_H / 2} H 640 V ${282 + NODE_H / 2} H 680`}
          className="td-unet-skip"
          fill="none"
          markerEnd="url(#td-arrow-skip)"
        />
        <line
          x1={200}
          x2={680}
          y1={138 + NODE_H / 2}
          y2={138 + NODE_H / 2}
          className="td-unet-skip"
          markerEnd="url(#td-arrow-skip)"
        />

        <defs>
          <marker
            id="td-arrow"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="5"
            markerHeight="5"
            orient="auto-start-reverse"
          >
            <path d="M 0 0 L 10 5 L 0 10 z" className="td-unet-arrow" />
          </marker>
          <marker
            id="td-arrow-skip"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="5"
            markerHeight="5"
            orient="auto-start-reverse"
          >
            <path d="M 0 0 L 10 5 L 0 10 z" className="td-unet-arrow td-unet-arrow--skip" />
          </marker>
        </defs>

        {NODES.map((node) => {
          const layer = nodeById(node.id);
          if (!layer) return null;
          return (
            <PlaceNode
              key={node.id}
              node={node}
              layer={layer}
              selected={selectedId === node.id}
              onSelect={onSelect}
            />
          );
        })}

        <text x={20} y={392} className="td-unet-axis">
          ENCODER · 28 → 14 → 7
        </text>
        <text x={680} y={392} className="td-unet-axis" textAnchor="start">
          DECODER · 7 → 14 → 28
        </text>
      </svg>
    </div>
  );
}
