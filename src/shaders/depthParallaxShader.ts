export const depthParallaxVertexShader = /* glsl */ `
varying vec2 vUv;
varying vec3 vPosition;
uniform float uTime;
uniform vec2 uMouse;

void main() {
  vUv = uv;
  vPosition = position;
  
  // Subtle organic breathing motion on vertices
  vec3 pos = position;
  float wave = sin(uTime * 1.4 + position.y * 2.2) * 0.012;
  pos.z += wave * (1.0 - uv.y);
  
  gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
}
`;

export const depthParallaxFragmentShader = /* glsl */ `
uniform sampler2D uTexture;
uniform sampler2D uDepthMap;
uniform vec2 uMouse;
uniform float uTime;
uniform float uParallaxStrength;
uniform float uDappledLight;
uniform float uScrollProgress;
uniform vec2 uResolution;

varying vec2 vUv;
varying vec3 vPosition;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float fbm(vec2 p) {
  float value = 0.0;
  float amplitude = 0.5;
  for (int i = 0; i < 4; i++) {
    value += amplitude * noise(p);
    p *= 2.0;
    amplitude *= 0.5;
  }
  return value;
}

void main() {
  vec2 uv = vUv;

  // 1. Seamless 4-Edge Vignette Feathering (Softly fades into dark 3D void)
  vec2 centeredUV = uv * 2.0 - 1.0;
  float horizontalFade = 1.0 - smoothstep(0.64, 0.97, abs(centeredUV.x));
  float verticalFade = 1.0 - smoothstep(0.70, 0.98, abs(centeredUV.y));
  float edgeVignette = clamp(horizontalFade * verticalFade, 0.0, 1.0);
  
  // Sample depth map
  float baseDepth = texture2D(uDepthMap, uv).r;
  
  // Pre-sample texture to detect crimson typography for depth extrusion
  vec4 baseSample = texture2D(uTexture, uv);
  float isCrimson = smoothstep(0.16, 0.42, baseSample.r - max(baseSample.g, baseSample.b));
  
  // Crimson typography gets raised depth relief
  float effectiveDepth = baseDepth + isCrimson * 0.22;
  
  // Parallax displacement
  vec2 parallaxOffset = uMouse * (effectiveDepth - 0.45) * uParallaxStrength;
  
  // Chromatic aberration on parallax edges
  float aberration = length(uMouse) * 0.006;
  vec2 uvR = clamp(uv + parallaxOffset * (1.0 + aberration), 0.001, 0.999);
  vec2 uvG = clamp(uv + parallaxOffset, 0.001, 0.999);
  vec2 uvB = clamp(uv + parallaxOffset * (1.0 - aberration), 0.001, 0.999);
  
  float r = texture2D(uTexture, uvR).r;
  float g = texture2D(uTexture, uvG).g;
  float b = texture2D(uTexture, uvB).b;
  vec3 color = vec3(r, g, b);
  
  // Calculate base luminance
  float baseLuminance = dot(color, vec3(0.299, 0.587, 0.114));

  // 2. SMOKED PARCHMENT HIGHLIGHT ROLL-OFF (Fixes blinding white paper, restores cursive ink handwriting)
  // For non-crimson pixels with high luminance, compress harsh white (1.0) down to warm antique parchment (#BDB5A8)
  if (isCrimson < 0.25 && baseLuminance > 0.64) {
    float excess = baseLuminance - 0.64;
    float rollOff = 0.64 + excess * 0.28; // Max luminance capped around ~0.74
    vec3 smokedParchmentTone = vec3(0.76, 0.72, 0.65);
    color = mix(color * (rollOff / max(0.001, baseLuminance)), smokedParchmentTone * rollOff, 0.45);
  }
  
  // 3. Soft-Knee Dappled Light (Gentle highlights that preserve line-art details)
  float highlightCompression = 1.0 - smoothstep(0.55, 0.88, baseLuminance);
  vec2 goboCoords = uv * 3.4 + vec2(uTime * 0.06, -uTime * 0.04);
  float dappledPattern = fbm(goboCoords);
  float slitLight = smoothstep(0.44, 0.68, dappledPattern);
  
  float chestFaceMask = smoothstep(0.85, 0.12, length(uv - vec2(0.5, 0.45)));
  vec3 lightColor = vec3(1.0, 0.95, 0.90) * 0.38;
  color += lightColor * slitLight * chestFaceMask * uDappledLight * highlightCompression;
  
  // 4. Boost Crimson Saturation & Resonance (DEVIL'S INCARNATE, LINXX, LINXX_AVO stay razor-sharp)
  if (isCrimson > 0.15) {
    color.rgb = mix(color.rgb, vec3(color.r * 1.35, color.g * 0.45, color.b * 0.45), isCrimson);
    color.rgb += vec3(0.55, 0.02, 0.02) * isCrimson * (0.85 + 0.25 * sin(uTime * 2.4));
  }

  // 5. SCROLL-DRIVEN 3D CANVAS DIMMING (Chapters 03 & 04 contrast enhancement)
  // Smoothly dims background by ~60% as user enters Chapters 03 & 04
  float scrollDim = mix(1.0, 0.38, smoothstep(0.35, 0.65, uScrollProgress));
  color *= scrollDim;
  
  // 6. Blend seamlessly into deep void color (#050507)
  vec3 voidColor = vec3(0.02, 0.02, 0.027);
  color = mix(voidColor, color, edgeVignette);
  
  // Subtle film grain
  float grain = (hash(uv * 500.0 + fract(uTime)) - 0.5) * 0.028;
  color += grain * edgeVignette;
  
  gl_FragColor = vec4(color, edgeVignette);
}
`;
