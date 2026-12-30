"use client";

import { useEffect, useRef, useState } from "react";

/** How long the curtains take to draw apart. */
export const CURTAIN_MS = 3000;

const vertex = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";

/**
 * Two silk curtains and a swagged valance, drawn in CSS pixels from the top left.
 * Pleats belong to the cloth, not the screen: as a curtain is drawn aside the
 * same pleats crowd into less width, and the height it is pulled at leads.
 */
const fragment = `
precision highp float;
uniform vec2 uSize;
uniform float uRatio, uTime, uOpen, uWoven;
uniform vec3 uCloth, uGold;
const float TAU = 6.2831853;

float ease(float t) { t = clamp(t, 0., 1.); return t * t * t * (t * (t * 6. - 15.) + 10.); }
float grain(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }

/* Where the leading edge hangs at this height, measured from the outer side. */
float edge(float y, float half_) {
  float away = y / uSize.y - .62;
  /* Hung from the rail, so the top follows last; the foot swings after the hand. */
  float late = away < 0. ? .46 * pow(-away / .62, 1.5) : .2 * pow(away / .38, 1.8);
  float pull = ease(uOpen * 1.46 - late);
  float sway = sin(uTime * .7 + y * .006) * 2.5 * (1. - uOpen);
  return half_ * (1. - pull * 1.03) + sway * step(.001, uOpen);
}

float pleat(float u, float y, float count, float side) {
  float p = u * count * TAU + .55 * sin(u * 11. + side * 2.) + .32 * sin(y * .0045 + u * 17. + side) + .22 * sin(uTime * .55 + u * 8. + y * .003);
  return sin(p) * .78 + .22 * sin(p * 2. + 1.1 + sin(u * 23.));
}

/* A small woven bud inside a diamond. */
float bud(vec2 p) {
  float d = abs(p.x) * 1.35 + abs(p.y);
  float ring = smoothstep(1.6, .4, abs(d - 15.));
  float heart = smoothstep(7.5, 6., d);
  float tips = smoothstep(2.6, 1.6, length(vec2(abs(p.x), abs(p.y) - 20.))) + smoothstep(2.6, 1.6, length(vec2(abs(p.x) - 15.5, p.y)));
  return clamp(ring + heart + tips, 0., 1.);
}

vec3 lit(vec3 base, vec3 n, float depth, vec3 light, float gloss) {
  float diffuse = max(dot(n, light), 0.);
  float shine = pow(max(dot(n, normalize(light + vec3(0., 0., 1.))), 0.), 26.);
  float sheen = pow(1. - n.z, 2.);
  vec3 c = base * (.2 + 1.34 * diffuse) * mix(.34, 1., smoothstep(-1.1, .6, depth));
  return c + mix(base, vec3(1., .93, .8), .45) * (shine * gloss + sheen * .1);
}

void main() {
  vec2 at = vec2(gl_FragCoord.x, uSize.y * uRatio - gl_FragCoord.y) / uRatio;
  float half_ = uSize.x * .5;
  float side = at.x < half_ ? -1. : 1.;
  float s = half_ - abs(at.x - half_);
  float y = at.y;
  vec3 light = normalize(vec3((half_ - at.x) / uSize.x * .8 - .22, .5, .8));
  float e = edge(y, half_);
  /* Light spilling past the edge casts the curtain's shadow on the page. */
  vec4 result = vec4(0., 0., 0., .5 * exp(-max(s - e, 0.) / 34.) * (1. - smoothstep(.75, 1., uOpen)));
  float lean = (edge(y + 1., half_) - edge(y - 1., half_)) * .5;
  float cover = clamp((e - s) * uRatio / sqrt(1. + lean * lean) + .5, 0., 1.);
  if (uOpen <= 0.) cover = 1.;

  if (cover > 0. && e > 0.) {
    float u = min(s / e, 1.);
    float count = max(4., floor(half_ / 52.));
    float squeeze = e / half_;
    /* Pleats finer than a few pixels blur into plain cloth instead of shimmering. */
    float clear_ = smoothstep(2.5, 11., e / count);
    float h = pleat(u, y, count, side) * clear_;
    float dx = (pleat((s + .5) / e, y, count, side) - pleat((s - .5) / e, y, count, side)) * -side;
    float dy = (pleat(u, y + 2., count, side) - pleat(u, y - 2., count, side)) * .25;
    float deep = half_ / count * mix(.30, .16, squeeze);
    vec3 n = normalize(vec3(vec2(-dx, dy) * deep * clear_, 1.));
    float cloth = u * half_;
    float hem = half_ - cloth;

    /* Quiet cloth behind the writing, until it is drawn aside. */
    vec2 mid = (at - uSize * vec2(.5, .52)) / vec2(min(half_ * 1.05, 460.), uSize.y * .43);
    float quiet = exp(-pow(dot(mid, mid), 1.6) * .9) * (1. - smoothstep(0., .22, uOpen));

    vec3 base = uCloth;
    vec2 cell = vec2(cloth, y);
    float row = floor(cell.y / 74.);
    vec2 local = vec2(mod(cell.x + mod(row, 2.) * 42., 84.) - 42., mod(cell.y, 74.) - 37.);
    base = mix(base, uGold, bud(local) * uWoven * step(62., hem) * (1. - quiet * .8));

    /* Gold braid down the leading edge and along the foot. */
    float foot = uSize.y - y;
    float along = hem < foot - 18. ? y : cloth;
    float in_ = min(hem, max(foot - 18., 0.));
    float braid = smoothstep(9., 10., in_) * smoothstep(41., 40., in_);
    float lines = smoothstep(1.4, .6, abs(in_ - 5.)) + smoothstep(1.4, .6, abs(in_ - 46.));
    float wave = abs(mod(along, 24.) - 12.) * 1.1;
    float lace = smoothstep(1.7, .7, abs(abs(in_ - 25.) - wave)) + smoothstep(3.6, 2.6, length(vec2(mod(along + 12., 24.) - 12., in_ - 25.)));
    vec3 gold = uGold * mix(.5, 1.12, clamp(lace, 0., 1.));
    base = mix(base, gold, clamp(braid + lines, 0., 1.) * (1. - quiet * .9));
    /* Fringe under the foot. */
    float thread = .62 + .38 * sin(cloth * 1.9);
    float fringe = step(foot, 18.);
    base = mix(base, uGold * thread, fringe);

    vec3 c = lit(base, n, h, light, mix(.2, .34, clamp(braid + fringe, 0., 1.)));
    c *= mix(1.06, .66, smoothstep(.1, 1., y / uSize.y));
    c *= 1. - .3 * smoothstep(60., 0., s);
    /* The overlap where the curtains meet, then light spilling round the edge. */
    c *= 1. - .5 * smoothstep(9., 0., e - s) * (1. - smoothstep(0., .25, uOpen));
    c += vec3(1., .82, .52) * .3 * exp(-(e - s) / 46.) * smoothstep(0., .2, uOpen) * (1. - uOpen);
    c *= 1. - .52 * quiet;
    c += (grain(floor(at * 1.5)) - .5) * .018;
    result = mix(result, vec4(clamp(c, 0., 1.), 1.), cover);
  }

  /* The valance: an odd number of swags, so one hangs over the middle. */
  float swags = max(3., floor(uSize.x / 260. * .5) * 2. + 1.);
  float wide = uSize.x / swags;
  float drop = clamp(uSize.y * .15, 74., 140.);
  float vy = y + (drop * 1.5 + 40.) * ease((uOpen - .3) / .7);
  float lx = fract(at.x / wide) * 2. - 1.;
  float hang = drop * (.36 + .64 * cos(lx * 1.5707963)) + 10.;
  float slant = drop * .64 * 1.5707963 * sin(lx * 1.5707963) * 2. / wide;
  float over = clamp((hang - vy) * uRatio / sqrt(1. + slant * slant) + .5, 0., 1.);
  float under = .55 * exp(-max(vy - hang, 0.) / 20.);
  result = vec4(result.rgb * (1. - under), max(result.a, under * .6 * (1. - uOpen)));
  if (over > 0.) {
    float v = (vy - 10.) / (hang - 10.);
    float p = pow(max(v, 0.), 1.15) * TAU * 3.6 + lx * lx * 1.2;
    float h = sin(p);
    float slope = cos(p) * TAU * 3.6 / hang * 6.;
    vec3 n = normalize(vec3(lx * .35 - sign(lx) * slope * .25 * abs(lx), slope, 1.));
    float trim = hang - vy;
    vec3 base = mix(uCloth * 1.05, uGold * (.6 + .4 * sin(at.x * 1.9)), step(trim, 13.));
    base = mix(base, uGold * 1.1, step(abs(trim - 15.), 1.6));
    vec3 c = lit(base, n, h, light, .24);
    if (vy < 10.) c = uGold * mix(1.15, .5, abs(vy - 4.) / 6.);
    result = mix(result, vec4(clamp(c, 0., 1.), 1.), over);
  }

  /* A tassel where two swags meet. */
  float join = abs(at.x - floor(at.x / wide + .5) * wide);
  float ty = vy - 14.;
  if (at.x > wide * .5 && at.x < uSize.x - wide * .5) {
    float knot = length(vec2(join, ty - drop * .36));
    float skirt = 4. + (ty - drop * .36) * .11;
    float tail = step(drop * .36, ty) * step(ty, drop * .36 + 40.) * step(join, skirt);
    if (knot < 8. || tail > .5) {
      float round_ = sqrt(max(0., 1. - pow(join / (knot < 8. ? 8. : skirt), 2.)));
      float strands = knot < 8. ? 1. : .8 + .2 * sin(join * 3.2);
      result = vec4(uGold * (.35 + .8 * round_) * strands, 1.);
    }
  }
  gl_FragColor = clamp(result, 0., 1.);
}`;

