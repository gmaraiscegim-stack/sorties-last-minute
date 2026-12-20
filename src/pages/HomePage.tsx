import { useMemo, useState, type FormEvent } from 'react';
import {
  ArrowRight,
  Check,
  ChevronDown,
  Clock3,
  MapPin,
  Minus,
  Plus,
  Search,
  ShieldCheck,
  Sparkles,
  Users,
  Vote,
  WalletCards,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { createSession } from '../api';
import CategoryIcon from '../components/CategoryIcon';
import Header from '../components/Header';
import Brand from '../components/Brand';
import { locations } from '../../shared/locations';
import type { CategoryFilter, ParticipantInput } from '../../shared/types';
import { categoryLabels, today } from '../utils';

const categoryOptions: { id: CategoryFilter; label: string; caption: string }[] = [
  { id: 'all', label: 'Surprise', caption: 'Toutes les idées' },
  { id: 'cinema', label: 'Cinéma', caption: 'Grand écran' },
  { id: 'restaurant', label: 'Restaurant', caption: 'Bon moment' },
  { id: 'spa', label: 'Spa', caption: 'Parenthèse' },
];

const avatarColors = ['#dce8ff', '#ffe1d5', '#dff1e5', '#eee1f7', '#fff0c7', '#dceff0'];

export default function HomePage() {
  const navigate = useNavigate();
  const [participants, setParticipants] = useState<ParticipantInput[]>([
    { name: '', locationId: 'republique' },
    { name: '', locationId: 'bastille' },
  ]);
  const [category, setCategory] = useState<CategoryFilter>('all');
  const [maxMinutes, setMaxMinutes] = useState(30);
  const [budget, setBudget] = useState(80);
  const [date, setDate] = useState(today());
  const [time, setTime] = useState('19:00');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const canAddParticipant = participants.length < 6;
  const participantCountLabel = useMemo(() => `${participants.length} personnes`, [participants.length]);

  const scrollToPlanner = () => {
    document.getElementById('planner')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const updateParticipant = (index: number, field: keyof ParticipantInput, value: string) => {
    setParticipants((current) => current.map((participant, participantIndex) => (
      participantIndex === index ? { ...participant, [field]: value } : participant
    )));
  };

  const addParticipant = () => {
    if (!canAddParticipant) return;
    setParticipants((current) => [...current, { name: '', locationId: 'chatelet' }]);
  };

  const removeParticipant = (index: number) => {
    if (participants.length <= 2) return;
    setParticipants((current) => current.filter((_, participantIndex) => participantIndex !== index));
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError('');
    if (participants.some((participant) => !participant.name.trim())) {
      setError('Ajoutez le prénom de chaque participant pour continuer.');
      return;
    }
    setSubmitting(true);
    try {
      const details = await createSession({
        participants: participants.map((participant) => ({ ...participant, name: participant.name.trim() })),
        preferences: { category, maxMinutes, budget, date, time },
      });
      navigate(`/session/${details.session.id}`);
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'Impossible de créer la sortie.');
      setSubmitting(false);
    }
  };

  return (
    <div className="home-page">
      <Header />
      <main>
        <section className="hero">
          <div className="hero__orb hero__orb--one" />
          <div className="hero__orb hero__orb--two" />
          <div className="container hero__grid">
            <div className="hero__copy">
              <div className="eyebrow"><Sparkles size={15} /> La sortie improvisée, enfin simple</div>
              <h1>Moins de débat.<br /><span>Plus de sorties.</span></h1>
              <p className="hero__lead">
                Trouvez une activité qui plaît à tout le monde, accessible depuis chez chacun et disponible tout de suite.
              </p>
              <div className="hero__proofs">
                <span><Check size={15} /> Sans inscription</span>
                <span><Check size={15} /> 2 à 6 personnes</span>
                <span><Check size={15} /> Réservation en un clic</span>
              </div>
              <div className="hero__note">
                <div className="avatar-stack" aria-hidden="true">
                  {avatarColors.slice(0, 4).map((color, index) => (
                    <span key={color} style={{ background: color }}>{['A', 'M', 'L', 'S'][index]}</span>
                  ))}
                </div>
                <p><strong>Le groupe décide,</strong><br />l’appli s’occupe du reste.</p>
              </div>
            </div>

            <form className="planner-card" id="planner" onSubmit={submit}>
              <div className="planner-card__heading">
                <div>
                  <span className="section-kicker">Votre prochaine sortie</span>
                  <h2>On se retrouve où ?</h2>
                </div>
                <span className="demo-badge">Démo · Paris</span>
              </div>

              <fieldset className="form-section">
                <legend><Users size={17} /> Qui participe ? <span>{participantCountLabel}</span></legend>
                <div className="participant-list">
                  {participants.map((participant, index) => (
                    <div className="participant-row" key={index}>
                      <span className="participant-avatar" style={{ background: avatarColors[index] }}>
                        {participant.name ? participant.name.charAt(0).toUpperCase() : index + 1}
                      </span>
                      <div className="participant-fields">
                        <input
                          type="text"
                          value={participant.name}
                          onChange={(event) => updateParticipant(index, 'name', event.target.value)}
                          placeholder={index === 0 ? 'Votre prénom' : 'Prénom du participant'}
                          aria-label={`Prénom du participant ${index + 1}`}
                          maxLength={40}
                          required
                        />
                        <div className="select-wrap">
                          <MapPin size={14} />
                          <select
                            value={participant.locationId}
                            onChange={(event) => updateParticipant(index, 'locationId', event.target.value)}
                            aria-label={`Départ de ${participant.name || `participant ${index + 1}`}`}
                          >
                            {locations.map((location) => (
                              <option value={location.id} key={location.id}>Départ : {location.name}</option>
                            ))}
                          </select>
                          <ChevronDown size={14} />
                        </div>
                      </div>
                      <button
                        className="icon-button participant-remove"
                        type="button"
                        onClick={() => removeParticipant(index)}
                        disabled={participants.length <= 2}
                        aria-label={`Retirer le participant ${index + 1}`}
                      ><Minus size={15} /></button>
                    </div>
                  ))}
                </div>
                <button className="add-participant" type="button" onClick={addParticipant} disabled={!canAddParticipant}>
                  <Plus size={15} /> Ajouter une personne <span>{participants.length}/6</span>
                </button>
              </fieldset>

              <fieldset className="form-section">
                <legend><Sparkles size={17} /> Vous avez envie de…</legend>
                <div className="category-grid">
                  {categoryOptions.map((option) => (
                    <button
                      type="button"
                      key={option.id}
                      className={`category-option${category === option.id ? ' is-selected' : ''}`}
                      onClick={() => setCategory(option.id)}
                      aria-pressed={category === option.id}
                    >
                      <CategoryIcon category={option.id} size={21} />
                      <strong>{option.label}</strong>
                      <span>{option.caption}</span>
                      {category === option.id && <span className="category-check"><Check size={11} /></span>}
                    </button>
                  ))}
                </div>
              </fieldset>

              <div className="preference-grid">
                <label className="range-field">
                  <span><Clock3 size={16} /> Trajet maximum <strong>{maxMinutes} min</strong></span>
                  <input
                    type="range"
                    min="10"
                    max="60"
                    step="5"
                    value={maxMinutes}
                    onChange={(event) => setMaxMinutes(Number(event.target.value))}
                    style={{ '--range-progress': `${((maxMinutes - 10) / 50) * 100}%` } as React.CSSProperties}
                  />
                  <small>Pour chaque participant</small>
                </label>
                <label className="range-field">
                  <span><WalletCards size={16} /> Budget / personne <strong>{budget} €</strong></span>
                  <input
                    type="range"
                    min="10"
                    max="200"
                    step="5"
                    value={budget}
                    onChange={(event) => setBudget(Number(event.target.value))}
                    style={{ '--range-progress': `${((budget - 10) / 190) * 100}%` } as React.CSSProperties}
                  />
                  <small>Hors transport</small>
                </label>
              </div>

              <div className="datetime-row">
                <label>
                  <span>Date</span>
                  <input type="date" value={date} min={today()} onChange={(event) => setDate(event.target.value)} required />
                </label>
                <label>
                  <span>À partir de</span>
                  <input type="time" value={time} onChange={(event) => setTime(event.target.value)} required />
                </label>
              </div>

              {error && <p className="form-error" role="alert">{error}</p>}
              <button className="button button--primary button--full planner-submit" type="submit" disabled={submitting}>
                {submitting ? <span className="spinner" /> : <Search size={18} />}
                {submitting ? 'Recherche en cours…' : 'Trouver nos idées'}
                {!submitting && <ArrowRight size={18} />}
              </button>
              <p className="planner-card__footnote"><ShieldCheck size={13} /> Gratuit, sans compte. Vos prénoms servent uniquement au vote.</p>
            </form>
          </div>
        </section>

        <section className="trust-strip">
          <div className="container trust-strip__inner">
            <span>Un critère pour chacun.</span>
            <strong>Une seule shortlist.</strong>
            <div className="trust-strip__line" />
            <span className="trust-strip__categories">Cinéma <i /> Restaurant <i /> Spa <i /> Et bientôt plus</span>
          </div>
        </section>

        <section className="how-section" id="comment-ca-marche">
          <div className="container">
            <div className="section-heading">
              <span className="section-kicker">Simple comme bonjour</span>
              <h2>Du “on fait quoi ?”<br />au “c’est réservé”.</h2>
              <p>Trois étapes, quelques minutes, et surtout beaucoup moins de messages dans le groupe.</p>
            </div>
            <div className="steps-grid">
              <article className="step-card">
                <span className="step-number">01</span>
                <div className="step-icon step-icon--peach"><Users size={25} /></div>
                <h3>Chacun pose ses critères</h3>
                <p>Point de départ, temps de trajet et budget : l’appli cherche le point d’équilibre du groupe.</p>
              </article>
              <article className="step-card">
                <span className="step-number">02</span>
                <div className="step-icon step-icon--green"><Vote size={25} /></div>
                <h3>Le groupe vote</h3>
                <p>Partagez le lien, chacun choisit son activité préférée et la meilleure option remonte toute seule.</p>
              </article>
              <article className="step-card">
                <span className="step-number">03</span>
                <div className="step-icon step-icon--lilac"><MapPin size={25} /></div>
                <h3>Vous n’avez plus qu’à y aller</h3>
                <p>Consultez le créneau retenu, ouvrez le site du lieu et confirmez la réservation ensemble.</p>
              </article>
            </div>
          </div>
        </section>

        <section className="demo-section" id="demo">
          <div className="container demo-section__inner">
            <div>
              <span className="section-kicker section-kicker--light">Transparence, toujours</span>
              <h2>Une vraie démo.<br />Pas de fausse disponibilité.</h2>
            </div>
            <div className="demo-section__copy">
              <p>Cette version fonctionne à Paris avec des établissements réels. Les tarifs, créneaux et temps de trajet sont des <strong>données de démonstration</strong>, pas des informations en temps réel.</p>
              <p>Le site du lieu s’ouvre pour vérifier les vraies disponibilités et finaliser la réservation.</p>
              <button className="button button--light" onClick={scrollToPlanner}>Essayer avec mon groupe <ArrowRight size={17} /></button>
            </div>
          </div>
        </section>
      </main>
      <footer className="site-footer">
        <div className="container site-footer__inner">
          <Brand light />
          <p>Moins d’hésitation. Plus de souvenirs.</p>
          <span>Prototype · Paris · 2026</span>
        </div>
      </footer>
    </div>
  );
}
