import * as React from "react";
import { clsx } from "clsx";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "default" | "ghost" | "outline" | "secondary";
  size?: "default" | "sm" | "icon";
  active?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = "ghost",
      size = "icon",
      active = false,
      type = "button",
      ...props
    },
    ref
  ) => {
    return (
      <button
        ref={ref}
        type={type}
        data-state={active ? "on" : "off"}
        className={clsx(
          "aksha-btn",
          `aksha-btn--${variant}`,
          `aksha-btn--${size}`,
          active && "aksha-btn--active",
          className
        )}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";
