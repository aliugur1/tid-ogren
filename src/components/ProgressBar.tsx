// value is 0..1; only transform animates, so the bar stays off the layout path
export function ProgressBar({ value, label }: { value: number; label: string }) {
  const v = Math.min(1, Math.max(0, value));
  return (
    <div role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(v * 100)} className="progress">
      <div className="progress-fill" style={{ transform: `scaleX(${v})` }} />
    </div>
  );
}
