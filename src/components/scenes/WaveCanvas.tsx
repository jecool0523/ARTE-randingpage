import { useEffect, useRef } from 'react';

const VERTEX_SHADER = `
attribute vec2 a_position;
void main() {
  gl_Position = vec4(a_position, 0.0, 1.0);
}
`;

// 레퍼런스 EVER PURPLE /ine 의 WebGL 파동 셰이더를 ARTE용으로 옮긴 것 (무대 커튼 남색 #1c3270 팔레트)
const FRAGMENT_SHADER = `
precision highp float;
uniform float u_time;
uniform vec2 u_resolution;

const float PI = 3.1415926535897932384626433832795;

float random (in vec2 st) {
  return fract(sin(dot(st.xy, vec2(12.9898, 78.233))) * 43758.5453123);
}

float noise (in vec2 st) {
  vec2 i = floor(st);
  vec2 f = fract(st);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(random(i + vec2(0.0, 0.0)), random(i + vec2(1.0, 0.0)), u.x),
    mix(random(i + vec2(0.0, 1.0)), random(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float perlinNoise2D(vec2 st) {
  // 레퍼런스의 2옥타브 루프(frequency 0.40, amplitude 2.0, persistence 0.2)를
  // WebGL1(GLSL ES 1.00) 제약 때문에 언롤한 것
  float total = noise(st * 0.40) * 2.0;
  total += noise(st * 0.80) * 0.4;
  return total;
}

void main() {
  vec2 st = gl_FragCoord.xy / u_resolution.xy;
  float waveOffsetX = perlinNoise2D(vec2(u_time, st.y)) * 1.0;
  float waveOffsetY = perlinNoise2D(vec2(st.x, u_time)) * 1.0;
  st.x += waveOffsetX;
  st.y += waveOffsetY;
  float p = perlinNoise2D(st);

  // 레퍼런스 원본은 일부 시점에 전체가 검게 떨어지는 구간이 있어,
  // 무대 배경 커튼에서 뽑은 남색(#1c3270) 팔레트 안에서 물결이 항상 보이도록 위상을 재매핑했다.
  float wave = 0.5 + 0.5 * sin((p - 1.1) * 2.8);
  vec3 base = vec3(0.109804, 0.196078, 0.439216);
  vec3 light = vec3(0.340000, 0.470000, 0.800000);
  vec3 deep = vec3(0.035000, 0.066667, 0.180392);
  vec3 col = mix(base, light, smoothstep(0.6, 1.0, wave) * 0.9);
  col = mix(col, deep, smoothstep(0.4, 0.0, wave) * 0.9);
  gl_FragColor = vec4(col, 1.0);
}
`;

interface WaveCanvasProps {
  active?: boolean;
  className?: string;
}

/** 레퍼런스의 R3F Plane+ShaderMaterial 을 의존성 없는 WebGL 캔버스로 재구현 */
export const WaveCanvas = ({ active = true, className }: WaveCanvasProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const activeRef = useRef(active);
  const visibleRef = useRef(true);

  useEffect(() => {
    activeRef.current = active;
  }, [active]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const observer = new IntersectionObserver(
      (entries) => {
        visibleRef.current = entries[0]?.isIntersecting ?? true;
      },
      { rootMargin: '20% 0px 20% 0px' },
    );
    observer.observe(canvas);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' });
  if (!gl) {
    console.warn('[ARTE] WebGL 컨텍스트를 생성할 수 없어 파동 배경을 건너뜁니다.');
    return;
  }

    const compile = (type: number, source: string) => {
      const shader = gl.createShader(type);
      if (!shader) return null;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        console.warn('[ARTE] 파동 셰이더 컴파일 실패:', gl.getShaderInfoLog(shader));
        gl.deleteShader(shader);
        return null;
      }
      return shader;
    };

    const vs = compile(gl.VERTEX_SHADER, VERTEX_SHADER);
    const fs = compile(gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    const program = gl.createProgram();
    if (!vs || !fs || !program) {
      if (vs) gl.deleteShader(vs);
      if (fs) gl.deleteShader(fs);
      if (program) gl.deleteProgram(program);
      return;
    }
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.warn('[ARTE] 파동 셰이더 링크 실패:', gl.getProgramInfoLog(program));
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      return;
    }
    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const positionLoc = gl.getAttribLocation(program, 'a_position');
    gl.enableVertexAttribArray(positionLoc);
    gl.vertexAttribPointer(positionLoc, 2, gl.FLOAT, false, 0, 0);

    const timeLoc = gl.getUniformLocation(program, 'u_time');
    const resolutionLoc = gl.getUniformLocation(program, 'u_resolution');

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const width = Math.max(1, Math.floor(canvas.clientWidth * dpr));
      const height = Math.max(1, Math.floor(canvas.clientHeight * dpr));
      if (canvas.clientWidth === 0 || canvas.clientHeight === 0) return;
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      gl.viewport(0, 0, canvas.width, canvas.height);
    };

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);
    resize();

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;
    let elapsed = 0;
    let last = performance.now();

    const draw = () => {
      gl.uniform1f(timeLoc, elapsed);
      gl.uniform2f(resolutionLoc, canvas.width, canvas.height);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };

    if (reducedMotion) {
      draw();
    } else {
      draw();
      const loop = (now: number) => {
        const dt = Math.min(0.1, (now - last) / 1000);
        last = now;
        if (activeRef.current && visibleRef.current) {
          elapsed += dt * 0.15; // 레퍼런스: 0.15 * clock.elapsedTime
          draw();
        }
        rafId = requestAnimationFrame(loop);
      };
      rafId = requestAnimationFrame(loop);
    }

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, []);

  return <canvas ref={canvasRef} className={className} aria-hidden="true" />;
};
