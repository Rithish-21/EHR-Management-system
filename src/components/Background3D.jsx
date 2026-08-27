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

    // Precise ECG waveform math (scaled and proportioned for sleek aesthetics)
    const getEcgDisplacement = (phase) => {
      const p = ((phase % 1) + 1) % 1;

      // 1. Isoelectric baseline: 0..0.12
      if (p < 0.12) return 0;

      // 2. P wave (smooth dome arch): 0.12..0.22
      if (p >= 0.12 && p < 0.22) {
        const u = (p - 0.12) / 0.10;
        return Math.sin(u * Math.PI) * 0.30;
      }

      // 3. PR segment: 0.22..0.28
      if (p >= 0.22 && p < 0.28) return 0;

      // 4. Q dip: 0.28..0.32
      if (p >= 0.28 && p < 0.32) {
        const u = (p - 0.28) / 0.04;
        return -Math.sin(u * Math.PI) * 0.24;
      }

      // 5. R sharp spike up and down to S: 0.32..0.40
      if (p >= 0.32 && p < 0.40) {
        const u = (p - 0.32) / 0.08;
        if (u < 0.35) {
          return (u / 0.35) * 1.1;
        } else {
          const d = (u - 0.35) / 0.65;
          return 1.1 - d * 1.75; // reaches -0.65
        }
      }

      // 6. S wave recovery: 0.40..0.45
      if (p >= 0.40 && p < 0.45) {
        const u = (p - 0.40) / 0.05;
        return -0.65 * (1 - u);
      }

      // 7. ST segment: 0.45..0.50
      if (p >= 0.45 && p < 0.50) return 0;

      // 8. T wave (smooth prominent arch): 0.50..0.72
      if (p >= 0.50 && p < 0.72) {
        const u = (p - 0.50) / 0.22;
        return Math.sin(u * Math.PI) * 0.50;
      }

      // 9. Baseline rest: 0.72..1.0
      return 0;
    };

    // Compact, sleek multi-track parameters with reduced amplitude and refined opacities
    const tracks = [
      {
        id: 'top',
        yOffsetPercent: -0.14, // sleek upper tier
        zDepth: 250,
        amplitude: 38,        // reduced size
        wavelength: 440,
        speed: 0.0010,
        color: [139, 92, 246], // Purple / Indigo
        glowAlpha: 0.04,
        beamAlpha: 0.18,
        coreAlpha: 0.30,
        lineWidth: 1.0,
        hasTravelingLight: false
      },
      {
        id: 'main',
        yOffsetPercent: 0.0,  // center tier
        zDepth: 0,
        amplitude: 75,        // reduced size (compact & elegant)
        wavelength: 400,
        speed: 0.0016,
        color: [0, 240, 255], // Bright Neon Cyan
        glowAlpha: 0.08,
        beamAlpha: 0.38,
        coreAlpha: 0.65,
        lineWidth: 1.8,
        hasTravelingLight: true
      },
      {
        id: 'bottom',
        yOffsetPercent: 0.15, // sleek lower tier
        zDepth: 180,
        amplitude: 32,        // reduced size
        wavelength: 390,
        speed: 0.0013,
        color: [6, 182, 212], // Deep Teal / Cyan
        glowAlpha: 0.03,
        beamAlpha: 0.16,
        coreAlpha: 0.28,
        lineWidth: 0.9,
        hasTravelingLight: false
      }
    ];

    // Floating 3D stars & bokeh light points with subtle opacity
    const numStars = 45;
    const stars = [];
    for (let i = 0; i < numStars; i++) {
      stars.push({
        x: (Math.random() - 0.5) * 2000,
        y: (Math.random() - 0.5) * 1200,
        z: Math.random() * 800,
        size: Math.random() * 1.5 + 0.5,
        speedX: (Math.random() - 0.5) * 0.2,
        speedY: (Math.random() - 0.5) * 0.12,
        pulseOffset: Math.random() * Math.PI * 2,
        color: i % 3 === 0 ? [0, 240, 255] : i % 3 === 1 ? [165, 180, 252] : [56, 189, 248]
      });
    }

    let time = 0;

    const render = () => {
      time += 1;

      // ── Deep Navy Vignette Background ──
      const bgGrad = ctx.createRadialGradient(
        width * 0.5, height * 0.5, 80,
        width * 0.5, height * 0.5, Math.max(width, height) * 0.85
      );
      bgGrad.addColorStop(0, '#04132e');
      bgGrad.addColorStop(0.35, '#020b1c');
      bgGrad.addColorStop(0.7, '#010610');
      bgGrad.addColorStop(1, '#000207');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      // ── Subtle Central Glow Backlight ──
      const centerPulse = 1 + Math.sin(time * 0.02) * 0.08;
      const glowGrad = ctx.createRadialGradient(
        width * 0.5, height * 0.5, 0,
        width * 0.5, height * 0.5, width * 0.45 * centerPulse
      );
      glowGrad.addColorStop(0, 'rgba(0, 240, 255, 0.04)');
      glowGrad.addColorStop(0.35, 'rgba(99, 102, 241, 0.02)');
      glowGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = glowGrad;
      ctx.fillRect(0, 0, width, height);

      // ── Faint 3D Perspective Medical Grid ──
      ctx.lineWidth = 0.35;
      const gridSize = 45;
      const gridOffset = (time * 0.18) % gridSize;

      for (let y = 0; y < height; y += gridSize) {
        const distFromCenter = Math.abs(y - height * 0.5) / (height * 0.5);
        const alpha = Math.max(0.008, (1 - distFromCenter) * 0.035);
        ctx.strokeStyle = `rgba(56, 189, 248, ${alpha})`;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      for (let x = -gridSize; x < width + gridSize; x += gridSize) {
        const drawX = x - gridOffset;
        const distFromCenter = Math.abs(drawX - width * 0.5) / (width * 0.5);
        const alpha = Math.max(0.006, (1 - distFromCenter) * 0.028);
        ctx.strokeStyle = `rgba(0, 240, 255, ${alpha})`;
        ctx.beginPath();
        ctx.moveTo(drawX, 0);
        ctx.lineTo(drawX, height);
        ctx.stroke();
      }

      // ── 3D Camera Setup ──
      const cx = width / 2;
      const cy = height / 2;
      const fov = 750;

      // ── Render 3D Multi-Track ECG Waveforms ──
      for (const track of tracks) {
        const z = track.zDepth;
        const scale = fov / (fov + z);
        const trackBaseY = cy + (height * track.yOffsetPercent) * scale;
        const trackAmp = track.amplitude * scale;

        const points = [];
        const step = 3;
        const totalPoints = Math.ceil(width / step) + 12;

        const wavelength = track.wavelength * scale;
        const currentPhaseOffset = time * track.speed;

        for (let i = 0; i <= totalPoints; i++) {
          const x = (i - 6) * step;
          const phase = (x / wavelength) - currentPhaseOffset;
          const displacement = getEcgDisplacement(phase);
          const y = trackBaseY - displacement * trackAmp;
          points.push({ x, y });
        }

        const [r, g, b] = track.color;

        ctx.save();
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        // 1. Soft Volumetric Outer Glow
        ctx.lineWidth = track.lineWidth * 3.5;
        ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${track.glowAlpha})`;
        ctx.beginPath();
        for (let i = 0; i < points.length; i++) {
          if (i === 0) ctx.moveTo(points[i].x, points[i].y);
          else ctx.lineTo(points[i].x, points[i].y);
        }
        ctx.stroke();

        // 2. High-Vibrancy Neon Beam Stroke
        ctx.lineWidth = track.lineWidth * 1.5;
        ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${track.beamAlpha})`;
        ctx.stroke();

        // 3. Crisp Inner Core Line
        ctx.lineWidth = track.lineWidth;
        ctx.strokeStyle = track.id === 'main' 
          ? `rgba(255, 255, 255, ${track.coreAlpha})` 
          : `rgba(${r}, ${g}, ${b}, ${track.coreAlpha})`;
        ctx.stroke();
        ctx.restore();

        // ── Real-Time Traveling Electrical Spark (Hero Center Track) ──
        if (track.hasTravelingLight) {
          const pulseProgress = ((time * 0.0016) % 1);
          const pulseX = width * pulseProgress;
          const currentWavePhase = (pulseX / wavelength) - currentPhaseOffset;
          const pulseY = trackBaseY - getEcgDisplacement(currentWavePhase) * trackAmp;

          // Glowing Spark Corona
          const coronaGrad = ctx.createRadialGradient(pulseX, pulseY, 0, pulseX, pulseY, 20);
          coronaGrad.addColorStop(0, 'rgba(255, 255, 255, 0.85)');
          coronaGrad.addColorStop(0.25, 'rgba(0, 240, 255, 0.55)');
          coronaGrad.addColorStop(0.6, 'rgba(14, 165, 233, 0.2)');
          coronaGrad.addColorStop(1, 'rgba(0, 240, 255, 0)');
          ctx.fillStyle = coronaGrad;
          ctx.beginPath();
          ctx.arc(pulseX, pulseY, 20, 0, Math.PI * 2);
          ctx.fill();

          // Center White Core
          ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
          ctx.beginPath();
          ctx.arc(pulseX, pulseY, 2.5, 0, Math.PI * 2);
          ctx.fill();

          // Left and Right Node Beacons
          const leftNodeX = width * 0.04;
          const leftNodeY = trackBaseY;
          const rightNodeX = width * 0.96;
          const rightNodeY = trackBaseY;

          // Left Node Glow
          const leftGrad = ctx.createRadialGradient(leftNodeX, leftNodeY, 0, leftNodeX, leftNodeY, 12);
          leftGrad.addColorStop(0, 'rgba(255, 255, 255, 0.7)');
          leftGrad.addColorStop(0.4, 'rgba(0, 240, 255, 0.35)');
          leftGrad.addColorStop(1, 'rgba(0, 240, 255, 0)');
          ctx.fillStyle = leftGrad;
          ctx.beginPath();
          ctx.arc(leftNodeX, leftNodeY, 12, 0, Math.PI * 2);
          ctx.fill();

          // Right Node Glow
          const rightGrad = ctx.createRadialGradient(rightNodeX, rightNodeY, 0, rightNodeX, rightNodeY, 12);
          rightGrad.addColorStop(0, 'rgba(255, 255, 255, 0.7)');
          rightGrad.addColorStop(0.4, 'rgba(0, 240, 255, 0.35)');
          rightGrad.addColorStop(1, 'rgba(0, 240, 255, 0)');
          ctx.fillStyle = rightGrad;
          ctx.beginPath();
          ctx.arc(rightNodeX, rightNodeY, 12, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // ── Floating 3D Star & Bokeh Particles ──
      for (const star of stars) {
        star.x += star.speedX;
        star.y += star.speedY;

        if (star.x < -1000) star.x = 1000;
        if (star.x > 1000) star.x = -1000;
        if (star.y < -600) star.y = 600;
        if (star.y > 600) star.y = -600;

        const scale = fov / (fov + star.z);
        const px = cx + star.x * scale;
        const py = cy + star.y * scale;

        const pulse = 1 + Math.sin(time * 0.03 + star.pulseOffset) * 0.35;
        const alpha = Math.min(Math.max((scale - 0.2) * 0.22, 0.02), 0.35) * pulse;

        const [r, g, b] = star.color;

        ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha * 0.25})`;
        ctx.beginPath();
        ctx.arc(px, py, star.size * scale * 2 * pulse, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
        ctx.beginPath();
        ctx.arc(px, py, star.size * scale * pulse, 0, Math.PI * 2);
        ctx.fill();
      }

      // ── Vignette Overlay ──
      const vignette = ctx.createRadialGradient(cx, cy, height * 0.4, cx, cy, Math.max(width, height) * 0.75);
      vignette.addColorStop(0, 'rgba(0, 0, 0, 0)');
      vignette.addColorStop(0.75, 'rgba(1, 4, 12, 0.4)');
      vignette.addColorStop(1, 'rgba(0, 2, 6, 0.85)');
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
