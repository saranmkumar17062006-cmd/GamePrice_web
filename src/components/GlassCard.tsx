import React, { type ReactNode } from 'react';
import { motion } from 'framer-motion';

interface GlassCardProps {
  children: ReactNode;
  className?: string;
  glowColor?: 'purple' | 'blue' | 'none';
  onClick?: () => void;
  hoverGlow?: boolean;
}

export const GlassCard: React.FC<GlassCardProps> = ({
  children,
  className = '',
  glowColor = 'none',
  onClick,
  hoverGlow = true
}) => {
  const glowClass = 
    glowColor === 'purple' 
      ? 'glow-purple' 
      : glowColor === 'blue' 
      ? 'glow-blue' 
      : '';

  const Component = onClick ? motion.button : motion.div;
  const hoverProps = onClick || hoverGlow 
    ? {
        whileHover: { y: -4, scale: 1.01 },
        whileTap: { scale: 0.98 },
        transition: { type: 'spring', stiffness: 350, damping: 15 }
      }
    : {};

  return (
    // @ts-ignore
    <Component
      onClick={onClick}
      {...hoverProps}
      className={`glass text-left w-full block rounded-2xl p-5 ${glowClass} ${
        onClick || hoverGlow ? 'glass-hover cursor-pointer' : ''
      } transition-all duration-300 ${className}`}
    >
      {children}
    </Component>
  );
};
export default GlassCard;
