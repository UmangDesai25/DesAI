import { cn } from "@/lib/utils";
import type { SVGProps } from "react";

export function ClaudeIcon(props: SVGProps<SVGSVGElement>) {
    return (
        <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="currentColor"
            {...props}
            className={cn("h-full w-full", props.className)}
        >
            <path 
                d="M12 2L13.8 8.2H20.2L15 12L16.8 18.2L12 14.4L7.2 18.2L9 12L3.8 8.2H10.2L12 2Z" 
                fill="#D97757" 
            />
            <path 
                d="M12 0L14.7 7H22L16.2 11.2L18.4 18.2L12 14L5.6 18.2L7.8 11.2L2 7H9.3L12 0Z" 
                fill="#D97757" 
                opacity="0.3"
            />
        </svg>
    );
}
