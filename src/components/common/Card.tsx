import React, { HTMLAttributes } from 'react';
import { motion, HTMLMotionProps } from 'motion/react';

interface CardProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onAnimationStart' | 'onDrag' | 'onDragStart' | 'onDragEnd'> {
  variant?: 'default' | 'outline' | 'subtle';
  padding?: 'none' | 'sm' | 'md' | 'lg';
  enableHoverAnimation?: boolean;
}

export const Card: React.FC<CardProps> = ({
  children,
  variant = 'default',
  padding = 'md',
  enableHoverAnimation = true,
  className = '',
  ...props
}) => {
  const variantStyles = {
    default: 'bg-white border border-slate-200/80 shadow-xs hover:border-slate-300 transition-colors duration-200',
    outline: 'bg-white border border-slate-200',
    subtle: 'bg-slate-50/70 border border-slate-200/60',
  };

  const paddingStyles = {
    none: 'p-0',
    sm: 'p-3 sm:p-4',
    md: 'p-5 sm:p-6',
    lg: 'p-6 sm:p-8',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
      whileHover={enableHoverAnimation ? { y: -3, transition: { duration: 0.2 } } : undefined}
      className={`rounded-2xl ${variantStyles[variant]} ${paddingStyles[padding]} ${className}`}
      {...(props as any)}
    >
      {children}
    </motion.div>
  );
};
