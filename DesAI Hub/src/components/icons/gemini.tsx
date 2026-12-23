import { cn } from "@/lib/utils";
import type { SVGProps } from "react";

export function GeminiIcon(props: SVGProps<SVGSVGElement>) {
    return (
        <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            {...props}
            className={cn("h-full w-full", props.className)}
        >
            <path 
                d="M12 2L14.4 7.2L19.6 9.6L14.4 12L12 17.2L9.6 12L4.4 9.6L9.6 7.2L12 2Z" 
                fill="url(#gemini_gradient)" 
            />
            <defs>
                <linearGradient id="gemini_gradient" x1="4.4" y1="2" x2="19.6" y2="17.2" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#4285F4" />
                    <stop offset="0.33" stopColor="#34A853" />
                    <stop offset="0.66" stopColor="#FBBC05" />
                    <stop offset="1" stopColor="#EA4335" />
                </linearGradient>
            </defs>
        </svg>
    );
}
