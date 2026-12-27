import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";

export function PageHeader({ title, description, actions, badge }) {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <div className="flex flex-wrap items-center gap-2.5">
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            {title}
          </h1>
          {badge}
        </div>
        {description && (
          <p className="mt-1 text-sm text-slate-500">{description}</p>
        )}
      </div>
      {actions && (
        <div className="flex flex-wrap items-center gap-2.5">{actions}</div>
      )}
    </div>
  );
}

export function Card({
  children,
  className = "",
  padding = "p-5",
  interactive = false,
}) {
  return (
    <div
      className={`rounded-xl border border-slate-200/80 bg-white shadow-card transition-all duration-150 ${
        interactive ? "hover:-translate-y-0.5 hover:border-slate-300/90 hover:shadow-card-hover" : ""
      } ${padding} ${className}`}
    >
      {children}
    </div>
  );
}

export function StatCard({
  label,
  value,
  subtext,
  accent = "default",
  icon: Icon,
}) {
  const valueClass =
    accent === "green"
      ? "text-emerald-700"
      : accent === "red"
      ? "text-rose-600"
      : accent === "navy" || accent === "blue"
      ? "text-[#2563EB]"
      : "text-slate-900";

  const iconBgClass =
    accent === "green"
      ? "bg-emerald-50 text-emerald-600 border-emerald-100"
      : accent === "red"
      ? "bg-rose-50 text-rose-600 border-rose-100"
      : accent === "navy" || accent === "blue"
      ? "bg-blue-50 text-[#2563EB] border-blue-100"
      : "bg-slate-100 text-slate-600 border-slate-200/80";

  return (
    <Card interactive className="flex flex-col justify-between">
      <div className="flex items-start justify-between gap-3">
        <span className="text-xs font-medium text-slate-500">{label}</span>
        {Icon && (
          <div
            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${iconBgClass}`}
          >
            <Icon className="h-4 w-4" />
          </div>
        )}
      </div>
      <div
        className={`mt-2.5 text-2xl font-semibold tracking-tight tabular-nums ${valueClass}`}
      >
        {value}
      </div>
      {subtext && <p className="mt-1 text-xs text-slate-500">{subtext}</p>}
    </Card>
  );
}

export function Badge({ children, variant = "slate", className = "" }) {
  const variants = {
    slate: "bg-slate-100 text-slate-700 border-slate-200/80",
    navy: "bg-blue-50 text-[#2563EB] border-blue-100",
    blue: "bg-blue-50 text-[#2563EB] border-blue-100",
    green: "bg-emerald-50 text-emerald-700 border-emerald-200/70",
    amber: "bg-amber-50 text-amber-800 border-amber-200/80",
    red: "bg-rose-50 text-rose-700 border-rose-200/80",
  };
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${
        variants[variant] || variants.slate
      } ${className}`}
    >
      {children}
    </span>
  );
}

export function Button({
  children,
  variant = "primary",
  size = "md",
  className = "",
  disabled = false,
  type = "button",
  onClick,
  title,
}) {
  const base =
    "inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-all duration-150 active:scale-[0.98] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/30 disabled:cursor-not-allowed disabled:opacity-50 disabled:active:scale-100";
  const sizes = {
    sm: "px-3 py-1.5 text-xs",
    md: "px-4 py-2 text-sm",
  };
  const variants = {
    primary:
      "bg-[#2563EB] text-white shadow-sm hover:bg-[#1D4ED8]",
    secondary:
      "border border-slate-200 bg-white text-slate-700 shadow-sm hover:border-slate-300 hover:bg-slate-50",
    ghost: "text-slate-600 hover:bg-slate-100 hover:text-slate-900",
    danger:
      "border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100",
  };
  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      title={title}
      className={`${base} ${sizes[size]} ${variants[variant]} ${className}`}
    >
      {children}
    </button>
  );
}

export function ErrorBanner({ title = "Error", message, onRetry }) {
  return (
    <div className="animate-fade-in flex flex-col gap-3 rounded-xl border border-rose-200 bg-rose-50/90 p-4 text-sm text-rose-800 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-start gap-2.5">
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
        <div>
          <p className="font-medium">{title}</p>
          <p className="mt-0.5 text-rose-700">{message}</p>
        </div>
      </div>
      {onRetry && (
        <Button variant="secondary" size="sm" onClick={onRetry}>
          Retry
        </Button>
      )}
    </div>
  );
}

export function SuccessBanner({ message }) {
  return (
    <div className="animate-fade-in flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-sm text-emerald-800">
      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
      <span>{message}</span>
    </div>
  );
}

export function LoadingSpinner({ label = "Loading..." }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-14 text-sm text-slate-500">
      <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-blue-100 bg-blue-50">
        <Loader2 className="h-5 w-5 animate-spin text-[#2563EB]" />
      </div>
      <span>{label}</span>
    </div>
  );
}

export function SkeletonCard({ rows = 3 }) {
  return (
    <Card className="animate-pulse space-y-3">
      <div className="flex items-center justify-between">
        <div className="h-4 w-1/3 rounded bg-slate-200" />
        <div className="h-5 w-14 rounded-full bg-slate-200" />
      </div>
      {Array.from({ length: rows }).map((_, i) => (
        <div
          key={i}
          className="h-3 rounded bg-slate-100"
          style={{ width: `${85 - i * 15}%` }}
        />
      ))}
    </Card>
  );
}
