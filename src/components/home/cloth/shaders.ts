/** What the cloth and the embroidery on it have in common: the moving surface and the camera. */
const surface = /* glsl */ `
uniform float uAspect;
uniform float uTime;
uniform float uBeat;
uniform float uRing;     // seconds since the last beat
uniform vec4 uHeart;     // centre xy, scale, lift
uniform vec4 uTouch;     // pointer xy, strength, radius

float dot2(vec2 v) { return dot(v, v); }
float heart(vec2 p) {
  p.x = abs(p.x);
  if (p.x + p.y > 1.0) return sqrt(dot2(p - vec2(0.25, 0.75))) - 0.35355339;
  return sqrt(min(dot2(p - vec2(0.0, 1.0)), dot2(p - 0.5 * max(p.x + p.y, 0.0)))) * sign(p.x - p.y);
}
float inside(vec2 p) {
  vec2 q = (p - uHeart.xy) / (uHeart.z * (1.0 + 0.05 * uBeat));
  return -heart(q + vec2(0.0, 0.55));
}
float height(vec2 p) {
  float d = clamp(inside(p) / 0.4 + 0.12, 0.0, 1.0);
  float dome = 1.0 - (1.0 - d) * (1.0 - d);
  float r = length(p - uHeart.xy) / uHeart.z;
  float front = r - uRing * 1.5;
  float ring = sin(front * 9.0) * exp(-front * front * 7.0) * exp(-r * 0.75) * 0.05;
  float folds = 0.035 * sin(p.x * 1.7 + uTime * 0.22 + sin(p.y * 1.4)) + 0.02 * sin(p.y * 2.6 - uTime * 0.17);
  vec2 t = p - uTouch.xy;
  float touch = uTouch.z * exp(-dot(t, t) / (uTouch.w * uTouch.w));
  return dome * uHeart.w * (1.0 + 0.24 * uBeat) + (ring + folds) * uHeart.z + touch;
}
vec2 slope(vec2 p, float h, float e) {
  return vec2(height(p + vec2(e, 0.0)) - h, height(p + vec2(0.0, e)) - h) / e;
}
/** Gentle tilt, then perspective. */
vec4 project(vec3 v) {
  float ax = -0.30, ay = 0.10;
  v = vec3(v.x, v.y * cos(ax) - v.z * sin(ax), v.y * sin(ax) + v.z * cos(ax));
  v = vec3(v.x * cos(ay) + v.z * sin(ay), v.y, -v.x * sin(ay) + v.z * cos(ay));
  float w = 3.4 - v.z;
  return vec4(v.x * 3.4 / uAspect, v.y * 3.4, (-v.z * 0.4) * w, w);
}
`

/**
 * The cloth is real geometry: one ribbon per thread, drawn with instancing. Warp threads run down,
 * weft threads run across, and each bobs over and under its neighbours. A height field pushes a
 * beating heart up through the weave; inside it the weft floats to the surface, which is how a
 * brocade loom draws a figure.
 */
export const vertexShader = /* glsl */ `#version 300 es
precision highp float;
layout(location = 0) in vec2 aStrip;   // x: 0..1 along the thread, y: -1..1 across it
layout(location = 1) in vec3 aThread;  // index, count, kind (0 warp, 1 weft)

uniform vec2 uView;      // half extents of the cloth in world units
uniform float uPitch;
uniform float uIntro;    // 0..1 weaving in

out vec3 vNormal;
out float vAcross;
out float vAlong;
out float vInside;
out float vKind;
out float vShade;
out vec2 vScreen;
${surface}
void main() {
  float kind = aThread.z;
  float across = (aThread.x + 0.5) / aThread.y * 2.0 - 1.0;
  // Threads arrive one after another: warp from above, weft from the side.
  float delay = fract(sin(aThread.x * 12.9898 + kind * 4.1) * 43758.5453) * 0.45;
  float drawn = smoothstep(delay, delay + 0.55, uIntro);
  float along = mix(-1.0, mix(-1.0, 1.0, aStrip.x), drawn);

  vec2 p = kind < 0.5 ? vec2(across * uView.x, -along * uView.y) : vec2(along * uView.x, across * uView.y);
  vec2 dir = kind < 0.5 ? vec2(1.0, 0.0) : vec2(0.0, 1.0);

  float e = uPitch * 0.75;
  float h = height(p);
  vec2 tilt = slope(p, h, e);

  float in01 = smoothstep(-0.015, 0.03, inside(p));
  float cell = (kind < 0.5 ? p.y : p.x) / uPitch;
  float phase = 3.14159265 * (cell + aThread.x);
  float bob = cos(phase) * (kind < 0.5 ? 1.0 : -1.0);
  float lift = bob * 0.34 + (kind < 0.5 ? -0.62 : 0.62) * in01 + (kind < 0.5 ? 0.3 : -0.3) * (1.0 - in01);

  float halfWidth = uPitch * (0.43 + 0.04 * in01);
  vec2 q = p + dir * aStrip.y * halfWidth;
  float z = h + lift * uPitch * 0.5;

  gl_Position = project(vec3(q, z));

  vNormal = normalize(vec3(-tilt, 1.0));
  vAcross = aStrip.y;
  vAlong = cell;
  vInside = in01;
  vKind = kind;
  vShade = 0.5 + 0.5 * bob;
  vScreen = gl_Position.xy / gl_Position.w * 0.5 + 0.5;
}`

