"use client";

import { useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Html } from "@react-three/drei";
import * as THREE from "three";
import { motion } from "motion/react";
import "./NeuralNetwork.css";

const NODE_COUNT = 280;
const CONNECTION_DISTANCE = 3.2;

interface NodeData {
  position: THREE.Vector3;
  originalPosition: THREE.Vector3;
  size: number;
  baseSize: number;
  brightness: number;
  baseBrightness: number;
  isHighlight: boolean;
  highlightIndex?: number;
  connections: number[];
  velocity: THREE.Vector3;
}

interface HighlightNode {
  index: number;
  title: string;
  description: string;
  shortDesc: string;
  position: THREE.Vector3;
  labelPosition: THREE.Vector3;
}

const highlightNodes: HighlightNode[] = [
  {
    index: 0,
    title: "Computer Vision",
    description:
      "Medical imaging, polyp segmentation, object detection, and deep learning architectures for visual understanding.",
    shortDesc: "Medical imaging · Segmentation · Detection",
    position: new THREE.Vector3(-2.8, 1.5, -1.2),
    labelPosition: new THREE.Vector3(-4.2, 2.2, -2),
  },
  {
    index: 1,
    title: "Artificial Intelligence",
    description:
      "Machine learning, deep learning, intelligent systems, representation learning, and model evaluation.",
    shortDesc: "ML · Deep Learning · Intelligent Systems",
    position: new THREE.Vector3(2.5, -1.8, 1.5),
    labelPosition: new THREE.Vector3(4, -2.5, 2.2),
  },
  {
    index: 2,
    title: "Remote Sensing",
    description:
      "Multispectral imagery, SAR processing, multitemporal analysis, change detection, and geospatial intelligence.",
    shortDesc: "Multispectral · SAR · Multitemporal",
    position: new THREE.Vector3(-1.2, -2.2, 2.8),
    labelPosition: new THREE.Vector3(-2, -3.2, 4),
  },
  {
    index: 3,
    title: "Intelligent Systems",
    description:
      "RAG systems, agent architectures, reliability engineering, hallucination reduction, and video understanding.",
    shortDesc: "RAG · Agents · Reliability",
    position: new THREE.Vector3(2.2, 2.5, -0.8),
    labelPosition: new THREE.Vector3(3.5, 3.5, -1.5),
  },
];

function generateNetworkData(): NodeData[] {
  const nodes: NodeData[] = [];
  const highlightPositions = highlightNodes.map((h) => h.position);

  for (let i = 0; i < NODE_COUNT; i++) {
    const isHighlight = i < highlightPositions.length;
    let position: THREE.Vector3;

    if (isHighlight) {
      position = highlightPositions[i].clone();
    } else {
      const radius = 2.5 + Math.random() * 2.5;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);

      position = new THREE.Vector3(
        radius * Math.sin(phi) * Math.cos(theta),
        radius * Math.sin(phi) * Math.sin(theta),
        radius * Math.cos(phi)
      );

      for (const hPos of highlightPositions) {
        const dist = position.distanceTo(hPos);
        if (dist < 0.8) {
          position.add(
            new THREE.Vector3()
              .subVectors(position, hPos)
              .normalize()
              .multiplyScalar(0.8 - dist)
          );
        }
      }
    }

    const baseSize = isHighlight ? 0.08 + Math.random() * 0.04 : 0.015 + Math.random() * 0.025;
    const baseBrightness = isHighlight ? 0.8 + Math.random() * 0.2 : 0.15 + Math.random() * 0.35;

    nodes.push({
      position: position.clone(),
      originalPosition: position.clone(),
      size: baseSize,
      baseSize,
      brightness: baseBrightness,
      baseBrightness,
      isHighlight,
      highlightIndex: isHighlight ? i : undefined,
      connections: [],
      velocity: new THREE.Vector3(
        (Math.random() - 0.5) * 0.0003,
        (Math.random() - 0.5) * 0.0003,
        (Math.random() - 0.5) * 0.0003
      ),
    });
  }

  for (let i = 0; i < NODE_COUNT; i++) {
    for (let j = i + 1; j < NODE_COUNT; j++) {
      const dist = nodes[i].position.distanceTo(nodes[j].position);
      if (dist < CONNECTION_DISTANCE) {
        nodes[i].connections.push(j);
        nodes[j].connections.push(i);
      }
    }
  }

  return nodes;
}

const NetworkData = generateNetworkData();

