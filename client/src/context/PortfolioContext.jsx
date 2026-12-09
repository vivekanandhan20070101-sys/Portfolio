import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { apiGet } from '../services/api';

const FALLBACK_PROFILE = {
  name: 'Vivekanandhan S.',
  title: 'Aspiring Software Developer',
  tagline: 'Information Technology Student | Technology Enthusiast | Software Developer Fresher',
  intro: "Hello, I'm Vivekanandhan S., an aspiring software developer and Information Technology student passionate about building innovative software, exploring artificial intelligence, and developing real-world technology solutions.",
  college: 'Nandha College of Technology',
  course: 'Information Technology',
  location: 'Erode, Tamil Nadu, India',
  email: 'vivekanandhan20070101@gmail.com',
  phone: '+91 6383857933',
  linkedinUrl: 'https://www.linkedin.com/in/vivekanandhan-s-0bb7b3379/',
  githubUrl: 'https://github.com/vivekanandhan20070101-sys',
};

const PortfolioContext = createContext({
  profile: FALLBACK_PROFILE, skills: [], projects: [], resumeMeta: { exists: false },
  loading: true, refresh: () => {},
});

export function PortfolioProvider({ children }) {
  const [profile, setProfile] = useState(FALLBACK_PROFILE);
  const [skills, setSkills] = useState([]);
  const [projects, setProjects] = useState([]);
  const [resumeMeta, setResumeMeta] = useState({ exists: false });
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    const [p, s, pr, r] = await Promise.allSettled([
      apiGet('/api/profile'), apiGet('/api/skills'), apiGet('/api/projects'), apiGet('/api/resume'),
    ]);
    if (p.status === 'fulfilled' && p.value?.name) setProfile(prev => ({ ...prev, ...p.value }));
    if (s.status === 'fulfilled' && Array.isArray(s.value)) setSkills(s.value);
    if (pr.status === 'fulfilled' && Array.isArray(pr.value)) setProjects(pr.value);
    if (r.status === 'fulfilled') setResumeMeta(r.value);
    setLoading(false);
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  return (
    <PortfolioContext.Provider value={{ profile, skills, projects, resumeMeta, loading, refresh }}>
      {children}
    </PortfolioContext.Provider>
  );
}

export const usePortfolio = () => useContext(PortfolioContext);
