import React, { useState } from 'react';
import { ProductCategory } from '../types';

export const PRODUCT_PHOTO_MAP: Record<string, string> = {
  'jus alpukat': '/src/assets/images/prod_jus_alpukat_1797219332569.jpg',
  'jus mangga': '/src/assets/images/prod_jus_mangga_1797219333115.jpg',
  cilok: '/src/assets/images/prod_cilok_1797219332507.jpg',
  jasuke: '/src/assets/images/prod_jasuke_1797219333646.jpg',
  'es teh': '/src/assets/images/prod_es_teh_1797219332658.jpg',
  'nutrisari jeruk': '/src/assets/images/prod_nutrisari_jeruk_1797219332569.jpg',
};

interface FlavorStyle {
  bgFrom: string;
  bgTo: string;
  liquid: string;
  liquidDeep: string;
  accent: string;
  kind: 'juice' | 'iced-drink' | 'coffee' | 'cocoa' | 'snack-bowl' | 'snack-cup';
  seeds?: boolean;
  swirl?: boolean;
  sliceColor?: string;
}

function getFlavorStyle(name: string, cat: ProductCategory, visualKey?: string): FlavorStyle {
  const key = (visualKey || name).toLowerCase();

  if (key.includes('alpukat')) {
    return { bgFrom: '#ECFDF5', bgTo: '#D1FAE5', liquid: '#84CC16', liquidDeep: '#4D7C0F', accent: '#6B3E26', kind: 'juice', swirl: true };
  }
  if (key.includes('mangga')) {
    return { bgFrom: '#FFFBEB', bgTo: '#FEF3C7', liquid: '#F59E0B', liquidDeep: '#D97706', accent: '#10B981', kind: 'juice', sliceColor: '#FBBF24' };
  }
  if (key.includes('jambu')) {
    return { bgFrom: '#FFF1F2', bgTo: '#FFE4E6', liquid: '#FB7185', liquidDeep: '#E11D48', accent: '#4ADE80', kind: 'juice', sliceColor: '#FDA4AF' };
  }
  if (key.includes('buah naga') || key.includes('naga')) {
    return { bgFrom: '#FDF2F8', bgTo: '#FCE7F3', liquid: '#DB2777', liquidDeep: '#9D174D', accent: '#22C55E', kind: 'juice', seeds: true };
  }
  if (key.includes('stroberi') || key.includes('strawberry')) {
    return { bgFrom: '#FEF2F2', bgTo: '#FEE2E2', liquid: '#EF4444', liquidDeep: '#B91C1C', accent: '#22C55E', kind: 'juice', sliceColor: '#F87171' };
  }
  if (key.includes('melon')) {
    return { bgFrom: '#F0FDF4', bgTo: '#DCFCE7', liquid: '#4ADE80', liquidDeep: '#16A34A', accent: '#86EFAC', kind: 'juice', sliceColor: '#86EFAC' };
  }
  if (key.includes('sirsak')) {
    return { bgFrom: '#F8FAFC', bgTo: '#E2E8F0', liquid: '#F1F5F9', liquidDeep: '#CBD5E1', accent: '#22C55E', kind: 'juice', seeds: true };
  }
  if (key.includes('jeruk nipis')) {
    return { bgFrom: '#F7FEE7', bgTo: '#ECFCCB', liquid: '#A3E635', liquidDeep: '#65A30D', accent: '#4D7C0F', kind: 'iced-drink', sliceColor: '#84CC16' };
  }
  if (key.includes('milky orange')) {
    return { bgFrom: '#FFF7ED', bgTo: '#FFEDD5', liquid: '#FDBA74', liquidDeep: '#FB923C', accent: '#FFFFFF', kind: 'iced-drink', sliceColor: '#FB923C' };
  }
  if (key.includes('jeruk')) {
    return { bgFrom: '#FFF7ED', bgTo: '#FFEDD5', liquid: '#FB923C', liquidDeep: '#EA580C', accent: '#16A34A', kind: 'iced-drink', sliceColor: '#F97316' };
  }
  if (key.includes('cocopandan')) {
    return { bgFrom: '#FDF2F8', bgTo: '#FCE7F3', liquid: '#F43F5E', liquidDeep: '#BE123C', accent: '#FDA4AF', kind: 'iced-drink', sliceColor: '#FB7185' };
  }
  if (key.includes('markisa')) {
    return { bgFrom: '#FEFCE8', bgTo: '#FEF08A', liquid: '#EAB308', liquidDeep: '#CA8A04', accent: '#78350F', kind: 'iced-drink', seeds: true, sliceColor: '#FACC15' };
  }
  if (key.includes('blewah')) {
    return { bgFrom: '#FFF7ED', bgTo: '#FED7AA', liquid: '#FB923C', liquidDeep: '#EA580C', accent: '#FDBA74', kind: 'iced-drink', sliceColor: '#FDBA74' };
  }
  if (key.includes('milo')) {
    return { bgFrom: '#FEF3C7', bgTo: '#FDE68A', liquid: '#78350F', liquidDeep: '#451A03', accent: '#D97706', kind: 'cocoa', swirl: true };
  }
  if (key.includes('good day') || key.includes('cappuccino') || key.includes('freeze') || key.includes('kopi')) {
    return { bgFrom: '#F5F5F4', bgTo: '#E7E5E4', liquid: '#92400E', liquidDeep: '#451A03', accent: '#F5EFE6', kind: 'coffee', swirl: true };
  }
  if (key.includes('teh')) {
    return { bgFrom: '#FFFBEB', bgTo: '#FDE68A', liquid: '#D97706', liquidDeep: '#92400E', accent: '#16A34A', kind: 'iced-drink' };
  }
  if (key.includes('cilok')) {
    return { bgFrom: '#FFF7ED', bgTo: '#FFEDD5', liquid: '#9A3412', liquidDeep: '#7C2D12', accent: '#16A34A', kind: 'snack-bowl' };
  }
  if (key.includes('jasuke') || cat === 'Makanan') {
    return { bgFrom: '#FEFCE8', bgTo: '#FEF08A', liquid: '#FACC15', liquidDeep: '#EAB308', accent: '#FFFFFF', kind: 'snack-cup' };
  }
  if (cat === 'Jus Buah') {
    return { bgFrom: '#FFF7ED', bgTo: '#FFEDD5', liquid: '#FF8A00', liquidDeep: '#EA580C', accent: '#16A34A', kind: 'juice' };
  }
  return { bgFrom: '#F0FDF4', bgTo: '#DCFCE7', liquid: '#34C759', liquidDeep: '#15803D', accent: '#FF8A00', kind: 'iced-drink' };
}