const nodePositions = new Float32Array(NODE_COUNT * 3);
const nodeSizes = new Float32Array(NODE_COUNT);
const nodeBrightness = new Float32Array(NODE_COUNT);
const nodeHighlight = new Float32Array(NODE_COUNT);

for (let i = 0; i < NODE_COUNT; i++) {
  const node = NetworkData[i];
  nodePositions[i * 3] = node.position.x;
  nodePositions[i * 3 + 1] = node.position.y;
  nodePositions[i * 3 + 2] = node.position.z;
  nodeSizes[i] = node.size;
  nodeBrightness[i] = node.brightness;
  nodeHighlight[i] = node.isHighlight ? 1 : 0;
}

const edgePositions: number[] = [];
for (let i = 0; i < NODE_COUNT; i++) {
  for (const j of NetworkData[i].connections) {
    if (i < j) {
      edgePositions.push(
        NetworkData[i].position.x,
        NetworkData[i].position.y,
        NetworkData[i].position.z,
        NetworkData[j].position.x,
        NetworkData[j].position.y,
        NetworkData[j].position.z
      );
    }
  }
}

const edgePositionArray = new Float32Array(edgePositions);

const orbitalCurves: THREE.Vector3[][] = [];
for (let i = 0; i < 3; i++) {
  const curve: THREE.Vector3[] = [];
  const radius = 3.5 + i * 0.8;
  const segments = 120;
  for (let j = 0; j <= segments; j++) {
    const t = (j / segments) * Math.PI * 2;
    const tilt = (i - 1) * 0.4;
    curve.push(
      new THREE.Vector3(
        radius * Math.cos(t),
        radius * Math.sin(t) * 0.3 + tilt,
        radius * Math.sin(t) * 0.7
      )
    );
  }
  orbitalCurves.push(curve);
}

const orbitalPositions: number[] = [];
for (const curve of orbitalCurves) {
  for (const pt of curve) {
    orbitalPositions.push(pt.x, pt.y, pt.z);
  }
}
const orbitalPositionArray = new Float32Array(orbitalPositions);

const particleCount = 180;
const particlePositions = new Float32Array(particleCount * 3);
const particleSizes = new Float32Array(particleCount);
const particleOpacities = new Float32Array(particleCount);

for (let i = 0; i < particleCount; i++) {
  const radius = 2.8 + Math.random() * 3.5;
  const theta = Math.random() * Math.PI * 2;
  const phi = Math.acos(2 * Math.random() - 1);
  particlePositions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
  particlePositions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
  particlePositions[i * 3 + 2] = radius * Math.cos(phi);
  particleSizes[i] = 0.008 + Math.random() * 0.012;
  particleOpacities[i] = 0.15 + Math.random() * 0.25;
}

