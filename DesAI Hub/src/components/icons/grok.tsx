import { cn } from "@/lib/utils";
import type { SVGProps } from "react";

export function GrokIcon(props: SVGProps<SVGSVGElement>) {
    return (
        <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            {...props}
            className={cn("h-full w-full", props.className)}
        >
            <circle cx="12" cy="12" r="10" fill="black" />
            <path 
                d="M17 7L7 17M7 7L17 17" 
                stroke="white" 
                strokeWidth="2.5" 
                strokeLinecap="round" 
            />
            <path 
                d="M12 2C6.48 2 2 6.48 2 12C2 17.52 6.48 22 12 22C17.52 22 22 17.52 22 12C22 6.48 17.52 2 12 2Z" 
                stroke="black" 
                strokeWidth="2"
            />
        </svg>
    );
}
