import { useEffect, useRef, useState, useCallback } from 'react';
import * as THREE from 'three';
import { EffectComposer } from 'postprocessing';
import { RenderPass } from 'postprocessing';
import { EffectPass } from 'postprocessing';
import { BloomEffect } from 'postprocessing';
import { SMAAEffect } from 'postprocessing';
import {
  galaxyVertexShader,
  galaxyFragmentShader,
  atmosphereVertexShader,
  atmosphereFragmentShader,
  cornerVertexShader,
  cornerFragmentShader,
} from './shaders';

export interface GalaxyBackgroundProps {
  prefersReducedMotion?: boolean;
}

const CONFIG = {
  colors: {
    atmoColor: new THREE.Color('#ffd9a0'),
    coreColor: new THREE.Color('#fff3b0'),
    cornerBlue: new THREE.Color('#ffcf2a'),
    cornerOrange: new THREE.Color('#ff3b1f'),
    midColor: new THREE.Color('#ffb52a'),
    rimColor: new THREE.Color('#3a1402'),
    twinkleColor: new THREE.Color('#ff5e8a'),
  },
  settings: {
    atmoCount: 350,
    atmoSize: 14,
    atmoSpeed: 0.8,
    concentration: 4,
    flattenY: 0.84,
    galaxyCount: 107,
    gradientPow: 1.4,
    pointCount: 200000,
    radius: 3,
    scrollDiveZ: 4,
    scrollExpand: 1,
    scrollSpin: 2.62,
    spread: 12.5,
    tumbleSpeed: 0.125,
    twinkleAmount: 0.87,
    twinkleSpeed: 4,
    wobbleAmount: 0.175,
    wobbleSpeed: 0.35,
  },
  camera: {
    fov: 45,
    near: 0.1,
    far: 200,
    initialZ: 20,
  },
  animation: {
    appearDuration: 2.5,
  },
};

const R = 1.7;
const POINTS_PER_GALAXY = Math.floor(CONFIG.settings.pointCount / CONFIG.settings.galaxyCount);