const NodePoints = ({ hoverIndex, selectedIndex }: { hoverIndex: number; selectedIndex: number }) => {
  const positionsRef = useRef(nodePositions);
  const sizesRef = useRef(nodeSizes);
  const brightnessRef = useRef(nodeBrightness);
  const highlightRef = useRef(nodeHighlight);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();

    for (let i = 0; i < NODE_COUNT; i++) {
      const node = NetworkData[i];
      const idx = i * 3;

      if (!node.isHighlight) {
        const driftX = Math.sin(t * 0.3 + i * 0.1) * 0.02;
        const driftY = Math.cos(t * 0.25 + i * 0.15) * 0.015;
        const driftZ = Math.sin(t * 0.2 + i * 0.08) * 0.02;

        node.position.x = node.originalPosition.x + driftX;
        node.position.y = node.originalPosition.y + driftY;
        node.position.z = node.originalPosition.z + driftZ;

        positionsRef.current[idx] = node.position.x;
        positionsRef.current[idx + 1] = node.position.y;
        positionsRef.current[idx + 2] = node.position.z;
      }

      let targetSize = node.baseSize;
      let targetBrightness = node.baseBrightness;

      if (i === selectedIndex && node.isHighlight) {
        targetSize = node.baseSize * 2.2;
        targetBrightness = 1.0;
      } else if (i === hoverIndex) {
        targetSize = node.baseSize * (node.isHighlight ? 1.8 : 2.5);
        targetBrightness = node.isHighlight ? 1.0 : 0.9;
      } else if (selectedIndex !== -1 && node.isHighlight) {
        const selNode = NetworkData[selectedIndex];
        if (selNode.connections.includes(i)) {
          targetSize = node.baseSize * 1.4;
          targetBrightness = Math.min(node.baseBrightness * 1.8, 0.9);
        }
      }

      node.size += (targetSize - node.size) * 0.08;
      node.brightness += (targetBrightness - node.brightness) * 0.1;

      sizesRef.current[i] = node.size;
      brightnessRef.current[i] = node.brightness;
    }

    positionsRef.current = new Float32Array(positionsRef.current);
    sizesRef.current = new Float32Array(sizesRef.current);
    brightnessRef.current = new Float32Array(brightnessRef.current);
  });

  return (
    <points>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positionsRef.current, 3]} usage={THREE.DynamicDrawUsage} />
        <bufferAttribute attach="attributes-size" args={[sizesRef.current, 1]} usage={THREE.DynamicDrawUsage} />
        <bufferAttribute attach="attributes-brightness" args={[brightnessRef.current, 1]} usage={THREE.DynamicDrawUsage} />
        <bufferAttribute attach="attributes-isHighlight" args={[highlightRef.current, 1]} usage={THREE.StaticDrawUsage} />
        <bufferAttribute attach="attributes-vertexId" args={[new Float32Array(NODE_COUNT).map((_, i) => i), 1]} usage={THREE.StaticDrawUsage} />
      </bufferGeometry>
      <pointsMaterial
        vertexColors
        transparent
        depthWrite={false}
        sizeAttenuation
        onBeforeCompile={(shader: any) => {
          shader.uniforms.uTime = { value: 0 };
          shader.uniforms.uHoverIndex = { value: hoverIndex };
          shader.uniforms.uSelectedIndex = { value: selectedIndex };
          shader.vertexShader = `
            #version 300 es
            precision highp float;
            in vec3 position;
            in float size;
            in float brightness;
            in float isHighlight;
            in float vertexId;
            uniform int uHoverIndex;
            uniform int uSelectedIndex;
            uniform float uTime;
            out float vBrightness;
            out float vIsHighlight;
            out float vPulse;
            out float vVertexId;
            void main() {
              vBrightness = brightness;
              vIsHighlight = isHighlight;
              vVertexId = vertexId;
              vPulse = sin(uTime * 2.0 + vertexId * 0.1) * 0.15 + 0.85;
              vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
              float baseSize = size * vPulse;
              if (int(vertexId) == uSelectedIndex && isHighlight > 0.5) {
                baseSize *= 2.2;
              } else if (int(vertexId) == uHoverIndex) {
                baseSize *= isHighlight > 0.5 ? 1.8 : 2.5;
              }
              gl_PointSize = baseSize * (300.0 / -mvPosition.z);
              gl_Position = projectionMatrix * mvPosition;
            }
          `;
          shader.fragmentShader = `
            #version 300 es
            precision highp float;
            uniform float uTime;
            uniform int uHoverIndex;
            uniform int uSelectedIndex;
            in float vBrightness;
            in float vIsHighlight;
            in float vPulse;
            in float vVertexId;
            out vec4 fragColor;
            void main() {
              float dist = length(gl_PointCoord - vec2(0.5));
              float alpha = 1.0 - smoothstep(0.0, 0.5, dist);
              vec3 color;
              if (vIsHighlight > 0.5) {
                color = mix(vec3(0.3, 0.6, 1.0), vec3(0.8, 0.95, 1.0), vBrightness);
              } else {
                color = mix(vec3(0.2, 0.4, 0.8), vec3(0.6, 0.8, 1.0), vBrightness);
              }
              float pulse = vPulse;
              if (int(vVertexId) == uSelectedIndex && vIsHighlight > 0.5) {
                pulse = sin(uTime * 4.0) * 0.15 + 1.0;
              }
              fragColor = vec4(color * pulse, alpha * vBrightness);
            }
          `;
        }}
      />
    </points>
  );
};