interface ProductVisualProps {
  name: string;
  cat: ProductCategory;
  imageUrl?: string;
  visualKey?: string;
  size?: 'card' | 'thumb' | 'preview';
  dimmed?: boolean;
  className?: string;
}

export const ProductVisual: React.FC<ProductVisualProps> = ({
  name,
  cat,
  imageUrl,
  visualKey,
  size = 'card',
  dimmed = false,
  className = '',
}) => {
  const [imgError, setImgError] = useState(false);

  const normalizedName = name.trim().toLowerCase();
  const matchedPhoto = imageUrl || PRODUCT_PHOTO_MAP[normalizedName];
  const style = getFlavorStyle(name, cat, visualKey);

  const containerSize =
    size === 'thumb'
      ? 'w-11 h-11 rounded shrink-0'
      : size === 'preview'
      ? 'w-full aspect-[4/3] max-w-[240px] rounded-md'
      : 'w-full aspect-[4/3] rounded';

  return (
    <div
      className={`relative overflow-hidden border border-outline-variant bg-surface-container-low select-none ${containerSize} ${
        dimmed ? 'grayscale opacity-70' : ''
      } ${className}`}
    >
      {matchedPhoto && !imgError ? (
        <img
          src={matchedPhoto}
          alt={name}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setImgError(true)}
          className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-[1.03]"
        />
      ) : (
        <div
          className="w-full h-full flex items-center justify-center"
          style={{ background: `linear-gradient(145deg, ${style.bgFrom}, ${style.bgTo})` }}
        >
          <svg viewBox="0 0 120 90" className="w-full h-full" aria-hidden="true">
            {style.kind === 'snack-bowl' ? (
              <g>
                {/* Skewers */}
                <line x1="42" y1="16" x2="54" y2="48" stroke="#A16207" strokeWidth="2.5" strokeLinecap="round" />
                <line x1="78" y1="18" x2="66" y2="48" stroke="#A16207" strokeWidth="2.5" strokeLinecap="round" />
                {/* Cilok balls */}
                <circle cx="50" cy="46" r="10" fill="#D6D3D1" stroke="#A8A29E" strokeWidth="1" />
                <circle cx="66" cy="44" r="10" fill="#E7E5E4" stroke="#A8A29E" strokeWidth="1" />
                <circle cx="58" cy="36" r="10" fill="#D6D3D1" stroke="#A8A29E" strokeWidth="1" />
                {/* Peanut sauce drizzle */}
                <path
                  d="M44 40 Q58 32 72 42 Q64 52 48 48 Z"
                  fill={style.liquid}
                  opacity="0.9"
                />
                {/* Bowl */}
                <path d="M28 50 L92 50 C90 70 76 78 60 78 C44 78 30 70 28 50 Z" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2" />
                <rect x="44" y="76" width="32" height="4" rx="2" fill="#CBD5E1" />
              </g>
            ) : style.kind === 'snack-cup' ? (
              <g>
                {/* Cheese topping */}
                <path d="M40 34 Q60 18 80 34 Z" fill="#FDE047" />
                <line x1="48" y1="28" x2="55" y2="33" stroke="#EAB308" strokeWidth="2" strokeLinecap="round" />
                <line x1="62" y1="26" x2="69" y2="32" stroke="#EAB308" strokeWidth="2" strokeLinecap="round" />
                <line x1="56" y1="31" x2="64" y2="27" stroke="#FEF9C3" strokeWidth="2" strokeLinecap="round" />
                {/* Cup body with corn */}
                <path d="M38 34 L82 34 L76 76 C75.5 79 73 80 70 80 L50 80 C47 80 44.5 79 44 76 Z" fill={style.liquid} stroke="#E2E8F0" strokeWidth="2" />
                <path d="M40 36 Q60 44 80 36" fill="none" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" opacity="0.85" />
                <circle cx="52" cy="52" r="3.5" fill="#FDE047" />
                <circle cx="62" cy="56" r="3.5" fill="#FEF08A" />
                <circle cx="70" cy="49" r="3.5" fill="#FDE047" />
                <circle cx="56" cy="66" r="3.5" fill="#FEF08A" />
                <circle cx="66" cy="68" r="3.5" fill="#FDE047" />
              </g>
            ) : (
              <g>
                {/* Optional Citrus/Fruit Slice on Rim */}
                {style.sliceColor && (
                  <g transform="translate(78, 28)">
                    <circle cx="0" cy="0" r="12" fill={style.sliceColor} />
                    <circle cx="0" cy="0" r="9.5" fill="#FFFFFF" opacity="0.35" />
                    <circle cx="0" cy="0" r="8" fill={style.sliceColor} />
                  </g>
                )}

                {/* Straw */}
                <path d="M62 28 L72 10 L79 11" fill="none" stroke="#1E293B" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" opacity="0.75" />

                {/* Clear Cup Outline */}
                <path
                  d="M39 27 L81 27 L74 78 C73.5 80.5 71.5 82 68.5 82 L51.5 82 C48.5 82 46.5 80.5 46 78 Z"
                  fill="#FFFFFF"
                  fillOpacity="0.6"
                  stroke="#94A3B8"
                  strokeWidth="1.8"
                />

                {/* Drink Liquid */}
                <path
                  d="M41.5 36 L78.5 36 L72.5 76.5 C72 78.5 70.5 79.5 68 79.5 L52 79.5 C49.5 79.5 48 78.5 47.5 76.5 Z"
                  fill={style.liquid}
                />
                <path
                  d="M44 58 L76 58 L72.5 76.5 C72 78.5 70.5 79.5 68 79.5 L52 79.5 C49.5 79.5 48 78.5 47.5 76.5 Z"
                  fill={style.liquidDeep}
                  opacity="0.35"
                />

                {/* Foam/Cream for Coffee or Cocoa */}
                {(style.kind === 'coffee' || style.kind === 'cocoa') && (
                  <path
                    d="M41 36 Q50 30 60 35 Q70 30 79 36 L78.5 41 L41.5 41 Z"
                    fill={style.accent}
                  />
                )}

                {/* Swirl for Chocolate / Coffee / Avocado */}
                {style.swirl && (
                  <path
                    d="M46 46 Q60 52 72 48 M48 62 Q60 68 70 60"
                    fill="none"
                    stroke={style.kind === 'juice' ? '#6B3E26' : '#FFFFFF'}
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    opacity="0.65"
                  />
                )}

                {/* Ice Cubes for Iced Drinks */}
                {style.kind === 'iced-drink' && (
                  <g fill="#FFFFFF" fillOpacity="0.45" stroke="#FFFFFF" strokeOpacity="0.7" strokeWidth="1">
                    <rect x="46" y="39" width="11" height="11" rx="2.5" transform="rotate(-12 51 44)" />
                    <rect x="61" y="40" width="11" height="11" rx="2.5" transform="rotate(14 66 45)" />
                    <rect x="53" y="51" width="10" height="10" rx="2.5" transform="rotate(6 58 56)" />
                  </g>
                )}

                {/* Seeds for Dragon Fruit / Markisa / Sirsak */}
                {style.seeds && (
                  <g fill="#1E293B" opacity="0.75">
                    <circle cx="51" cy="48" r="1.2" />
                    <circle cx="64" cy="46" r="1.2" />
                    <circle cx="58" cy="56" r="1.2" />
                    <circle cx="68" cy="60" r="1.2" />
                    <circle cx="52" cy="66" r="1.2" />
                    <circle cx="63" cy="70" r="1.2" />
                  </g>
                )}

                {/* Mint Leaf Garnish on Juice */}
                {style.kind === 'juice' && (
                  <path d="M54 32 Q60 22 68 28 Q62 35 54 32 Z" fill="#22C55E" />
                )}

                {/* Rim Highlight */}
                <ellipse cx="60" cy="27" rx="21.5" ry="3.2" fill="#FFFFFF" fillOpacity="0.8" stroke="#94A3B8" strokeWidth="1.5" />
              </g>
            )}
          </svg>
        </div>
      )}
    </div>
  );
};
