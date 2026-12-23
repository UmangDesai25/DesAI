import { cn } from "@/lib/utils";
import type { SVGProps } from "react";

export function GoogleDriveIcon(props: SVGProps<SVGSVGElement>) {
    return (
        <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            {...props}
            className={cn("h-full w-full", props.className)}
        >
            <path fill="#4CAF50" d="m8.26,15.2,6.58-11.4,4.9,8.5h-9.8z"/>
            <path fill="#FFC107" d="m3.15,17.47,4.9-8.5,4.9,8.5h-9.8z"/>
            <path fill="#1976D2" d="m11.39,3.47-4.9,8.5h9.8l4.9-8.5h-9.8z"/>
        </svg>
    );
}
