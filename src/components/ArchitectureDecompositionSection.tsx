import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Maximize2,
  Minimize2,
  ShieldCheck,
  ArrowLeft,
  ArrowRight,
  Layers,
} from 'lucide-react';
import {
  ARCH_LAYERS,
  CAMERA_PRESETS,
  type ArchLayerId,
  type CameraPresetId,
} from '../three/architectureData';
import { WaffleViewportController } from '../three/waffleViewportController';

export const ArchitectureDecompositionSection: React.FC = () => {
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const controllerRef = useRef<WaffleViewportController | null>(null);

  const [selectedLayerId, setSelectedLayerId] = useState<ArchLayerId>('governance');
  const [hoveredLayerId, setHoveredLayerId] = useState<ArchLayerId | null>(null);
  const [explodePct, setExplodePct] = useState<number>(72);
  const [cameraPreset, setCameraPreset] = useState<CameraPresetId | null>('isometric');
  const [dockCollapsed, setDockCollapsed] = useState<boolean>(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [contextLost, setContextLost] = useState<boolean>(false);

  const callbacksRef = useRef({
    onSelectLayer: (id: ArchLayerId | null) => {
      if (id) {
        setSelectedLayerId(id);
        setCameraPreset(null);
      }
    },
    onHoverLayer: (id: ArchLayerId | null) => {
      setHoveredLayerId(id);
    },
    onContextLostChange: (lost: boolean) => {
      setContextLost(lost);
    },
  });

  // Mount Three.js controller once in isolated ref container
  useEffect(() => {
    const mountEl = canvasMountRef.current;
    if (!mountEl) return;

    const controller = new WaffleViewportController(mountEl, {
      onSelectLayer: (id) => callbacksRef.current.onSelectLayer(id),
      onHoverLayer: (id) => callbacksRef.current.onHoverLayer(id),
      onContextLostChange: (lost) => callbacksRef.current.onContextLostChange(lost),
    });
    controllerRef.current = controller;

    return () => {
      controller.dispose();
      controllerRef.current = null;
    };
  }, []);

  // Trigger clean resize when toggling fullscreen studio mode
  useEffect(() => {
    const id = window.requestAnimationFrame(() => {
      controllerRef.current?.resizeNow();
    });
    return () => window.cancelAnimationFrame(id);
  }, [isFullscreen]);

  // Keyboard shortcuts: H toggles bottom dock, Escape exits fullscreen
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT')
      ) {
        return;
      }
      if (e.key === 'h' || e.key === 'H') {
        setDockCollapsed((prev) => !prev);
      } else if (e.key === 'Escape' && isFullscreen) {
        setIsFullscreen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isFullscreen]);

  const activeLayer =
    ARCH_LAYERS.find((l) => l.id === selectedLayerId) ?? ARCH_LAYERS[2];
  const hoveredLayer = hoveredLayerId
    ? ARCH_LAYERS.find((l) => l.id === hoveredLayerId) ?? null
    : null;
  const readoutLayer = hoveredLayer ?? activeLayer;

  const activeIdx = ARCH_LAYERS.findIndex((l) => l.id === selectedLayerId);

  const handleExplodeChange = (val: number) => {
    setExplodePct(val);
    controllerRef.current?.setExplode(val / 100);
  };

  const handleSelectLayer = (id: ArchLayerId) => {
    setSelectedLayerId(id);
    setCameraPreset(null);
    if (explodePct < 55) {
      setExplodePct(78);
    }
    controllerRef.current?.selectLayer(id, true);
  };

  const handleCameraPreset = (preset: CameraPresetId) => {
    setCameraPreset(preset);
    controllerRef.current?.setCameraPreset(preset);
  };

  const handleStepLayer = (delta: number) => {
    const nextIndex = (activeIdx + delta + ARCH_LAYERS.length) % ARCH_LAYERS.length;
    handleSelectLayer(ARCH_LAYERS[nextIndex].id);
  };

  return (
    <section
      id="architecture"
      className="py-24 lg:py-32 border-t border-[#111318]/8 bg-[#FAF9F7]"
    >
      <div className="max-w-[1280px] mx-auto px-6 lg:px-10 space-y-10">
        {/* Section Header */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
          <div className="lg:col-span-7 space-y-4">
            <p className="text-sm font-medium text-[#9A5B06]">
              WaffleOS Architecture Decomposition
            </p>
            <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-semibold tracking-tight text-[#111318] leading-[1.12]">
              Every layer separated, inspectable, and enforced in code.
            </h2>
          </div>
          <div className="lg:col-span-5">
            <p className="text-base text-[#4B5262] leading-relaxed">
              Orbit the 3D WaffleOS stack, scrub the decomposition slider, or click any stratum to inspect how Agent Waffle isolates untrusted chat, deterministic governance, portable skills, and your local Markdown vault.
            </p>
          </div>
        </div>

        {/* 3D Architectural Studio Container (switches cleanly to 100vw x 100vh full-bleed studio) */}
        <div
          className={
            isFullscreen
              ? 'fixed inset-0 z-50 w-screen h-screen bg-[#111318] overflow-hidden'
              : 'relative w-full h-[560px] sm:h-[640px] lg:h-[700px] rounded-2xl border border-[#111318]/12 bg-[#111318] overflow-hidden'
          }
        >
          {/* Isolated WebGL Canvas Mount (never re-rendered by sibling React state) */}
          <div
            ref={canvasMountRef}
            className="absolute inset-0 w-full h-full cursor-grab active:cursor-grabbing"
            aria-label="Interactive 3D exploded architectural stack of Agent Waffle and WaffleOS"
          />

          {/* WebGL Context Lost Fallback */}
          {contextLost && (
            <div className="absolute inset-0 z-20 flex items-center justify-center bg-[#111318] text-white p-6 text-center">
              <div className="max-w-sm space-y-2">
                <Layers className="w-6 h-6 text-[#E69924] mx-auto" />
                <p className="text-sm font-semibold">3D viewport paused</p>
                <p className="text-xs text-white/65">
                  WebGL context was temporarily suspended by the browser. Inspect the layer breakdown below or reload to restore interactive 3D.
                </p>
              </div>
            </div>
          )}

          {/* Top-Left Minimal Layer Readout (solid rgba surface, no backdrop-filter over WebGL) */}
          <div
            className="absolute top-4 left-4 z-10 pointer-events-auto max-w-[min(360px,calc(100vw-110px))] px-4 py-3 rounded-xl border border-white/12"
            style={{ backgroundColor: 'rgba(17, 19, 24, 0.92)' }}
          >
            <div className="flex items-center gap-2 text-[11px] font-mono text-[#E69924]">
              <span>Layer {readoutLayer.index} / 05</span>
              <span aria-hidden="true">·</span>
              <span className="text-white/65">
                {hoveredLayer ? 'Hovering' : 'Inspecting'}
              </span>
            </div>
            <div className="mt-0.5 text-sm sm:text-base font-semibold text-white tracking-tight">
              {readoutLayer.name}
            </div>
            <div className="mt-0.5 text-xs text-white/65 line-clamp-1">
              {readoutLayer.subtitle}
            </div>
          </div>

          {/* Top-Right Studio Fullscreen Toggle */}
          <div className="absolute top-4 right-4 z-10 pointer-events-auto">
            <button
              type="button"
              onClick={() => setIsFullscreen((prev) => !prev)}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-white/12 text-xs font-medium text-white/90 hover:text-white transition-colors whitespace-nowrap cursor-pointer"
              style={{ backgroundColor: 'rgba(17, 19, 24, 0.92)' }}
              aria-label={isFullscreen ? 'Exit full-screen 3D studio' : 'Expand 3D studio to full screen'}
            >
              {isFullscreen ? (
                <>
                  <Minimize2 className="w-3.5 h-3.5" />
                  <span>Exit Studio</span>
                </>
              ) : (
                <>
                  <Maximize2 className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Full Studio</span>
                </>
              )}
            </button>
          </div>

          {/* Collapsible Unified Bottom Control Dock (Zero Viewport Center Occlusion) */}
          <div
            className="absolute bottom-4 left-1/2 z-10 w-[min(920px,94%)] transition-transform duration-200"
            style={{
              transform: dockCollapsed
                ? 'translate(-50%, calc(100% - 34px))'
                : 'translate(-50%, 0)',
            }}
          >
            {/* Dock Collapse Handle */}
            <div className="flex justify-center">
              <button
                type="button"
                onClick={() => setDockCollapsed((prev) => !prev)}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-t-xl border border-b-0 border-white/12 text-[11px] font-medium text-white/80 hover:text-white transition-colors cursor-pointer"
                style={{ backgroundColor: 'rgba(17, 19, 24, 0.94)' }}
                aria-expanded={!dockCollapsed}
              >
                {dockCollapsed ? (
                  <>
                    <ChevronUp className="w-3.5 h-3.5" />
                    <span>Show Controls (H)</span>
                  </>
                ) : (
                  <>
                    <ChevronDown className="w-3.5 h-3.5" />
                    <span>Hide Controls (H)</span>
                  </>
                )}
              </button>
            </div>

            {/* Dock Body */}
            <div
              className="rounded-2xl border border-white/12 px-4 py-3.5 sm:px-5 sm:py-4 space-y-3"
              style={{ backgroundColor: 'rgba(17, 19, 24, 0.94)' }}
            >
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3.5">
                {/* Exploded Decomposition Slider */}
                <div className="flex items-center gap-3 min-w-[210px] lg:w-[240px]">
                  <label
                    htmlFor="arch-explode-slider"
                    className="text-xs font-medium text-white/75 whitespace-nowrap shrink-0"
                  >
                    Decompose
                  </label>
                  <input
                    id="arch-explode-slider"
                    type="range"
                    min={0}
                    max={100}
                    step={1}
                    value={explodePct}
                    onChange={(e) => handleExplodeChange(Number(e.target.value))}
                    className="w-full accent-[#E69924] cursor-pointer"
                  />
                  <span className="text-xs font-mono tabular-nums text-[#E69924] w-9 text-right shrink-0">
                    {explodePct}%
                  </span>
                </div>

                {/* 5 Layer Selector Buttons */}
                <div
                  role="tablist"
                  aria-label="Select WaffleOS architecture layer"
                  className="flex items-center gap-1 overflow-x-auto pb-0.5 lg:pb-0"
                >
                  {ARCH_LAYERS.map((layer) => {
                    const isSelected = layer.id === selectedLayerId;
                    return (
                      <button
                        key={layer.id}
                        type="button"
                        role="tab"
                        aria-selected={isSelected}
                        onClick={() => handleSelectLayer(layer.id)}
                        className={`px-2.5 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          isSelected
                            ? 'bg-[#E69924] text-[#111318] font-semibold'
                            : 'bg-white/6 text-white/75 hover:text-white hover:bg-white/12'
                        }`}
                      >
                        {layer.index} {layer.shortLabel}
                      </button>
                    );
                  })}
                </div>

                {/* Camera View Presets */}
                <div className="flex items-center gap-1 shrink-0">
                  {(Object.keys(CAMERA_PRESETS) as CameraPresetId[]).map((presetId) => (
                    <button
                      key={presetId}
                      type="button"
                      onClick={() => handleCameraPreset(presetId)}
                      className={`px-2.5 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        cameraPreset === presetId
                          ? 'bg-white text-[#111318]'
                          : 'bg-white/6 text-white/70 hover:text-white hover:bg-white/12'
                      }`}
                    >
                      {CAMERA_PRESETS[presetId].label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Below-Viewport Semantic Engineering Decomposition Panel (Dubsof-inspired clarity) */}
        <div className="bg-white rounded-2xl border border-[#111318]/10 p-6 sm:p-8 lg:p-10 space-y-8">
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-6 pb-6 border-b border-[#111318]/8">
            <div className="space-y-2 max-w-2xl">
              <div className="flex items-center gap-2 text-xs font-mono text-[#9A5B06]">
                <span>Stratum {activeLayer.index} of 05</span>
                <span aria-hidden="true">·</span>
                <span className="text-[#6C7385] font-sans">{activeLayer.subtitle}</span>
              </div>
              <h3 className="text-2xl sm:text-[28px] font-semibold tracking-tight text-[#111318]">
                {activeLayer.name}
              </h3>
              <p className="text-sm sm:text-[15px] text-[#4B5262] leading-relaxed">
                {activeLayer.summary}
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => handleStepLayer(-1)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#111318] bg-[#FAF9F7] hover:bg-[#EFECE6] border border-[#111318]/12 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Higher Layer</span>
              </button>
              <button
                type="button"
                onClick={() => handleStepLayer(1)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#111318] bg-[#FAF9F7] hover:bg-[#EFECE6] border border-[#111318]/12 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
              >
                <span>Lower Layer</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* 4 Modules Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {activeLayer.modules.map((mod, idx) => (
              <div
                key={mod.name}
                className="p-5 rounded-xl bg-[#FAF9F7] border border-[#111318]/8 space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <h4 className="text-sm font-semibold text-[#111318]">{mod.name}</h4>
                  <span className="text-[11px] font-mono text-[#6C7385] tabular-nums">
                    {activeLayer.index}.{idx + 1}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-[#4B5262] leading-relaxed">{mod.role}</p>
              </div>
            ))}
          </div>

          {/* Enforced Invariant & Source Files */}
          <div className="pt-6 border-t border-[#111318]/8 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex items-start gap-2.5 text-xs sm:text-sm text-[#111318]">
              <ShieldCheck className="w-4 h-4 text-[#9A5B06] mt-0.5 shrink-0" />
              <span>
                <span className="font-semibold">Code-enforced invariant:</span> {activeLayer.invariant}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-mono text-[#4B5262]">
              {activeLayer.artifacts.map((file, i) => (
                <React.Fragment key={file}>
                  <span>{file}</span>
                  {i < activeLayer.artifacts.length - 1 && (
                    <span className="text-[#111318]/25" aria-hidden="true">
                      ·
                    </span>
                  )}
                </React.Fragment>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
