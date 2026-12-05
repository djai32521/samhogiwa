import React from 'react';

/** 수막새(원형 기와 끝) 모티브 로고 마크 */
const Logo: React.FC<{ light?: boolean }> = ({ light }) => (
    <span className={`logo ${light ? 'logo-light' : ''}`}>
        <svg viewBox="0 0 40 40" className="logo-mark" aria-hidden>
            <circle cx="20" cy="20" r="18" fill="none" stroke="currentColor" strokeWidth="2.2" />
            <circle cx="20" cy="20" r="12.5" fill="none" stroke="currentColor" strokeWidth="1.2" strokeDasharray="2 2.6" />
            <path d="M20 11 C 23 16, 23 24, 20 29 C 17 24, 17 16, 20 11 Z M11 20 C 16 17, 24 17, 29 20 C 24 23, 16 23, 11 20 Z" fill="currentColor" />
            <circle cx="20" cy="20" r="2.6" fill="var(--clay)" />
        </svg>
        <span className="logo-text">
            <strong>삼호건축기와</strong>
            <small>SAMHO ROOF TILE</small>
        </span>
    </span>
);

export default Logo;
