import { MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';

interface BrandProps {
  light?: boolean;
}

export default function Brand({ light = false }: BrandProps) {
  return (
    <Link to="/" className={`brand${light ? ' brand--light' : ''}`} aria-label="À portée, accueil">
      <span className="brand__mark"><MapPin size={21} strokeWidth={2.5} /></span>
      <span>à portée<span className="brand__dot">.</span></span>
    </Link>
  );
}
