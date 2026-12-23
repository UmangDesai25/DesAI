import { cn } from "@/lib/utils";
import type { SVGProps } from "react";

export function OpenAIIcon(props: SVGProps<SVGSVGElement>) {
    return (
        <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="currentColor"
            {...props}
            className={cn("h-full w-full", props.className)}
        >
            <path d="M22.28 12.17a6.29 6.29 0 0 0-1.8-4.4c.12-.07.24-.15.35-.23a6.34 6.34 0 0 0 2.22-4.7 6.35 6.35 0 0 0-10.74-4.5h-.02a6.35 6.35 0 0 0-11 5.92 6.35 6.35 0 0 0-1.12 7.15 6.34 6.34 0 0 0 1.8 4.4c-.12.07-.24.15-.35.23a6.34 6.34 0 0 0-2.22 4.7 6.35 6.35 0 0 0 10.74 4.5h.02a6.35 6.35 0 0 0 11-5.92 6.35 6.35 0 0 0 1.12-7.15c-.01.01-.01.01 0 0" />
        </svg>
    );
}
