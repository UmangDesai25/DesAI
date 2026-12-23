import { cn } from "@/lib/utils";
import type { SVGProps } from "react";

export function GoogleDeveloperIcon(props: SVGProps<SVGSVGElement>) {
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
            <path d="m7 16-4-4 4-4" />
            <path d="m17 8 4 4-4 4" />
            <path d="m14 4-4 16" />
        </svg>
    );
}
