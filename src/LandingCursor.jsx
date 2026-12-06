import { useEffect, useRef } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { useReducedMotion } from './shared.jsx';

export default function LandingCursor({ landing }) {
  const cursor = useRef();
  const reduced = useReducedMotion();

  useEffect(() => {
    if (reduced) return;
    const root = landing.current;
    const indicator = cursor.current;
    const fine = matchMedia('(hover: hover) and (pointer: fine)');
    let target = null;
    let position = null;
    let frame = 0;

    function clear() {
      target = null;
      position = null;
      cancelAnimationFrame(frame);
      frame = 0;
      root.classList.remove('landing-cursor-on');
      delete indicator.dataset.kind;
    }

    function draw() {
      frame = 0;
      if (!target) return;
      const distance = Math.hypot(target.x - position.x, target.y - position.y);
      if (distance < .35) {
        position = { ...target };
      } else {
        position.x += (target.x - position.x) * .38;
        position.y += (target.y - position.y) * .38;
        frame = requestAnimationFrame(draw);
      }
      indicator.style.transform = 'translate3d(' + position.x + 'px,' + position.y + 'px,0)';
    }

    function classify(element) {
      if (!(element instanceof Element) || !root.contains(element)) return null;
      if (element.closest('input, textarea, select, [contenteditable="true"]')) return null;
      if (element.closest('a[href]')) return 'link';
      if (element.closest('button, summary')) return 'control';
      if (element.closest('p, h1, h2, h3')) return null;
      return 'default';
    }

    function move(event) {
      if (!fine.matches || event.pointerType === 'touch' || event.buttons) {
        clear();
        return;
      }
      const kind = classify(event.target);
      if (!kind) {
        clear();
        return;
      }
      target = { x: event.clientX, y: event.clientY };
      indicator.dataset.kind = kind;
      if (!position) {
        position = { ...target };
        draw();
        root.classList.add('landing-cursor-on');
      } else if (!frame) {
        frame = requestAnimationFrame(draw);
      }
    }

    function updateOnScroll() {
      if (!target) return;
      const kind = classify(document.elementFromPoint(target.x, target.y));
      if (kind) indicator.dataset.kind = kind;
      else clear();
    }

    root.addEventListener('pointermove', move, { passive: true });
    root.addEventListener('pointerleave', clear);
    addEventListener('blur', clear);
    addEventListener('scroll', updateOnScroll, { passive: true });
    fine.addEventListener('change', clear);
    return () => {
      root.removeEventListener('pointermove', move);
      root.removeEventListener('pointerleave', clear);
      removeEventListener('blur', clear);
      removeEventListener('scroll', updateOnScroll);
      fine.removeEventListener('change', clear);
      clear();
    };
  }, [landing, reduced]);

  return <div ref={cursor} className="landing-cursor" aria-hidden="true">
    <span><ArrowUpRight size={13} /></span>
  </div>;
}
