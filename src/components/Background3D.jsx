import React, { useEffect, useRef } from 'react';

export default function Background3D() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animationFrameId;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    // Aurora blobs – large soft gradients that drift across the background
    const auroraBlobs = [
      { x: 0.2, y: 0.3, radius: 0.35, color: [6, 182, 212], speed: 0.0003, phase: 0 },
      { x: 0.7, y: 0.6, radius: 0.4, color: [99, 102, 241], speed: 0.00025, phase: 2 },
      { x: 0.5, y: 0.15, radius: 0.3, color: [16, 185, 129], speed: 0.00035, phase: 4 },
      { x: 0.85, y: 0.25, radius: 0.25, color: [139, 92, 246], speed: 0.0002, phase: 1.5 },
    ];

    // 3D particle network
    const numParticles = 80;
    const particles = [];

    for (let i = 0; i < numParticles; i++) {
      const colorSet = [
        [6, 182, 212],    // cyan
        [99, 102, 241],   // indigo
        [16, 185, 129],   // emerald
        [139, 92, 246],   // purple
        [59, 130, 246],   // blue
      ];
      const color = colorSet[i % colorSet.length];
      particles.push({
        x: (Math.random() - 0.5) * width * 1.6,
        y: (Math.random() - 0.5) * height * 1.6,
        z: Math.random() * width,
        radius: Math.random() * 2 + 1,
        vx: (Math.random() - 0.5) * 0.3,
        vy: (Math.random() - 0.5) * 0.3,
        vz: (Math.random() - 0.5) * 0.4,
        color,
        pulseOffset: Math.random() * Math.PI * 2,
      });
    }

    // Floating orbs – larger glowing spheres
    const orbs = [];
    for (let i = 0; i < 5; i++) {
      orbs.push({
        x: Math.random() * width,
        y: Math.random() * height,
        baseRadius: 30 + Math.random() * 50,
        vx: (Math.random() - 0.5) * 0.25,
        vy: (Math.random() - 0.5) * 0.25,
        color: [[6, 182, 212], [99, 102, 241], [16, 185, 129], [139, 92, 246], [59, 130, 246]][i],
        pulseSpeed: 0.008 + Math.random() * 0.006,
        phase: Math.random() * Math.PI * 2,
      });
    }

    let time = 0;

    const render = () => {
      time += 1;

      // ── Deep gradient background ──
      const bgGrad = ctx.createLinearGradient(0, 0, width * 0.3, height);
      bgGrad.addColorStop(0, '#030712');
      bgGrad.addColorStop(0.4, '#0a0f1e');
      bgGrad.addColorStop(0.7, '#0c1029');
      bgGrad.addColorStop(1, '#060a15');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      // ── Aurora blobs ──
      for (const blob of auroraBlobs) {
        const bx = (blob.x + Math.sin(time * blob.speed + blob.phase) * 0.08) * width;
        const by = (blob.y + Math.cos(time * blob.speed * 0.7 + blob.phase) * 0.06) * height;
        const br = blob.radius * Math.min(width, height);
        const pulse = 1 + Math.sin(time * 0.005 + blob.phase) * 0.15;

        const grad = ctx.createRadialGradient(bx, by, 0, bx, by, br * pulse);
        const [r, g, b] = blob.color;
        grad.addColorStop(0, `rgba(${r}, ${g}, ${b}, 0.08)`);
        grad.addColorStop(0.5, `rgba(${r}, ${g}, ${b}, 0.03)`);
        grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);

        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, width, height);
      }

      // ── Subtle grid ──
      ctx.lineWidth = 0.3;
      ctx.strokeStyle = 'rgba(99, 102, 241, 0.03)';
      const gridSize = 60;
      for (let x = 0; x < width; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = 0; y < height; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      // ── Floating glow orbs ──
      for (const orb of orbs) {
        orb.x += orb.vx;
        orb.y += orb.vy;

        // Bounce off edges softly
        if (orb.x < -100) orb.vx = Math.abs(orb.vx);
        if (orb.x > width + 100) orb.vx = -Math.abs(orb.vx);
        if (orb.y < -100) orb.vy = Math.abs(orb.vy);
        if (orb.y > height + 100) orb.vy = -Math.abs(orb.vy);

        const pulse = 1 + Math.sin(time * orb.pulseSpeed + orb.phase) * 0.3;
        const r = orb.baseRadius * pulse;
        const [cr, cg, cb] = orb.color;

        // Outer glow
        const outerGrad = ctx.createRadialGradient(orb.x, orb.y, 0, orb.x, orb.y, r * 3);
        outerGrad.addColorStop(0, `rgba(${cr}, ${cg}, ${cb}, 0.06)`);
        outerGrad.addColorStop(0.5, `rgba(${cr}, ${cg}, ${cb}, 0.02)`);
        outerGrad.addColorStop(1, `rgba(${cr}, ${cg}, ${cb}, 0)`);
        ctx.fillStyle = outerGrad;
        ctx.beginPath();
        ctx.arc(orb.x, orb.y, r * 3, 0, Math.PI * 2);
        ctx.fill();

        // Inner core
        const innerGrad = ctx.createRadialGradient(orb.x, orb.y, 0, orb.x, orb.y, r);
        innerGrad.addColorStop(0, `rgba(${cr}, ${cg}, ${cb}, 0.15)`);
        innerGrad.addColorStop(0.6, `rgba(${cr}, ${cg}, ${cb}, 0.05)`);
        innerGrad.addColorStop(1, `rgba(${cr}, ${cg}, ${cb}, 0)`);
        ctx.fillStyle = innerGrad;
        ctx.beginPath();
        ctx.arc(orb.x, orb.y, r, 0, Math.PI * 2);
        ctx.fill();
      }

      // ── 3D Particle Network ──
      const cx = width / 2;
      const cy = height / 2;
      const focalLength = width * 0.8;
      const rotAngle = time * 0.002;
      const cosA = Math.cos(rotAngle);
      const sinA = Math.sin(rotAngle);

      const projected = [];

      for (const p of particles) {
        // Organic floating motion
        p.x += p.vx + Math.sin(time * 0.003 + p.pulseOffset) * 0.08;
        p.y += p.vy + Math.cos(time * 0.004 + p.pulseOffset) * 0.08;
        p.z += p.vz;

        // Wrap boundaries
        if (p.x < -width) p.x = width;
        if (p.x > width) p.x = -width;
        if (p.y < -height) p.y = height;
        if (p.y > height) p.y = -height;
        if (p.z < 0) p.z = width;
        if (p.z > width) p.z = 0;

        // Y-axis rotation
        const rx = p.x * cosA - p.z * sinA;
        const rz = p.x * sinA + p.z * cosA + focalLength;

        const scale = focalLength / Math.max(rz, 1);
        const px = cx + rx * scale;
        const py = cy + p.y * scale;

        projected.push({ x: px, y: py, scale, color: p.color, radius: p.radius });

        // Pulsing particle size
        const pulse = 1 + Math.sin(time * 0.04 + p.pulseOffset) * 0.3;
        const size = Math.max(p.radius * scale * 0.7 * pulse, 0.3);
        const alpha = Math.min(Math.max((scale - 0.2) * 1.0, 0.05), 0.7);

        const [cr, cg, cb] = p.color;

        // Glow halo
        ctx.globalAlpha = alpha * 0.3;
        ctx.beginPath();
        ctx.arc(px, py, size * 4, 0, Math.PI * 2);
        const haloGrad = ctx.createRadialGradient(px, py, 0, px, py, size * 4);
        haloGrad.addColorStop(0, `rgba(${cr}, ${cg}, ${cb}, 0.3)`);
        haloGrad.addColorStop(1, `rgba(${cr}, ${cg}, ${cb}, 0)`);
        ctx.fillStyle = haloGrad;
        ctx.fill();

        // Bright core
        ctx.globalAlpha = alpha;
        ctx.beginPath();
        ctx.arc(px, py, size, 0, Math.PI * 2);
        ctx.fillStyle = `rgb(${cr}, ${cg}, ${cb})`;
        ctx.fill();
      }

      // Connection lines
      ctx.lineWidth = 0.6;
      for (let i = 0; i < projected.length; i++) {
        for (let j = i + 1; j < projected.length; j++) {
          const p1 = projected[i];
          const p2 = projected[j];
          const dx = p1.x - p2.x;
          const dy = p1.y - p2.y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < 130) {
            const lineAlpha = (1 - dist / 130) * 0.12;
            const [r, g, b] = p1.color;
            ctx.globalAlpha = lineAlpha;
            ctx.strokeStyle = `rgb(${r}, ${g}, ${b})`;
            ctx.beginPath();
            ctx.moveTo(p1.x, p1.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.stroke();
          }
        }
      }

      ctx.globalAlpha = 1.0;

      // ── Vignette overlay for depth ──
      const vignette = ctx.createRadialGradient(cx, cy, height * 0.3, cx, cy, Math.max(width, height) * 0.75);
      vignette.addColorStop(0, 'rgba(0, 0, 0, 0)');
      vignette.addColorStop(1, 'rgba(3, 7, 18, 0.5)');
      ctx.fillStyle = vignette;
      ctx.fillRect(0, 0, width, height);

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <canvas 
      ref={canvasRef} 
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100vw',
        height: '100vh',
        zIndex: 0,
        pointerEvents: 'none'
      }}
    />
  );
}
