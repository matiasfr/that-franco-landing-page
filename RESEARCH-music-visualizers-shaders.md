# Research: Music Visualizers & Shaders for That Franco Landing Page Redesign

## Context

The current site (thatfranco.com) is a minimalist music artist landing page built with vanilla HTML/CSS/JS. It features a Canvas 2D animated background with 8 floating gradient circles in pink/purple/violet, a logo, and social links (Spotify, SoundCloud, Bandcamp, Instagram). No build tools or frameworks — pure static HTML.

The goal is to research options for upgrading the visual effects with music visualizers and/or shader-based effects for a potential redesign.

---

## Current Site Stack
- **Tech**: Static HTML, vanilla JS, Canvas 2D API
- **Effects**: Floating radial gradient circles (0.03 opacity) + pixel noise texture
- **Styling**: Dark background (#111), Space Grotesk font, pink/purple palette
- **No dependencies** — zero npm packages, no build step

---

## Research Findings

### 1. Music Visualizer Libraries

| Library | Type | Best For | Weight |
|---------|------|----------|--------|
| **wavesurfer.js** | Waveform/spectrogram | Interactive waveform display, audio playback UI | Medium |
| **p5.js + p5.sound** | Creative coding + FFT | Artistic/generative audio visuals, easy prototyping | Medium |
| **Tone.js** | Audio synthesis/effects | Real-time audio processing and synthesis | Medium |
| **Three.js + Web Audio API** | 3D WebGL + audio | Full 3D audio-reactive scenes | Heavy |
| **audioMotion** | Spectrum analyzer | High-res real-time frequency display | Light |
| **howler.js** | Audio playback | Simple audio with Web Audio API fallback | Light |

### 2. Shader Libraries & Tools

| Library | Approach | Best For |
|---------|----------|----------|
| **glslCanvas** | Lightweight GLSL on canvas | Simple shader backgrounds with minimal setup |
| **ShaderGradient** | Animated gradients | Beautiful moving gradient backgrounds (React/Figma/Framer) |
| **Lamina** | Layer-based shader materials | Composable shader effects with Three.js (noise, depth, Fresnel) |
| **Three.js post-processing** | Full pipeline | Bloom, chromatic aberration, film grain, etc. |
| **Shadertoy** (community) | GLSL fragments | Massive library of shader examples to adapt |

### 3. Shader Effect Types Worth Considering

**Noise & Gradient Effects** (Low complexity, high impact)
- Perlin/Simplex noise for organic flowing backgrounds
- Fractional Brownian Motion (fBm) for complex animated textures
- Animated color gradients that react to audio frequency data

**Fluid Simulations** (High complexity, stunning impact)
- GPU-based Navier-Stokes fluid dynamics
- Interactive — responds to mouse/touch
- Example: [Pavel Dobryakov's WebGL Fluid Simulation](https://paveldogreat.github.io/WebGL-Fluid-Simulation/)
- Could tie fluid colors/intensity to audio

**Particle Systems** (Medium complexity, versatile)
- GPU-accelerated particles via shaders
- Can react to audio amplitude/frequency
- Libraries: three.quarks, ShaderParticleEngine

**Ray Marching** (High complexity, unique)
- Procedural 3D from a single fragment shader
- Signed Distance Functions for geometry
- Resolution-independent, stunning visuals
- Expensive computationally

### 4. Recommended Approaches (Ranked)

**Option A: glslCanvas + Web Audio API (Lightweight)**
- Keep the vanilla approach, upgrade from Canvas 2D to WebGL via glslCanvas
- Write a custom GLSL shader (noise/gradient based) that reacts to audio FFT data
- Minimal dependencies, fast load, matches current lightweight philosophy
- Pros: Tiny bundle, no framework needed, performant
- Cons: Requires GLSL knowledge, less community examples

**Option B: Three.js + Lamina + Web Audio API (Mid-weight)**
- Three.js scene with layered shader materials via Lamina
- Audio-reactive uniforms driving noise, color, and distortion layers
- Post-processing effects (bloom, chromatic aberration) for polish
- Pros: Rich ecosystem, composable, great docs
- Cons: Larger bundle (~150KB+), more complexity

**Option C: p5.js + p5.sound (Creative/Artistic)**
- Creative coding approach with built-in FFT and audio analysis
- Great for artistic, generative visuals
- Pros: Easy to prototype, large community, great tutorials
- Cons: Not as performant for complex 3D, Canvas 2D by default

**Option D: Fluid Simulation + Audio (Premium)**
- WebGL fluid simulation background that reacts to music
- Audio frequency bands drive fluid injection points, colors, and forces
- Pros: Stunning visual impact, very interactive
- Cons: GPU-heavy, needs fallback for mobile/older devices

### 5. Performance Considerations
- Fragment shaders run per-pixel — keep them simple
- Provide fallback for devices without WebGL support
- Consider lazy-loading visualizer code
- Browsers throttle background tabs (~1 FPS)
- Test on mobile — WebGL has limitations on phones
- For audio: Web Audio API requires user gesture to start (autoplay policy)

### 6. Key Resources
- [awesome-audio-visualization](https://github.com/willianjusten/awesome-audio-visualization) — curated list
- [The Book of Shaders](https://thebookofshaders.com/) — GLSL learning
- [Shadertoy](https://www.shadertoy.com/) — shader examples
- [Codrops 3D Audio Visualizer Tutorial](https://tympanus.net/codrops/2025/06/18/coding-a-3d-audio-visualizer-with-three-js-gsap-web-audio-api/)
- [MDN Web Audio API Visualizations](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API/Visualizations_with_Web_Audio_API)
- [glslCanvas](https://github.com/patriciogonzalezvivo/glslCanvas)
- [Lamina](https://github.com/pmndrs/lamina)
- [ShaderGradient](https://github.com/ruucm/shadergradient)
- [WebGL Fluid Simulation](https://paveldogreat.github.io/WebGL-Fluid-Simulation/)

---

## Verification
- This is a research document — no code changes to verify
- Commit and push research findings to the designated branch
