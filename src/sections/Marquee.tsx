import React, { useRef } from 'react';
import { motion, useAnimationFrame, useMotionValue, useScroll, useSpring, useTransform, useVelocity, wrap } from 'framer-motion';
import { keywords } from '../data';

/** 스크롤 속도에 반응해 빨라지고 방향이 바뀌는 무한 키워드 띠 */
const Row: React.FC<{ base: number; outline?: boolean }> = ({ base, outline }) => {
    const x = useMotionValue(0);
    const { scrollY } = useScroll();
    const vel = useSpring(useVelocity(scrollY), { damping: 50, stiffness: 400 });
    const factor = useTransform(vel, [0, 1000], [0, 5], { clamp: false });
    const dir = useRef(1);
    const tx = useTransform(x, (v) => `${wrap(-50, 0, v)}%`);
    useAnimationFrame((_, delta) => {
        let move = dir.current * base * (delta / 1000);
        const f = factor.get();
        if (f < 0) dir.current = -1; else if (f > 0) dir.current = 1;
        move += dir.current * move * f;
        x.set(x.get() + move);
    });
    const items = [...keywords, ...keywords];
    return (
        <div className={`marquee-row ${outline ? 'outline' : ''}`}>
            <motion.div className="marquee-track" style={{ x: tx }}>
                {items.map((k, i) => (
                    <span key={i} className="marquee-item">{k}<svg viewBox="0 0 20 20" aria-hidden><circle cx="10" cy="10" r="7" /></svg></span>
                ))}
            </motion.div>
        </div>
    );
};

const Marquee: React.FC = () => (
    <section className="marquee" aria-label="시공 분야">
        <Row base={-2} />
        <Row base={2} outline />
    </section>
);

export default Marquee;
