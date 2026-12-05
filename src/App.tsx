import React from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import Home from './pages/Home';
import FullGalleryPage from './pages/FullGalleryPage';
import BlogList from './pages/BlogList';
import BlogPost from './pages/BlogPost';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Loader from './components/Loader';
import { FloatingActions, MobileQuickBar, ScrollProgress } from './components/Chrome';

const Pages: React.FC = () => {
    const location = useLocation();
    return (
        <AnimatePresence mode="wait">
            <motion.div key={location.pathname} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.35 }}>
                <Routes location={location}>
                    <Route path="/" element={<Home />} />
                    <Route path="/gallery" element={<FullGalleryPage />} />
                    <Route path="/blog" element={<BlogList />} />
                    <Route path="/blog/:slug" element={<BlogPost />} />
                    <Route path="*" element={<Home />} />
                </Routes>
            </motion.div>
        </AnimatePresence>
    );
};

const App: React.FC = () => (
    <MotionConfig reducedMotion="never">
        <Router basename={import.meta.env.BASE_URL}>
            <Loader />
            <ScrollProgress />
            <Navbar />
            <Pages />
            <Footer />
            <FloatingActions />
            <MobileQuickBar />
        </Router>
    </MotionConfig>
);

export default App;
