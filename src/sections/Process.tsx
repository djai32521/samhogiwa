import React, { useRef } from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';
import { processSteps } from '../data';
import { EaveLine, Reveal, SplitReveal } from '../components/motion';

const Process: React.FC = () => {
    const ref = useRef<HTMLOListElement>(null);
    const { scrollYProgress } = useScroll({ target: ref, offset: ['start 70%', 'end 60%'] });
    const scaleY = useSpring(scrollYProgress, { stiffness: 100, damping: 30 });

    return (
        <section id="process" className="process section dark">
            <EaveLine className="eave-top" color="var(--paper)" />
            <div className="container process-grid">
                <div className="process-head">
                    <Reveal><span className="eyebrow eyebrow-light"><i /> PROCESS</span></Reveal>
                    <h2 className="h2"><SplitReveal text="상담부터 사후관리까지" inView /><br /><SplitReveal text="다섯 걸음" inView delay={0.3} className="gold" /></h2>
                    <Reveal delay={0.2}><p className="lead">처음 전화 주신 순간부터 준공 이후까지, 모든 과정을 투명하게 안내해 드립니다.</p></Reveal>
                </div>
                <ol ref={ref} className="steps">
                    <div className="steps-rail"><motion.span style={{ scaleY }} /></div>
                    {processSteps.map((s, i) => (
                        <motion.li key={s.title} className="step"
                            initial="off" whileInView="on" viewport={{ margin: '-45% 0px -45% 0px' }}>
                            <motion.span className="step-dot"
                                variants={{ off: { scale: 0.8, backgroundColor: 'rgba(20,18,15,1)', color: 'rgba(217,179,122,1)' }, on: { scale: 1, backgroundColor: 'rgba(217,179,122,1)', color: 'rgba(20,18,15,1)' } }}>
                                {i + 1}
                            </motion.span>
                            <motion.div variants={{ off: { opacity: 0.35, x: 0 }, on: { opacity: 1, x: 12 } }} transition={{ duration: 0.5 }}>
                                <small>STEP 0{i + 1}</small>
                                <h3>{s.title}</h3>
                                <p>{s.desc}</p>
                            </motion.div>
                        </motion.li>
                    ))}
                </ol>
            </div>
            <EaveLine className="eave-bottom" color="var(--paper)" flip />
        </section>
    );
};

export default Process;
