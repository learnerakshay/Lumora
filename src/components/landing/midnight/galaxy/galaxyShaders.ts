// One program for every point cloud. Colours are written as sRGB (no tone mapping or
// colour-space chunks) and output is premultiplied, matching the transparent canvas.

export const vertexShader = /* glsl */ `
  attribute vec3 color;
  attribute float aSize;   // CSS pixels at the disc plane
  attribute float aAlpha;  // 0..1
  attribute float aPhase;  // 0..2pi, per-point offset

  uniform float uTime;       // seconds of visible animation
  uniform float uScale;      // stage-size factor for point sizes
  uniform float uDpr;
  uniform float uDistance;   // camera distance; 0 selects the flat overlay (no perspective)
  uniform float uMaxSize;    // device pixels
  uniform float uDrift;      // local wander, world units
  uniform float uWave;       // strength of the brightness wave that runs inwards
  uniform float uTwinkle;
  uniform float uOpacity;
  uniform float uEdgeFade;   // 1 fades points out before the canvas edge

  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vec3 p = position;
    p.xy += uDrift * vec2(sin(uTime * 0.37 + aPhase), cos(uTime * 0.29 + aPhase * 1.7));
    vec4 view = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * view;

    float perspective = uDistance > 0.0 ? uScale * uDistance / max(-view.z, 0.1) : 1.0;
    gl_PointSize = min(aSize * perspective * uDpr, uMaxSize);

    float wave = 1.0 + uWave * sin(length(position.xy) * 13.0 + uTime * 1.3 + aPhase * 0.35);
    float twinkle = 1.0 + uTwinkle * sin(uTime * 1.6 + aPhase * 5.0);
    vec2 ndc = gl_Position.xy / gl_Position.w;
    float edge = 1.0 - uEdgeFade * smoothstep(0.72, 0.99, max(abs(ndc.x), abs(ndc.y)));

    vColor = color;
    vAlpha = clamp(aAlpha * wave * twinkle * edge * uOpacity, 0.0, 1.0);
  }
`;

export const fragmentShader = /* glsl */ `
  precision mediump float;
  uniform float uSoft; // 1 = gaussian cloud, 0 = star with a tight core
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    float d = length(gl_PointCoord - 0.5) * 2.0;
    if (d >= 1.0) discard;
    float cloud = max(exp(-d * d * 3.0) - 0.05, 0.0);
    float star = 0.3 * (1.0 - d) * (1.0 - d) + 0.7 * smoothstep(0.8, 0.25, d);
    float alpha = mix(star, cloud, uSoft) * vAlpha;
    gl_FragColor = vec4(vColor * alpha, alpha);
  }
`;
