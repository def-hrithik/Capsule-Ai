import * as React from "react";
import { cn } from "cn";

export interface ContainerProps extends React.ComponentProps<"div"> {
  children: React.ReactNode;
}

export function Container({ className, children, ...props }: ContainerProps) {
  return (
    <div
      className={cn(
        "mx-auto w-full max-w-280 min-w-0 px-4 sm:px-6 lg:px-8",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
