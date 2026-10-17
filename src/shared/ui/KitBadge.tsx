import type { KitDesign } from '../../core/types';

interface KitBadgeProps {
  kit: KitDesign;
  size?: 'sm' | 'md' | 'lg';
}

export function KitBadge({ kit, size = 'md' }: KitBadgeProps) {
  const { pattern, colors, ringColor } = kit;
  let background = colors[0];

  if (pattern === 'v-stripes') {
    if (colors.length === 3) {
      background = `repeating-linear-gradient(90deg, ${colors[0]} 0 5px, ${colors[1]} 5px 10px, ${colors[2]} 10px 15px)`;
    } else {
      background = `repeating-linear-gradient(90deg, ${colors[0]} 0 6px, ${colors[1]} 6px 12px)`;
    }
  } else if (pattern === 'h-stripes') {
    background = `repeating-linear-gradient(180deg, ${colors[0]} 0 6px, ${colors[1]} 6px 12px)`;
  } else if (pattern === 'chest-band') {
    background = `linear-gradient(180deg, ${colors[0]} 0 32%, ${colors[1]} 32% 48%, ${colors[0]} 48% 54%, ${colors[2]} 54% 70%, ${colors[0]} 70% 100%)`;
  } else if (pattern === 'sash') {
    background = `linear-gradient(135deg, ${colors[0]} 0 38%, ${colors[1]} 38% 62%, ${colors[0]} 62% 100%)`;
  }

  return (
    <span
      className={`kit-badge kit-badge-${size}`}
      style={{
        background,
        borderColor: ringColor,
      }}
    />
  );
}