export function EllipticalGalaxyBackground({ prefersReducedMotion = false }: GalaxyBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isWebGLAvailable, setIsWebGLAvailable] = useState(true);
  const [isMobile, setIsMobile] = useState(false);

  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const composerRef = useRef<EffectComposer | null>(null);
  const galaxyPointsRef = useRef<THREE.Points | null>(null);
  const atmospherePointsRef = useRef<THREE.Points | null>(null);
  const cornerMeshRef = useRef<THREE.Mesh | null>(null);
  const animationIdRef = useRef<number | null>(null);
  const animateRef = useRef<() => void>(() => {});
  const timeRef = useRef(0);
  const scrollProgressRef = useRef(0);
  const appearProgressRef = useRef(0);
  const startTimeRef = useRef<number>(0);

  const handleResize = useCallback(() => {
    if (!rendererRef.current || !cameraRef.current || !composerRef.current || !containerRef.current) return;

    const width = containerRef.current.clientWidth;
    const height = containerRef.current.clientHeight;

    const pixelRatio = isMobile ? Math.min(window.devicePixelRatio, 1.5) : Math.min(window.devicePixelRatio, 2);

    rendererRef.current.setSize(width, height);
    rendererRef.current.setPixelRatio(pixelRatio);

    cameraRef.current.aspect = width / height;
    cameraRef.current.updateProjectionMatrix();

    composerRef.current.setSize(width, height);

    if (cornerMeshRef.current && cornerMeshRef.current.material instanceof THREE.ShaderMaterial) {
      cornerMeshRef.current.material.uniforms.uResolution.value.set(width, height);
    }
  }, [isMobile]);

  const handleScroll = useCallback(() => {
    const doc = document.documentElement;
    const scrollTop = window.scrollY || doc.scrollTop;
    const scrollHeight = doc.scrollHeight - window.innerHeight;
    scrollProgressRef.current = Math.min(scrollTop / scrollHeight, 1);
  }, []);

  const createGeometry = useCallback(() => {
    const galaxyGeometry = new THREE.BufferGeometry();
    const atmosphereGeometry = new THREE.BufferGeometry();

    const galaxyCount = CONFIG.settings.galaxyCount;
    const pointsPerGalaxy = POINTS_PER_GALAXY;
    const totalPoints = galaxyCount * pointsPerGalaxy;

    const galaxyPositions = new Float32Array(totalPoints * 3);
    const galaxySizes = new Float32Array(totalPoints);
    const galaxyIds = new Float32Array(totalPoints);
    const galaxySeeds = new Float32Array(totalPoints);
    const galaxyOffsets = new Float32Array(totalPoints * 3);
    const galaxyAngles = new Float32Array(totalPoints);
    const galaxyFlattenY = new Float32Array(totalPoints);
    const galaxyWobbleSpeeds = new Float32Array(totalPoints);
    const galaxyWobbleAmounts = new Float32Array(totalPoints);

    let idx = 0;
    for (let g = 0; g < galaxyCount; g++) {
      const offset = new THREE.Vector3(
        (Math.random() - 0.5) * 2,
        (Math.random() - 0.5) * 2,
        (Math.random() - 0.5) * 2
      ).normalize().multiplyScalar(Math.pow(Math.random(), 0.5) * R);

      const angle = Math.random() * Math.PI * 2;
      const flattenY = CONFIG.settings.flattenY + (Math.random() - 0.5) * 0.1;
      const wobbleSpeed = CONFIG.settings.wobbleSpeed * (0.5 + Math.random() * 0.5);
      const wobbleAmount = CONFIG.settings.wobbleAmount * (0.5 + Math.random() * 0.5);

      for (let i = 0; i < pointsPerGalaxy; i++) {
        const r = Math.pow(Math.random(), 0.7) * R;
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);

        const x = r * Math.sin(phi) * Math.cos(theta);
        const y = r * Math.sin(phi) * Math.sin(theta);
        const z = r * Math.cos(phi);

        galaxyPositions[idx * 3] = x;
        galaxyPositions[idx * 3 + 1] = y;
        galaxyPositions[idx * 3 + 2] = z;

        galaxySizes[idx] = 0.8 + Math.random() * 1.2;
        galaxyIds[idx] = g;
        galaxySeeds[idx] = Math.random();
        galaxyOffsets[idx * 3] = offset.x;
        galaxyOffsets[idx * 3 + 1] = offset.y;
        galaxyOffsets[idx * 3 + 2] = offset.z;
        galaxyAngles[idx] = angle;
        galaxyFlattenY[idx] = flattenY;
        galaxyWobbleSpeeds[idx] = wobbleSpeed;
        galaxyWobbleAmounts[idx] = wobbleAmount;

        idx++;
      }
    }

    galaxyGeometry.setAttribute('position', new THREE.BufferAttribute(galaxyPositions, 3));
    galaxyGeometry.setAttribute('aSize', new THREE.BufferAttribute(galaxySizes, 1));
    galaxyGeometry.setAttribute('aGalaxyId', new THREE.BufferAttribute(galaxyIds, 1));
    galaxyGeometry.setAttribute('aSeed', new THREE.BufferAttribute(galaxySeeds, 1));
    galaxyGeometry.setAttribute('aOffset', new THREE.BufferAttribute(galaxyOffsets, 3));
    galaxyGeometry.setAttribute('aAngle', new THREE.BufferAttribute(galaxyAngles, 1));
    galaxyGeometry.setAttribute('aFlattenY', new THREE.BufferAttribute(galaxyFlattenY, 1));
    galaxyGeometry.setAttribute('aWobbleSpeed', new THREE.BufferAttribute(galaxyWobbleSpeeds, 1));
    galaxyGeometry.setAttribute('aWobbleAmount', new THREE.BufferAttribute(galaxyWobbleAmounts, 1));

    const atmoCount = CONFIG.settings.atmoCount;
    const atmoPositions = new Float32Array(atmoCount * 3);
    const atmoSizes = new Float32Array(atmoCount);
    const atmoSeeds = new Float32Array(atmoCount);

    for (let i = 0; i < atmoCount; i++) {
      const r = 15 + Math.random() * 25;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);

      atmoPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      atmoPositions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      atmoPositions[i * 3 + 2] = r * Math.cos(phi);

      atmoSizes[i] = 0.5 + Math.random() * 1.5;
      atmoSeeds[i] = Math.random();
    }

    atmosphereGeometry.setAttribute('position', new THREE.BufferAttribute(atmoPositions, 3));
    atmosphereGeometry.setAttribute('aSize', new THREE.BufferAttribute(atmoSizes, 1));
    atmosphereGeometry.setAttribute('aSeed', new THREE.BufferAttribute(atmoSeeds, 1));

    return { galaxyGeometry, atmosphereGeometry };
  }, []);

  const createMaterials = useCallback(() => {
    const galaxyMaterial = new THREE.ShaderMaterial({
      vertexShader: galaxyVertexShader,
      fragmentShader: galaxyFragmentShader,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uConcentration: { value: CONFIG.settings.concentration },
        uSpread: { value: CONFIG.settings.spread },
        uWobbleSpeed: { value: CONFIG.settings.wobbleSpeed },
        uWobbleAmount: { value: CONFIG.settings.wobbleAmount },
        uTumbleSpeed: { value: CONFIG.settings.tumbleSpeed },
        uScrollProgress: { value: 0 },
        uScrollSpin: { value: CONFIG.settings.scrollSpin },
        uScrollDiveZ: { value: CONFIG.settings.scrollDiveZ },
        uScrollExpand: { value: CONFIG.settings.scrollExpand },
        uPointCount: { value: CONFIG.settings.pointCount },
        uRadius: { value: CONFIG.settings.radius },
        uCoreColor: { value: CONFIG.colors.coreColor },
        uMidColor: { value: CONFIG.colors.midColor },
        uCornerBlue: { value: CONFIG.colors.cornerBlue },
        uCornerOrange: { value: CONFIG.colors.cornerOrange },
        uRimColor: { value: CONFIG.colors.rimColor },
        uGradientPow: { value: CONFIG.settings.gradientPow },
        uTwinkleAmount: { value: CONFIG.settings.twinkleAmount },
      },
    });

    const atmosphereMaterial = new THREE.ShaderMaterial({
      vertexShader: atmosphereVertexShader,
      fragmentShader: atmosphereFragmentShader,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uAtmoSpeed: { value: CONFIG.settings.atmoSpeed },
        uAtmoSize: { value: CONFIG.settings.atmoSize },
        uAtmoColor: { value: CONFIG.colors.atmoColor },
      },
    });

    const cornerMaterial = new THREE.ShaderMaterial({
      vertexShader: cornerVertexShader,
      fragmentShader: cornerFragmentShader,
      depthWrite: false,
      uniforms: {
        uTime: { value: 0 },
        uCornerBlue: { value: CONFIG.colors.cornerBlue },
        uCornerOrange: { value: CONFIG.colors.cornerOrange },
        uRimColor: { value: CONFIG.colors.rimColor },
        uTwinkleAmount: { value: CONFIG.settings.twinkleAmount },
        uTwinkleSpeed: { value: CONFIG.settings.twinkleSpeed },
        uResolution: { value: new THREE.Vector2(window.innerWidth, window.innerHeight) },
      },
    });

    return { galaxyMaterial, atmosphereMaterial, cornerMaterial };
  }, []);

  const initScene = useCallback(() => {
    if (!canvasRef.current || !containerRef.current) return;

    try {
      const canvas = canvasRef.current;
      const container = containerRef.current;

      const renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });

      renderer.setSize(container.clientWidth, container.clientHeight);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.autoClear = false;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.0;

      const scene = new THREE.Scene();

      const camera = new THREE.PerspectiveCamera(
        CONFIG.camera.fov,
        container.clientWidth / container.clientHeight,
        CONFIG.camera.near,
        CONFIG.camera.far
      );
      camera.position.z = CONFIG.camera.initialZ;

      const { galaxyGeometry, atmosphereGeometry } = createGeometry();
      const { galaxyMaterial, atmosphereMaterial, cornerMaterial } = createMaterials();

      const galaxyPoints = new THREE.Points(galaxyGeometry, galaxyMaterial);
      galaxyPoints.frustumCulled = false;
      scene.add(galaxyPoints);

      const atmospherePoints = new THREE.Points(atmosphereGeometry, atmosphereMaterial);
      atmospherePoints.frustumCulled = false;
      scene.add(atmospherePoints);

      const cornerGeometry = new THREE.PlaneGeometry(2, 2);
      const cornerMesh = new THREE.Mesh(cornerGeometry, cornerMaterial);
      cornerMesh.frustumCulled = false;
      cornerMesh.renderOrder = -1;
      scene.add(cornerMesh);

      const composer = new EffectComposer(renderer, {
        frameBufferType: THREE.HalfFloatType,
      });

      const renderPass = new RenderPass(scene, camera);
      composer.addPass(renderPass);

      const bloomEffect = new BloomEffect({
        intensity: 0.6,
        mipmapBlur: true,
        luminanceThreshold: 0.4,
        luminanceSmoothing: 0.02,
        kernelSize: 1.5,
      });
      const bloomPass = new EffectPass(camera, bloomEffect);
      composer.addPass(bloomPass);

      const smaaEffect = new SMAAEffect();
      const smaaPass = new EffectPass(camera, smaaEffect);
      composer.addPass(smaaPass);

      rendererRef.current = renderer;
      sceneRef.current = scene;
      cameraRef.current = camera;
      composerRef.current = composer;
      galaxyPointsRef.current = galaxyPoints;
      atmospherePointsRef.current = atmospherePoints;
      cornerMeshRef.current = cornerMesh;

      window.addEventListener('resize', handleResize);
      window.addEventListener('scroll', handleScroll, { passive: true });

      handleResize();

      return true;
    } catch (error) {
      console.error('Failed to initialize WebGL scene:', error);
      setIsWebGLAvailable(false);
      return false;
    }
  }, [createGeometry, createMaterials, handleResize, handleScroll]);

  const animate = useCallback(() => {
    if (!rendererRef.current || !composerRef.current || !cameraRef.current) return;

    const now = performance.now();
    if (startTimeRef.current === 0) {
      startTimeRef.current = now;
    }
    const delta = (now - startTimeRef.current) * 0.001;
    timeRef.current = delta;

    if (appearProgressRef.current < 1) {
      appearProgressRef.current = Math.min(delta / CONFIG.animation.appearDuration, 1);
    }

    if (galaxyPointsRef.current && galaxyPointsRef.current.material instanceof THREE.ShaderMaterial) {
      const material = galaxyPointsRef.current.material;
      material.uniforms.uTime.value = delta;
      material.uniforms.uScrollProgress.value = scrollProgressRef.current * appearProgressRef.current;
    }

    if (atmospherePointsRef.current && atmospherePointsRef.current.material instanceof THREE.ShaderMaterial) {
      atmospherePointsRef.current.material.uniforms.uTime.value = delta;
    }

    if (cornerMeshRef.current && cornerMeshRef.current.material instanceof THREE.ShaderMaterial) {
      cornerMeshRef.current.material.uniforms.uTime.value = delta;
    }

    if (!prefersReducedMotion) {
      const scrollDive = scrollProgressRef.current * appearProgressRef.current * 8;
      cameraRef.current.position.z = CONFIG.camera.initialZ - scrollDive;
      cameraRef.current.lookAt(0, 0, -scrollDive * 2);
    }

    rendererRef.current.autoClear = true;
    composerRef.current.render(delta * 0.001);
    rendererRef.current.autoClear = false;

    animationIdRef.current = requestAnimationFrame(animateRef.current);
  }, [prefersReducedMotion]);

  useEffect(() => {
    animateRef.current = animate;
  }, [animate]);

  const cleanup = useCallback(() => {
    if (animationIdRef.current) {
      cancelAnimationFrame(animationIdRef.current);
      animationIdRef.current = null;
    }

    window.removeEventListener('resize', handleResize);
    window.removeEventListener('scroll', handleScroll);

    if (composerRef.current) {
      composerRef.current.dispose();
      composerRef.current = null;
    }

    if (rendererRef.current) {
      rendererRef.current.dispose();
      rendererRef.current = null;
    }

    if (galaxyPointsRef.current) {
      galaxyPointsRef.current.geometry.dispose();
      if (galaxyPointsRef.current.material instanceof THREE.Material) {
        galaxyPointsRef.current.material.dispose();
      }
      galaxyPointsRef.current = null;
    }

    if (atmospherePointsRef.current) {
      atmospherePointsRef.current.geometry.dispose();
      if (atmospherePointsRef.current.material instanceof THREE.Material) {
        atmospherePointsRef.current.material.dispose();
      }
      atmospherePointsRef.current = null;
    }

    if (cornerMeshRef.current) {
      cornerMeshRef.current.geometry.dispose();
      if (cornerMeshRef.current.material instanceof THREE.Material) {
        cornerMeshRef.current.material.dispose();
      }
      cornerMeshRef.current = null;
    }

    sceneRef.current = null;
    cameraRef.current = null;
  }, [handleResize, handleScroll]);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);

    if (prefersReducedMotion) {
      return () => window.removeEventListener('resize', checkMobile);
    }

    const init = async () => {
      const success = initScene();
      if (success) {
        animate();
      }
    };

    init();

    return () => {
      cleanup();
      window.removeEventListener('resize', checkMobile);
    };
  }, [prefersReducedMotion, initScene, animate, cleanup, handleResize, handleScroll]);

  if (!isWebGLAvailable) {
    return (
      <div
        ref={containerRef}
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: -1,
          background: '#080B12',
          backgroundImage: 'radial-gradient(ellipse at center, #1a1020 0%, #080B12 70%)',
        }}
        aria-hidden="true"
      />
    );
  }

  return (
    <div
      ref={containerRef}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: -1,
        pointerEvents: 'none',
        overflow: 'hidden',
      }}
      aria-hidden="true"
    >
      <canvas
        ref={canvasRef}
        style={{
          display: 'block',
          width: '100%',
          height: '100%',
        }}
      />
    </div>
  );
}