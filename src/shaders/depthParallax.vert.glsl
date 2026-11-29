varying vec2 vUv;
varying vec3 vPosition;
uniform float uTime;
uniform vec2 uMouse;

void main() {
  vUv = uv;
  vPosition = position;
  
  // Subtle organic breathing motion on vertices
  vec3 pos = position;
  float wave = sin(uTime * 1.5 + position.y * 2.0) * 0.015;
  pos.z += wave * (1.0 - uv.y); // More movement towards the bottom/robes
  
  gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
}

