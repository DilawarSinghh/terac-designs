import { Component, useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { useTheme } from './shared.jsx';
import { createShapes } from './particle-geometry.js';

const vertexShader = [
  'varying float depth;',
  'uniform float pointSize;',
  'uniform float portrait;',
  'void main() {',
  '  vec4 mv = modelViewMatrix * vec4(position, 1.0);',
  '  float portraitLight = clamp(0.40 + 0.70 * position.z - 0.23 * position.x, 0.06, 1.0);',
  '  depth = mix(clamp((mv.z + 8.0) * 0.3, 0.15, 1.0), portraitLight, portrait);',
  '  gl_PointSize = pointSize * (7.0 / -mv.z);',
  '  gl_Position = projectionMatrix * mv;',
  '}',
].join('\n');
const fragmentShader = [
  'varying float depth;',
  'uniform float glow;',
  'void main() {',
  '  float radius = distance(gl_PointCoord, vec2(0.5));',
  '  float crisp = 1.0 - smoothstep(0.23, 0.50, radius);',
  '  float halo = 1.0 - smoothstep(0.02, 0.50, radius);',
  '  vec3 daylight = vec3(0.039, 0.024, 0.969);',
  '  vec3 midnight = vec3(0.42, 0.49, 1.0);',
  '  vec3 color = mix(daylight, midnight, glow * depth);',
  '  gl_FragColor = vec4(color, depth * (crisp * 0.78 + halo * glow * 0.22));',
  '}',
].join('\n');

class SceneBoundary extends Component {
  constructor(props) { super(props); this.state = { failed: false }; }
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? null : this.props.children; }
}

function Points({ count, progress, dark, onReady, pointer }) {
  const points = useRef();
  const geometry = useRef();
  const shapes = useMemo(() => createShapes(count), [count]);
  const position = useMemo(() => shapes[0].slice(), [shapes]);
  const uniforms = useMemo(() => ({ pointSize: { value: count < 4000 ? 2.4 : 2.2 }, glow: { value: 0 }, portrait: { value: 1 } }), [count]);
  useEffect(() => { onReady(); }, [onReady]);
  useFrame(({ clock }, delta) => {
    const { from: start, to: end, mix } = progress.current;
    const easing = 1 - Math.exp(-delta * 8);
    const first = shapes[start], second = shapes[end];
    for (let i = 0; i < position.length; i++) {
      const value = first[i] + (second[i] - first[i]) * mix;
      position[i] += (value - position[i]) * easing;
    }
    geometry.current.attributes.position.needsUpdate = true;
    const portrait = start === 0 ? 1 - mix : end === 0 ? mix : 0;
    const globe = start === 2 ? 1 - mix : end === 2 ? mix : 0;
    const turn = (Math.sin(clock.elapsedTime * .43) * 1.55) * globe +
      (pointer.current.x * .38 - .51 * portrait - .15 * (1 - portrait)) * (1 - globe);
    points.current.rotation.y += (turn - points.current.rotation.y) * easing * .65;
    points.current.rotation.x += ((-pointer.current.y * .22 + .08) - points.current.rotation.x) * easing;
    points.current.position.y = Math.sin(clock.elapsedTime * 1.1) * .045;
    uniforms.portrait.value += (portrait - uniforms.portrait.value) * easing;
    uniforms.glow.value += ((dark ? 1 : 0) - uniforms.glow.value) * easing;
  });
  return <points ref={points} frustumCulled={false}>
    <bufferGeometry ref={geometry}><bufferAttribute attach="attributes-position" args={[position, 3]} /></bufferGeometry>
    <shaderMaterial uniforms={uniforms} vertexShader={vertexShader} fragmentShader={fragmentShader} transparent depthWrite={false} />
  </points>;
}

export default function ParticleScene({ progress, onReady, pointer, compact, active }) {
  const { theme } = useTheme();
  return <SceneBoundary><Canvas frameloop={active ? 'always' : 'never'} camera={{ position: [0, 0, 6.5], fov: 42 }} dpr={[1, 1.35]} gl={{ alpha: true, antialias: false }}
    fallback={null} style={{ pointerEvents: 'none' }}>
    <Points count={compact ? 3100 : 10500} progress={progress} dark={theme === 'dark'} onReady={onReady} pointer={pointer} />
  </Canvas></SceneBoundary>;
}
