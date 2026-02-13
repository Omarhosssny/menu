import React from 'react';

const Button = ({
  children,
  onClick,
  variant = 'primary',
  size = 'md',
  disabled = false,
  type = 'button',
  className = '',
  ...props
}) => {
  const variants = {
    primary:
      'bg-primary-600 text-white hover:bg-primary-700 shadow-sm hover:shadow focus:ring-primary-500',
    secondary:
      'bg-ink-100 text-ink-900 hover:bg-ink-200 shadow-sm hover:shadow focus:ring-ink-400',
    danger:
      'bg-red-600 text-white hover:bg-red-700 shadow-sm hover:shadow focus:ring-red-500',
    success:
      'bg-emerald-600 text-white hover:bg-emerald-700 shadow-sm hover:shadow focus:ring-emerald-500',
    outline:
      'border border-ink-300 text-ink-900 hover:bg-ink-50 shadow-sm hover:shadow focus:ring-ink-400',
  };

  const sizes = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2 text-base',
    lg: 'px-6 py-3 text-lg',
  };

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`
        ${variants[variant]}
        ${sizes[size]}
        ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
        rounded-xl font-semibold transition-all duration-200
        active:scale-[0.99]
        focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-white
        ${className}
      `}
      {...props}
    >
      {children}
    </button>
  );
};

export default Button;
