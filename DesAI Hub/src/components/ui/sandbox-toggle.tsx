"use client";

import * as React from "react";
import * as SwitchPrimitives from "@radix-ui/react-switch";
import { cn } from "@/lib/utils";
import { Shield, ShieldAlert } from "lucide-react";

/**
 * Agentic Sandbox Toggle
 * Tech-noir aesthetic: Deep zinc background, Neon Cyan accents.
 */
const SandboxToggle = React.forwardRef<
  React.ElementRef<typeof SwitchPrimitives.Root>,
  React.ComponentPropsWithoutRef<typeof SwitchPrimitives.Root> & {
    label?: string;
  }
>(({ className, label, ...props }, ref) => (
  <div className="flex items-center space-x-3">
    <SwitchPrimitives.Root
      className={cn(
        "peer inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950 disabled:cursor-not-allowed disabled:opacity-50",
        "data-[state=checked]:bg-cyan-500 data-[state=unchecked]:bg-zinc-800",
        "shadow-[0_0_10px_rgba(0,255,255,0.2)] data-[state=checked]:shadow-[0_0_15px_rgba(0,255,255,0.6)]",
        className
      )}
      {...props}
      ref={ref}
    >
      <SwitchPrimitives.Thumb
        className={cn(
          "pointer-events-none flex items-center justify-center h-5 w-5 rounded-full bg-zinc-950 shadow-lg ring-0 transition-transform data-[state=checked]:translate-x-5 data-[state=unchecked]:translate-x-0"
        )}
      >
        {props.checked ? (
          <Shield className="h-3 w-3 text-cyan-400" />
        ) : (
          <ShieldAlert className="h-3 w-3 text-zinc-500" />
        )}
      </SwitchPrimitives.Thumb>
    </SwitchPrimitives.Root>
    {label && (
      <label className="text-sm font-medium text-zinc-300 drop-shadow-[0_0_2px_rgba(255,255,255,0.1)]">
        {label}
      </label>
    )}
  </div>
));
SandboxToggle.displayName = SwitchPrimitives.Root.displayName;

export { SandboxToggle };
