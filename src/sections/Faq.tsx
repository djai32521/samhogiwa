import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Plus } from 'lucide-react';
import { faqs } from '../data';
import { Reveal, SplitReveal } from '../components/motion';

const Faq: React.FC = () => {
    const [open, setOpen] = useState<number | null>(0);
    return (
        <section id="faq" className="faq section">
            <div className="container faq-grid">
                <div className="faq-head">
                    <Reveal><span className="eyebrow"><i /> FAQ</span></Reveal>
                    <h2 className="h2"><SplitReveal text="자주 묻는 질문" inView /></h2>
                    <Reveal delay={0.2}><p className="lead">궁금한 점이 더 있으시면 언제든 전화나 문자로 물어보세요.</p></Reveal>
                </div>
                <div className="faq-list">
                    {faqs.map((f, i) => (
                        <Reveal key={f.q} delay={i * 0.06} className={`faq-item ${open === i ? 'open' : ''}`}>
                            <button onClick={() => setOpen(open === i ? null : i)} aria-expanded={open === i}>
                                <em>Q{i + 1}</em>
                                <span>{f.q}</span>
                                <motion.i animate={{ rotate: open === i ? 135 : 0 }} transition={{ type: 'spring', stiffness: 300, damping: 20 }}><Plus size={20} /></motion.i>
                            </button>
                            <AnimatePresence initial={false}>
                                {open === i && (
                                    <motion.div className="faq-a" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}>
                                        <p>{f.a}</p>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </Reveal>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default Faq;