function build(gl: WebGLRenderingContext): WebGLProgram | null {
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (gl.getProgramParameter(program, gl.LINK_STATUS)) return program;
  if (process.env.NODE_ENV !== "production") console.warn(gl.getAttachedShaders(program)?.map((s) => gl.getShaderInfoLog(s)).join("\n"));
  return null;
}

/** A computed colour, such as "rgb(125, 95, 47)", as three numbers from 0 to 1. */
const channels = (color: string) => (color.match(/[\d.]+/g) ?? ["0", "0", "0"]).slice(0, 3).map((v) => Number(v) / 255) as [number, number, number];

interface CurtainProps {
  /** Turns true once, and the curtains draw apart. */
  open: boolean;
  /** Hold the cloth still. */
  still: boolean;
  /** Gold buds woven into the silk. */
  woven: boolean;
}

/** Fills its nearest positioned parent. Plain CSS panels stand in until, or unless, WebGL is ready. */
export function Curtain({ open, still, woven }: CurtainProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const openedAt = useRef<number | null>(null);
  const [drawn, setDrawn] = useState(false);

  useEffect(() => {
    if (open) openedAt.current ??= performance.now();
  }, [open]);

  useEffect(() => {
    const el = canvas.current;
    const gl = el?.getContext("webgl", { antialias: false, premultipliedAlpha: true });
    const program = gl && build(gl);
    if (!el || !gl || !program) return;
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const corner = gl.getAttribLocation(program, "p");
    gl.enableVertexAttribArray(corner);
    gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
    const at = (name: string) => gl.getUniformLocation(program, name);
    const [size, ratio, time, opening] = [at("uSize"), at("uRatio"), at("uTime"), at("uOpen")];
    const style = getComputedStyle(el);
    gl.uniform3fv(at("uCloth"), channels(style.color));
    gl.uniform3fv(at("uGold"), channels(style.outlineColor));
    gl.uniform1f(at("uWoven"), woven ? 0.55 : 0);

    let stale = true;
    const resize = () => {
      const scale = Math.min(devicePixelRatio, 2);
      el.width = Math.round(el.clientWidth * scale);
      el.height = Math.round(el.clientHeight * scale);
      gl.viewport(0, 0, el.width, el.height);
      gl.uniform2f(size, el.width / scale, el.height / scale);
      gl.uniform1f(ratio, scale);
      stale = true;
    };
    const watch = new ResizeObserver(resize);
    watch.observe(el);
    resize();

    let frame = 0;
    let last = 0;
    const draw = (now: number) => {
      frame = requestAnimationFrame(draw);
      const moving = openedAt.current !== null && !still;
      // Swaying needs only half the frames; opening gets them all.
      if (!stale && (still || (!moving && now - last < 30))) return;
      last = now;
      stale = false;
      gl.uniform1f(time, still ? 0 : now / 1000);
      gl.uniform1f(opening, moving ? Math.min(1, Math.max(0, now - openedAt.current!) / CURTAIN_MS) : 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    frame = requestAnimationFrame((now) => {
      draw(now);
      setDrawn(true);
    });
    const lost = () => {
      cancelAnimationFrame(frame);
      setDrawn(false);
    };
    el.addEventListener("webglcontextlost", lost);
    return () => {
      cancelAnimationFrame(frame);
      watch.disconnect();
      el.removeEventListener("webglcontextlost", lost);
      gl.deleteProgram(program);
    };
  }, [still, woven]);

  return (
    <div aria-hidden="true" className="absolute inset-0 overflow-hidden">
      {!drawn &&
        (["left", "right"] as const).map((side) => (
          <div
            key={side}
            className={`curtain-panel absolute inset-y-0 w-[50.2%] ${side === "left" ? "left-0 origin-left" : "right-0 origin-right"}`}
            style={{ transform: open && !still ? "scaleX(0)" : undefined }}
          />
        ))}
      <canvas ref={canvas} className={`absolute inset-0 size-full text-[var(--color-bronze)] [outline-color:var(--color-gold)] ${drawn ? "" : "opacity-0"}`} />
    </div>
  );
}
