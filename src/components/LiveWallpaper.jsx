import React, { useEffect, useRef } from 'react';

export default function LiveWallpaper({ activeTheme, isBreakMode }) {
  const canvasRef = useRef(null);
  const mouseRef = useRef({ x: null, y: null, radius: 150 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    let animationFrameId;
    let particles = [];

    // Fit canvas to window
    const handleResize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    handleResize();
    window.addEventListener('resize', handleResize);

    // Track mouse
    const handleMouseMove = (e) => {
      mouseRef.current.x = e.clientX;
      mouseRef.current.y = e.clientY;
    };
    const handleMouseLeave = () => {
      mouseRef.current.x = null;
      mouseRef.current.y = null;
    };
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseleave', handleMouseLeave);

    // Particle Class
    class Particle {
      constructor() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.radius = Math.random() * 4 + 1; // standard particles
        this.baseRadius = this.radius;
        this.speedX = (Math.random() - 0.5) * (isBreakMode ? 0.3 : 0.8);
        this.speedY = (Math.random() - 0.5) * (isBreakMode ? 0.3 : 0.8);
        this.opacity = Math.random() * 0.5 + 0.1;
      }

      update() {
        this.x += this.speedX;
        this.y += this.speedY;

        // Wrap around boundaries
        if (this.x < 0) this.x = canvas.width;
        if (this.x > canvas.width) this.x = 0;
        if (this.y < 0) this.y = canvas.height;
        if (this.y > canvas.height) this.y = 0;

        // Mouse interaction
        if (mouseRef.current.x !== null && mouseRef.current.y !== null) {
          const dx = mouseRef.current.x - this.x;
          const dy = mouseRef.current.y - this.y;
          const distance = Math.sqrt(dx * dx + dy * dy);

          if (distance < mouseRef.current.radius) {
            // Push away from mouse
            const force = (mouseRef.current.radius - distance) / mouseRef.current.radius;
            const angle = Math.atan2(dy, dx);
            this.x -= Math.cos(angle) * force * 2;
            this.y -= Math.sin(angle) * force * 2;
            // Expand size slightly
            this.radius = this.baseRadius + force * 3;
          } else {
            if (this.radius > this.baseRadius) {
              this.radius -= 0.1;
            }
          }
        }
      }

      draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        
        // Dynamic coloring depending on the active theme
        let themeColor = '59, 130, 246'; // default blue
        switch (activeTheme) {
          case 'morning':
            themeColor = '6, 182, 212'; // cyan
            break;
          case 'afternoon':
            themeColor = '59, 130, 246'; // blue
            break;
          case 'evening':
            themeColor = '139, 92, 246'; // purple
            break;
          case 'night':
            themeColor = '249, 115, 22'; // orange
            break;
          case 'zen-garden':
            themeColor = '16, 185, 129'; // emerald
            break;
          case 'sunset-chill':
            themeColor = '236, 72, 153'; // pink
            break;
          case 'cyberpunk-deep':
            themeColor = '217, 70, 239'; // magenta
            break;
          default:
            themeColor = '59, 130, 246';
        }
        
        ctx.fillStyle = `rgba(${themeColor}, ${this.opacity})`;
        ctx.shadowBlur = this.radius * 2;
        ctx.shadowColor = `rgba(${themeColor}, 0.5)`;
        ctx.fill();
        ctx.shadowBlur = 0; // reset shadow
      }
    }

    // Large glowing light blobs
    class LightBlob {
      constructor() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.radius = Math.random() * 100 + 100;
        this.speedX = (Math.random() - 0.5) * (isBreakMode ? 0.05 : 0.15);
        this.speedY = (Math.random() - 0.5) * (isBreakMode ? 0.05 : 0.15);
        this.opacity = Math.random() * 0.08 + 0.02;
      }

      update() {
        this.x += this.speedX;
        this.y += this.speedY;

        if (this.x < -this.radius) this.x = canvas.width + this.radius;
        if (this.x > canvas.width + this.radius) this.x = -this.radius;
        if (this.y < -this.radius) this.y = canvas.height + this.radius;
        if (this.y > canvas.height + this.radius) this.y = -this.radius;
      }

      draw() {
        let themeColor = '59, 130, 246';
        switch (activeTheme) {
          case 'morning': themeColor = '6, 182, 212'; break;
          case 'afternoon': themeColor = '59, 130, 246'; break;
          case 'evening': themeColor = '139, 92, 246'; break;
          case 'night': themeColor = '249, 115, 22'; break;
          case 'zen-garden': themeColor = '16, 185, 129'; break;
          case 'sunset-chill': themeColor = '236, 72, 153'; break;
          case 'cyberpunk-deep': themeColor = '217, 70, 239'; break;
        }

        const gradient = ctx.createRadialGradient(
          this.x, this.y, 0,
          this.x, this.y, this.radius
        );
        gradient.addColorStop(0, `rgba(${themeColor}, ${this.opacity})`);
        gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');

        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = gradient;
        ctx.fill();
      }
    }

    // Initialize particles and blobs
    const init = () => {
      particles = [];
      const particleCount = Math.floor((canvas.width * canvas.height) / 15000);
      for (let i = 0; i < Math.min(particleCount, 80); i++) {
        particles.push(new Particle());
      }

      // Add 3 large blobs
      for (let i = 0; i < 3; i++) {
        particles.push(new LightBlob());
      }
    };

    init();

    // Loop
    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      particles.forEach(p => {
        p.update();
        p.draw();
      });

      animationFrameId = requestAnimationFrame(animate);
    };

    animate();

    // Cleanup
    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, [activeTheme, isBreakMode]);

  return <canvas ref={canvasRef} className="wallpaper-canvas" />;
}
