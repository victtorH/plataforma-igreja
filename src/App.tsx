import { useEffect, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { AgendaTab } from './components/mobile/AgendaTab';
import { AmorEmAcaoTab } from './components/mobile/AmorEmAcaoTab';
import { BlogPage } from './components/pages/BlogPage';
import { BlogPostDetailPage } from './components/pages/BlogPostDetailPage';
import { HomePage } from './components/pages/HomePage';
import { BLOG_ARTICLES } from './data/churchData';
import { buildSiteHash, parseSiteRoute, type SiteRoutePage } from './lib/blogEngine';

export type SitePage = SiteRoutePage;

interface PersistedState {
  confirmedBanners: string[];
  reminders: string[];
  joinedActions: string[];
  likedActions: string[];
  interestedMinistries: string[];
}

const STORAGE_KEY = 'santuario_da_fe_site_state_v1';

const DEFAULT_STATE: PersistedState = {
  confirmedBanners: [],
  reminders: [],
  joinedActions: [],
  likedActions: ['cestas-familia'],
  interestedMinistries: [],
};

function loadInitialState(): PersistedState {
  if (typeof window === 'undefined') return DEFAULT_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return {
      confirmedBanners: Array.isArray(parsed.confirmedBanners) ? parsed.confirmedBanners : [],
      reminders: Array.isArray(parsed.reminders) ? parsed.reminders : [],
      joinedActions: Array.isArray(parsed.joinedActions) ? parsed.joinedActions : [],
      likedActions: Array.isArray(parsed.likedActions) ? parsed.likedActions : ['cestas-familia'],
      interestedMinistries: Array.isArray(parsed.interestedMinistries)
        ? parsed.interestedMinistries
        : [],
    };
  } catch {
    return DEFAULT_STATE;
  }
}

function initialRoute() {
  if (typeof window === 'undefined') {
    return { page: 'inicio' as SitePage, postId: null as string | null };
  }
  return parseSiteRoute(window.location.hash);
}

export default function App() {
  const [route, setRoute] = useState(initialRoute);
  const [state, setState] = useState<PersistedState>(loadInitialState);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage restrictions
    }
  }, [state]);

  useEffect(() => {
    const handleRouteSync = () => {
      setRoute(parseSiteRoute(window.location.hash));
      window.scrollTo({ top: 0, behavior: 'instant' });
    };
    window.addEventListener('hashchange', handleRouteSync);
    window.addEventListener('popstate', handleRouteSync);
    return () => {
      window.removeEventListener('hashchange', handleRouteSync);
      window.removeEventListener('popstate', handleRouteSync);
    };
  }, []);

  const navigateTo = (nextPage: SitePage, postId: string | null = null) => {
    setRoute({ page: nextPage, postId });
    const nextHash = buildSiteHash(nextPage, postId);
    if (window.location.hash !== nextHash) {
      window.history.pushState(null, '', nextHash);
    }
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const handleNavigate = (nextPage: SitePage) => {
    navigateTo(nextPage, null);
  };

  const handleOpenBlogPost = (postId: string) => {
    navigateTo('blog-post', postId);
  };

  const toggleInList = (key: keyof PersistedState, id: string) => {
    setState((prev) => {
      const exists = prev[key].includes(id);
      return {
        ...prev,
        [key]: exists ? prev[key].filter((item) => item !== id) : [...prev[key], id],
      };
    });
  };

  const activeArticle =
    BLOG_ARTICLES.find((article) => article.id === route.postId) ?? BLOG_ARTICLES[0];

  return (
    <MotionConfig reducedMotion="user">
      {route.page === 'calendario' && (
        <AgendaTab
          reminders={state.reminders}
          onToggleReminder={(id) => toggleInList('reminders', id)}
          onNavigate={handleNavigate}
        />
      )}

      {route.page === 'amor' && (
        <AmorEmAcaoTab
          joinedActions={state.joinedActions}
          onToggleJoinAction={(id) => toggleInList('joinedActions', id)}
          likedActions={state.likedActions}
          onToggleLikeAction={(id) => toggleInList('likedActions', id)}
          onNavigate={handleNavigate}
        />
      )}

      {route.page === 'blog' && (
        <BlogPage
          onSelectPost={handleOpenBlogPost}
          onBackHome={() => handleNavigate('inicio')}
        />
      )}

      {route.page === 'blog-post' && (
        <BlogPostDetailPage
          article={activeArticle}
          onBackToBlog={() => handleNavigate('blog')}
          onSelectPost={handleOpenBlogPost}
        />
      )}

      {route.page === 'inicio' && (
        <HomePage
          interestedMinistries={state.interestedMinistries}
          onToggleMinistryInterest={(id) => toggleInList('interestedMinistries', id)}
          onNavigate={handleNavigate}
          onOpenBlogPost={handleOpenBlogPost}
        />
      )}
    </MotionConfig>
  );
}
