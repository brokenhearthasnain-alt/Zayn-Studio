import React from 'react';

interface GroomingVisualPlateProps {
  id: string;
  name: string;
  subtitle: string;
  variant?: 'hairstyle' | 'service';
}

function getDiagramType(id: string):
  | 'low-fade'
  | 'mid-fade'
  | 'high-fade'
  | 'burst-fade'
  | 'drop-fade'
  | 'crop-fringe'
  | 'curtain'
  | 'slick-quiff'
  | 'undercut'
  | 'short-buzz'
  | 'scissor'
  | 'side-part'
  | 'beard'
  | 'razor'
  | 'wash-facial'
  | 'color'
  | 'combo' {
  const key = id.toLowerCase();
  if (key.includes('low-fade')) return 'low-fade';
  if (key.includes('mid-fade')) return 'mid-fade';
  if (key.includes('high-fade')) return 'high-fade';
  if (key.includes('burst-fade')) return 'burst-fade';
  if (key.includes('drop-fade')) return 'drop-fade';
  if (key.includes('crop') || key.includes('fringe')) return 'crop-fringe';
  if (key.includes('curtain') || key.includes('long-hair')) return 'curtain';
  if (key.includes('slick') || key.includes('quiff')) return 'slick-quiff';
  if (key.includes('undercut')) return 'undercut';
  if (key.includes('buzz') || key.includes('crew') || key.includes('kids') || key.includes('regular')) {
    return 'short-buzz';
  }
  if (key.includes('scissor')) return 'scissor';
  if (key.includes('side-part')) return 'side-part';
  if (key.includes('clean-shave')) return 'razor';
  if (key.includes('beard-color') || key.includes('color')) return 'color';
  if (key.includes('beard')) return 'beard';
  if (key.includes('facial') || key.includes('wash') || key.includes('styling')) return 'wash-facial';
  if (key.includes('haircut-plus-beard')) return 'combo';
  return 'scissor';
}

