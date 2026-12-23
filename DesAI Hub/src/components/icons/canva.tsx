import { cn } from "@/lib/utils";
import type { SVGProps } from "react";

export function CanvaIcon(props: SVGProps<SVGSVGElement>) {
    return (
        <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 256 256"
            {...props}
            className={cn("h-full w-full", props.className)}
        >
            <rect width="256" height="256" fill="none" />
            <circle cx="128" cy="128" r="96" fill="#00c4cc" />
            <path d="M149.2,149.2a32,32,0,1,1,0-42.4Z" fill="#fff" opacity="0.6" />
            <circle cx="106.8" cy="106.8" r="32" fill="#fff" />
        </svg>
    );
}
