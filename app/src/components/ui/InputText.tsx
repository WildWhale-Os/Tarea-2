'use client'

import React from 'react'

interface InputTextProps {
  label: string
  name: string
  value: string
  onChange: (value: string) => void
  onBlur?: () => void
  type?: 'text' | 'email' | 'password'
  placeholder?: string
  helperText?: string
  error?: string
  disabled?: boolean
  required?: boolean
}

export const InputText: React.FC<InputTextProps> = ({
  label,
  name,
  value,
  onChange,
  onBlur,
  type = 'text',
  placeholder,
  helperText,
  error,
  disabled = false,
  required = false,
}) => (
  <div className="flex flex-col gap-1">
    <label htmlFor={name} className="text-sm font-medium text-gray-700">
      {label}
      {required && <span className="ml-1 text-red-500">*</span>}
    </label>
    <input
      id={name}
      name={name}
      type={type}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      onBlur={onBlur}
      placeholder={placeholder}
      disabled={disabled}
      className={`
        rounded-lg border px-3 py-2 text-sm text-gray-900 placeholder-gray-400
        focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent
        disabled:bg-gray-50 disabled:cursor-not-allowed
        ${error ? 'border-red-400 bg-red-50' : 'border-gray-300 bg-white'}
      `}
    />
    {helperText && !error && <p className="text-xs text-gray-400">{helperText}</p>}
    {error && <p className="text-xs text-red-600">{error}</p>}
  </div>
)
