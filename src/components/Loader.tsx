import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

const ease = [0.76, 0, 0.24, 1] as const;
// 처마가 양 끝에서 치켜 올라간 한옥 지붕 실루엣
const ROOF = 'M10 92 C 40 88, 60 70, 90 58 L 150 30 L 210 58 C 240 70, 260 88, 290 92';
const RIDGE = 'M118 30 H182';

const Loader: React.FC = () => {
    const [show, setShow] = useState(() => !sessionStorage.getItem('samho-intro'));
    useEffect(() => {
        if (!show) return;
        document.documentElement.style.overflow = 'hidden';
        const t = setTimeout(() => {
            setShow(false);
            sessionStorage.setItem('samho-intro', '1');
        }, 2300);
        return () => { clearTimeout(t); document.documentElement.style.overflow = ''; };
    }, [show]);

    return (
        <AnimatePresence>
            {show && (
                <motion.div className="loader" exit={{ clipPath: 'inset(0 0 100% 0)' }} transition={{ duration: 0.9, ease }}>
                    <svg viewBox="0 0 300 140" className="loader-roof" aria-hidden>
                        <motion.path d={ROOF} fill="none" stroke="#d9b37a" strokeWidth="3" strokeLinecap="round"
                            initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.2, ease: 'easeInOut' }} />
                        <motion.path d={RIDGE} fill="none" stroke="#d9b37a" strokeWidth="5" strokeLinecap="round"
                            initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.5, delay: 0.9 }} />
                        {Array.from({ length: 9 }).map((_, i) => (
                            <motion.rect key={i} x={84 + i * 15} y={60} width="8" height="26" rx="4" fill="#d9b37a"
                                initial={{ y: -60, opacity: 0 }} animate={{ y: 0, opacity: 0.85 }}
                                transition={{ type: 'spring', stiffness: 380, damping: 18, delay: 0.7 + Math.abs(i - 4) * 0.07 }} />
                        ))}
                    </svg>
                    <div className="loader-text">
                        {Array.from('삼호건축기와').map((c, i) => (
                            <span className="split-mask" key={i}>
                                <motion.span className="split-char" initial={{ y: '110%' }} animate={{ y: 0 }} transition={{ duration: 0.8, ease, delay: 1 + i * 0.06 }}>{c}</motion.span>
                            </span>
                        ))}
                    </div>
                    <motion.div className="loader-sub" initial={{ opacity: 0, letterSpacing: '0.1em' }} animate={{ opacity: 1, letterSpacing: '0.5em' }} transition={{ duration: 1.2, delay: 1.3 }}>
                        SAMHO ROOF TILE
                    </motion.div>
                    <motion.div className="loader-bar" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 2.1, ease: 'easeInOut' }} />
                </motion.div>
            )}
        </AnimatePresence>
    );
};

export default Loader;
