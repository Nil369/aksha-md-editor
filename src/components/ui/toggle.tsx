import * as React from "react";
import * as TogglePrimitive from "@radix-ui/react-toggle";
import { clsx } from "clsx";

export const Toggle = React.forwardRef<
  React.ComponentRef<typeof TogglePrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof TogglePrimitive.Root>
>(({ className, ...props }, ref) => (
  <TogglePrimitive.Root
    ref={ref}
    className={clsx("aksha-toggle", className)}
    {...props}
  />
));
Toggle.displayName = "Toggle";