const EdgeLines = () => {
  const positionsRef = useRef(edgePositionArray);

  useFrame(() => {
    let idx = 0;
    for (let i = 0; i < NODE_COUNT; i++) {
      for (const j of NetworkData[i].connections) {
        if (i < j) {
          positionsRef.current[idx] = NetworkData[i].position.x;
          positionsRef.current[idx + 1] = NetworkData[i].position.y;
          positionsRef.current[idx + 2] = NetworkData[i].position.z;
          positionsRef.current[idx + 3] = NetworkData[j].position.x;
          positionsRef.current[idx + 4] = NetworkData[j].position.y;
          positionsRef.current[idx + 5] = NetworkData[j].position.z;
          idx += 6;
        }
      }
    }
    positionsRef.current = new Float32Array(positionsRef.current);
  });

  return (
    <lineSegments>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positionsRef.current, 3]} usage={THREE.DynamicDrawUsage} />
      </bufferGeometry>
      <shaderMaterial
        transparent
        depthWrite={false}
        vertexShader={`
          #version 300 es
          precision highp float;
          in vec3 position;
          void main() {
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `}
        fragmentShader={`
          #version 300 es
          precision highp float;
          out vec4 fragColor;
          void main() {
            fragColor = vec4(0.23, 0.48, 0.84, 0.08);
          }
        `}
        uniforms={{}}
      />
    </lineSegments>
  );
};

const OrbitalRings = () => {
  return (
    <points>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[orbitalPositionArray, 3]} usage={THREE.StaticDrawUsage} />
      </bufferGeometry>
      <pointsMaterial
        color={0x3a7bd5}
        transparent
        depthWrite={false}
        size={0.012}
        sizeAttenuation
        opacity={0.12}
      />
    </points>
  );
};

const Particles = () => {
  const positionsRef = useRef(particlePositions);
  const opacitiesRef = useRef(particleOpacities);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    for (let i = 0; i < particleCount; i++) {
      const idx = i * 3;
      const speed = 0.05 + (particleOpacities[i] * 0.1);
      positionsRef.current[idx] += Math.sin(t * speed + i) * 0.0008;
      positionsRef.current[idx + 1] += Math.cos(t * speed * 0.7 + i) * 0.0006;
      positionsRef.current[idx + 2] += Math.sin(t * speed * 0.5 + i * 1.5) * 0.0005;

      opacitiesRef.current[i] = 0.15 + Math.sin(t * 0.8 + i) * 0.1;
    }
    positionsRef.current = new Float32Array(positionsRef.current);
    opacitiesRef.current = new Float32Array(opacitiesRef.current);
  });

  return (
    <points>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positionsRef.current, 3]} usage={THREE.DynamicDrawUsage} />
        <bufferAttribute attach="attributes-size" args={[particleSizes, 1]} usage={THREE.StaticDrawUsage} />
        <bufferAttribute attach="attributes-opacity" args={[opacitiesRef.current, 1]} usage={THREE.DynamicDrawUsage} />
      </bufferGeometry>
      <pointsMaterial
        color={0x5aa3e8}
        transparent
        depthWrite={false}
        sizeAttenuation
        onBeforeCompile={(shader: any) => {
          shader.vertexShader = `
            #version 300 es
            precision highp float;
            in vec3 position;
            in float size;
            in float opacity;
            out float vOpacity;
            void main() {
              vOpacity = opacity;
              vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
              gl_PointSize = size * (200.0 / -mvPosition.z);
              gl_Position = projectionMatrix * mvPosition;
            }
          `;
          shader.fragmentShader = `
            #version 300 es
            precision highp float;
            in float vOpacity;
            out vec4 fragColor;
            void main() {
              float dist = length(gl_PointCoord - vec2(0.5));
              float alpha = 1.0 - smoothstep(0.0, 0.5, dist);
              fragColor = vec4(vec3(0.35, 0.65, 1.0), alpha * vOpacity);
            }
          `;
        }}
      />
    </points>
  );
};

const HighlightLabels = ({ selectedIndex, hoverIndex }: { selectedIndex: number; hoverIndex: number }) => {
  return (
    <>
      {highlightNodes.map((node, _i) => {
        const isSelected = selectedIndex === node.index;
        const isHovered = hoverIndex === node.index;
        const isActive = isSelected || isHovered;

        return (
          <Html
            key={node.index}
            position={node.labelPosition}
            transform={true}
            fullscreen={false}
            distanceFactor={10}
            occlude={false}
            style={{
              opacity: isActive ? 1 : 0,
              transform: isActive ? "translate(-50%, -50%) scale(1)" : "translate(-50%, -50%) scale(0.9)",
              transition: "opacity 0.3s cubic-bezier(0.4, 0, 0.2, 1), transform 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
              pointerEvents: "none",
            }}
            className="highlight-label"
          >
            <div className={`label-content ${isSelected ? "selected" : ""} ${isHovered ? "hovered" : ""}`}>
              <div className="label-title">{node.title}</div>
              <div className="label-desc">{node.shortDesc}</div>
              {isSelected && <div className="label-full-desc">{node.description}</div>}
              <div className="label-connector" />
            </div>
          </Html>
        );
      })}
    </>
  );
};

