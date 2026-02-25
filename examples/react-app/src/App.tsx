import { useState, useEffect, useRef, useCallback } from 'react'
import { LiquidGlass, supportsBackdropSvgFilter } from '@liquid-glass/react'
import type { SurfaceType } from '@liquid-glass/react'
import './App.css'

// ── Presets ──
interface GlassParams {
  surface: SurfaceType
  thickness: number
  bezel: number
  ior: number
  scale: number
  blur: number
  specOpacity: number
  specSat: number
  tintColor: [number, number, number]
  tintOpacity: number
  borderRadius: number
}

interface Preset extends GlassParams {
  name: string
  bg: string
}

const SURFACES: SurfaceType[] = ['convex_squircle', 'convex_circle', 'concave', 'lip']

const PRESETS: Preset[] = [
  { name: 'Alpine',    bg: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=2400&auto=format&fit=crop',
    surface: 'convex_squircle', thickness: 80, bezel: 24, ior: 1.5, scale: 1.0, blur: 0.4, specOpacity: 0.45, specSat: 5, tintColor: [255,255,255], tintOpacity: 0.05, borderRadius: 32 },
  { name: 'Neon',      bg: 'https://images.unsplash.com/photo-1514565131-fce0801e5785?w=2400&auto=format&fit=crop',
    surface: 'convex_circle', thickness: 120, bezel: 30, ior: 1.8, scale: 1.2, blur: 0.6, specOpacity: 0.6, specSat: 8, tintColor: [74,0,224], tintOpacity: 0.12, borderRadius: 32 },
  { name: 'Sunset',    bg: 'https://images.unsplash.com/photo-1507400492013-162706c8c05e?w=2400&auto=format&fit=crop',
    surface: 'lip', thickness: 60, bezel: 18, ior: 1.35, scale: 0.8, blur: 0.2, specOpacity: 0.35, specSat: 3, tintColor: [255,107,53], tintOpacity: 0.08, borderRadius: 32 },
  { name: 'Ocean',     bg: 'https://images.unsplash.com/photo-1518837695005-2083093ee35b?w=2400&auto=format&fit=crop',
    surface: 'concave', thickness: 100, bezel: 35, ior: 2.0, scale: 1.4, blur: 1.0, specOpacity: 0.55, specSat: 6, tintColor: [0,119,182], tintOpacity: 0.10, borderRadius: 32 },
  { name: 'Frost',     bg: 'https://images.unsplash.com/photo-1557682250-33bd709cbe85?w=2400&auto=format&fit=crop',
    surface: 'convex_squircle', thickness: 40, bezel: 12, ior: 1.2, scale: 0.5, blur: 2.5, specOpacity: 0.2, specSat: 2, tintColor: [255,255,255], tintOpacity: 0.15, borderRadius: 32 },
]

function Slider({ label, value, min, max, step, onChange }: {
  label: string; value: number; min: number; max: number; step: number;
  onChange: (v: number) => void
}) {
  return (
    <div className="ctrl-row">
      <label>{label}</label>
      <input type="range" min={min} max={max} step={step} value={value}
        onChange={e => onChange(parseFloat(e.target.value))} />
      <span className="ctrl-val">{value}</span>
    </div>
  )
}

