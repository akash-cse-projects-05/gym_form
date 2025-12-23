import * as React from 'react';

function Logo(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 100 100"
      aria-hidden="true"
      {...props}
    >
      <g fill="currentColor">
        <path d="M20,15 L50,85 L80,15 L65,15 L50,55 L35,15 L20,15 Z" />
        <circle cx="50" cy="50" r="10" opacity="0.5" />
      </g>
    </svg>
  );
}

export default Logo;
