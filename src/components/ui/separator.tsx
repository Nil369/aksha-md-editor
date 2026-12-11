import * as React from "react";
import * as SeparatorPrimitive from "@radix-ui/react-separator";
import { clsx } from "clsx";

export const Separator = React.forwardRef<
  React.ComponentRef<typeof SeparatorPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof SeparatorPrimitive.Root>
>(
  (
    { className, orientation = "vertical", decorative = true, ...props },
    ref
  ) => (
    <SeparatorPrimitive.Root
      ref={ref}
      decorative={decorative}
      orientation={orientation}
      className={clsx(
        "aksha-separator",
        orientation === "vertical"
          ? "aksha-separator--vertical"
          : "aksha-separator--horizontal",
        className
      )}
      {...props}
    />
  )
);
Separator.displayName = "Separator";