function App() {
  const [presetIdx, setPresetIdx] = useState(0)
  const [bg, setBg] = useState(PRESETS[0].bg)
  const [params, setParams] = useState<GlassParams>(() => {
    const { name: _, bg: __, ...rest } = PRESETS[0]
    return rest
  })
  const [lightAngle, setLightAngle] = useState(1.05)
  const [panelOpen, setPanelOpen] = useState(true)

  const isSupported = supportsBackdropSvgFilter()

  const applyPreset = (i: number) => {
    setPresetIdx(i)
    const { name: _, bg: newBg, ...rest } = PRESETS[i]
    setBg(newBg)
    setParams(rest)
  }

  const set = <K extends keyof GlassParams>(key: K, val: GlassParams[K]) => {
    setParams(prev => ({ ...prev, [key]: val }))
  }

  // Throttled cursor tracking
  const throttleRef = useRef<number>(0)
  const handleMouseMove = useCallback((e: MouseEvent) => {
    const now = Date.now()
    if (now - throttleRef.current < 150) return
    throttleRef.current = now
    const cx = window.innerWidth / 2
    const cy = window.innerHeight / 2
    setLightAngle(Math.atan2(e.clientY - cy, e.clientX - cx) + Math.PI)
  }, [])

  useEffect(() => {
    window.addEventListener('pointermove', handleMouseMove)
    return () => window.removeEventListener('pointermove', handleMouseMove)
  }, [handleMouseMove])

  const p = params

  return (
    <div className="page">
      <div className="wallpaper" style={{
        backgroundImage: `url('${bg}')`,
        transition: 'background-image .6s ease',
      }} />

      {/* ── Controls panel ── */}
      <div className={`controls-panel ${panelOpen ? 'open' : ''}`}>
        <button className="controls-toggle" onClick={() => setPanelOpen(!panelOpen)}>
          {panelOpen ? '\u00AB' : '\u00BB'}
        </button>
        <div className="controls-scroll">
          <div className="controls-title">Parameters</div>

          {/* Presets */}
          <div className="ctrl-section">Presets</div>
          <div className="ctrl-presets">
            {PRESETS.map((pr, i) => (
              <button key={pr.name}
                className={`ctrl-preset-btn ${i === presetIdx ? 'active' : ''}`}
                onClick={() => applyPreset(i)}>
                {pr.name}
              </button>
            ))}
          </div>

          {/* Surface */}
          <div className="ctrl-section">Surface</div>
          <div className="ctrl-row">
            <select value={p.surface}
              onChange={e => set('surface', e.target.value as SurfaceType)}>
              {SURFACES.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>

          {/* Refraction */}
          <div className="ctrl-section">Refraction</div>
          <Slider label="Thickness" value={p.thickness} min={10} max={200} step={5} onChange={v => set('thickness', v)} />
          <Slider label="Bezel" value={p.bezel} min={2} max={60} step={1} onChange={v => set('bezel', v)} />
          <Slider label="IOR" value={p.ior} min={1.0} max={3.0} step={0.05} onChange={v => set('ior', v)} />
          <Slider label="Scale" value={p.scale} min={0.1} max={3.0} step={0.1} onChange={v => set('scale', v)} />

          {/* Specular */}
          <div className="ctrl-section">Specular</div>
          <Slider label="Opacity" value={p.specOpacity} min={0} max={1} step={0.05} onChange={v => set('specOpacity', v)} />
          <Slider label="Saturation" value={p.specSat} min={0} max={12} step={1} onChange={v => set('specSat', v)} />

          {/* Enhancement */}
          <div className="ctrl-section">Enhancement</div>
          <Slider label="Blur" value={p.blur} min={0} max={5} step={0.1} onChange={v => set('blur', v)} />
          <Slider label="Tint Opacity" value={p.tintOpacity} min={0} max={0.5} step={0.01} onChange={v => set('tintOpacity', v)} />
          <Slider label="Border Radius" value={p.borderRadius} min={0} max={80} step={1} onChange={v => set('borderRadius', v)} />

          {/* Tint color */}
          <div className="ctrl-row">
            <label>Tint R</label>
            <input type="range" min={0} max={255} step={1} value={p.tintColor[0]}
              onChange={e => set('tintColor', [parseInt(e.target.value), p.tintColor[1], p.tintColor[2]])} />
            <span className="ctrl-val">{p.tintColor[0]}</span>
          </div>
          <div className="ctrl-row">
            <label>Tint G</label>
            <input type="range" min={0} max={255} step={1} value={p.tintColor[1]}
              onChange={e => set('tintColor', [p.tintColor[0], parseInt(e.target.value), p.tintColor[2]])} />
            <span className="ctrl-val">{p.tintColor[1]}</span>
          </div>
          <div className="ctrl-row">
            <label>Tint B</label>
            <input type="range" min={0} max={255} step={1} value={p.tintColor[2]}
              onChange={e => set('tintColor', [p.tintColor[0], p.tintColor[1], parseInt(e.target.value)])} />
            <span className="ctrl-val">{p.tintColor[2]}</span>
          </div>
        </div>
      </div>

      <div className="content">
        <header className="hero">
          <h1>@liquid-glass/react</h1>
          <p>Physics-based refractive glass components for React. Tweak all parameters live with the controls panel.</p>
          <span className="badge">
            {isSupported ? 'Full refraction active' : 'Blur fallback (needs Chromium for refraction)'}
          </span>
        </header>

        {/* ─── Showcase ─── */}
        <div className="section-title">Component Showcase</div>
        <div className="showcase-row">
          <LiquidGlass
            className="glass-panel"
            surface={p.surface}
            glassThickness={p.thickness}
            bezelWidth={p.bezel}
            refractiveIndex={p.ior}
            scaleRatio={p.scale}
            blur={p.blur}
            specularOpacity={p.specOpacity}
            specularSaturation={p.specSat}
            specularAngle={lightAngle}
            tintColor={p.tintColor}
            tintOpacity={p.tintOpacity}
            borderRadius={p.borderRadius + 6}
            width={320}
            height={52}
          >
            <div className="search-inner">
              <svg viewBox="0 0 24 24" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/>
              </svg>
              <span>Search anything...</span>
            </div>
          </LiquidGlass>

          <LiquidGlass
            className="glass-panel"
            surface={p.surface}
            glassThickness={p.thickness}
            bezelWidth={p.bezel}
            refractiveIndex={p.ior}
            scaleRatio={p.scale}
            blur={p.blur}
            specularOpacity={p.specOpacity}
            specularSaturation={p.specSat}
            specularAngle={lightAngle}
            tintColor={p.tintColor}
            tintOpacity={p.tintOpacity}
            borderRadius={p.borderRadius}
            width={240}
            height={220}
          >
            <div className="music-inner">
              <div className="album-art">
                <svg viewBox="0 0 24 24" fill="none" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>
                </svg>
              </div>
              <div className="track">Glass Echoes</div>
              <div className="artist">Liquid Prism</div>
              <div className="progress-bar"><div className="fill" /></div>
            </div>
          </LiquidGlass>

          <LiquidGlass
            className="glass-panel"
            surface={p.surface}
            glassThickness={p.thickness}
            bezelWidth={Math.min(p.bezel, 40)}
            refractiveIndex={p.ior}
            scaleRatio={p.scale}
            blur={p.blur}
            specularOpacity={p.specOpacity}
            specularSaturation={p.specSat}
            specularAngle={lightAngle}
            tintColor={p.tintColor}
            tintOpacity={p.tintOpacity}
            borderRadius={80}
            width={160}
            height={160}
          >
            <div className="circle-inner">
              <div className="temp">22°</div>
              <div className="label">Zurich</div>
            </div>
          </LiquidGlass>
        </div>

        {/* ─── Cards grid ─── */}
        <div className="section-title">Notification Cards</div>
        <div className="card-grid">
          {[
            { icon: 'bell', title: 'New message', body: 'Sarah sent you a photo from the hike', time: '2m' },
            { icon: 'calendar', title: 'Meeting in 15 min', body: 'Design review with the team at 3:00 PM', time: '12m' },
            { icon: 'zap', title: 'Upload complete', body: 'Your project files are ready to share', time: '1h' },
          ].map((n, i) => (
            <LiquidGlass
              key={i}
              className="glass-panel"
              surface={p.surface}
              glassThickness={p.thickness}
              bezelWidth={p.bezel}
              refractiveIndex={p.ior}
              scaleRatio={p.scale}
              blur={p.blur}
              specularOpacity={p.specOpacity}
              specularSaturation={p.specSat}
              specularAngle={lightAngle}
              tintColor={p.tintColor}
              tintOpacity={p.tintOpacity}
              borderRadius={p.borderRadius - 4}
              height={80}
            >
              <div className="notification-inner">
                <div className="notif-icon">
                  <svg viewBox="0 0 24 24" fill="none" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                    {n.icon === 'bell' && <><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></>}
                    {n.icon === 'calendar' && <><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></>}
                    {n.icon === 'zap' && <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>}
                  </svg>
                </div>
                <div className="notif-text">
                  <div className="title">{n.title}</div>
                  <div className="body">{n.body}</div>
                </div>
                <div className="notif-time">{n.time}</div>
              </div>
            </LiquidGlass>
          ))}
        </div>

        {/* ─── Stat cards ─── */}
        <div className="section-title">Dashboard Widgets</div>
        <div className="card-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))' }}>
          {[
            { value: '2.4k', label: 'Active Users', change: '+12%' },
            { value: '98.5%', label: 'Uptime', change: '+0.2%' },
            { value: '340ms', label: 'Avg Latency', change: '-18%' },
            { value: '$12.8k', label: 'Revenue', change: '+24%' },
          ].map((s, i) => (
            <LiquidGlass
              key={i}
              className="glass-panel"
              surface={p.surface}
              glassThickness={p.thickness}
              bezelWidth={p.bezel}
              refractiveIndex={p.ior}
              scaleRatio={p.scale}
              blur={p.blur}
              specularOpacity={p.specOpacity}
              specularSaturation={p.specSat}
              specularAngle={lightAngle}
              tintColor={p.tintColor}
              tintOpacity={p.tintOpacity}
              borderRadius={p.borderRadius - 4}
              height={120}
            >
              <div className="stat-inner">
                <div className="stat-value">{s.value}</div>
                <div className="stat-label">{s.label}</div>
                <div className="stat-change">{s.change}</div>
              </div>
            </LiquidGlass>
          ))}
        </div>
      </div>
    </div>
  )
}

export default App
