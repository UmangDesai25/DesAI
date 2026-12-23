import { cn } from "@/lib/utils";
import type { SVGProps } from "react";

export function GoogleStudioIcon(props: SVGProps<SVGSVGElement>) {
    return (
        <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="currentColor"
            {...props}
            className={cn("h-full w-full", props.className)}
        >
            <path d="M3 12h3V9h3v3h3v3H9v3H6v-3H3v-3zm7.5-6h3V3h-3v3zm0 15h3v-3h-3v3zm7.5-15h3V3h-3v3zm0 15h3v-3h-3v3zm-3.75-9h3V9h-3v3z" />
        </svg>
    );
}
