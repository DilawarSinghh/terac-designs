import { useEffect, useRef } from 'react';
import { createShapes } from './particle-geometry.js';
import { useTheme } from './shared.jsx';

const shapes = createShapes(3700);

export default function ParticleFallback({ shape = 0 }) {
  const canvas = useRef();
  const { theme } = useTheme();
  useEffect(() => {
    const element = canvas.current;
    const points = shapes[shape] ?? shapes[0];
    const draw = () => {
      const { width, height } = element.getBoundingClientRect();
      if (!width || !height) return;
      const dpr = Math.min(devicePixelRatio, 1.5);
      element.width = width * dpr;
      element.height = height * dpr;
      const context = element.getContext('2d');
      if (!context) return;
      context.scale(dpr, dpr);
      const scale = Math.min(width, height) * .235;
      context.fillStyle = theme === 'dark' ? '#7772ff' : '#0a06f7';
      for (let i = 0; i < points.length; i += 3) {
        const x = points[i], y = points[i + 1], z = points[i + 2];
        const angle = shape === 0 ? -.49 : 0;
        const depth = -x * Math.sin(angle) + z * Math.cos(angle);
        const px = (x * Math.cos(angle) + z * Math.sin(angle)) * scale + width / 2;
        const py = -y * scale + height / 2;
        context.globalAlpha = shape === 0 ? Math.max(.07, Math.min(.86, .32 + z * .55 - x * .16)) : Math.max(.15, Math.min(.85, .43 + depth * .39));
        context.fillRect(px, py, depth > .3 ? 1.55 : 1, depth > .3 ? 1.55 : 1);
      }
    };
    const resize = new ResizeObserver(draw);
    resize.observe(element);
    return () => resize.disconnect();
  }, [shape, theme]);
  return <canvas className="particle-fallback" ref={canvas} aria-hidden="true" />;
}
