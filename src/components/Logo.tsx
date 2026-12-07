import React from 'react';

/** 삼호건축기와 SH 엠블럼 로고 */
const Logo: React.FC<{ light?: boolean }> = ({ light }) => (
    <span className={`logo ${light ? 'logo-light' : ''}`}>
        <img src="/logo.png" alt="" className="logo-mark" width="42" height="42" />
        <span className="logo-text">
            <strong>삼호건축기와</strong>
            <small>SAMHO ROOF TILE</small>
        </span>
    </span>
);

export default Logo;
