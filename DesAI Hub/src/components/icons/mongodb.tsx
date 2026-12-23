import { cn } from "@/lib/utils";
import type { SVGProps } from "react";

export function MongoDbIcon(props: SVGProps<SVGSVGElement>) {
    return (
        <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            {...props}
            className={cn("h-full w-full", props.className)}
            fill="none"
            stroke="currentColor"
            strokeWidth="1"
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            <path 
                d="M12,2A10,10,0,0,0,7.5,20.91V14.39A5.3,5.3,0,0,1,12,9a5.3,5.3,0,0,1,4.5,5.39v6.52A10,10,0,0,0,12,2Z"
                fill="#4CAF50"
                stroke="none"
            />
            <path 
                d="M12,9a5.3,5.3,0,0,0-4.5,5.39v2.82A3.9,3.9,0,0,1,12,13.3a3.9,3.9,0,0,1,4.5,3.89v-2.8A5.3,5.3,0,0,0,12,9Z"
                fill="#3F51B5"
                stroke="none"
            />
        </svg>
    );
}
