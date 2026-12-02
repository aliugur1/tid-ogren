import type { ButtonHTMLAttributes } from "react";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "secondary" | "danger" };

export function Button({ variant = "primary", type = "button", className = "", ...props }: Props) {
  return <button type={type} className={`btn btn-${variant} ${className}`} {...props} />;
}
