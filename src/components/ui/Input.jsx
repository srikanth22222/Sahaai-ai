import React from "react";

export default function Input({
  label,
  type = "text",
  required = false,
  placeholder,
  value,
  onChange,
  className = "",
  ariaLabel,
  onKeyDown
}) {
  return (
    <div className="space-y-1 w-full text-left">
      {label && (
        <label className="text-[10px] text-black/60 dark:text-gray-400 uppercase font-bold select-none">
          {label}
        </label>
      )}
      <input
        type={type}
        required={required}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        onKeyDown={onKeyDown}
        className={`w-full bg-transparent border border-black/20 dark:border-white/20 rounded-xl h-11 px-4 text-xs text-black dark:text-white placeholder:text-black/30 dark:placeholder:text-white/30 focus:outline-none focus:border-black dark:focus:border-white transition-colors ${className}`}
        aria-label={ariaLabel}
      />
    </div>
  );
}
