"use client";
import React, { useRef, useEffect } from "react";
import { useResizeAspect } from "../hooks/useResizeAspect";
import { useAnimationLoop } from "../hooks/useAnimationLoop";
import { PhysicsEngine } from "../lib/PhysicsEngine";
import { EmojiManager } from "../lib/EmojiManager";
import { AudioEngine } from "../lib/AudioEngine";
import { YEAR_END } from "../lib/constants";

interface DustParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
}

export const SimulationCanvas: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef(new PhysicsEngine());
  const emojiMgrRef = useRef(new EmojiManager());
  const audioEngineRef = useRef(new AudioEngine());
  const particlesRef = useRef<DustParticle[]>([]);

  // Resize canvas to 9:16 while preserving DPR
  const { width, height } = useResizeAspect();

  // Initialize on mount
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const engine = engineRef.current;
    const emojiMgr = emojiMgrRef.current;
    const audioEngine = audioEngineRef.current;

    canvas.width = width * window.devicePixelRatio;
    canvas.height = height * window.devicePixelRatio;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
    
    engine.initialize(width, height);
    emojiMgr.initialize();
    audioEngine.initialize();
    
    // collision callback
    engine.onCollision = (angle, year, cx, cy) => {
      audioEngine.playNote(angle, year);
      emojiMgr.nextEmoji();

      // Spawn dust
      for (let i = 0; i < 8; i++) {
        // bounce inward (opposite to collision angle)
        const inwardAngle = angle + Math.PI + (Math.random() - 0.5) * 1.5;
        const speed = Math.random() * 150 + 50;
        particlesRef.current.push({
          x: cx,
          y: cy,
          vx: Math.cos(inwardAngle) * speed,
          vy: Math.sin(inwardAngle) * speed,
          life: 1.0
        });
      }
    };
  }, [width, height]);

  const draw = (ctx: CanvasRenderingContext2D, engine: PhysicsEngine, emojiMgr: EmojiManager, particles: DustParticle[]) => {
    // clear
    ctx.clearRect(0, 0, ctx.canvas.width / window.devicePixelRatio, ctx.canvas.height / window.devicePixelRatio);
    // draw background black
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, ctx.canvas.width / window.devicePixelRatio, ctx.canvas.height / window.devicePixelRatio);
    
    const { cx, cy, radius } = engine.getCircle();
    if (radius <= 0) return;
    
    // Draw Year text at the top
    ctx.save();
    ctx.fillStyle = engine.year >= YEAR_END ? "#00f5ff" : "#fff";
    ctx.font = "bold 32px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "bottom";
    ctx.shadowColor = engine.year >= YEAR_END ? "#00f5ff" : "transparent";
    ctx.shadowBlur = engine.year >= YEAR_END ? 10 : 0;
    ctx.fillText(`Year: ${engine.year}`, cx, cy - radius - 20);
    ctx.restore();

    // draw glowing circle with gap if not destroyed
    if (!engine.hasEscaped) {
      const grad = ctx.createLinearGradient(cx - radius, cy, cx + radius, cy);
      grad.addColorStop(0, "#00f5ff");
      grad.addColorStop(1, "#ff00fa");
      ctx.save();
      ctx.globalCompositeOperation = "lighter"; // bloom effect
      ctx.lineWidth = 4;
      ctx.strokeStyle = grad;
      ctx.lineCap = "round";
      
      ctx.beginPath();
      // The hole is centered at engine.circleRotation. 
      // We draw from (rotation + holeSize/2) to (rotation - holeSize/2 + 2PI)
      const startAngle = engine.circleRotation + engine.holeSize / 2;
      const endAngle = engine.circleRotation - engine.holeSize / 2 + Math.PI * 2;
      
      ctx.arc(cx, cy, radius, startAngle, endAngle);
      ctx.stroke();
      ctx.restore();
    }
    
    // emoji setup
    ctx.font = `${engine.emojiRadius * 1.8}px serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.shadowColor = "transparent";
    ctx.shadowBlur = 0;

    // draw main emoji
    const { x, y } = engine.position;
    ctx.fillText(emojiMgr.currentEmoji, x, y);

    // draw dust particles
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    particles.forEach(p => {
      ctx.fillStyle = `rgba(0, 245, 255, ${p.life})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 4 * p.life, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();
  };

  // Animation loop
  useAnimationLoop((delta) => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const engine = engineRef.current;
    const emojiMgr = emojiMgrRef.current;
    const particles = particlesRef.current;
    
    // Update particles
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx * delta;
      p.y += p.vy * delta;
      p.life -= delta * 2; // half second lifetime
      if (p.life <= 0) particles.splice(i, 1);
    }

    engine.update(delta);
    draw(ctx, engine, emojiMgr, particles);
  });

  return <canvas ref={canvasRef} className="mx-auto block bg-black" />;
};
