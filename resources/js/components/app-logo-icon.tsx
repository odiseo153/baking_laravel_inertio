import type { SVGAttributes } from 'react';

export default function AppLogoIcon(props: SVGAttributes<SVGElement>) {
    return (
        <svg
            {...props}
            viewBox="0 0 40 40"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
        >
            {/* Pediment (roof triangle) */}
            <polygon
                points="20,3 38,13 2,13"
                fill="currentColor"
                opacity="0.95"
            />
            {/* Entablature (horizontal bar under pediment) */}
            <rect x="2" y="13" width="36" height="3.5" fill="currentColor" opacity="0.85" />
            {/* Three columns */}
            <rect x="6"  y="16.5" width="4.5" height="16" rx="0.5" fill="currentColor" opacity="0.9" />
            <rect x="17.75" y="16.5" width="4.5" height="16" rx="0.5" fill="currentColor" opacity="0.9" />
            <rect x="29.5" y="16.5" width="4.5" height="16" rx="0.5" fill="currentColor" opacity="0.9" />
            {/* Stylobate (base platform) */}
            <rect x="1" y="32.5" width="38" height="3" rx="0.5" fill="currentColor" opacity="0.85" />
            <rect x="3" y="35.5" width="34" height="2" rx="0.5" fill="currentColor" opacity="0.7" />
        </svg>
    );
}
