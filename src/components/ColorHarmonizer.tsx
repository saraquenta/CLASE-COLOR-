import React, { useState, useEffect, useRef } from "react";
import "../styles/ColorHarmonizer.scss";

const ColorHarmonizer2D: React.FC = () => {
  const [hue, setHue] = useState<number>(180);
  const [slideOffset, setSlideOffset] = useState<number>(0);
  const [randomHue, setRandomHue] = useState<number>(0);
  const animRef = useRef<number | null>(null);

  const getHarmonies = (h: number) => [
    { type: 'Base',           val: `hsl(${h}, 70%, 50%)` },
    { type: 'Complementario', val: `hsl(${(h + 180) % 360}, 70%, 50%)` },
    { type: 'Triada A',       val: `hsl(${(h + 120) % 360}, 70%, 50%)` },
    { type: 'Triada B',       val: `hsl(${(h + 240) % 360}, 70%, 50%)` },
  ];

  const harmonies = getHarmonies(hue);
  const activeQuadrant = Math.floor((slideOffset / 100) * 4) % 4;

  const quadrants = [
    { id: 0, label: 'Base',      color: harmonies[0].val, points: '100,10 190,100 100,100' },
    { id: 1, label: 'Comp.',     color: harmonies[1].val, points: '190,100 100,190 100,100' },
    { id: 2, label: 'Triada A',  color: harmonies[2].val, points: '100,190 10,100  100,100' },
    { id: 3, label: 'Triada B',  color: harmonies[3].val, points: '10,100  100,10  100,100' },
  ];

  useEffect(() => {
    let t = 0;
    const tick = () => {
      t += 0.8;
      setRandomHue(Math.round((Math.sin(t * 0.03) * 0.5 + 0.5) * 360));
      animRef.current = requestAnimationFrame(tick);
    };
    animRef.current = requestAnimationFrame(tick);
    return () => { if (animRef.current) cancelAnimationFrame(animRef.current); };
  }, []);

  const circleHarmonies = getHarmonies(randomHue);

  const buildSector = (cx: number, cy: number, r: number, startDeg: number, endDeg: number) => {
    const toRad = (d: number) => (d * Math.PI) / 180;
    const x1 = cx + r * Math.cos(toRad(startDeg));
    const y1 = cy + r * Math.sin(toRad(startDeg));
    const x2 = cx + r * Math.cos(toRad(endDeg));
    const y2 = cy + r * Math.sin(toRad(endDeg));
    const large = endDeg - startDeg > 180 ? 1 : 0;
    return `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${large} 1 ${x2} ${y2} Z`;
  };

  const sectors = circleHarmonies.map((h, i) => ({
    color: h.val,
    path: buildSector(100, 100, 85, i * 90 - 45, (i + 1) * 90 - 45),
    label: h.type,
    labelX: 100 + 55 * Math.cos(((i * 90) * Math.PI) / 180),
    labelY: 100 + 55 * Math.sin(((i * 90) * Math.PI) / 180),
  }));

  return (
    <section className="harmonies">
      <input
        type="range"
        min="0"
        max="360"
        value={hue}
        onChange={(e) => setHue(Number(e.target.value))}
      />

      <div className="objects-2d">
        <div className="object-wrapper">
          <p className="object-label">Rombo · Desliza para activar sector</p>
          <svg
            className="rhombus-svg"
            viewBox="0 0 200 200"
            xmlns="http://www.w3.org/2000/svg"
          >
            {quadrants.map((q) => (
              <g key={q.id}>
                <polygon
                  points={q.points}
                  fill={q.color}
                  className={`rhombus-quad ${activeQuadrant === q.id ? 'active' : ''}`}
                  style={{ filter: activeQuadrant === q.id ? `drop-shadow(0 0 10px ${q.color})` : 'none' }}
                />
              </g>
            ))}
            <line x1="100" y1="10"  x2="100" y2="190" stroke="rgba(255,255,255,0.4)" strokeWidth="1" />
            <line x1="10"  y1="100" x2="190" y2="100" stroke="rgba(255,255,255,0.4)" strokeWidth="1" />
            {quadrants.map((q) => {
              const cx = q.id === 0 ? 100 : q.id === 1 ? 145 : q.id === 2 ? 100 : 55;
              const cy = q.id === 0 ? 48  : q.id === 1 ? 145 : q.id === 2 ? 158 : 55;
              return (
                <text
                  key={q.id}
                  x={cx} y={cy}
                  textAnchor="middle"
                  fontSize="9"
                  fill="rgba(255,255,255,0.9)"
                  fontWeight="bold"
                  style={{ pointerEvents: 'none', textShadow: '0 1px 3px rgba(0,0,0,0.5)' }}
                >
                  {q.label}
                </text>
              );
            })}
          </svg>
          <input
            className="slide-2d"
            type="range"
            min="0"
            max="100"
            value={slideOffset}
            onChange={(e) => setSlideOffset(Number(e.target.value))}
          />
        </div>

        <div className="object-wrapper">
          <p className="object-label">Círculo · Autónomo</p>
          <svg
            className="circle-svg spinning"
            viewBox="0 0 200 200"
            xmlns="http://www.w3.org/2000/svg"
            style={{ '--spin-duration': '6s' } as React.CSSProperties}
          >
            {sectors.map((s, i) => (
              <path key={i} d={s.path} fill={s.color} />
            ))}
            {circleHarmonies.map((h, i) => {
              const angle = (i * 90 * Math.PI) / 180;
              const lx = 100 + 60 * Math.cos(angle);
              const ly = 100 + 60 * Math.sin(angle);
              return (
                <text
                  key={i}
                  x={lx} y={ly}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fontSize="8"
                  fill="rgba(255,255,255,0.9)"
                  fontWeight="bold"
                >
                  {h.type}
                </text>
              );
            })}
            <circle cx="100" cy="100" r="18" fill="rgba(255,255,255,0.15)" />
            <text x="100" y="104" textAnchor="middle" fontSize="8" fill="white" fontWeight="bold">
              {randomHue}°
            </text>
          </svg>
          <p className="hue-display">Hue: {randomHue}°</p>
        </div>
      </div>

      <div className="grid">
        {harmonies.map((c: { type: string; val: string }) => (
          <div
            key={c.type}
            className="card"
            style={{ background: c.val }}
          >
            <span>{c.type}</span>
          </div>
        ))}
      </div>
    </section>
  );
};

export default ColorHarmonizer2D;