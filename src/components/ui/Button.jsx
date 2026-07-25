import React from "react";

export default function Button({
  children,
  onClick,
  type = "button",
  variant = "primary",
  className = "",
  disabled,
  ariaLabel
}) {
  const base = "font-extrabold rounded-xl transition-all flex items-center justify-center gap-1.5 focus:outline-none focus:ring-1 focus:ring-current active:scale-[0.98] disabled:opacity-50 disabled:scale-100 disabled:pointer-events-none select-none text-xs";
  
  // Strict monochrome high-contrast variants
  const variants = {
    primary: "bg-black text-white dark:bg-white dark:text-black border border-black dark:border-white hover:opacity-85 shadow-sm",
    secondary: "bg-transparent text-black dark:text-white border border-black/20 dark:border-white/20 hover:bg-black/5 dark:hover:bg-white/5",
    danger: "bg-black text-white dark:bg-white dark:text-black border-2 border-black dark:border-white hover:opacity-85 font-black uppercase tracking-wider",
    success: "bg-black text-white dark:bg-white dark:text-black border border-black dark:border-white hover:opacity-85",
  };

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`${base} ${variants[variant]} ${className}`}
      aria-label={ariaLabel}
    >
      {children}
    </button>
  );
}
