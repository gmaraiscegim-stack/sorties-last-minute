import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  CheckCircle2,
  Clock3,
  Copy,
  ExternalLink,
  Info,
  MapPin,
  Navigation,
  Share2,
  Sparkles,
  Star,
  Users,
  Vote,
  WalletCards,
} from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { getSession, removeVote, setVote } from '../api';
import Brand from '../components/Brand';
import CategoryIcon from '../components/CategoryIcon';
import type { ActivityResult, SessionDetails } from '../../shared/types';
import { categoryShortLabels, formatDate, formatPrice, initials } from '../utils';

const avatarColors = ['#dce8ff', '#ffe1d5', '#dff1e5', '#eee1f7', '#fff0c7', '#dceff0'];

type SortMode = 'recommended' | 'votes' | 'travel' | 'price';

export default function SessionPage() {
  const { id = '' } = useParams();
  const [details, setDetails] = useState<SessionDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  const [participantId, setParticipantId] = useState('');
  const [votingActivityId, setVotingActivityId] = useState('');
  const [copied, setCopied] = useState(false);
  const [sortMode, setSortMode] = useState<SortMode>('recommended');

  const loadSession = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getSession(id);
      setDetails(data);
      const savedParticipant = localStorage.getItem(`a-portee-participant-${id}`);
      const validSavedParticipant = data.session.participants.some((participant) => participant.id === savedParticipant);
      setParticipantId(validSavedParticipant ? savedParticipant! : data.session.participants[0]?.id ?? '');
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Impossible de charger cette session.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void loadSession();
  }, [loadSession]);

  const selectParticipant = (value: string) => {
    setParticipantId(value);
    localStorage.setItem(`a-portee-participant-${id}`, value);
  };

  const vote = async (activityId: string) => {
    if (!participantId || votingActivityId) return;
    setActionError('');
    setVotingActivityId(activityId);
    try {
      const currentVote = details?.session.votes.find((voteItem) => voteItem.participantId === participantId);
      const updated = currentVote?.activityId === activityId
        ? await removeVote(id, participantId)
        : await setVote(id, { participantId, activityId });
      setDetails(updated);
    } catch (voteError) {
      setActionError(voteError instanceof Error ? voteError.message : 'Impossible d’enregistrer ce vote.');
    } finally {
      setVotingActivityId('');
    }
  };

  const shareUrl = window.location.href;
  const copyShareUrl = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setActionError('Copiez le lien depuis la barre d’adresse de votre navigateur.');
    }
  };

  const sortedResults = useMemo(() => {
    if (!details) return [];
    return [...details.results].sort((left, right) => {
      if (sortMode === 'votes') return right.voteCount - left.voteCount || right.matchScore - left.matchScore;
      if (sortMode === 'travel') return left.maxTravelMinutes - right.maxTravelMinutes;
      if (sortMode === 'price') return left.totalPrice - right.totalPrice;
      return right.matchScore - left.matchScore || right.voteCount - left.voteCount;
    });
  }, [details, sortMode]);

  if (loading) {
    return <SessionLoading />;
  }

  if (error || !details) {
    return (
      <main className="state-page">
        <Brand />
        <div className="state-card">
          <span className="state-card__icon"><Info size={28} /></span>
          <h1>Cette sortie est introuvable</h1>
          <p>{error || 'Le lien est peut-être incomplet.'}</p>
          <Link className="button button--primary" to="/"><ArrowLeft size={17} /> Créer une nouvelle sortie</Link>
        </div>
      </main>
    );
  }

  const { session, results } = details;
  const currentParticipant = session.participants.find((participant) => participant.id === participantId);
  const currentVote = session.votes.find((voteItem) => voteItem.participantId === participantId);
  const voteCounts = new Map<string, number>();
  session.votes.forEach((voteItem) => voteCounts.set(voteItem.activityId, (voteCounts.get(voteItem.activityId) ?? 0) + 1));
  const leadingActivityId = [...voteCounts.entries()].sort((left, right) => right[1] - left[1])[0]?.[0];
  const leadingActivity = results.find((result) => result.activity.id === leadingActivityId);
  const allVotes = session.votes.length === session.participants.length && session.participants.length > 0;
  const consensus = allVotes && new Set(session.votes.map((voteItem) => voteItem.activityId)).size === 1
    ? results.find((result) => result.activity.id === session.votes[0]?.activityId)
    : undefined;

  return (
    <div className="session-page">
      <header className="session-header">
        <div className="container session-header__inner">
          <Brand />
          <span className="session-header__demo"><span /> Démo · {details.metro.shortName}</span>
          <Link to="/" className="button button--small button--outline"><ArrowLeft size={15} /> Nouvelle recherche</Link>
        </div>
      </header>

      <main className="container session-main">
        <section className="session-intro">
          <div>
            <Link to="/" className="back-link"><ArrowLeft size={14} /> Modifier la recherche</Link>
            <div className="eyebrow"><Sparkles size={15} /> Votre shortlist · {details.metro.name}</div>
            <h1>{consensus ? 'C’est décidé !' : 'À vous de choisir.'}</h1>
            <p>{consensus
              ? `${session.participants.length} avis, une seule envie : ${consensus.activity.name}.`
              : 'Découvrez les idées compatibles, votez et laissez le groupe se mettre d’accord.'}</p>
          </div>
          <button className="button button--dark share-button" onClick={copyShareUrl}>
            {copied ? <Check size={17} /> : <Share2 size={17} />}
            {copied ? 'Lien copié !' : 'Inviter le groupe'}
          </button>
        </section>

        <section className="session-summary" aria-label="Résumé de la recherche">
          <div className="summary-item"><MapPin size={18} /><span>Zone métropolitaine<strong>{details.metro.shortName} · rayon {details.metro.influenceRadiusKm} km</strong></span></div>
          <div className="summary-item"><Clock3 size={18} /><span>{formatDate(session.preferences.date)}<strong>à partir de {session.preferences.time}</strong></span></div>
          <div className="summary-item"><Navigation size={18} /><span>Trajet maximum<strong>{session.preferences.maxMinutes} min par personne</strong></span></div>
          <div className="summary-item"><WalletCards size={18} /><span>Budget maximum<strong>{formatPrice(session.preferences.budget)} / personne</strong></span></div>
          <div className="summary-item"><Users size={18} /><span>Le groupe<strong>{session.participants.map((participant) => participant.name).join(', ')}</strong></span></div>
        </section>

        {consensus && (
          <section className="consensus-banner">
            <span className="consensus-banner__icon"><CheckCircle2 size={28} /></span>
            <div><span>Le groupe est unanime</span><h2>{consensus.activity.name} · {consensus.nextSlot}</h2></div>
            <a className="button button--primary" href={consensus.activity.reservationUrl} target="_blank" rel="noreferrer">
              Ouvrir le lien du lieu <ArrowUpRight size={17} />
            </a>
          </section>
        )}

        <div className="voter-bar">
          <div className="voter-bar__label"><Vote size={19} /><span>Vous votez en tant que</span></div>
          <div className="voter-options">
            {session.participants.map((participant, index) => (
              <button
                key={participant.id}
                className={`voter-chip${participant.id === participantId ? ' is-selected' : ''}`}
                onClick={() => selectParticipant(participant.id)}
                aria-pressed={participant.id === participantId}
              >
                <span style={{ background: avatarColors[index] }}>{initials(participant.name)}</span>
                {participant.name}
                {session.votes.some((voteItem) => voteItem.participantId === participant.id) && <Check size={13} />}
              </button>
            ))}
          </div>
          <div className="vote-progress"><strong>{session.votes.length}/{session.participants.length}</strong><span>ont voté</span></div>
        </div>

        {actionError && <p className="form-error session-error" role="alert">{actionError}</p>}

        <div className="session-layout">
          <section className="results-section">
            <div className="results-heading">
              <div><h2>{results.length} idée{results.length > 1 ? 's' : ''} pour votre groupe</h2><p>Toutes respectent vos critères de départ et de budget.</p></div>
              {results.length > 0 && (
                <label className="sort-select">Trier par
                  <select value={sortMode} onChange={(event) => setSortMode(event.target.value as SortMode)}>
                    <option value="recommended">Meilleure correspondance</option>
                    <option value="votes">Votes du groupe</option>
                    <option value="travel">Trajet le plus court</option>
                    <option value="price">Prix le plus bas</option>
                  </select>
                </label>
              )}
            </div>

            {sortedResults.length === 0 ? (
              <div className="empty-results">
                <span><SearchXIcon /></span>
                <h3>Aucune idée ne coche toutes les cases</h3>
                <p>Essayez d’augmenter le trajet maximum ou le budget, ou choisissez « Surprise » pour voir toutes les catégories.</p>
                <Link to="/" className="button button--primary">Élargir ma recherche <ArrowRight size={16} /></Link>
              </div>
            ) : (
              <div className="activity-list">
                {sortedResults.map((result, index) => (
                  <ActivityCard
                    key={result.activity.id}
                    result={result}
                    rank={index + 1}
                    isLeading={leadingActivity?.activity.id === result.activity.id && result.voteCount > 0}
                    currentVote={currentVote?.activityId === result.activity.id}
                    currentParticipantName={currentParticipant?.name ?? ''}
                    voting={votingActivityId === result.activity.id}
                    disabled={Boolean(votingActivityId) || !participantId}
                    onVote={() => void vote(result.activity.id)}
                  />
                ))}
              </div>
            )}
          </section>

          <aside className="session-sidebar">
            <section className="sidebar-card group-card">
              <div className="sidebar-card__heading"><h3>Le pouls du groupe</h3><span>{session.votes.length}/{session.participants.length}</span></div>
              <div className="group-progress"><span style={{ width: `${(session.votes.length / session.participants.length) * 100}%` }} /></div>
              <div className="group-member-list">
                {session.participants.map((participant, index) => {
                  const memberVote = session.votes.find((voteItem) => voteItem.participantId === participant.id);
                  const votedActivity = results.find((result) => result.activity.id === memberVote?.activityId);
                  return (
                    <div className="group-member" key={participant.id}>
                      <span className="member-avatar" style={{ background: avatarColors[index] }}>{initials(participant.name)}</span>
                      <div><strong>{participant.name}{participant.id === participantId && <small>Vous</small>}</strong><span>{votedActivity?.activity.name ?? 'En réflexion…'}</span></div>
                      {memberVote ? <CheckCircle2 className="member-check" size={17} /> : <Clock3 className="member-waiting" size={16} />}
                    </div>
                  );
                })}
              </div>
              {leadingActivity && !consensus && (
                <div className="leading-note"><Sparkles size={16} /><p><strong>{leadingActivity.activity.name}</strong> mène actuellement avec {leadingActivity.voteCount} vote{leadingActivity.voteCount > 1 ? 's' : ''}.</p></div>
              )}
            </section>

            <section className="sidebar-card invite-card">
              <span className="invite-card__icon"><Share2 size={21} /></span>
              <h3>Tout le monde doit pouvoir voter</h3>
              <p>Envoyez ce lien dans votre groupe. Chacun sélectionnera son prénom.</p>
              <div className="copy-field"><input value={shareUrl} readOnly aria-label="Lien de la session" onFocus={(event) => event.target.select()} /><button onClick={copyShareUrl} aria-label="Copier le lien">{copied ? <Check size={16} /> : <Copy size={16} />}</button></div>
              <button className="button button--outline button--full" onClick={copyShareUrl}>{copied ? 'Lien copié !' : 'Copier le lien d’invitation'}</button>
            </section>

            <div className="sidebar-disclaimer"><Info size={16} /><p><strong>Données de démonstration.</strong> Tarifs, créneaux et trajets sont estimatifs. Vérifiez les informations réelles via le lien externe.</p></div>
          </aside>
        </div>
      </main>

      <footer className="session-footer"><div className="container"><Brand /><span>Moins d’hésitation. Plus de souvenirs.</span></div></footer>
    </div>
  );
}

