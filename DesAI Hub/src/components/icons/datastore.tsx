import { cn } from "@/lib/utils";
import type { SVGProps } from "react";

export function DataStoreIcon(props: SVGProps<SVGSVGElement>) {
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
            <path d="M4.62 16.22L3.15 13.3a1 1 0 0 1 .42-1.26l8-4.62a1 1 0 0 1 1.26.42l4.62 8a1 1 0 0 1-.42 1.26l-8 4.62a1 1 0 0 1-1.26-.42z" />
            <path d="M10.26 6.37L15 15.26" />
            <path d="M11.23 20.37L12.5 15.5l-4.75-2.74" />
        </svg>
    );
}
