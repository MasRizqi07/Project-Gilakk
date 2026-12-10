export const depthParallaxVertexShader = /* glsl */ `
varying vec2 vUv;
varying vec3 vPosition;
uniform float uTime;
uniform float uMotionScale;
uniform float uDepthEnabled;
uniform sampler2D uDepthMap;

void main() {
  vUv = uv;
  vPosition = position;

  vec3 pos = position;
  float depthSample = texture2D(uDepthMap, uv).r;

  // Subtle physical Z relief keeps the portrait volumetric when inspected in Orbit mode.
  pos.z += (depthSample - 0.35) * 0.28 * uDepthEnabled;

  float wave = sin(uTime * 1.35 + position.y * 2.1) * 0.012 * uMotionScale;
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
uniform float uDepthEnabled;
uniform float uMotionScale;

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

  vec2 centeredUV = uv * 2.0 - 1.0;
  float horizontalFade = 1.0 - smoothstep(0.64, 0.97, abs(centeredUV.x));
  float verticalFade = 1.0 - smoothstep(0.70, 0.98, abs(centeredUV.y));
  float edgeVignette = clamp(horizontalFade * verticalFade, 0.0, 1.0);

  float baseDepth = texture2D(uDepthMap, uv).r;
  vec4 baseSample = texture2D(uTexture, uv);
  float isCrimson = smoothstep(0.16, 0.42, baseSample.r - max(baseSample.g, baseSample.b));

  float effectiveDepth = baseDepth + isCrimson * 0.22;
  float activeStrength = uParallaxStrength * uDepthEnabled;
  vec2 parallaxOffset = uMouse * (effectiveDepth - 0.45) * activeStrength;

  float aberration = length(uMouse) * 0.0055 * uDepthEnabled;
  vec2 uvR = clamp(uv + parallaxOffset * (1.0 + aberration), 0.001, 0.999);
  vec2 uvG = clamp(uv + parallaxOffset, 0.001, 0.999);
  vec2 uvB = clamp(uv + parallaxOffset * (1.0 - aberration), 0.001, 0.999);

  float r = texture2D(uTexture, uvR).r;
  float g = texture2D(uTexture, uvG).g;
  float b = texture2D(uTexture, uvB).b;
  vec3 color = vec3(r, g, b);

  float baseLuminance = dot(color, vec3(0.299, 0.587, 0.114));

  // Compress harsh bright paper into warm smoked parchment and deepen monochrome ink blacks.
  if (isCrimson < 0.25) {
    color = mix(color, pow(max(color, vec3(0.0)), vec3(1.16)), 0.65);
    if (baseLuminance > 0.64) {
      float excess = baseLuminance - 0.64;
      float rollOff = 0.64 + excess * 0.24;
      vec3 smokedParchmentTone = vec3(0.74, 0.70, 0.63);
      color = mix(color * (rollOff / max(0.001, baseLuminance)), smokedParchmentTone * rollOff, 0.45);
    }
  }

  // Approximate surface normals from depth gradient so pointer light catches edges physically.
  float texel = 0.006;
  float dL = texture2D(uDepthMap, clamp(uv - vec2(texel, 0.0), 0.001, 0.999)).r;
  float dR = texture2D(uDepthMap, clamp(uv + vec2(texel, 0.0), 0.001, 0.999)).r;
  float dD = texture2D(uDepthMap, clamp(uv - vec2(0.0, texel), 0.001, 0.999)).r;
  float dU = texture2D(uDepthMap, clamp(uv + vec2(0.0, texel), 0.001, 0.999)).r;
  vec3 depthNormal = normalize(vec3((dL - dR) * 2.8, (dD - dU) * 2.8, 0.65));
  vec3 pointerLightDir = normalize(vec3(uMouse.x * 1.15 - centeredUV.x * 0.35, uMouse.y * 1.15 - centeredUV.y * 0.35, 0.85));
  float rimHighlight = pow(max(0.0, dot(depthNormal, pointerLightDir)), 4.0) * uDepthEnabled;
  color += vec3(0.32, 0.06, 0.05) * rimHighlight * (1.0 - baseLuminance * 0.65);

  float highlightCompression = 1.0 - smoothstep(0.55, 0.88, baseLuminance);
  float animTime = uTime * uMotionScale;
  vec2 goboCoords = uv * 3.4 + vec2(animTime * 0.06, -animTime * 0.04);
  float dappledPattern = fbm(goboCoords);
  float slitLight = smoothstep(0.44, 0.68, dappledPattern);

  float chestFaceMask = smoothstep(0.85, 0.12, length(uv - vec2(0.5, 0.45)));
  vec3 lightColor = vec3(1.0, 0.95, 0.90) * 0.36;
  color += lightColor * slitLight * chestFaceMask * uDappledLight * highlightCompression;

  if (isCrimson > 0.15) {
    color.rgb = mix(color.rgb, vec3(color.r * 1.32, color.g * 0.45, color.b * 0.45), isCrimson);
    float pulse = 0.88 + 0.18 * sin(animTime * 2.2);
    color.rgb += vec3(0.48, 0.02, 0.02) * isCrimson * pulse;
  }

  float scrollDim = mix(1.0, 0.36, smoothstep(0.35, 0.65, uScrollProgress));
  color *= scrollDim;

  vec3 voidColor = vec3(0.031, 0.031, 0.039);
  color = mix(voidColor, color, edgeVignette);

  float grain = (hash(uv * 500.0 + fract(animTime)) - 0.5) * 0.024;
  color += grain * edgeVignette;

  gl_FragColor = vec4(color, edgeVignette);
}
`;
