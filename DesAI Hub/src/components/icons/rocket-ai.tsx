import { cn } from "@/lib/utils";
import type { SVGProps } from "react";

export function RocketAiIcon(props: SVGProps<SVGSVGElement>) {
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
            <path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.3.05-3.11.65-.9.09-2.3-.05-3.11-1.26-1.5-5-2-5-2s.74 3.5 2 5Z" />
            <path d="M14 6c-1.5-1.5-3-3.5-3-3.5s-2 2-3.5 3.5c-1.5 1.5-3.5 3-3.5 3s2 2 3.5 3.5c1.5 1.5 3.5 3.5 3.5 3.5s2-2 3.5-3.5c1.5-1.5 3.5-3 3.5-3s-2-2-3.5-3.5Z" />
            <path d="M15 12.34c.84-.71 2.3-.7 3.11.05.9.65 2.3.09 3.11-.05 1.5-1.26 2-5 2-5s-3.74.5-5 2c-.71.84-.7 2.3-.05 3.11Z" />
        </svg>
    );
}
