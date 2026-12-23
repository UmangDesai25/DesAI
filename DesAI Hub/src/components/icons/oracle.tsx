import { cn } from "@/lib/utils";
import type { SVGProps } from "react";

export function OracleIcon(props: SVGProps<SVGSVGElement>) {
    return (
        <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            {...props}
            className={cn("h-full w-full", props.className)}
            fill="currentColor"
        >
            <path
                fill="#f80000"
                d="M13.56,16.72H10.44a4.57,4.57,0,0,1,0-9.14h3.12a4.57,4.57,0,0,1,0,9.14ZM10.79,15h2.77a2.82,2.82,0,1,0,0-5.64H10.79a2.82,2.82,0,1,0,0,5.64Z"
            />
        </svg>
    );
}
