import { useEffect } from 'react';
import { BrowserRouter, HashRouter, MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { LangProvider, useLang } from './i18n.jsx';
import Header from './components/Header.jsx';
import Footer from './components/Footer.jsx';
import Home from './pages/Home.jsx';
import Projects from './pages/Projects.jsx';
import ProjectDetail from './pages/ProjectDetail.jsx';
import Awards from './pages/Awards.jsx';
import Blog from './pages/Blog.jsx';
import Post from './pages/Post.jsx';
import About from './pages/About.jsx';
import Contact from './pages/Contact.jsx';
import NotFound from './pages/NotFound.jsx';
import { projects } from './content.js';
import { preloadTransitions } from './transitions/index.jsx';

// VITE_ROUTER=hash para GitHub Pages; o padrão (browser) é o ideal na Vercel/Netlify.
const mode = import.meta.env.VITE_ROUTER;
const Router = mode === 'memory' ? MemoryRouter : mode === 'hash' ? HashRouter : BrowserRouter;

function Shell() {
  const { pathname } = useLocation();
  const { t } = useLang();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  // Baixa as imagens das transições dos projetos logo depois que o site abre.
  useEffect(() => {
    const id = setTimeout(() => preloadTransitions(projects.map((p) => p.transition)), 800);
    return () => clearTimeout(id);
  }, []);

  return (
    <>
      <a href="#main" className="skip-link">{t('skip')}</a>
      <Header />
      <main id="main" className="page" key={pathname} tabIndex={-1}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/projects" element={<Projects />} />
          <Route path="/projects/:id" element={<ProjectDetail />} />
          <Route path="/awards" element={<Awards />} />
          <Route path="/blog" element={<Blog />} />
          <Route path="/blog/:slug" element={<Post />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
    </>
  );
}

export default function App() {
  return (
    <LangProvider>
      <Router basename={mode ? undefined : import.meta.env.BASE_URL}>
        <Shell />
      </Router>
    </LangProvider>
  );
}
