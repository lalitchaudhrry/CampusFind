export const vertex = /* glsl */ `
in vec3 position;
void main() { gl_Position = vec4(position.xy, 0.0, 1.0); }
`

// Colours here are sRGB, as in the style sheet. Positions are CSS pixels from the bottom left.
export const fragment = /* glsl */ `
precision highp float;
out vec4 result;
uniform vec2 size, lens, shift;
uniform float ratio, time, tall, radius, grown, arrive;
uniform sampler2D backMap, frontMap, lostText, foundText, puffA, puffB;
uniform vec3 teal, marigold, sun, ink, cobalt, grass;

float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float light(vec3 c) { return dot(c, vec3(0.299, 0.587, 0.114)); }
vec3 srgb(vec3 c) { return mix(c * 12.92, 1.055 * pow(max(c, 0.0), vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c)); }

// Newspaper dots: 1 is ink, 0 is bare paper
float dots(vec2 p, float tone, float cell) {
  float a = 0.5;
  vec2 q = mat2(cos(a), -sin(a), sin(a), cos(a)) * p / cell;
  float d = length(fract(q) - 0.5);
  float r = sqrt(clamp(1.0 - tone, 0.0, 1.0)) * 0.72;
  float soft = 0.75 / (cell * ratio);
  return 1.0 - smoothstep(r - soft, r + soft, d);
}

vec4 model(sampler2D map, vec2 uv) {
  vec4 c = texture(map, uv);
  c.rgb = srgb(clamp(c.rgb / max(c.a, 0.001), 0.0, 1.0));
  return c;
}

// White paper left around a cut-out
float outline(sampler2D map, vec2 uv, float width) {
  float a = 0.0;
  for (int i = 0; i < 10; i++) {
    float t = float(i) * 0.6283;
    a = max(a, texture(map, uv + vec2(cos(t), sin(t)) * width / size).a);
  }
  return a;
}

vec3 cutout(vec3 under, sampler2D map, vec2 p, bool found, float edge) {
  vec2 uv = p / size;
  vec4 c = model(map, uv);
  if (found) return mix(under, c.rgb, c.a);
  float paper = outline(map, uv, edge);
  // A flat shadow, as if glued on
  float shade = texture(map, (p + vec2(-5.0, 7.0)) / size).a;
  under = mix(under, under * 0.72, shade * (1.0 - paper));
  float tone = smoothstep(0.08, 0.92, light(c.rgb));
  vec3 print = mix(vec3(1.0), ink, dots(p, tone, 4.2));
  return mix(under, mix(vec3(1.0), print, c.a), paper);
}

vec3 cloud(vec3 under, sampler2D map, vec2 p, vec2 middle, float width, bool found) {
  vec2 q = (p - middle) / vec2(width, width * 0.773) + 0.5;
  if (q.x < 0.0 || q.y < 0.0 || q.x > 1.0 || q.y > 1.0) return under;
  vec4 c = texture(map, q);
  if (found) return mix(under, mix(c.rgb, vec3(1.0), 0.35), c.a);
  float tone = smoothstep(0.35, 0.95, light(c.rgb));
  vec3 print = mix(vec3(1.0), ink, dots(p, 0.25 + tone * 0.75, 4.2));
  return mix(under, print, smoothstep(0.35, 0.5, c.a));
}

vec3 world(vec2 p, bool found) {
  vec2 uv = p / size;
  float unit = min(size.x, size.y * 1.4);
  // Sky
  vec3 c = found ? marigold : teal;
  float fade = smoothstep(0.45, 1.05, uv.y);
  c = found ? mix(c, vec3(1.0, 0.86, 0.36), 1.0 - fade) : mix(c, mix(c, vec3(0.04, 0.42, 0.47), 0.55), dots(p, 1.0 - fade * 0.42, 9.0) * 0.8);

  // Sun
  vec2 centre = size * mix(vec2(0.66, 0.6), vec2(0.6, 0.7), tall) - shift * 30.0 - vec2(0.0, (1.0 - arrive) * size.y * 0.6);
  float r = unit * mix(0.255, 0.42, tall);
  float disc = 1.0 - smoothstep(r - 0.7, r + 0.7, length(p - centre));
  vec3 burn = found ? mix(sun, vec3(1.0, 0.33, 0.12), smoothstep(0.0, 1.0, (centre.y - p.y) / r * 0.5 + 0.5) * 0.4) : sun;
  c = mix(c, burn, disc);

  // Clouds
  float w = unit * mix(0.42, 0.62, tall);
  c = cloud(c, puffA, p, vec2(size.x * 0.04 + sin(time * 0.12) * 30.0, size.y * 0.4) - shift * 55.0, w, found);
  c = cloud(c, puffB, p, vec2(size.x * 0.95 - sin(time * 0.1) * 26.0, size.y * 0.42) - shift * 70.0, w * 0.9, found);

  // Letters
  vec2 t = uv + shift * 0.006 - vec2(0.0, (1.0 - arrive) * 0.25);
  float letters = (found ? texture(foundText, t).a : texture(lostText, t).a) * smoothstep(0.0, 0.3, arrive);
  c = mix(c, found ? cobalt : vec3(1.0), letters);

  c = cutout(c, backMap, p, found, 2.5);

  // Hill
  float x = uv.x - shift.x * 0.03;
  float top = mix(0.235, 0.315, tall) + 0.055 * cos((x - 0.5) * 3.4) - 0.03 + (noise(vec2(p.x * 0.35, 1.0)) * 5.0 + noise(vec2(p.x * 0.09, 4.0)) * 5.0) / size.y;
  top -= (1.0 - arrive) * 0.4;
  float hill = smoothstep(-0.6, 0.6, (top - uv.y) * size.y);
  float blades = noise(p * vec2(0.45, 0.16)) * 0.55 + noise(p * vec2(0.05, 0.035)) * 0.45;
  float depth = (top - uv.y) * 2.4;
  vec3 field = found
    ? mix(grass, vec3(0.13, 0.72, 0.55), smoothstep(0.35, 0.8, blades) * 0.55)
    : mix(marigold, ink, dots(p, 0.62 + blades * 0.75 + depth * 0.3, 4.2));
  c = mix(c, field, hill);

  return cutout(c, frontMap, p, found, 3.5);
}

void main() {
  vec2 p = gl_FragCoord.xy / ratio;
  vec2 from = p - lens;
  float d = length(from) / radius;
  bool inside = d < 1.0;
  vec2 at = p;
  if (inside) at = lens + from * mix(mix(0.78, 0.97, d * d * d), 1.0, grown);
  vec3 c = world(at, inside);
  if (inside && grown < 0.98) {
    float show = 1.0 - grown;
    // Curved glass: a darker rim and one soft reflection
    c *= 1.0 - smoothstep(0.82, 1.0, d) * 0.28 * show;
    vec2 shine = from / radius - vec2(-0.42, 0.5);
    c += (1.0 - smoothstep(0.05, 0.42, length(shine * vec2(0.8, 1.7)))) * 0.28 * show;
  } else if (!inside) {
    c *= 1.0 - (1.0 - smoothstep(1.0, 1.35, length(p - lens - vec2(8.0, -14.0)) / radius)) * 0.3 * (1.0 - grown);
  }
  c += (hash(floor(gl_FragCoord.xy) + 0.5) - 0.5) * 0.045;
  result = vec4(c, 1.0);
}
`
