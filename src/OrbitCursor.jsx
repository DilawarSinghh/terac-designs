import { useEffect, useRef } from 'react';
import { useReducedMotion } from './shared.jsx';

const controls = 'a[href], button:not(:disabled), summary';
const nativeTargets = 'input, select, textarea, [contenteditable], button:disabled';
const textTargets = 'h1, h2, h3, p';
const point = ({ x, y }) => 'translate3d(' + x + 'px,' + y + 'px,0)';

export default function OrbitCursor({ landing }) {
  const cursor = useRef();
  const reduced = useReducedMotion();

  useEffect(() => {
    if (reduced) return;
    const root = landing.current;
    const effect = cursor.current;
    const [dot, orbit] = effect.children;
    const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
    let position = null;
    let orbitPosition = null;
    let frame = 0;
    let lastTime = 0;

    function release() {
      delete effect.dataset.pressed;
    }

    function hide() {
      position = null;
      orbitPosition = null;
      cancelAnimationFrame(frame);
      frame = 0;
      lastTime = 0;
      root.classList.remove('orbit-cursor-enabled');
      delete effect.dataset.target;
      release();
    }

    function updateTarget(element) {
      if (!(element instanceof Element) || !root.contains(element) || element.closest(nativeTargets)) return false;
      const control = element.closest(controls);
      if (!control && element.closest(textTargets)) return false;
      effect.dataset.target = control ? 'control' : 'page';
      return true;
    }

    function settle(now) {
      const easing = 1 - Math.exp(-(now - lastTime) / 44);
      lastTime = now;
      orbitPosition.x += (position.x - orbitPosition.x) * easing;
      orbitPosition.y += (position.y - orbitPosition.y) * easing;
      const arrived = Math.hypot(position.x - orbitPosition.x, position.y - orbitPosition.y) < .3;
      orbit.style.transform = point(arrived ? position : orbitPosition);
      frame = arrived ? 0 : requestAnimationFrame(settle);
    }

    function follow(event) {
      if (!finePointer.matches || event.pointerType === 'touch' || event.buttons || !updateTarget(event.target)) {
        hide();
        return;
      }
      position = { x: event.clientX, y: event.clientY };
      dot.style.transform = point(position);
      if (!orbitPosition) {
        orbitPosition = { ...position };
        orbit.style.transform = point(orbitPosition);
      } else if (!frame) {
        lastTime = performance.now();
        frame = requestAnimationFrame(settle);
      }
      root.classList.add('orbit-cursor-enabled');
    }

    function press(event) {
      if (event.button === 0 && position) effect.dataset.pressed = 'true';
    }
    function syncTarget() {
      if (position && !updateTarget(document.elementFromPoint(position.x, position.y))) hide();
    }
    function onKey(event) { if (event.key === 'Tab') hide(); }

    root.addEventListener('pointermove', follow, { passive: true });
    root.addEventListener('pointerdown', press);
    root.addEventListener('pointerleave', hide);
    root.addEventListener('pointercancel', hide);
    addEventListener('pointerup', release);
    addEventListener('scroll', syncTarget, { passive: true, capture: true });
    addEventListener('resize', syncTarget);
    addEventListener('blur', hide);
    addEventListener('keydown', onKey);
    finePointer.addEventListener('change', hide);

    return () => {
      root.removeEventListener('pointermove', follow);
      root.removeEventListener('pointerdown', press);
      root.removeEventListener('pointerleave', hide);
      root.removeEventListener('pointercancel', hide);
      removeEventListener('pointerup', release);
      removeEventListener('scroll', syncTarget, true);
      removeEventListener('resize', syncTarget);
      removeEventListener('blur', hide);
      removeEventListener('keydown', onKey);
      finePointer.removeEventListener('change', hide);
      hide();
    };
  }, [landing, reduced]);

  return <div className="orbit-cursor" ref={cursor} aria-hidden="true">
    <span className="orbit-dot" />
    <span className="orbit-ring" />
  </div>;
}
