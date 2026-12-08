export default function FormInput({
  id,
  label,
  type = 'text',
  value,
  onChange,
  placeholder,
  required = false,
  min,
  max,
  step,
  icon: Icon,
  error,
  helperText,
}) {
  return (
    <div className="space-y-1.5">
      <label
        htmlFor={id}
        className="block text-sm font-medium text-[#F5F2EB]"
      >
        {label}
        {required && <span className="ml-1 text-[#E6A23C]">*</span>}
      </label>

      <div className="relative">
        {Icon && (
          <Icon className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#A5A9AC]" />
        )}
        <input
          id={id}
          name={id}
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          required={required}
          min={min}
          max={max}
          step={step}
          className={`w-full rounded-lg border bg-[#111315] py-2.5 text-sm text-[#F5F2EB] placeholder-[#A5A9AC]/60 transition-colors focus:outline-none focus:ring-2 ${
            Icon ? 'pr-3.5 pl-10' : 'px-3.5'
          } ${
            error
              ? 'border-[#E05B5B] focus:border-[#E05B5B] focus:ring-[#E05B5B]/25'
              : 'border-[#2E3338] focus:border-[#E6A23C] focus:ring-[#E6A23C]/25'
          }`}
        />
      </div>

      {error && <p className="text-xs text-[#E05B5B]">{error}</p>}
      {!error && helperText && (
        <p className="text-xs text-[#A5A9AC]">{helperText}</p>
      )}
    </div>
  );
}
