import React, { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import Hero from '../sections/Hero';
import Marquee from '../sections/Marquee';
import About from '../sections/About';
import Services from '../sections/Services';
import Process from '../sections/Process';
import Strengths from '../sections/Strengths';
import Gallery from '../sections/Gallery';
import Faq from '../sections/Faq';
import BlogPreview from '../sections/BlogPreview';
import Contact from '../sections/Contact';

const Home: React.FC = () => {
    const { hash } = useLocation();
    useEffect(() => {
        if (!hash) return;
        const t = setTimeout(() => document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth' }), 300);
        return () => clearTimeout(t);
    }, [hash]);
    return (
        <main>
            <Hero />
            <Marquee />
            <About />
            <Services />
            <Process />
            <Strengths />
            <Gallery limit={12} />
            <BlogPreview />
            <Faq />
            <Contact />
        </main>
    );
};

export default Home;
