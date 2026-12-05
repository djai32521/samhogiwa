import React, { useState } from 'react';
import { AnimatePresence, motion, useMotionValueEvent, useScroll, useSpring } from 'framer-motion';
import { ArrowUp, FileText, MessageSquare, Phone } from 'lucide-react';
import { PHONE_RAW } from '../data';
import { scrollToId } from '../hooks/useMediaQuery';
import { useLocation, useNavigate } from 'react-router-dom';

/** 상단 스크롤 진행 막대 */
export const ScrollProgress: React.FC = () => {
    const { scrollYProgress } = useScroll();
    const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 25 });
    return <motion.div className="progress" style={{ scaleX }} />;
};

/** 데스크톱 우측 하단 플로팅 버튼 (전화 + 맨 위로) */
export const FloatingActions: React.FC = () => {
    const { scrollYProgress, scrollY } = useScroll();
    const [show, setShow] = useState(false);
    useMotionValueEvent(scrollY, 'change', (y) => setShow(y > 600));
    return (
        <div className="fab">
            <a href={`tel:${PHONE_RAW}`} className="fab-call" aria-label="전화 상담">
                <span className="pulse" /><span className="pulse pulse-2" />
                <Phone size={22} />
            </a>
            <AnimatePresence>
                {show && (
                    <motion.button
                        className="fab-top" aria-label="맨 위로"
                        initial={{ opacity: 0, scale: 0.4 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.4 }}
                        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                    >
                        <svg className="fab-ring" viewBox="0 0 52 52"><motion.circle cx="26" cy="26" r="24" style={{ pathLength: scrollYProgress }} /></svg>
                        <ArrowUp size={20} />
                    </motion.button>
                )}
            </AnimatePresence>
        </div>
    );
};

/** 모바일 하단 고정 퀵바 */
export const MobileQuickBar: React.FC = () => {
    const { pathname } = useLocation();
    const navigate = useNavigate();
    return (
        <div className="quickbar">
            <a href={`tel:${PHONE_RAW}`}><Phone size={18} /> 전화상담</a>
            <a href={`sms:${PHONE_RAW}`}><MessageSquare size={18} /> 문자문의</a>
            <button onClick={() => (pathname === '/' ? scrollToId('contact') : navigate('/#contact'))}><FileText size={18} /> 견적요청</button>
        </div>
    );
};
