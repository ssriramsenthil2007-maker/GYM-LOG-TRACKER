import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Pause, Play, RotateCcw, ChevronDown, ChevronUp } from 'lucide-react';
import { LEGEND_RANKS, LegendRankId } from '../utils/rpgSystem';
import { buildLegendCharacter, BuiltLegendCharacter } from './three/buildLegendCharacter';

interface RpgCharacterStage3DProps {
  rankId: LegendRankId;
  heightClass?: string;
  showDock?: boolean;
  locked?: boolean;
  autoSpin?: boolean;
  cinematic?: boolean;
}

function detectSoftwareGl(): boolean {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export const RpgCharacterStage3D: React.FC<RpgCharacterStage3DProps> = ({
  rankId,
  heightClass = 'h-[420px] sm:h-[500px]',
  showDock = true,
  locked = false,
  autoSpin = true,
  cinematic = false,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [paused, setPaused] = useState(false);
  const [spinning, setSpinning] = useState(autoSpin);
  const [dockCollapsed, setDockCollapsed] = useState(false);

  const pausedRef = useRef(paused);
  const spinningRef = useRef(spinning);
  const lockedRef = useRef(locked);
  const targetYawRef = useRef(0.18);
  const currentYawRef = useRef(0.18);
  const draggingRef = useRef(false);
  const lastXRef = useRef(0);
  const characterRef = useRef<BuiltLegendCharacter | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const rimLightRef = useRef<THREE.DirectionalLight | null>(null);

  pausedRef.current = paused;
  spinningRef.current = spinning;
  lockedRef.current = locked;

  const rankMeta = LEGEND_RANKS.find((r) => r.id === rankId) ?? LEGEND_RANKS[0];

  // Mount Three.js renderer once
  useEffect(() => {
    const mount = mountRef.current;
    const wrapper = containerRef.current;
    if (!mount || !wrapper) return;

    const isSoftwareGl = detectSoftwareGl();
    const width = Math.max(200, wrapper.clientWidth);
    const height = Math.max(200, wrapper.clientHeight);

    const scene = new THREE.Scene();
    sceneRef.current = scene;
    scene.fog = new THREE.FogExp2(rankMeta.fogColor, 0.085);

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 40);
    camera.position.set(0, 1.85, cinematic ? 4.35 : 4.75);
    camera.lookAt(0, 1.15, 0);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    mount.appendChild(renderer.domElement);

    // Mandatory studio environment map for crisp metallics
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();

    // Balanced warm/cool 3-point lighting rig
    const hemi = new THREE.HemisphereLight(0xdbeafe, 0x111318, 0.9);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff4e0, 2.2);
    keyLight.position.set(3.5, 5.2, 4.2);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.left = -3;
      keyLight.shadow.camera.right = 3;
      keyLight.shadow.camera.top = 3;
      keyLight.shadow.camera.bottom = -3;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(rankMeta.primaryColor, 1.8);
    rimLight.position.set(-3.2, 2.8, -3.5);
    scene.add(rimLight);
    rimLightRef.current = rimLight;

    const fillLight = new THREE.DirectionalLight(0x94a3b8, 0.65);
    fillLight.position.set(-3, 1.5, 2.5);
    scene.add(fillLight);

    // Build initial character
    const built = buildLegendCharacter(rankId);
    characterRef.current = built;
    scene.add(built.root);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(120, Math.floor(entry.contentRect.width));
        const h = Math.max(120, Math.floor(entry.contentRect.height));
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      }
    });
    resizeObserver.observe(wrapper);

    // Animation loop (paced via afterDraw on software WebGL)
    let frameId = 0;
    let disposed = false;
    const clock = new THREE.Clock();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    const tick = () => {
      if (disposed) return;
      const delta = Math.min(0.1, clock.getDelta());
      const elapsed = clock.getElapsedTime();

      if (spinningRef.current && !draggingRef.current && !pausedRef.current) {
        targetYawRef.current += delta * 0.42;
      }

      currentYawRef.current = THREE.MathUtils.damp(
        currentYawRef.current,
        targetYawRef.current,
        6,
        delta
      );

      if (characterRef.current) {
        characterRef.current.root.rotation.y = currentYawRef.current;
        characterRef.current.update(elapsed, pausedRef.current);
      }

      renderer.render(scene, camera);
      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    };

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      characterRef.current?.dispose();
      envTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) {
        mount.removeChild(renderer.domElement);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Swap 3D character cleanly when rankId changes without tearing down WebGLRenderer
  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;
    if (characterRef.current) {
      scene.remove(characterRef.current.root);
      characterRef.current.dispose();
    }
    const built = buildLegendCharacter(rankId);
    built.root.rotation.y = currentYawRef.current;
    characterRef.current = built;
    scene.add(built.root);
    scene.fog = new THREE.FogExp2(rankMeta.fogColor, 0.085);
    if (rimLightRef.current) {
      rimLightRef.current.color.set(rankMeta.primaryColor);
    }
  }, [rankId, rankMeta.fogColor, rankMeta.primaryColor]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    draggingRef.current = true;
    lastXRef.current = e.clientX;
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    const dx = e.clientX - lastXRef.current;
    lastXRef.current = e.clientX;
    targetYawRef.current += dx * 0.011;
  };

  const handlePointerUp = () => {
    draggingRef.current = false;
  };

  const handleResetView = () => {
    targetYawRef.current = 0.18;
    setSpinning(true);
    setPaused(false);
  };

  return (
    <div
      ref={containerRef}
      className={`relative w-full ${heightClass} rounded-2xl overflow-hidden border border-[var(--border-strong)] select-none`}
      style={{
        background: `radial-gradient(ellipse at 50% 42%, ${rankMeta.bgFrom} 0%, ${rankMeta.bgTo} 82%)`,
      }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
    >
      {/* Isolated WebGL canvas mount */}
      <div
        ref={mountRef}
        className={`absolute inset-0 cursor-grab active:cursor-grabbing ${
          locked ? 'brightness-[0.38] saturate-[0.2]' : ''
        }`}
      />

      {/* Subtle corner spec badge (no backdrop-blur over WebGL) */}
      <div className="pointer-events-none absolute top-3.5 left-4 z-10">
        <p
          className="text-[10px] font-bold uppercase tracking-[0.14em]"
          style={{ color: rankMeta.primaryColor }}
        >
          {locked ? 'LOCKED RANK PREVIEW' : `TIER ${rankMeta.order + 1} · ${rankMeta.title}`}
        </p>
        <p className="font-display text-2xl sm:text-3xl font-bold leading-none text-white tracking-tight">
          {rankMeta.name}
        </p>
      </div>

      {/* Collapsible Unified Bottom Control Dock */}
      {showDock && (
        <div
          className={`absolute bottom-3 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center transition-transform duration-200 ${
            dockCollapsed ? 'translate-y-[calc(100%-26px)]' : ''
          }`}
          onPointerDown={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={() => setDockCollapsed((v) => !v)}
            className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-t-lg border border-b-0 border-white/15 bg-[#0e1013]/95 text-[10px] font-medium text-zinc-300 hover:text-white cursor-pointer"
          >
            {dockCollapsed ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
            {dockCollapsed ? 'Controls' : 'Hide'}
          </button>
          <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-white/15 bg-[#0e1013]/95 shadow-xl">
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#a3ff12] text-[#0a0c0a] text-[11px] font-bold cursor-pointer"
            >
              {paused ? <Play className="w-3 h-3" /> : <Pause className="w-3 h-3" />}
              {paused ? 'Play' : 'Pause'}
            </button>
            <button
              type="button"
              onClick={() => setSpinning((s) => !s)}
              className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold cursor-pointer border ${
                spinning
                  ? 'border-[#a3ff12]/50 text-[#a3ff12] bg-[#a3ff12]/10'
                  : 'border-white/15 text-zinc-300 hover:text-white'
              }`}
            >
              Auto-Orbit: {spinning ? 'On' : 'Off'}
            </button>
            <button
              type="button"
              onClick={handleResetView}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-white/15 text-[11px] font-medium text-zinc-200 hover:text-white cursor-pointer"
              title="Reset camera angle"
            >
              <RotateCcw className="w-3 h-3" />
              Reset
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