const InteractionHint = () => (
  <motion.div className="interaction-hint" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.5, duration: 0.6 }}>
    <span className="hint-icon" aria-hidden="true">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 2v4" />
        <path d="M12 18v4" />
        <path d="M4.93 4.93l2.83 2.83" />
        <path d="M16.24 16.24l2.83 2.83" />
        <path d="M2 12h4" />
        <path d="M18 12h4" />
        <path d="M4.93 19.07l2.83-2.83" />
        <path d="M16.24 7.76l2.83-2.83" />
        <circle cx="12" cy="12" r="1" />
      </svg>
    </span>
    <span>INTERACT · EXPLORE</span>
  </motion.div>
);

export function NeuralNetworkCanvas() {
  const [hoverIndex, _setHoverIndex] = useState(-1);
  const [selectedIndex, _setSelectedIndex] = useState(-1);
  const [webglError, _setWebglError] = useState(false);

  if (webglError) {
    return (
      <div className="neural-network-fallback" role="img" aria-label="Neural network visualization (WebGL not available)">
        <div className="fallback-content">
          <svg width="80" height="80" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
            <circle cx="50" cy="50" r="40" stroke="#3a7bd5" strokeWidth="1.5" opacity="0.3" />
            <circle cx="30" cy="30" r="3" fill="#5aa3e8" opacity="0.8" />
            <circle cx="70" cy="40" r="4" fill="#5aa3e8" opacity="0.8" />
            <circle cx="40" cy="70" r="3" fill="#5aa3e8" opacity="0.6" />
            <circle cx="60" cy="65" r="3" fill="#5aa3e8" opacity="0.6" />
            <circle cx="25" cy="60" r="2" fill="#5aa3e8" opacity="0.5" />
            <circle cx="75" cy="75" r="2" fill="#5aa3e8" opacity="0.5" />
            <line x1="30" y1="30" x2="70" y2="40" stroke="#3a7bd5" strokeWidth="0.8" opacity="0.3" />
            <line x1="40" y1="70" x2="60" y2="65" stroke="#3a7bd5" strokeWidth="0.8" opacity="0.3" />
            <line x1="30" y1="30" x2="40" y2="70" stroke="#3a7bd5" strokeWidth="0.8" opacity="0.2" />
          </svg>
          <p>Interactive visualization requires WebGL</p>
        </div>
      </div>
    );
  }

  return (
    <div className="neural-network-wrapper">
      <Canvas
        camera={{ position: [0, 0, 7], fov: 35 }}
        gl={{ antialias: true, alpha: true, preserveDrawingBuffer: false, powerPreference: "high-performance" }}
        onCreated={({ gl }) => {
          gl.setPixelRatio(Math.min(window.devicePixelRatio, 2));
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = 1;
        }}
      >
        <color attach="background" args={["#0a0a0f"]} />
        <fog attach="fog" args={["#0a0a0f", 3, 15]} />

        <OrbitControls
          enablePan={false}
          enableZoom={false}
          enableRotate={true}
          autoRotate={true}
          autoRotateSpeed={0.15}
          minPolarAngle={0.2}
          maxPolarAngle={2.9}
          minDistance={5}
          maxDistance={10}
          dampingFactor={0.05}
        />

        <ambientLight color="#1a2a4a" intensity={0.6} />
        <directionalLight position={[5, 5, 5]} color="#3a7bd5" intensity={0.4} />
        <pointLight position={[-3, 3, 3]} color="#5aa3e8" intensity={0.3} decay={2} />
        <pointLight position={[3, -3, -3]} color="#1a3a6e" intensity={0.2} decay={2} />

        <NodePoints hoverIndex={hoverIndex} selectedIndex={selectedIndex} />
        <EdgeLines />
        <OrbitalRings />
        <Particles />
        <HighlightLabels selectedIndex={selectedIndex} hoverIndex={hoverIndex} />

        <Html position={[0, -4.5, 0]} transform fullscreen={false} distanceFactor={10} occlude={false} style={{ pointerEvents: "none" }}>
          <InteractionHint />
        </Html>
      </Canvas>
    </div>
  );
}

export default NeuralNetworkCanvas;