# Research & Plan: That Franco Landing Page Redesign

## Table of Contents
1. [Current Site Analysis](#current-site-analysis)
2. [Initial Research: Music Visualizers & Shaders](#initial-research-music-visualizers--shaders)
3. [Audio Strategy: Spotify vs Self-Hosted](#audio-strategy-spotify-vs-self-hosted)
4. [Granular Synthesis & Paulstretch in the Browser](#granular-synthesis--paulstretch-in-the-browser)
5. [Ambient Shaders vs Interactive Sampler](#ambient-shaders-vs-interactive-sampler)
6. [Capsule Hub Concept](#capsule-hub-concept)
7. [Final Plan: Capsule Hub + Generative Soundscape](#final-plan-capsule-hub--generative-soundscape)

---

## Current Site Analysis

The current site (thatfranco.com) is a minimalist music artist landing page:
- **Tech**: Static HTML, vanilla JS, Canvas 2D API
- **Effects**: 8 floating radial gradient circles (0.03 opacity) + pixel noise texture
- **Styling**: Dark background (#111), Space Grotesk font, pink/purple palette
- **Content**: Logo (inverted), social links (Spotify, SoundCloud, Bandcamp, Instagram)
- **No dependencies** — zero npm packages, no build step

---

## Initial Research: Music Visualizers & Shaders

### Music Visualizer Libraries

| Library | Type | Best For | Weight |
|---------|------|----------|--------|
| **wavesurfer.js** | Waveform/spectrogram | Interactive waveform display, audio playback UI | Medium |
| **p5.js + p5.sound** | Creative coding + FFT | Artistic/generative audio visuals, easy prototyping | Medium |
| **Tone.js** | Audio synthesis/effects | Real-time audio processing, granular synthesis, scheduling | Medium |
| **Three.js + Web Audio API** | 3D WebGL + audio | Full 3D audio-reactive scenes | Heavy |
| **audioMotion** | Spectrum analyzer | High-res real-time frequency display | Light |
| **howler.js** | Audio playback | Simple audio with Web Audio API fallback | Light |

### Shader Libraries & Tools

| Library | Approach | Best For |
|---------|----------|----------|
| **glslCanvas** | Lightweight GLSL on canvas | Simple shader backgrounds with minimal setup |
| **shader-web-background** | Shadertoy-compatible backgrounds | Zero-config WebGL shader backgrounds, CSS fallback |
| **ShaderGradient** | Animated gradients | Beautiful moving gradient backgrounds (React/Figma/Framer) |
| **Lamina** | Layer-based shader materials | Composable shader effects with Three.js |
| **paper-design/shaders** | Zero-dep canvas shaders | MeshGradient, DotOrbit, etc. Vanilla JS or React |
| **Shadertoy** (community) | GLSL fragments | Massive library of shader examples to adapt |

### Shader Effect Types

**Noise & Gradient Effects** (Low complexity, high impact)
- Perlin/Simplex noise for organic flowing backgrounds
- Fractional Brownian Motion (fBm) for complex animated textures
- Animated color gradients that react to audio frequency data

**Fluid Simulations** (High complexity, stunning impact)
- GPU-based Navier-Stokes fluid dynamics
- Interactive — responds to mouse/touch
- Reference: [Pavel Dobryakov's WebGL Fluid Simulation](https://paveldogreat.github.io/WebGL-Fluid-Simulation/)

**Particle Systems** (Medium complexity, versatile)
- GPU-accelerated particles via shaders
- Can react to audio amplitude/frequency
- Libraries: three.quarks, ShaderParticleEngine

**Ray Marching** (High complexity, unique)
- Procedural 3D from a single fragment shader using Signed Distance Functions (SDFs)
- Resolution-independent, stunning visuals
- Can render glass spheres, refraction, complex 3D — all without 3D geometry

### Ambient Shader Candidates (Shadertoy)

| Shader | ID | Vibe | Performance |
|--------|-----|------|-------------|
| **Protean Clouds** | `3l23Rh` | Dreamy volumetric clouds, ethereal | Light |
| **Procedural Ocean** | `MdXyzX` | Meditative water surface | Light |
| **Nebula 14.0** | `WtjBWc` | Cosmic gas clouds, expansive | Medium |
| **Auroras** | `XtGGRt` | Northern lights, mystical | Medium |
| **Curious Crystal** | `slccDX` | Scattering light, gemstone | Medium-heavy |
| **Glass Sphere Refraction** | `XdVfDd` | Refracting sphere with texture | Medium |

---

## Audio Strategy: Spotify vs Self-Hosted

### Critical Finding: Spotify Embeds Cannot Connect to Web Audio API

- Spotify intentionally isolates audio streams within iframes to prevent unauthorized access
- You **cannot** route audio from a Spotify embed into a Web Audio API AnalyserNode
- The Spotify iFrame API only provides: play/pause control, `playback_update` event (fires ~1x/sec with metadata)
- No audio stream access, no frequency data, no FFT capability

### Spotify Web Playback SDK: Not Viable

- Requires "extended access" approval since May 2025
- Limited to personal/experimental use without approval
- Not practical for public-facing applications

### Self-Hosted Audio: The Only Viable Path

- Use `AudioContext.createMediaElementSource()` → `AnalyserNode` for FFT data
- Full access to frequency and time-domain analysis
- Web Audio API requires user gesture to start (browser autoplay policy)
- Artist owns their music — self-hosting is fully legal
- Recommended format: MP3 @ 128-192kbps, OGG for smaller size

### Audio Format Comparison

| Format | File Size (3-4 min) | Quality | Browser Support |
|--------|-------------------|---------|-----------------|
| MP3 @ 192 kbps | ~5-6 MB | Good | Excellent |
| OGG @ 128 kbps | ~3-4 MB | Excellent | Good |
| WAV | ~30-40 MB | Perfect | Good (too large) |
| Opus | ~3 MB | Excellent | Good (best compression) |

---

## Granular Synthesis & Paulstretch in the Browser

### Granular Synthesis — Real-Time in Browser

Granular synthesis breaks audio into tiny grains (1-200ms) and reassembles them with timing/pitch randomization to create evolving textures.

**Tone.js GrainPlayer** is the recommended tool:
- `grainSize`: 80-200ms for smooth ambient pads
- `overlap`: 40-80ms for crossfade between grains
- `playbackRate`: 0.25-0.75 for time-stretching (independent of pitch)
- `detune`: ±50 cents per layer for chorus/thickness
- Loop + LFO modulation → constantly evolving, never repeats

**Grain size sweet spots:**
- < 20ms: clicky, glitchy textures
- 50-100ms: shimmering, detailed
- 100-200ms: smooth, lush ambient pads (ideal for this project)
- > 200ms: recognizable source material

**Sample requirements for granular:**
- Minimum useful length: ~500ms (shorter works but less complex)
- Ideal: 1-3 seconds per sample
- Best content: sustained pads, vocal drones, atmospheric textures, reverb tails
- Avoid: drums/percussion (granular smears transients into noise)

### Paulstretch — Extreme Time-Stretching (Offline Only)

Paulstretch uses FFT + phase randomization to achieve extreme stretching (5x-100x+) without artifacts.

**Browser implementation:** [paulstretch.js](https://github.com/sebpiq/paulstretch.js/) by Sébastien Piquemal
- Pure JavaScript, processes via Web Workers
- **Not real-time** — requires pre-processing
- Can stretch 1 second → 24+ hours of smooth ambient drone
- Online demo: [PaulStretch Online](https://playback.fm/paulstretch-online)

**Verdict:** Granular synthesis (Tone.js GrainPlayer) is the real-time path. Paulstretch can pre-render long drones if needed.

### Real-Time Reverb

| Type | Library | Pros | Cons |
|------|---------|------|------|
| **Algorithmic (Freeverb)** | Tone.Freeverb | No IR file needed, real-time parameter control | Less realistic than convolution |
| **Algorithmic (JCReverb)** | Tone.JCReverb | Simple, lightweight | Limited character |
| **Convolution** | Tone.Reverb / ConvolverNode | Authentic room simulation | Needs IR file (500KB-1MB), less flexible |

**Recommendation:** Tone.Freeverb for this project — real-time parameter control via mouse XY, zero file overhead.

### Audio → Shader Pipeline

```
Tone.GrainPlayer instances → Tone.Filter → Tone.Freeverb → Tone.Analyser → destination
                                                                ↓
                                                    FFT data (512 bins)
                                                                ↓
                                                Extract bass/mids/treble/amplitude
                                                                ↓
                                                Pass as WebGL shader uniforms
```

- `Tone.Analyser` wraps native `AnalyserNode`, returns Float32Array of frequency data
- Extract per frame: bass (bins 0-10), mids (10-100), treble (100-512)
- Normalize to 0.0-1.0, pass as `u_bass`, `u_mids`, `u_treble`, `u_amplitude`
- Latency: ~10-20ms (imperceptible for ambient visuals)

---

## Ambient Shaders vs Interactive Sampler

### Direction A: Ambient Shader Background (World-Building)

Standalone visual atmosphere that works without any user interaction.

**Pros:** Immediate "wow", builds brand passively, works every visit, no confusion
**Cons:** Only one experience, less interactive depth

### Direction B: Interactive Sampler (Patatap/Incredibox Style)

Grid pad or keyboard-triggered samples with visual animations.

**Precedents:**
- **Patatap** — A-Z keys trigger audio + visuals. Built with Two.js + Web Audio API. [Source](https://github.com/jonobr1/Patatap)
- **Incredibox** — Drag icons onto beatboxers. 100M+ players. Zero music training needed.
- **Bjork's Biophilia** — First app album, in MoMA's permanent collection. Galaxy → tap star → enter song's world.

**Pros:** High engagement, shareable, memorable, fans feel like creators
**Cons:** Confusing for non-musicians, accessibility issues, feels toy-like, browser audio latency (20-30ms)

### Direction C: Hybrid — Ambient World + Optional Interactive Layer

Land on stunning ambient shader → optional "enter" button reveals interactive mode.

### Direction D: Generative Ambient Music (Brian Eno Style)

Use Tone.js to create endlessly evolving ambient music from artist's own samples. Multiple loops of different lengths that never sync the same way twice.

**How Brian Eno's technique works:**
- Multiple tape loops of differing lengths play simultaneously
- Since lengths are incommensurable (e.g., 2.3s, 3.7s, 5.1s), they rarely align the same way
- Creates infinite variation within compositional constraints
- Modern implementation: Tone.js GrainPlayer + LFOs + algorithmic scheduling

---

## Capsule Hub Concept

### The Vision

A hub with floating glass capsules (each containing distorted album artwork through glass refraction shaders) over an ambient shader background. Tapping a capsule triggers an iris transition that expands to fullscreen, revealing that track's unique generative soundscape with mouse XY controls.

### Glass Orb Shader Technique

Achievable in pure fragment shader via ray marching — no Three.js needed:
- Ray-sphere intersection → Snell's law refraction → sample album art texture through distorted UVs
- Fresnel effect on edges (brighter rim)
- GLSL built-in `refract()` function handles the math
- Album art loaded as WebGL textures via `texImage2D(gl.TEXTURE_2D, ..., image)`

**Key Shadertoy references:**
- Glass sphere refraction: `XdVfDd`
- Spectral glass: `sdyGR3`
- Liquid glass: `WccXDj`

### Iris/Circle Transition

SDF-based circle expand in the fragment shader:
```glsl
float dist = length(uv - orbCenter);
float radius = transitionProgress * 2.0;
float mask = smoothstep(radius, radius - 0.02, dist);
vec3 color = mix(hubColor, trackWorldColor, mask);
```
Animate `transitionProgress` 0→1 over ~800ms, eased.

### Performance: Multiple Orbs on One Canvas

- **Must use single WebGL canvas** — multiple canvases kills performance
- All orbs rendered in one fragment shader pass via ray marching
- Single draw call for entire scene
- 4-6 ray-marched spheres is lightweight on modern GPUs

### Mouse XY Control (Synesthetic)

One gesture controls both audio AND visuals simultaneously:
- **X axis = filter cutoff** (200Hz-8kHz) + shader color temperature
- **Y axis = reverb wet + grain density** + shader blur/glow intensity
- Mouse press = active control; release = parameters drift back to defaults
- Based on Borderlands granular synth and Kaoss Pad research

---

## Final Plan: Capsule Hub + Generative Soundscape

### Two States

**State 1: Hub (Landing)**
- Ambient fBm noise shader background (pink/purple, time-driven)
- Floating glass orbs with album art (ray-marched refraction)
- Logo centered above, social links below
- Mouse parallax on orbs and background

**State 2: Track World (After capsule tap)**
- Fullscreen generative shader (unique per track, audio-reactive)
- Tone.js GrainPlayer layers generating ambient soundscape from artist's samples
- Mouse XY controls audio + visual params simultaneously
- Tone.Analyser feeds FFT data to shader uniforms
- Minimal UI: back arrow, track title

### Audio Engine (Per Track)

**Layer 1 — Eno Loops:** Tone.Players looping samples at different lengths (never sync same way twice)
**Layer 2 — Granular Texture:** Tone.GrainPlayer with LFOs modulating grainSize, playbackRate, detune
**Layer 3 — Reverb:** Tone.Freeverb (room: 0.85, dampening: 3kHz, wet: 0.7)
**Layer 4 — Filter:** Tone.Filter lowpass (200Hz-8kHz, mapped to mouse X)

### Sample Requirements

- Per track: 4-6 samples, 1-3 seconds each
- Format: MP3 128kbps (~16-48KB per sample)
- Total per track: ~100-250KB (audio) + ~50-100KB (artwork)
- Total for 4 tracks: ~1-1.5MB (lazy-loaded per capsule tap)
- Content: sustained pads, vocal drones, atmospheric textures, reverb tails

### Track World Shader Personalities

- Track 1: Nebula clouds (fBm + audio-reactive density)
- Track 2: Fluid/organic blobs (noise distortion + color cycling)
- Track 3: Aurora bands (layered sine waves + frequency modulation)
- Track 4: Crystal/geometric (sharp noise patterns + angular refraction)

### Audio-Reactive Shader Uniforms

- `u_bass` → scale/zoom/breathing
- `u_mids` → turbulence/swirl speed
- `u_treble` → hue shift within pink-purple palette
- `u_amplitude` → brightness/glow intensity
- `u_mouse` → distortion origin + intensity
- `u_mouseActive` → smooth ramp when user is touching/pressing

### File Structure

```
/
├── index.html              # Markup, CSS, embedded shaders, orchestration
├── js/
│   ├── audio-engine.js     # Tone.js: per-track GrainPlayer configs, LFOs, filter, reverb, analyser
│   ├── shader-bg.js        # WebGL: compile shaders, manage textures, uniforms, transitions, render loop
│   └── capsules.js         # Orb layout, hit detection, hover states, transition triggers
├── audio/
│   ├── track-01/           # 4-6 samples per track
│   │   ├── pad-01.mp3
│   │   ├── pad-02.mp3
│   │   └── texture-01.mp3
│   ├── track-02/ ...
│   └── track-03/ ...
├── artwork/
│   ├── track-01.jpg        # Album art per track (~50-100KB, square, power-of-2)
│   ├── track-02.jpg
│   └── track-03.jpg
├── logo.png                # (existing)
└── CNAME                   # (existing)
```

**External dependency:** Tone.js via CDN (`https://unpkg.com/tone`)

### Implementation Phases

1. **Hub Shader + Glass Orbs** — WebGL canvas, fBm background, ray-marched spheres with artwork textures
2. **Iris Transition** — Circle SDF expand/shrink, JS animation controller
3. **Track World Shaders** — Per-track fragment shaders with audio-reactive uniforms
4. **Audio Engine** — Tone.js GrainPlayer + Freeverb + Filter chain, XY mapping
5. **Audio-Visual Bridge** — Analyser FFT → shader uniforms, synesthetic XY control
6. **Polish** — Hover effects, loading states, mobile support, fallbacks

### Key Technical Decisions

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Glass orbs | Ray-marched in fragment shader | No Three.js needed, single draw call |
| Multiple orbs | Single canvas, single shader pass | Multiple canvases kills perf |
| Album art textures | `texImage2D` with HTMLImageElement | Standard WebGL, no libraries |
| Transition | Shader-based iris SDF | Smooth, GPU-accelerated |
| Audio per track | Lazy-load on capsule tap | Fast initial page load (~200KB) |
| XY control | Filter cutoff (X) + reverb/density (Y) | Most intuitive per research |
| Shaders | Embedded `<script type="x-shader">` in HTML | No fetch/CORS, works on static hosts |
| Build tools | None | Vanilla JS + CDN, matches current approach |

### Sample Preparation Guide

For each track/release:
1. Pick 4-6 sustained moments (pads, drones, textures, reverb tails)
2. Export as 1-3 second clips, fade in/out edges
3. Bounce to MP3 @ 128kbps
4. Avoid drums/transients (granular will smear them)
5. Export square album artwork (512x512 or 1024x1024 JPG, <100KB)

---

## Key Resources

### Audio
- [Tone.js GrainPlayer](https://tonejs.github.io/docs/15.1.22/classes/GrainPlayer.html)
- [Tone.js Analyser](https://tonejs.github.io/docs/15.0.4/classes/Analyser.html)
- [Tone.js Freeverb](https://tonejs.github.io/docs/14.7.58/Freeverb)
- [paulstretch.js](https://github.com/sebpiq/paulstretch.js/)
- [generative.fm source](https://github.com/generativefm/generative.fm)
- [Kaoss Pad Web Audio](https://dev.to/madsstoumann/kaoss-fun-with-web-audio-3gb9)
- [Borderlands granular synth paper](http://www.modulationindex.com/borderlands_paper.pdf)
- [MDN Web Audio API Visualizations](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API/Visualizations_with_Web_Audio_API)
- [awesome-audio-visualization](https://github.com/willianjusten/awesome-audio-visualization)

### Shaders & WebGL
- [The Book of Shaders](https://thebookofshaders.com/)
- [The Book of Shaders: fBm](https://thebookofshaders.com/13/)
- [Shadertoy](https://www.shadertoy.com/)
- [Glass sphere refraction shader](https://www.shadertoy.com/view/XdVfDd)
- [Ray marching SDF tutorial](https://jamie-wong.com/2016/07/15/ray-marching-signed-distance-functions/)
- [Snell's law in GLSL](https://shaderbits.com/blog/optimized-snell-s-law-refraction)
- [Metaballs with GLSL](https://jamie-wong.com/2016/07/06/metaballs-and-webgl/)
- [Circle transition shader](https://agatedragon.blog/2024/04/11/shadertoy-circle-transition/)
- [GL Transitions library](https://gl-transitions.com/)
- [WebGL textures (MDN)](https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API/Tutorial/Using_textures_in_WebGL)
- [shader-web-background](https://github.com/xemantic/shader-web-background)
- [paper-design/shaders](https://github.com/paper-design/shaders)

### Inspiration & UX
- [Patatap source](https://github.com/jonobr1/Patatap)
- [Bjork Biophilia](https://www.snibbe.com/apps/biophilia)
- [Radiohead Kid A Mnesia Exhibition](https://kida-mnesia.com/)
- [Awwwards WebGL sites](https://www.awwwards.com/websites/webgl/)
- [Codrops WebGL tutorials](https://tympanus.net/codrops/tag/three-js/)
- [Silk interactive art](http://weavesilk.com/)

### Performance
- [WebGL best practices (MDN)](https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API/WebGL_best_practices)
- [WebGL Multiple Views](https://webglfundamentals.org/webgl/lessons/webgl-multiple-views.html)
- [Web Audio API latency](https://web.dev/articles/audio-output-latency)
