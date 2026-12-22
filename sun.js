// The sun in the logo is the light. The letters cast long, grainy shadows away from it.
// Left alone it drifts slowly. Move the pointer and the light eases over to it.
//
// Kept cheap for phones: the shadows are soft, so they are worked out on a small
// texture, then the grain is added at full sharpness with two lookups per pixel.
(() => {
  const canvas = document.getElementById('light');
  const logo = document.getElementById('logo');
  const hero = canvas.parentElement;
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, depth: false, powerPreference: 'low-power' });
  if (!gl) return;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const vs = `#version 300 es
  void main(){ vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0); }`;

  // All positions are in CSS pixels from the hero's top left.
  const head = `#version 300 es
  precision highp float;
  uniform sampler2D tex;
  uniform vec2 res;    // pixels being drawn
  uniform vec2 size;   // hero
  uniform vec4 box;    // logo x, y, w, h
  uniform vec2 sun;
  out vec4 color;
  vec2 place(){ vec2 f = gl_FragCoord.xy / res; return vec2(f.x, 1.0 - f.y) * size; }`;

  // Pass 1, small: how deep in shadow (r), how far that shadow has fallen (g),
  // and whether this spot is under a letter (b).
  const shadowFs = head + `
  void main(){
    vec2 p = place(), to = sun - p;
    const int N = 80;
    float shade = 0.0, near = 0.0, fall = 0.0;
    for (int i = 0; i < N; i++) {
      float t = (float(i) + 0.5) / float(N);
      float w = pow(1.0 - t, 1.35);
      if (w < shade && w < near) break;
      vec2 uv = (p + to * t * 0.5 - box.xy) / box.zw;
      if (uv.x < 0.0 || uv.y < 0.0 || uv.x > 1.0 || uv.y > 1.0) continue;
      shade = max(shade, textureLod(tex, uv, 1.0 + t * 4.0).a * w);
      float s = textureLod(tex, uv, 3.0 + t * 3.0).a * w;
      if (s > near) { near = s; fall = t; }
    }
    vec2 here = (p - box.xy) / box.zw;
    float under = here.x < 0.0 || here.y < 0.0 || here.x > 1.0 || here.y > 1.0 ? 0.0 : textureLod(tex, here, 2.0).a;
    color = vec4(shade, fall, under, 1.0);
  }`;

  // Pass 2, full size: colour and grain.
  const paintFs = head + `
  float hash(vec2 p){ vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
  void main(){
    vec2 p = place(), to = sun - p, cell = floor(gl_FragCoord.xy);
    float n = hash(cell), n2 = hash(cell + 71.0), n3 = hash(cell + 153.0);
    vec2 uv = gl_FragCoord.xy / res;
    // spray: the further a shadow falls, the looser its grain
    vec4 here = texture(tex, uv);
    vec2 off = (vec2(n3, n2) - 0.5) * here.g * box.z * 0.05;
    vec4 there = texture(tex, uv + vec2(off.x, -off.y) / size);
    // never pick up the dark from beneath a letter, or it speckles the lit side
    float shade = there.b > 0.02 ? min(here.r, there.r) : there.r;
    vec3 sky = vec3(0.486, 0.769, 0.925);
    vec3 lit = vec3(0.690, 0.878, 0.969);
    vec3 dark = vec3(0.110, 0.373, 0.698);
    float glow = exp(-dot(to, to) / (box.z * box.z * 0.11));
    vec3 c = mix(sky, lit, glow * 0.85);
    c = mix(c, dark, shade * 0.82);
    c += (n - 0.5) * 0.028;
    // melt back into the flat page colour at the bottom edge
    c = mix(sky, c, smoothstep(0.0, 0.16, uv.y));
    color = vec4(c, 1.0);
  }`;

  let shadow, paint, maskTex, smallTex, target;
  let size, box, small = [1, 1], quality = 1, slow = 0;
  let ready = false, visible = true, raf = 0, last = 0, drawn = 0, clock = 0, pointer = null, left = 0;
  const light = { x: 0, y: 0, set: false };

  function build(fs) {
    const program = gl.createProgram();
    for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      gl.attachShader(program, s);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
    const at = {};
    for (const name of ['res', 'size', 'box', 'sun']) at[name] = gl.getUniformLocation(program, name);
    return { program, at };
  }

  function texture(min) {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, min);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return t;
  }

  function setup() {
    shadow = build(shadowFs);
    paint = build(paintFs);
    if (!shadow || !paint) return false;
    maskTex = texture(gl.LINEAR_MIPMAP_LINEAR);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    gl.generateMipmap(gl.TEXTURE_2D);
    smallTex = texture(gl.LINEAR);
    target = gl.createFramebuffer();
    return true;
  }

  function measure() {
    const h = hero.getBoundingClientRect(), l = logo.getBoundingClientRect();
    size = [h.width, h.height];
    box = { x: l.left - h.left, y: l.top - h.top, w: l.width, h: l.height };
    const scale = Math.min(devicePixelRatio || 1, 2) * (h.width * h.height > 1.6e6 ? 0.7 : 0.85) * quality;
    canvas.width = Math.round(h.width * scale);
    canvas.height = Math.round(h.height * scale);
    // About one shadow pixel per 2 CSS pixels, never more than 640 across.
    const s = Math.min(0.5, 640 / Math.max(h.width, h.height));
    small = [Math.round(h.width * s), Math.round(h.height * s)];
    gl.bindTexture(gl.TEXTURE_2D, smallTex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, small[0], small[1], 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, target);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, smallTex, 0);
  }

  function pass({ program, at }, source, into, w, h) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, into);
    gl.viewport(0, 0, w, h);
    gl.useProgram(program);
    gl.bindTexture(gl.TEXTURE_2D, source);
    gl.uniform2f(at.res, w, h);
    gl.uniform2f(at.size, size[0], size[1]);
    gl.uniform4f(at.box, box.x, box.y, box.w, box.h);
    gl.uniform2f(at.sun, light.x, light.y);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  function frame(now) {
    raf = 0;
    if (!visible || !ready) return;
    if (!still) raf = requestAnimationFrame(frame);
    const gap = now - last;
    last = now;
    const following = pointer && (!left || now - left < 1500);
    // The idle drift is slow, so 30 frames a second is plenty. Following a pointer gets every frame.
    if (!still && !following && now - drawn < 30) return;
    const dt = Math.min(0.05, (now - drawn) / 1000 || 0.016);
    drawn = now;
    // Struggling (not just capped at 30 by a phone's low power mode): draw smaller rather than stutter.
    slow = gap > 45 && gap < 1000 ? slow + 1 : Math.max(0, slow - 1);
    if (slow > 12 && quality > 0.5) { quality *= 0.75; slow = 0; measure(); }
    clock += dt;
    // Home is the middle of the sunburst.
    let x = box.x + box.w * (0.25 + 0.07 * Math.sin(clock * 0.23));
    let y = box.y + box.h * (0.27 + 0.10 * Math.sin(clock * 0.31 + 1.0));
    let ease = 0.9;
    if (following) { x = pointer.x; y = pointer.y; ease = 2.6; }
    const k = light.set ? 1 - Math.exp(-dt * ease) : 1;
    light.x += (x - light.x) * k;
    light.y += (y - light.y) * k;
    light.set = true;
    pass(shadow, maskTex, target, small[0], small[1]);
    pass(paint, smallTex, null, canvas.width, canvas.height);
  }
  const go = () => { if (visible && ready && !raf) raf = requestAnimationFrame(frame); };

  if (!still) {
    hero.addEventListener('pointermove', e => {
      const h = hero.getBoundingClientRect();
      pointer = { x: e.clientX - h.left, y: e.clientY - h.top };
      left = e.pointerType === 'mouse' ? 0 : performance.now();
    }, { passive: true });
    hero.addEventListener('pointerleave', () => { left = performance.now(); });
  }

  // Phones can take the graphics context away in the background. Show flat blue until it returns.
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); ready = false; canvas.style.visibility = 'hidden'; });
  canvas.addEventListener('webglcontextrestored', () => {
    if (!setup()) return;
    measure();
    ready = true;
    canvas.style.visibility = '';
    go();
  });

  const img = new Image();
  img.onload = () => {
    if (!setup()) { canvas.style.visibility = 'hidden'; return; }
    measure();
    ready = true;
    // Keep the shadows lined up if the logo resizes, or shifts when the font arrives.
    const again = () => { if (ready) { measure(); go(); } };
    const watch = new ResizeObserver(again);
    watch.observe(hero);
    watch.observe(logo);
    document.fonts.ready.then(again);
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; go(); }).observe(hero);
    go();
  };
  img.src = window.LOGO_MASK;
})();
