import { useId, type ComponentProps, type ReactNode } from "react";
import { ChevronDown, CircleAlert } from "lucide-react";

type FieldProps = {
  label?: string;
  helper?: string;
  error?: string;
  icon?: ReactNode;
};

// Status=Default/Error × State=Default/Hover/Focus/Filled — Figma › Inputs
function frame(error?: string) {
  return `group relative flex items-center rounded-lg border bg-shade-01 transition-colors
    focus-within:border-2 focus-within:border-shade-02
    ${error ? "border-error-02 bg-error-01 focus-within:border-error-02" : "border-neutral-06 hover:border-shade-02"}`;
}

function Help({ id, helper, error }: { id: string; helper?: string; error?: string }) {
  if (error)
    return (
      <p id={id} className="mt-1.5 flex items-center gap-1.5 text-xs text-error-02">
        <CircleAlert className="size-3.5 fill-error-02 text-shade-01" /> {error}
      </p>
    );
  if (helper)
    return (
      <p id={id} className="mt-1.5 text-xs text-neutral-07">
        {helper}
      </p>
    );
  return null;
}

export function Input({
  label,
  helper,
  error,
  icon,
  className = "",
  ...props
}: FieldProps & ComponentProps<"input">) {
  const id = useId();
  const helpId = `${id}-help`;
  return (
    <div className={className}>
      <div className={frame(error)}>
        <div className="flex min-w-0 flex-1 flex-col justify-center px-3 py-2">
          {label && (
            <label
              htmlFor={id}
              className={`text-micro ${error ? "text-error-02" : "text-neutral-07"}`}
            >
              {label}
            </label>
          )}
          <input
            id={id}
            aria-invalid={!!error || undefined}
            aria-describedby={helper || error ? helpId : undefined}
            className={`w-full bg-transparent text-sm text-shade-02 outline-none placeholder:text-neutral-07 ${
              label ? "" : "py-1"
            }`}
            {...props}
          />
        </div>
        {icon && <span className="pr-3 text-shade-02">{icon}</span>}
      </div>
      <Help id={helpId} helper={helper} error={error} />
    </div>
  );
}

export function Textarea({
  label,
  helper,
  error,
  className = "",
  ...props
}: FieldProps & ComponentProps<"textarea">) {
  const id = useId();
  return (
    <div className={className}>
      {label && (
        <label htmlFor={id} className="mb-2 block text-sm font-semibold">
          {label}
        </label>
      )}
      <textarea
        id={id}
        className={`min-h-28 w-full rounded-lg border p-3 text-sm outline-none placeholder:text-neutral-07 focus:border-2 focus:border-shade-02 ${
          error ? "border-error-02 bg-error-01" : "border-neutral-06 hover:border-shade-02"
        }`}
        {...props}
      />
      <Help id={`${id}-help`} helper={helper} error={error} />
    </div>
  );
}

/** Drop Down — Figma › Drop Down (with optional label and leading icon) */
export function Select({
  label,
  icon,
  className = "",
  children,
  ...props
}: Omit<FieldProps, "helper" | "error"> & ComponentProps<"select">) {
  const id = useId();
  return (
    <div className={`${frame()} ${className}`}>
      {icon && <span className="pl-3">{icon}</span>}
      <div className="flex min-w-0 flex-1 flex-col justify-center px-3 py-2">
        {label && (
          <label htmlFor={id} className="text-micro text-neutral-07">
            {label}
          </label>
        )}
        <select
          id={id}
          className={`w-full cursor-pointer appearance-none bg-transparent pr-6 text-sm outline-none ${
            label ? "" : "py-1"
          }`}
          {...props}
        >
          {children}
        </select>
      </div>
      <ChevronDown className="pointer-events-none absolute right-3 size-4" />
    </div>
  );
}
