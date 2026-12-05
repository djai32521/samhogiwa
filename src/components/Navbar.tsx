import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'framer-motion';
import { Menu, Phone, X } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { navItems, PHONE, PHONE_RAW } from '../data';
import { scrollToId } from '../hooks/useMediaQuery';
import Logo from './Logo';

const Navbar: React.FC = () => {
    const { scrollY } = useScroll();
    const [solid, setSolid] = useState(false);
    const [hidden, setHidden] = useState(false);
    const [open, setOpen] = useState(false);
    const [active, setActive] = useState('');
    const { pathname } = useLocation();
    const navigate = useNavigate();
    const onHome = pathname === '/';

    useMotionValueEvent(scrollY, 'change', (y) => {
        const prev = scrollY.getPrevious() ?? 0;
        setSolid(y > 60 || !onHome);
        setHidden(y > prev && y > window.innerHeight * 0.8 && !open);
    });
    useEffect(() => setSolid(window.scrollY > 60 || !onHome), [onHome]);

    // 현재 보고 있는 섹션 강조
    useEffect(() => {
        if (!onHome) return;
        const io = new IntersectionObserver(
            (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
            { rootMargin: '-45% 0px -50% 0px' },
        );
        navItems.forEach((n) => { const el = document.getElementById(n.id); if (el) io.observe(el); });
        return () => io.disconnect();
    }, [onHome]);

    useEffect(() => { document.body.style.overflow = open ? 'hidden' : ''; }, [open]);

    const go = (id: string) => {
        setOpen(false);
        if (id === 'blog') navigate('/blog');
        else if (onHome) scrollToId(id);
        else navigate(`/#${id}`);
    };

    return (
        <>
            <motion.header
                className={`nav ${solid ? 'nav-solid' : ''} ${open ? 'nav-open' : ''}`}
                animate={{ y: hidden ? '-110%' : '0%' }}
                transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            >
                <div className="container nav-inner">
                    <Link to="/" onClick={() => onHome && window.scrollTo({ top: 0, behavior: 'smooth' })} aria-label="삼호건축기와 홈">
                        <Logo light={!solid || open} />
                    </Link>
                    <nav className="nav-links" aria-label="주요 메뉴">
                        {navItems.map((n) => (
                            <button key={n.id} onClick={() => go(n.id)} className={active === n.id || (n.id === 'blog' && pathname.startsWith('/blog')) ? 'active' : ''}>
                                {n.name}
                                {(active === n.id || (n.id === 'blog' && pathname.startsWith('/blog'))) && <motion.span layoutId="nav-dot" className="nav-dot" />}
                            </button>
                        ))}
                    </nav>
                    <a className="nav-call" href={`tel:${PHONE_RAW}`}>
                        <span className="nav-call-icon"><Phone size={16} /></span>
                        {PHONE}
                    </a>
                    <button className="nav-burger" onClick={() => setOpen(!open)} aria-label={open ? '메뉴 닫기' : '메뉴 열기'} aria-expanded={open}>
                        {open ? <X size={26} /> : <Menu size={26} />}
                    </button>
                </div>
            </motion.header>

            <AnimatePresence>
                {open && (
                    <motion.div
                        className="mnav"
                        initial={{ clipPath: 'circle(0% at 92% 4%)' }}
                        animate={{ clipPath: 'circle(150% at 92% 4%)' }}
                        exit={{ clipPath: 'circle(0% at 92% 4%)' }}
                        transition={{ duration: 0.7, ease: [0.76, 0, 0.24, 1] }}
                    >
                        <ul>
                            {navItems.map((n, i) => (
                                <motion.li key={n.id} initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 + i * 0.06, duration: 0.6 }}>
                                    <button onClick={() => go(n.id)}><em>0{i + 1}</em>{n.name}</button>
                                </motion.li>
                            ))}
                        </ul>
                        <motion.a className="mnav-call" href={`tel:${PHONE_RAW}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.7 }}>
                            <Phone size={20} /> {PHONE}
                        </motion.a>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
};

export default Navbar;
