import { useEffect, useRef, useState } from 'react';

export default function StatsCard({ label, value, icon, color = 'var(--accent)', prefix = '', suffix = '' }) {
  const [displayed, setDisplayed] = useState(0);
  const animRef = useRef(null);

  // Animated number counter
  useEffect(() => {
    const target = typeof value === 'number' ? value : parseFloat(value) || 0;
    const duration = 900;
    const start = Date.now();
    const from = 0;

    cancelAnimationFrame(animRef.current);
    animRef.current = requestAnimationFrame(function tick() {
      const elapsed = Date.now() - start;
      const progress = Math.min(elapsed / duration, 1);
      // Ease out
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayed(Math.round(from + (target - from) * eased));
      if (progress < 1) animRef.current = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(animRef.current);
  }, [value]);

  const formatNum = (n) => {
    if (n >= 100000) return `${(n / 100000).toFixed(1)}L`;
    if (n >= 1000)   return `${(n / 1000).toFixed(1)}K`;
    return n.toLocaleString('en-IN');
  };

  return (
    <div className="card" style={{
      background: 'var(--bg-card)',
      border: `1px solid var(--border)`,
      position: 'relative',
      overflow: 'hidden',
      transition: 'transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease',
      cursor: 'default',
    }}
      onMouseEnter={e => {
        e.currentTarget.style.transform = 'translateY(-3px)';
        e.currentTarget.style.boxShadow = `0 12px 32px rgba(0,0,0,0.4)`;
        e.currentTarget.style.borderColor = color;
      }}
      onMouseLeave={e => {
        e.currentTarget.style.transform = 'none';
        e.currentTarget.style.boxShadow = 'none';
        e.currentTarget.style.borderColor = 'var(--border)';
      }}
    >
      {/* Glow blob */}
      <div style={{
        position: 'absolute', top: -20, right: -20,
        width: 80, height: 80, borderRadius: '50%',
        background: color, opacity: 0.08, filter: 'blur(20px)',
        pointerEvents: 'none',
      }} />

      {/* Icon */}
      <div style={{
        width: 44, height: 44, borderRadius: 10,
        background: `${color}1a`,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: '1.3rem', marginBottom: 16,
        border: `1px solid ${color}30`,
      }}>
        {icon}
      </div>

      <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 6 }}>
        {label}
      </div>
      <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--text-1)', letterSpacing: '-0.03em', lineHeight: 1 }}>
        {prefix}{formatNum(displayed)}{suffix}
      </div>
    </div>
  );
}