export const GroomingVisualPlate: React.FC<GroomingVisualPlateProps> = ({
  id,
  name,
  subtitle,
  variant = 'hairstyle',
}) => {
  const diagram = getDiagramType(id);

  return (
    <div
      className="relative w-full h-full bg-[#0A0A0A] flex flex-col justify-between p-5 overflow-hidden select-none"
      aria-label={`${name} bespoke architectural grooming illustration`}
    >
      {/* Subtle architectural grid lines & corner gold ticks */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-25"
        style={{
          backgroundImage:
            'radial-gradient(circle at 50% 42%, rgba(212, 175, 55, 0.16), transparent 64%)',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-3 border border-[#D4AF37]/15"
      />

      <div className="relative z-10 flex items-center justify-between text-[10px] tracking-[0.22em] uppercase text-[#D4AF37]/80 font-mono">
        <span>{variant === 'hairstyle' ? 'Silhouette Spec' : 'Service Spec'}</span>
        <span>Karachi Studio</span>
      </div>

      {/* Custom architectural gold-line diagram unique to style/service */}
      <div className="relative z-10 flex-1 flex items-center justify-center py-2">
        <svg
          viewBox="0 0 180 140"
          className="w-40 h-32 text-[#E7C66A]"
          fill="none"
          aria-hidden="true"
        >
          {/* Reference profile arcs */}
          {diagram === 'low-fade' && (
            <>
              <path d="M52 96 C48 56, 68 30, 102 28 C128 28, 140 48, 136 74 C134 92, 126 108, 118 118" stroke="#D4AF37" strokeWidth="1.4" opacity="0.45" />
              <path d="M58 58 C68 38, 96 32, 124 40" stroke="#E7C66A" strokeWidth="2.2" />
              <path d="M54 90 Q86 84 126 98" stroke="#D4AF37" strokeWidth="1.6" strokeDasharray="3 3" />
              <circle cx="88" cy="90" r="2.5" fill="#E7C66A" />
              <text x="54" y="128" fill="#D4AF37" fontSize="8" fontFamily="monospace" letterSpacing="1.6">LOW TAPER LINE</text>
            </>
          )}

          {diagram === 'mid-fade' && (
            <>
              <path d="M52 96 C48 56, 68 30, 102 28 C128 28, 140 48, 136 74" stroke="#D4AF37" strokeWidth="1.4" opacity="0.45" />
              <path d="M62 48 C82 30, 116 32, 132 48" stroke="#E7C66A" strokeWidth="2.2" />
              <path d="M53 72 Q92 66 134 76" stroke="#D4AF37" strokeWidth="1.6" strokeDasharray="3 3" />
              <circle cx="96" cy="70" r="2.5" fill="#E7C66A" />
              <text x="52" y="128" fill="#D4AF37" fontSize="8" fontFamily="monospace" letterSpacing="1.6">MID TEMPLE BLEND</text>
            </>
          )}

          {diagram === 'high-fade' && (
            <>
              <path d="M52 98 C48 56, 68 28, 104 26 C130 28, 140 50, 136 78" stroke="#D4AF37" strokeWidth="1.4" opacity="0.45" />
              <path d="M66 36 C88 22, 118 24, 130 38" stroke="#E7C66A" strokeWidth="2.4" />
              <path d="M58 52 L134 52" stroke="#D4AF37" strokeWidth="1.6" strokeDasharray="3 3" />
              <circle cx="96" cy="52" r="2.5" fill="#E7C66A" />
              <text x="48" y="128" fill="#D4AF37" fontSize="8" fontFamily="monospace" letterSpacing="1.6">HIGH RIDGE GRADE</text>
            </>
          )}

          {diagram === 'burst-fade' && (
            <>
              <path d="M50 100 C46 56, 68 28, 106 28 C130 30, 140 56, 134 94" stroke="#D4AF37" strokeWidth="1.4" opacity="0.45" />
              <path d="M66 86 A26 26 0 0 1 114 78" stroke="#E7C66A" strokeWidth="2" />
              <path d="M58 92 A34 34 0 0 1 122 82" stroke="#D4AF37" strokeWidth="1.3" strokeDasharray="3 3" />
              <path d="M74 34 C94 24, 124 32, 136 58" stroke="#E7C66A" strokeWidth="2" />
              <text x="46" y="128" fill="#D4AF37" fontSize="8" fontFamily="monospace" letterSpacing="1.6">SEMICIRCULAR EAR ARC</text>
            </>
          )}

          {diagram === 'drop-fade' && (
            <>
              <path d="M50 98 C48 56, 70 28, 106 28 C132 30, 142 54, 134 90" stroke="#D4AF37" strokeWidth="1.4" opacity="0.45" />
              <path d="M56 62 C78 58, 104 68, 128 96" stroke="#E7C66A" strokeWidth="2" />
              <path d="M62 72 C84 68, 106 78, 124 104" stroke="#D4AF37" strokeWidth="1.3" strokeDasharray="3 3" />
              <text x="46" y="128" fill="#D4AF37" fontSize="8" fontFamily="monospace" letterSpacing="1.6">OCCIPITAL DROP ARC</text>
            </>
          )}

          {diagram === 'crop-fringe' && (
            <>
              <path d="M46 88 C46 48, 72 28, 106 28 C128 30, 138 46, 136 68" stroke="#D4AF37" strokeWidth="1.4" opacity="0.45" />
              <path d="M54 54 L66 44 L76 56 L88 42 L100 54 L112 42 L124 52" stroke="#E7C66A" strokeWidth="2" strokeLinejoin="round" />
              <path d="M56 72 H126" stroke="#D4AF37" strokeWidth="1.2" strokeDasharray="3 3" />
              <text x="48" y="128" fill="#D4AF37" fontSize="8" fontFamily="monospace" letterSpacing="1.6">TEXTURED FRINGE</text>
            </>
          )}

          {diagram === 'curtain' && (
            <>
              <line x1="90" y1="24" x2="90" y2="56" stroke="#D4AF37" strokeWidth="1.3" strokeDasharray="2 2" />
              <path d="M90 32 C72 30, 50 48, 46 84" stroke="#E7C66A" strokeWidth="2.1" />
              <path d="M90 32 C108 30, 130 48, 134 84" stroke="#E7C66A" strokeWidth="2.1" />
              <path d="M86 42 C72 48, 60 66, 56 92" stroke="#D4AF37" strokeWidth="1.3" />
              <path d="M94 42 C108 48, 120 66, 124 92" stroke="#D4AF37" strokeWidth="1.3" />
              <text x="44" y="128" fill="#D4AF37" fontSize="8" fontFamily="monospace" letterSpacing="1.6">BILATERAL FLOW PART</text>
            </>
          )}

          {diagram === 'slick-quiff' && (
            <>
              <path d="M46 68 C58 26, 98 20, 136 44" stroke="#E7C66A" strokeWidth="2.2" />
              <path d="M52 78 C66 40, 102 36, 134 56" stroke="#D4AF37" strokeWidth="1.5" />
              <path d="M60 88 C74 56, 104 52, 130 68" stroke="#D4AF37" strokeWidth="1.1" strokeDasharray="3 3" />
              <text x="48" y="128" fill="#D4AF37" fontSize="8" fontFamily="monospace" letterSpacing="1.6">CROWN LIFT SWEEP</text>
            </>
          )}

          {diagram === 'undercut' && (
            <>
              <path d="M50 56 C56 30, 88 24, 128 34 L132 54 L50 56 Z" stroke="#E7C66A" strokeWidth="2" fill="rgba(212,175,55,0.08)" />
              <line x1="48" y1="62" x2="134" y2="62" stroke="#E7C66A" strokeWidth="1.8" strokeDasharray="5 3" />
              <path d="M58 72 V102 M74 72 V102 M90 72 V102 M106 72 V102 M122 72 V102" stroke="#D4AF37" strokeWidth="1" opacity="0.45" />
              <text x="40" y="128" fill="#D4AF37" fontSize="8" fontFamily="monospace" letterSpacing="1.6">DISCONNECTED CONTOUR</text>
            </>
          )}

          {diagram === 'short-buzz' && (
            <>
              <path d="M56 96 C54 54, 74 34, 102 34 C126 34, 136 52, 132 94" stroke="#E7C66A" strokeWidth="2" />
              <path d="M64 46 C82 38, 112 38, 126 50" stroke="#D4AF37" strokeWidth="1.3" strokeDasharray="2 3" />
              <rect x="64" y="88" width="52" height="14" stroke="#D4AF37" strokeWidth="1.2" opacity="0.6" />
              <text x="48" y="128" fill="#D4AF37" fontSize="8" fontFamily="monospace" letterSpacing="1.6">CLIPPER PRECISION</text>
            </>
          )}

          {diagram === 'side-part' && (
            <>
              <path d="M46 84 C48 44, 76 28, 108 30 C128 32, 138 48, 134 82" stroke="#D4AF37" strokeWidth="1.4" opacity="0.5" />
              <line x1="66" y1="34" x2="112" y2="54" stroke="#E7C66A" strokeWidth="2.1" />
              <path d="M78 46 C94 42, 118 52, 126 70" stroke="#D4AF37" strokeWidth="1.5" />
              <text x="48" y="128" fill="#D4AF37" fontSize="8" fontFamily="monospace" letterSpacing="1.6">EXECUTIVE PARTING</text>
            </>
          )}

          {diagram === 'beard' && (
            <>
              <path d="M54 38 C54 78, 72 104, 90 108 C108 104, 126 78, 126 38" stroke="#E7C66A" strokeWidth="2" />
              <path d="M62 56 Q90 68 118 56" stroke="#D4AF37" strokeWidth="1.4" strokeDasharray="3 3" />
              <path d="M68 78 Q90 92 112 78" stroke="#D4AF37" strokeWidth="1.3" />
              <text x="46" y="128" fill="#D4AF37" fontSize="8" fontFamily="monospace" letterSpacing="1.6">JAWLINE GEOMETRY</text>
            </>
          )}

          {diagram === 'razor' && (
            <>
              <path d="M42 88 L110 38 L124 46 L52 96 Z" stroke="#E7C66A" strokeWidth="1.9" />
              <path d="M110 38 L138 66 L128 74 L104 46" stroke="#D4AF37" strokeWidth="1.5" />
              <circle cx="112" cy="42" r="2.2" fill="#E7C66A" />
              <text x="46" y="128" fill="#D4AF37" fontSize="8" fontFamily="monospace" letterSpacing="1.6">STRAIGHT RAZOR SHAVE</text>
            </>
          )}

          {diagram === 'color' && (
            <>
              <rect x="64" y="54" width="52" height="34" rx="4" stroke="#E7C66A" strokeWidth="1.8" />
              <path d="M58 54 H122" stroke="#D4AF37" strokeWidth="1.4" />
              <path d="M84 54 L112 24 L118 28 L94 54" stroke="#E7C66A" strokeWidth="1.8" />
              <text x="52" y="128" fill="#D4AF37" fontSize="8" fontFamily="monospace" letterSpacing="1.6">TONE & PIGMENT CARE</text>
            </>
          )}

          {diagram === 'wash-facial' && (
            <>
              <circle cx="90" cy="64" r="26" stroke="#E7C66A" strokeWidth="1.8" />
              <path d="M74 44 C70 32, 78 26, 74 18" stroke="#D4AF37" strokeWidth="1.4" />
              <path d="M90 36 C86 24, 94 18, 90 12" stroke="#D4AF37" strokeWidth="1.4" />
              <path d="M106 44 C102 32, 110 26, 106 18" stroke="#D4AF37" strokeWidth="1.4" />
              <text x="48" y="128" fill="#D4AF37" fontSize="8" fontFamily="monospace" letterSpacing="1.6">STEAM & CARE RITUAL</text>
            </>
          )}

          {(diagram === 'scissor' || diagram === 'combo') && (
            <>
              <line x1="56" y1="30" x2="116" y2="90" stroke="#E7C66A" strokeWidth="2" />
              <line x1="124" y1="30" x2="64" y2="90" stroke="#E7C66A" strokeWidth="2" />
              <circle cx="58" cy="96" r="9" stroke="#D4AF37" strokeWidth="1.7" />
              <circle cx="122" cy="96" r="9" stroke="#D4AF37" strokeWidth="1.7" />
              <circle cx="90" cy="64" r="2.5" fill="#E7C66A" />
              <text x="48" y="128" fill="#D4AF37" fontSize="8" fontFamily="monospace" letterSpacing="1.6">
                {diagram === 'combo' ? 'HAIR & BEARD CRAFT' : 'SCISSOR-OVER-COMB'}
              </text>
            </>
          )}
        </svg>
      </div>

      <div className="relative z-10 border-t border-[#202020] pt-2.5 flex items-center justify-between gap-2">
        <span className="font-display text-sm text-[#F7F3E9] truncate">{name}</span>
        <span className="text-[10px] font-mono uppercase tracking-widest text-[#D4AF37]/80 shrink-0">
          {subtitle}
        </span>
      </div>
    </div>
  );
};