interface ActivityCardProps {
  result: ActivityResult;
  rank: number;
  isLeading: boolean;
  currentVote: boolean;
  currentParticipantName: string;
  voting: boolean;
  disabled: boolean;
  onVote: () => void;
}

function ActivityCard({ result, rank, isLeading, currentVote, currentParticipantName, voting, disabled, onVote }: ActivityCardProps) {
  const { activity } = result;
  return (
    <article className={`activity-card${currentVote ? ' is-voted' : ''}`}>
      <div className="activity-card__accent" style={{ background: activity.color }}>
        <span className="activity-card__category"><CategoryIcon category={activity.category} size={15} />{categoryShortLabels[activity.category]}</span>
        <span className="activity-card__rank">0{rank}</span>
        <div className="activity-card__illustration"><CategoryIcon category={activity.category} size={42} strokeWidth={1.4} /></div>
      </div>
      <div className="activity-card__body">
        <div className="activity-card__topline">
          <div className="activity-badges">
            <span className="match-badge"><Sparkles size={12} /> {result.matchScore}% compatible</span>
            {isLeading && <span className="leading-badge">En tête</span>}
            {result.voteCount > 0 && <span className="votes-badge"><Vote size={12} /> {result.voteCount} vote{result.voteCount > 1 ? 's' : ''}</span>}
          </div>
          <span className="rating"><Star size={14} fill="currentColor" /> {activity.rating.toFixed(1)} <small>note démo</small></span>
        </div>
        <h3>{activity.name}</h3>
        <p className="activity-description">{activity.description}</p>
        <div className="activity-tags">{activity.tags.map((tag) => <span key={tag}>{tag}</span>)}</div>
        <p className="activity-address"><MapPin size={14} /> {activity.address}</p>

        <div className="activity-facts">
          <div><Clock3 size={17} /><span>Prochain créneau démo<strong>{result.nextSlot} · {activity.durationMinutes} min</strong></span></div>
          <div><WalletCards size={17} /><span>Budget du groupe<strong>{formatPrice(result.totalPrice)} <small>soit {formatPrice(activity.price)}/pers.</small></strong></span></div>
        </div>

        <div className="travel-box">
          <div className="travel-box__heading"><Navigation size={14} /><span>Temps de trajet estimé</span><strong>Max. {result.maxTravelMinutes} min</strong></div>
          <div className="travel-list">
            {result.travels.map((travel, travelIndex) => (
              <div key={travel.participantId}>
                <span className="travel-avatar" style={{ background: avatarColors[travelIndex % avatarColors.length] }}>{initials(travel.participantName)}</span>
                <span>{travel.participantName}</span>
                <small>{travel.distanceKm} km</small>
                <strong>{travel.minutes} min</strong>
              </div>
            ))}
          </div>
        </div>

        <div className="activity-actions">
          <button
            className={`button vote-button${currentVote ? ' is-voted' : ''}`}
            onClick={onVote}
            disabled={disabled}
            aria-pressed={currentVote}
          >
            {voting ? <span className="spinner" /> : currentVote ? <Check size={17} /> : <Vote size={17} />}
            {voting ? 'Enregistrement…' : currentVote ? `Vote de ${currentParticipantName} enregistré` : 'Voter pour cette idée'}
          </button>
          <a className="button button--outline reservation-link" href={activity.reservationUrl} target="_blank" rel="noreferrer">
            Ouvrir le lien du lieu <ExternalLink size={15} />
          </a>
        </div>
        <p className="activity-disclaimer">Créneau et tarif indicatifs · Informations réelles à vérifier via le lien externe.</p>
      </div>
    </article>
  );
}

function SessionLoading() {
  return (
    <main className="state-page">
      <Brand />
      <div className="state-card state-card--loading"><span className="spinner spinner--dark" /><h1>On rassemble les bonnes idées…</h1><p>Votre shortlist arrive dans un instant.</p></div>
    </main>
  );
}

function SearchXIcon() {
  return <span className="empty-search-icon"><MapPin size={30} /><span>?</span></span>;
}
