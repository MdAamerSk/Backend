export default function FormField({
  autoComplete,
  error,
  label,
  name,
  onChange,
  placeholder,
  type = "text",
  value,
}) {
  const errorId = `${name}-error`;
  return (
    <div>
      <label htmlFor={name} className="theme-label mb-2 block text-sm font-medium">
        {label}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        autoComplete={autoComplete}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        required
        className="theme-input h-11 w-full rounded-lg border px-3.5 text-sm outline-none transition"
      />
      {error && (
        <p id={errorId} className="theme-error-help mt-1 text-xs">
          {error}
        </p>
      )}
    </div>
  );
}
