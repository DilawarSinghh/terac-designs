import { useEffect, useRef } from 'react';
import { useReducedMotion } from './shared.jsx';

const controls = 'a[href], button:not(:disabled), summary';
const nativeTargets = 'input, select, textarea, [contenteditable="true"], button:disabled';
const textTargets = 'h1, h2, h3, p';
const point = (x, y) => 'translate3d(' + x + 'px,' + y + 'px,0)';

export default function PrismCursor({ landing }) {
  const cursor = useRef();
  const reduced = useReducedMotion();

  useEffect(() => {
    if (reduced) return;
    const root = landing.current;
    const effect = cursor.current;
    const [tip, first, second, frame] = effect.children;
    const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
    let position = null;
    let trails = [];
    let animation = 0;
    let trackControlUntil = 0;

    function hide() {
      position = null;
      trails = [];
      cancelAnimationFrame(animation);
      animation = 0;
      trackControlUntil = 0;
      root.classList.remove('prism-cursor-enabled');
      delete effect.dataset.target;
    }

    function updateTarget(element) {
      if (!(element instanceof Element) || !root.contains(element) || element.closest(nativeTargets)) return false;
      const control = element.closest(controls);
      if (!control && element.closest(textTargets)) return false;
      if (control) {
        const bounds = control.getBoundingClientRect();
        frame.style.transform = point(bounds.left - 5, bounds.top - 5);
        frame.style.width = bounds.width + 10 + 'px';
        frame.style.height = bounds.height + 10 + 'px';
        effect.dataset.target = 'control';
      } else {
        delete effect.dataset.target;
      }
      return true;
    }

    function animateTrail() {
      animation = 0;
      if (!position) return;
      const tracking = effect.dataset.target === 'control' && performance.now() < trackControlUntil;
      if (tracking) {
        syncTarget();
        if (!position) return;
      }
      let target = position;
      let moving = false;
      for (const [index, element] of [first, second].entries()) {
        const trail = trails[index];
        trail.x += (target.x - trail.x) * .34;
        trail.y += (target.y - trail.y) * .34;
        if (Math.hypot(target.x - trail.x, target.y - trail.y) > .25) moving = true;
        element.style.transform = point(trail.x, trail.y);
        target = trail;
      }
      if (moving || tracking) animation = requestAnimationFrame(animateTrail);
    }

    function follow(event) {
      if (!finePointer.matches || event.pointerType === 'touch' || event.buttons || !updateTarget(event.target)) {
        hide();
        return;
      }
      position = { x: event.clientX, y: event.clientY };
      tip.style.transform = point(position.x, position.y);
      if (effect.dataset.target === 'control') trackControlUntil = performance.now() + 460;
      if (!trails.length) trails = [{ ...position }, { ...position }];
      if (!animation) animateTrail();
      root.classList.add('prism-cursor-enabled');
    }

    function syncTarget() {
      if (position && !updateTarget(document.elementFromPoint(position.x, position.y))) hide();
    }
    function onKey(event) { if (event.key === 'Tab') hide(); }

    root.addEventListener('pointermove', follow, { passive: true });
    root.addEventListener('pointerleave', hide);
    root.addEventListener('pointercancel', hide);
    addEventListener('scroll', syncTarget, { passive: true });
    addEventListener('resize', syncTarget);
    addEventListener('blur', hide);
    addEventListener('keydown', onKey);
    finePointer.addEventListener('change', hide);

    return () => {
      root.removeEventListener('pointermove', follow);
      root.removeEventListener('pointerleave', hide);
      root.removeEventListener('pointercancel', hide);
      removeEventListener('scroll', syncTarget);
      removeEventListener('resize', syncTarget);
      removeEventListener('blur', hide);
      removeEventListener('keydown', onKey);
      finePointer.removeEventListener('change', hide);
      hide();
    };
  }, [landing, reduced]);

  return <div className="prism-cursor" ref={cursor} aria-hidden="true">
    <span className="prism-tip" />
    <span className="prism-trail prism-trail-near" />
    <span className="prism-trail prism-trail-far" />
    <span className="prism-frame"><i /><i /><i /><i /></span>
  </div>;
}
