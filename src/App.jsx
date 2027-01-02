import { useEffect, useState } from 'react';
import { AppFrame, Button, Quote } from '@ananthvk/ui';
import { ChalkboardTeacherIcon as ChalkboardTeacher, HeartIcon as Heart, MoonIcon as Moon, MusicNotesIcon as MusicNotes, SquaresFourIcon as SquaresFour, SunIcon as Sun, UserIcon as User } from '@phosphor-icons/react/ssr';
import { line, name, projects, quote, role, sections } from './content.js';
import { Greeting } from './Greeting.jsx';

const icons = { projects: SquaresFour, about: User, teaching: ChalkboardTeacher, beliefs: Heart, interests: MusicNotes };
const links = [{ id: 'projects', label: 'Projects' }, ...sections].map(({ id, label }) => {
  const Icon = icons[id];
  return { href: `#${id}`, label, icon: <Icon weight="duotone" />, iconOn: <Icon weight="fill" /> };
});
const isLink = hash => links.some(link => link.href === hash);
const themeColours = { light: '#ffc640', dark: '#0f3a36' };

function useTheme() {
  const [theme, setTheme] = useState('light');
  useEffect(() => {
    const device = matchMedia('(prefers-color-scheme: dark)');
    const follow = () => {
      let saved = null;
      try { saved = localStorage.getItem('theme'); } catch { /* Private browsing. */ }
      if (!saved) show(device.matches ? 'dark' : 'light');
    };
    setTheme(document.documentElement.dataset.theme);
    device.addEventListener('change', follow);
    return () => device.removeEventListener('change', follow);
  }, []);
  function show(next) {
    setTheme(next);
    document.documentElement.dataset.theme = next;
    document.querySelector('meta[name="theme-color"]').content = themeColours[next];
  }
  return [theme, () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    show(next);
    try { localStorage.setItem('theme', next); } catch { /* It still changes for this visit. */ }
  }];
}

export function App() {
  const [theme, switchTheme] = useTheme();
  const [open, setOpen] = useState('#projects');

  // Computers show one part at a time beside the menu. Phones show them all, and the menu follows the scrolling.
  useEffect(() => {
    if (isLink(location.hash)) setOpen(location.hash);
    const onHash = () => { if (isLink(location.hash)) setOpen(location.hash); };
    const phone = matchMedia('(max-width: 999px)');
    const watch = new IntersectionObserver(seen => {
      if (phone.matches) for (const part of seen) if (part.isIntersecting) setOpen(`#${part.target.id}`);
    }, { rootMargin: '-35% 0px -60%' });
    for (const part of document.querySelectorAll('.part')) watch.observe(part);
    addEventListener('hashchange', onHash);
    return () => { watch.disconnect(); removeEventListener('hashchange', onHash); };
  }, []);

  const part = id => ({ id, className: 'part', 'data-open': open === `#${id}` || undefined });
  const themeButton = <Button className="theme" iconOnly icon={theme === 'dark' ? <Sun weight="bold" /> : <Moon weight="bold" />} onClick={switchTheme}>{`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}</Button>;

  return (
    <AppFrame name="Roopa" mark={<img src="/favicon.svg?v=7" width="34" height="34" alt="" />} links={links} current={open} id="content" end={<Greeting />}>
      <header className="front">
        {themeButton}
        <h1>{name}</h1>
        <div className="words">
          <p className="role">{role}</p>
          <p className="line">{line}</p>
          <Quote from={quote.from}>{quote.words}</Quote>
        </div>
        <img className="tree day" src="/tree.svg?v=8" width="1000" height="900" alt="A green tree growing out of an open book" />
        <img className="tree night" src="/tree-dark.svg?v=8" width="1000" height="900" alt="A green tree growing out of an open book" />
      </header>
      <div className="sheet">
        <div className="phone-greeting"><Greeting /></div>
        <section {...part('projects')}>
          <h2>Projects</h2>
          <ul className="projects">
            {projects.map(project => (
              <li key={project.url}>
                <a href={project.url}>
                  <h3>{project.name}</h3>
                  <p>{project.about}</p>
                  <span>{new URL(project.url).hostname}</span>
                </a>
              </li>
            ))}
          </ul>
        </section>
        {sections.map(({ id, title, text }) => (
          <section key={id} {...part(id)}>
            <h2>{title}</h2>
            <p>{text}</p>
          </section>
        ))}
      </div>
    </AppFrame>
  );
}
