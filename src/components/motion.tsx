import React, { useEffect, useRef, useState } from 'react';
import { animate, motion, useInView, useMotionValue, useSpring, useTransform, MotionValue, useScroll } from 'framer-motion';

const ease = [0.22, 1, 0.36, 1] as const;

/** 글자 단위로 마스크 안에서 솟아오르는 텍스트 */
export const SplitReveal: React.FC<{ text: string; delay?: number; className?: string; stagger?: number; inView?: boolean }> = ({ text, delay = 0, className, stagger = 0.035, inView = false }) => {
    const words = text.split(' ');
    let n = 0;
    // 부모 span이 화면 진입을 감지하고, 마스크 안의 글자들은 variants로 따라 움직임
    const trigger = inView
        ? { initial: 'hidden', whileInView: 'show', viewport: { once: true, margin: '-8% 0px' } }
        : { initial: 'hidden', animate: 'show' };
    return (
        <motion.span className={`split ${className ?? ''}`} aria-label={text} {...trigger}>
            {words.map((w, wi) => (
                <React.Fragment key={wi}>
                    {wi > 0 && ' '}
                    <span className="split-word" aria-hidden>
                        {Array.from(w).map((c) => {
                            const i = n++;
                            return (
                                <span className="split-mask" key={i}>
                                    <motion.span
                                        className="split-char"
                                        variants={{ hidden: { y: '110%' }, show: { y: '0%' } }}
                                        transition={{ duration: 0.9, ease, delay: delay + i * stagger }}
                                    >
                                        {c}
                                    </motion.span>
                                </span>
                            );
                        })}
                    </span>
                </React.Fragment>
            ))}
        </motion.span>
    );
};

/** 스크롤 진입 시 아래에서 떠오르는 블록 */
export const Reveal: React.FC<{ children: React.ReactNode; delay?: number; y?: number; x?: number; className?: string; as?: 'div' | 'li' | 'p' }> = ({ children, delay = 0, y = 40, x = 0, className, as = 'div' }) => {
    const C = motion[as] as typeof motion.div;
    return (
        <C
            className={className}
            initial={{ opacity: 0, y, x }}
            whileInView={{ opacity: 1, y: 0, x: 0 }}
            viewport={{ once: true, margin: '-8% 0px' }}
            transition={{ duration: 0.9, ease, delay }}
        >
            {children}
        </C>
    );
};

/** 화면에 들어오면 0부터 카운트업 */
export const Counter: React.FC<{ to: number; duration?: number }> = ({ to, duration = 2 }) => {
    const ref = useRef<HTMLSpanElement>(null);
    const inView = useInView(ref, { once: true, margin: '-10% 0px' });
    const [val, setVal] = useState(0);
    useEffect(() => {
        if (!inView) return;
        const c = animate(0, to, { duration, ease: [0.16, 1, 0.3, 1], onUpdate: (v) => setVal(Math.round(v)) });
        return () => c.stop();
    }, [inView, to, duration]);
    return <span ref={ref}>{val.toLocaleString()}</span>;
};

/** 커서를 따라 살짝 끌려오는 자석 버튼 */
export const Magnetic: React.FC<{ children: React.ReactNode; strength?: number; className?: string }> = ({ children, strength = 0.35, className }) => {
    const ref = useRef<HTMLDivElement>(null);
    const x = useSpring(0, { stiffness: 200, damping: 15, mass: 0.3 });
    const y = useSpring(0, { stiffness: 200, damping: 15, mass: 0.3 });
    return (
        <motion.div
            ref={ref}
            className={`magnetic ${className ?? ''}`}
            style={{ x, y }}
            onPointerMove={(e) => {
                if (e.pointerType !== 'mouse' || !ref.current) return;
                const r = ref.current.getBoundingClientRect();
                x.set((e.clientX - r.left - r.width / 2) * strength);
                y.set((e.clientY - r.top - r.height / 2) * strength);
            }}
            onPointerLeave={() => { x.set(0); y.set(0); }}
        >
            {children}
        </motion.div>
    );
};

/** 마우스 위치에 따라 3D로 기울어지는 카드 */
export const TiltCard: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className }) => {
    const mx = useMotionValue(0.5);
    const my = useMotionValue(0.5);
    const rx = useSpring(useTransform(my, [0, 1], [10, -10]), { stiffness: 150, damping: 18 });
    const ry = useSpring(useTransform(mx, [0, 1], [-10, 10]), { stiffness: 150, damping: 18 });
    const glare = useTransform([mx, my] as MotionValue[], ([a, b]: number[]) => `radial-gradient(circle at ${a * 100}% ${b * 100}%, rgba(255,255,255,.35), transparent 55%)`);
    return (
        <motion.div
            className={`tilt ${className ?? ''}`}
            style={{ rotateX: rx, rotateY: ry, transformPerspective: 900 }}
            onPointerMove={(e) => {
                if (e.pointerType !== 'mouse') return;
                const r = e.currentTarget.getBoundingClientRect();
                mx.set((e.clientX - r.left) / r.width);
                my.set((e.clientY - r.top) / r.height);
            }}
            onPointerLeave={() => { mx.set(0.5); my.set(0.5); }}
        >
            {children}
            <motion.span className="tilt-glare" style={{ background: glare }} />
        </motion.div>
    );
};

/** 스크롤에 따라 단어가 하나씩 밝아지는 문단 */
export const ScrollWords: React.FC<{ text: string; className?: string }> = ({ text, className }) => {
    const ref = useRef<HTMLParagraphElement>(null);
    const { scrollYProgress } = useScroll({ target: ref, offset: ['start 85%', 'end 45%'] });
    const words = text.split(' ');
    return (
        <p ref={ref} className={`scroll-words ${className ?? ''}`}>
            {words.map((w, i) => (
                <Word key={i} progress={scrollYProgress} range={[i / words.length, (i + 1) / words.length]}>{w}</Word>
            ))}
        </p>
    );
};
const Word: React.FC<{ children: string; progress: MotionValue<number>; range: [number, number] }> = ({ children, progress, range }) => {
    const opacity = useTransform(progress, range, [0.14, 1]);
    return <motion.span style={{ opacity }}>{children} </motion.span>;
};

/** 기와 막새가 늘어선 처마선 SVG (섹션 구분선) */
export const EaveLine: React.FC<{ className?: string; color?: string; flip?: boolean }> = ({ className, color = 'currentColor', flip }) => {
    const n = 48;
    const w = 40;
    let d = `M0 0 H${n * w} V10`;
    for (let i = n - 1; i >= 0; i--) d += ` H${i * w + w} a${w / 2} ${w / 2.4} 0 0 1 ${-w} 0`;
    d += ' Z';
    return (
        <svg className={`eave ${className ?? ''}`} viewBox={`0 0 ${n * w} 28`} preserveAspectRatio="none" style={{ transform: flip ? 'scaleY(-1)' : undefined }} aria-hidden>
            <path d={d} fill={color} />
        </svg>
    );
};

export { ease };