export const fragmentShader = /* glsl */ `#version 300 es
precision mediump float;
in vec3 vNormal;
in float vAcross;
in float vAlong;
in float vInside;
in float vKind;
in float vShade;
in vec2 vScreen;

uniform vec3 uWarp;
uniform vec3 uWeft;
uniform vec3 uFigure;    // the weft where it shows the heart
uniform vec3 uCalm;      // flat colour the cloth fades to behind text
uniform vec4 uCalmBox;   // from, to (x axis), amount, 1 = use the y axis instead

out vec4 colour;

void main() {
  vec2 side = vKind < 0.5 ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec3 n = normalize(vNormal + vec3(side * vAcross * 0.85, 0.0));
  vec3 light = normalize(vec3(-0.55, 0.62, 0.62));
  float diffuse = max(dot(n, light), 0.0);
  float sheen = pow(max(dot(n, normalize(light + vec3(0.0, 0.0, 1.0))), 0.0), 26.0);
  float twist = 0.96 + 0.04 * sin(vAlong * 9.0 + vAcross * 3.5);

  vec3 base = vKind < 0.5 ? uWarp : mix(uWeft, uFigure, vInside);
  vec3 c = base * twist * (0.50 + 0.66 * diffuse) * (0.80 + 0.20 * vShade);
  c += sheen * 0.16;

  float axis = uCalmBox.w > 0.5 ? 1.0 - vScreen.y : vScreen.x;
  float calm = (1.0 - smoothstep(uCalmBox.x, uCalmBox.y, axis)) * uCalmBox.z * (1.0 - vInside);
  colour = vec4(mix(c, uCalm, calm), 1.0);
}`

/** The logo, sewn onto the heart: a patch of surface that beats with it. */
export const patchVertexShader = /* glsl */ `#version 300 es
precision highp float;
layout(location = 0) in vec2 aSpot;  // 0..1 across the patch, y down like the picture

uniform vec4 uPatch;     // centre xy and half size xy, in units of the heart
uniform float uPitch;

out vec2 vSpot;
out vec2 vCloth;
out vec3 vNormal;
${surface}
void main() {
  vec2 local = uPatch.xy + (aSpot * 2.0 - 1.0) * vec2(1.0, -1.0) * uPatch.zw;
  vec2 p = uHeart.xy + local * uHeart.z * (1.0 + 0.05 * uBeat);
  float h = height(p);
  vNormal = normalize(vec3(-slope(p, h, uPitch * 0.75), 1.0));
  vSpot = aSpot;
  vCloth = local * uHeart.z / uPitch;
  gl_Position = project(vec3(p, h + uPitch * 0.75));
}`

export const patchFragmentShader = /* glsl */ `#version 300 es
precision highp float;
in vec2 vSpot;
in vec2 vCloth;          // position counted in cloth threads
in vec3 vNormal;

uniform sampler2D uMark; // red: dark threads, green: accent threads, blue: soft outline
uniform vec3 uDark;
uniform vec3 uAccent;
uniform float uSewn;     // 0..1 how much is sewn already

out vec4 colour;

const float FINE = 3.6;  // embroidery threads per cloth thread

void main() {
  vec3 mark = texture(uMark, vSpot).rgb;
  bool dark = mark.r > mark.g;

  // Satin stitch: fine parallel threads, a different direction for each colour.
  vec2 along = dark ? vec2(0.819, 0.574) : vec2(0.819, -0.574);
  vec2 across = vec2(-along.y, along.x);
  float row = dot(vCloth, across) * FINE;
  float id = floor(row);
  float bend = (fract(row) - 0.5) * 2.0;
  float jitter = fract(sin(id * 91.7) * 4375.5);
  float run = fract(dot(vCloth, along) * 0.42 + jitter);
  float knot = smoothstep(0.0, 0.07, run) * smoothstep(1.0, 0.93, run);

  // The needle works from left to right, row by row.
  float needle = uSewn * 1.35 - vSpot.x * 0.75 - vSpot.y * 0.25 - jitter * 0.1;
  float sewn = smoothstep(0.0, 0.05, needle);

  // The edge of the patch is rounded, because the threads dive into the cloth there.
  vec2 px = vec2(0.006, 0.0047);
  vec2 rim = vec2(texture(uMark, vSpot + vec2(px.x, 0.0)).b - texture(uMark, vSpot - vec2(px.x, 0.0)).b,
                  texture(uMark, vSpot - vec2(0.0, px.y)).b - texture(uMark, vSpot + vec2(0.0, px.y)).b);

  vec3 n = normalize(vNormal + vec3(across * bend * 0.6 - rim * 1.5, 0.0));
  vec3 light = normalize(vec3(-0.55, 0.62, 0.62));
  float diffuse = max(dot(n, light), 0.0);
  float sheen = pow(max(dot(n, normalize(light + vec3(0.0, 0.0, 1.0))), 0.0), 14.0);
  vec3 thread = (dark ? uDark : uAccent) * (0.52 + 0.68 * diffuse) * (0.80 + 0.20 * knot);
  thread += sheen * (dark ? 0.20 : 0.16);

  float cover = smoothstep(0.35, 0.65, max(mark.r, mark.g)) * sewn;
  float shadow = texture(uMark, vSpot + vec2(-0.010, -0.009)).b * 0.42 * sewn * (1.0 - cover);
  colour = vec4(thread * cover, cover + shadow);
}`
