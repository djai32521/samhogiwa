import React, { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { useLocation, useNavigate } from 'react-router-dom';
import { navItems, PHONE, PHONE_RAW } from '../data';
import { scrollToId } from '../hooks/useMediaQuery';
import Logo from './Logo';

const Footer: React.FC = () => {
    const ref = useRef<HTMLElement>(null);
    const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end end'] });
    const x = useTransform(scrollYProgress, [0, 1], ['20%', '-5%']);
    const { pathname } = useLocation();
    const navigate = useNavigate();
    const go = (id: string) => (id === 'blog' ? navigate('/blog') : pathname === '/' ? scrollToId(id) : navigate(`/#${id}`));

    return (
        <footer ref={ref} className="footer">
            <div className="container footer-grid">
                <div>
                    <Logo light />
                    <p className="footer-desc">전통의 미와 현대의 기술을 접목하여 가장 안전하고 아름다운 지붕을 만듭니다. 오직 기와 한길만 걸어온 장인의 고집으로 고객님의 신뢰에 보답하겠습니다.</p>
                </div>
                <div>
                    <h4>바로가기</h4>
                    <ul>{navItems.map((n) => <li key={n.id}><button onClick={() => go(n.id)}>{n.name}</button></li>)}</ul>
                </div>
                <div>
                    <h4>사업자 정보</h4>
                    <ul className="biz">
                        <li><span>상호</span>삼호건축기와</li>
                        <li><span>대표</span>이병집</li>
                        <li><span>전화</span><a href={`tel:${PHONE_RAW}`}>{PHONE}</a></li>
                        <li><span>지역</span>전국 협의 시공</li>
                    </ul>
                </div>
            </div>
            <div className="footer-mega" aria-hidden>
                <motion.span style={{ x }}>SAMHO ROOF TILE · 삼호건축기와 ·</motion.span>
            </div>
            <div className="container footer-bottom">
                <p>© {new Date().getFullYear()} 삼호건축기와. All rights reserved.</p>
                <p>한식그을림기와 · 건식기와 · 전통한옥 철거 · 지붕누수공사</p>
            </div>
        </footer>
    );
};

export default Footer;
