import { ArrowUpRight } from 'lucide-react';
import Brand from './Brand';

export default function Header() {
  const scrollToPlanner = () => {
    document.getElementById('planner')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <header className="site-header">
      <div className="container site-header__inner">
        <Brand />
        <nav className="site-nav" aria-label="Navigation principale">
          <a href="#comment-ca-marche">Comment ça marche</a>
          <a href="#demo">La démo</a>
        </nav>
        <button className="button button--small button--dark" onClick={scrollToPlanner}>
          Trouver une sortie <ArrowUpRight size={16} />
        </button>
      </div>
    </header>
  );
}
