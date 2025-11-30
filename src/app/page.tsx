import Header from '@/components/Header';
import AdBanner, { SponsoredCard } from '@/components/AdBanner';
import Link from 'next/link';
import cachedData from '@/data/cache/votes.json';
import upcomingData from '@/data/cache/upcoming.json';
import hearingsData from '@/data/cache/hearings.json';

interface CachedVote {
  id: string;
  sakId: string;
  title: string;
  category: string;
  date: string;
  forVotes: number;
  againstVotes: number;
  absent: number;
  passed: boolean;
  imageUrl: string;
  article?: {
    summary: string;
  };
}

interface UpcomingVote {
  id: string;
  sakId: string;
  title: string;
  shortTitle: string;
  category: string;
  expectedDate: string;
  committee: string;
  imageUrl: string;
  prediction: {
    expectedOutcome: 'vedtatt' | 'forkastet' | 'usikkert';
    confidence: number;
    predictedFor: number;
    predictedAgainst: number;
    reasoning: string;
  };
  partyPositions: Array<{
    party: string;
    shortName: string;
    color: string;
    position: 'for' | 'mot' | 'usikker';
    seats: number;
  }>;
  article: {
    summary: string;
  };
}

interface Hearing {
  id: string;
  sakId: string;
  title: string;
  shortTitle: string;
  committee: string;
  committeeColor: string;
  status: 'åpen' | 'pågår' | 'avsluttet';
  deadline: string;
  daysUntilDeadline: number;
  isWritten: boolean;
  imageUrl: string;
  article?: {
    articleTitle: string;
    summary: string;
  };
}

// Hero card - large featured vote
function HeroCard({ vote }: { vote: CachedVote }) {
  const total = vote.forVotes + vote.againstVotes;
  const forPercent = (vote.forVotes / total) * 100;

  return (
    <Link href={`/sak/${vote.id}`} className="group block">
      <article className="relative h-[400px] md:h-[500px] rounded-xl overflow-hidden">
        <img
          src={vote.imageUrl}
          alt=""
          className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />

        <div className="absolute bottom-0 left-0 right-0 p-6 md:p-8">
          <div className="flex items-center gap-3 mb-3">
            <span className="text-xs font-bold text-white bg-white/20 backdrop-blur-sm px-3 py-1 rounded">
              {vote.category}
            </span>
            <span className={`text-xs font-bold px-3 py-1 rounded ${vote.passed ? 'bg-[#2D8F5C]' : 'bg-[#C23B3B]'} text-white`}>
              {vote.passed ? 'VEDTATT' : 'FORKASTET'}
            </span>
            <span className="text-white/60 text-sm">{vote.date}</span>
          </div>

          <h2 className="font-display text-2xl md:text-4xl font-bold text-white mb-4 group-hover:text-[#2D8F5C] transition leading-tight">
            {vote.title}
          </h2>

          {vote.article?.summary && (
            <p className="text-white/80 text-lg mb-4 line-clamp-2 max-w-3xl">
              {vote.article.summary}
            </p>
          )}

          <div className="flex items-center gap-4">
            <div className="flex-1 max-w-md">
              <div className="h-2 rounded-full overflow-hidden flex bg-white/20">
                <div className="bg-[#2D8F5C]" style={{ width: `${forPercent}%` }} />
                <div className="bg-[#C23B3B]" style={{ width: `${100 - forPercent}%` }} />
              </div>
            </div>
            <span className="text-white font-mono text-sm">
              {vote.forVotes}–{vote.againstVotes}
            </span>
          </div>
        </div>
      </article>
    </Link>
  );
}

// Medium card - NRK style with image top, content below
function MediumCard({ vote }: { vote: CachedVote }) {
  const total = vote.forVotes + vote.againstVotes;
  const forPercent = (vote.forVotes / total) * 100;

  return (
    <Link href={`/sak/${vote.id}`} className="group block">
      <article className="bg-white rounded-lg overflow-hidden hover:shadow-lg transition-shadow duration-300">
        {/* Image container */}
        <div className="relative aspect-[16/9] overflow-hidden">
          <img
            src={vote.imageUrl}
            alt=""
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
          {/* Result badge on image */}
          <span className={`absolute top-3 left-3 text-xs font-bold px-2.5 py-1 rounded ${vote.passed ? 'bg-[#2D8F5C]' : 'bg-[#C23B3B]'} text-white`}>
            {vote.passed ? 'VEDTATT' : 'FORKASTET'}
          </span>
        </div>

        {/* Content */}
        <div className="p-4">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xs font-semibold text-[#0066CC] uppercase tracking-wide">
              {vote.category}
            </span>
            <span className="text-xs text-gray-400">•</span>
            <span className="text-xs text-gray-500">{vote.date}</span>
          </div>

          <h3 className="font-semibold text-[#1A1A1A] text-base leading-snug mb-3 group-hover:text-[#0066CC] transition line-clamp-2">
            {vote.title}
          </h3>

          {/* Vote bar */}
          <div className="flex items-center gap-2">
            <div className="flex-1 h-1.5 rounded-full overflow-hidden flex bg-gray-100">
              <div className="bg-[#2D8F5C]" style={{ width: `${forPercent}%` }} />
              <div className="bg-[#C23B3B]" style={{ width: `${100 - forPercent}%` }} />
            </div>
            <span className="text-gray-500 font-mono text-xs">
              {vote.forVotes}–{vote.againstVotes}
            </span>
          </div>
        </div>
      </article>
    </Link>
  );
}

// Small card - NRK style horizontal list item
function SmallCard({ vote }: { vote: CachedVote }) {
  const total = vote.forVotes + vote.againstVotes;
  const forPercent = (vote.forVotes / total) * 100;

  return (
    <Link href={`/sak/${vote.id}`} className="group block">
      <article className="flex gap-4 py-4 border-b border-gray-100 hover:bg-gray-50 transition">
        <div className="relative w-28 h-20 flex-shrink-0 rounded-lg overflow-hidden">
          <img
            src={vote.imageUrl}
            alt=""
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
          <span className={`absolute top-1.5 left-1.5 text-[9px] font-bold px-1.5 py-0.5 rounded ${vote.passed ? 'bg-[#2D8F5C]' : 'bg-[#C23B3B]'} text-white`}>
            {vote.passed ? 'V' : 'F'}
          </span>
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1.5">
            <span className="text-xs font-semibold text-[#0066CC] uppercase tracking-wide">
              {vote.category}
            </span>
            <span className="text-xs text-gray-400">•</span>
            <span className="text-xs text-gray-500">{vote.date}</span>
          </div>
          <h4 className="font-semibold text-sm text-[#1A1A1A] group-hover:text-[#0066CC] transition line-clamp-2 leading-snug">
            {vote.title}
          </h4>
        </div>
      </article>
    </Link>
  );
}

// List card - NRK style compact list item
function ListCard({ vote }: { vote: CachedVote }) {
  return (
    <Link href={`/sak/${vote.id}`} className="group block">
      <article className="flex gap-3 py-3 border-b border-gray-100 hover:bg-gray-50 transition">
        <div className="relative w-24 h-16 flex-shrink-0 rounded overflow-hidden">
          <img
            src={vote.imageUrl}
            alt=""
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className={`w-2 h-2 rounded-full flex-shrink-0 ${vote.passed ? 'bg-[#2D8F5C]' : 'bg-[#C23B3B]'}`} />
            <span className="text-[11px] text-[#0066CC] font-semibold uppercase tracking-wide">{vote.category}</span>
          </div>
          <h5 className="text-sm text-[#1A1A1A] group-hover:text-[#0066CC] transition line-clamp-2 font-medium leading-snug">
            {vote.title}
          </h5>
        </div>
      </article>
    </Link>
  );
}

// Upcoming vote card - shows predictions
function UpcomingCard({ vote }: { vote: UpcomingVote }) {
  // Handle both old format (prediction/partyPositions on vote) and new format (in article)
  const prediction = vote.prediction || vote.article?.prediction;
  const partyPositions = vote.partyPositions || vote.article?.partyPositions || [];
  if (!prediction) return null;

  const forPercent = (prediction.predictedFor / (prediction.predictedFor + prediction.predictedAgainst)) * 100;
  const forParties = partyPositions.filter(p => p.position === 'for');
  const againstParties = partyPositions.filter(p => p.position === 'mot');

  return (
    <Link href={`/kommende/${vote.id}`} className="group block">
      <article className="relative h-[320px] rounded-xl overflow-hidden border-2 border-amber-400/50">
        <img
          src={vote.imageUrl}
          alt=""
          className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/50 to-amber-900/20" />

        {/* Upcoming badge */}
        <div className="absolute top-4 left-4 flex items-center gap-2">
          <span className="text-xs font-bold text-amber-900 bg-amber-400 px-3 py-1 rounded-full animate-pulse">
            KOMMER
          </span>
          <span className="text-xs font-semibold text-white bg-black/40 backdrop-blur-sm px-3 py-1 rounded-full">
            {vote.expectedDate}
          </span>
        </div>

        {/* Prediction confidence */}
        <div className="absolute top-4 right-4">
          <div className="bg-black/60 backdrop-blur-sm px-3 py-2 rounded-lg text-center">
            <div className="text-2xl font-bold text-white">{prediction.confidence}%</div>
            <div className="text-[10px] text-white/60 uppercase tracking-wider">sikkerhet</div>
          </div>
        </div>

        <div className="absolute bottom-0 left-0 right-0 p-5">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xs font-bold text-white bg-white/20 backdrop-blur-sm px-2 py-0.5 rounded">
              {vote.category}
            </span>
            <span className={`text-xs font-bold px-2 py-0.5 rounded ${
              prediction.expectedOutcome === 'vedtatt' ? 'bg-[#2D8F5C]' :
              prediction.expectedOutcome === 'forkastet' ? 'bg-[#C23B3B]' : 'bg-amber-500'
            } text-white`}>
              {prediction.expectedOutcome === 'vedtatt' ? 'FORVENTES VEDTATT' :
               prediction.expectedOutcome === 'forkastet' ? 'FORVENTES FORKASTET' : 'USIKKERT'}
            </span>
          </div>

          <h3 className="font-display text-lg font-bold text-white mb-2 group-hover:text-amber-300 transition line-clamp-2">
            {vote.title}
          </h3>

          {vote.article?.summary && (
            <p className="text-white/70 text-sm mb-3 line-clamp-2">
              {vote.article.summary}
            </p>
          )}

          {/* Predicted result bar */}
          <div className="flex items-center gap-3 mb-3">
            <div className="flex-1">
              <div className="h-2 rounded-full overflow-hidden flex bg-white/20">
                <div className="bg-[#2D8F5C]" style={{ width: `${forPercent}%` }} />
                <div className="bg-[#C23B3B]" style={{ width: `${100 - forPercent}%` }} />
              </div>
            </div>
            <span className="text-white/80 font-mono text-xs">
              ~{prediction.predictedFor}–{prediction.predictedAgainst}
            </span>
          </div>

          {/* Party positions preview */}
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-[10px] text-white/50 uppercase">For:</span>
            {forParties.slice(0, 5).map(p => (
              <span key={p.shortName} className="text-xs font-bold px-1.5 py-0.5 rounded text-white" style={{ backgroundColor: p.color }}>
                {p.shortName}
              </span>
            ))}
            {forParties.length > 5 && <span className="text-white/50 text-xs">+{forParties.length - 5}</span>}
            {againstParties.length > 0 && (
              <>
                <span className="text-[10px] text-white/50 uppercase ml-2">Mot:</span>
                {againstParties.slice(0, 3).map(p => (
                  <span key={p.shortName} className="text-xs font-bold px-1.5 py-0.5 rounded text-white" style={{ backgroundColor: p.color }}>
                    {p.shortName}
                  </span>
                ))}
              </>
            )}
          </div>
        </div>
      </article>
    </Link>
  );
}

// Medium hearing card for main feed
function HearingMediumCard({ hearing }: { hearing: Hearing }) {
  const deadlineDate = new Date(hearing.deadline);
  const formattedDeadline = deadlineDate.toLocaleDateString('nb-NO', { day: 'numeric', month: 'short' });
  const displayTitle = hearing.article?.articleTitle || hearing.shortTitle;

  // Calculate urgency
  const getUrgencyBadge = () => {
    if (hearing.daysUntilDeadline <= 3) return { text: 'HASTER', color: 'bg-red-500' };
    if (hearing.daysUntilDeadline <= 7) return { text: `${hearing.daysUntilDeadline} DAGER`, color: 'bg-orange-500' };
    return { text: `${hearing.daysUntilDeadline} DAGER`, color: 'bg-sky-500' };
  };
  const urgency = getUrgencyBadge();

  return (
    <Link href={`/horinger/${hearing.id}`} className="group block">
      <article className="relative h-[280px] rounded-xl overflow-hidden border-2 border-sky-400/50">
        <img
          src={hearing.imageUrl}
          alt=""
          className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/50 to-sky-900/20" />

        {/* Hearing badge */}
        <div className="absolute top-4 left-4 flex items-center gap-2">
          <span className="text-xs font-bold text-white bg-sky-500 px-3 py-1 rounded-full">
            HØRING
          </span>
          <span className={`text-xs font-bold text-white ${urgency.color} px-3 py-1 rounded-full`}>
            {urgency.text}
          </span>
        </div>

        {/* Deadline badge */}
        <div className="absolute top-4 right-4">
          <div className="bg-black/60 backdrop-blur-sm px-3 py-2 rounded-lg text-center">
            <div className="text-lg font-bold text-white">{formattedDeadline}</div>
            <div className="text-[10px] text-white/60 uppercase tracking-wider">frist</div>
          </div>
        </div>

        <div className="absolute bottom-0 left-0 right-0 p-5">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xs font-bold text-white px-2 py-0.5 rounded" style={{ backgroundColor: hearing.committeeColor }}>
              {hearing.committee.replace('komiteen', '').trim().toUpperCase()}
            </span>
          </div>

          <h3 className="font-display text-lg font-bold text-white mb-2 group-hover:text-sky-300 transition line-clamp-2">
            {displayTitle}
          </h3>

          {hearing.article?.summary && (
            <p className="text-white/70 text-sm line-clamp-2">
              {hearing.article.summary}
            </p>
          )}
        </div>
      </article>
    </Link>
  );
}

// Medium upcoming vote card for main feed
function UpcomingMediumCard({ vote }: { vote: UpcomingVote }) {
  const prediction = vote.prediction || vote.article?.prediction;
  if (!prediction) return null;

  const forPercent = (prediction.predictedFor / (prediction.predictedFor + prediction.predictedAgainst)) * 100;

  return (
    <Link href={`/kommende/${vote.id}`} className="group block">
      <article className="relative h-[280px] rounded-xl overflow-hidden border-2 border-amber-400/50">
        <img
          src={vote.imageUrl}
          alt=""
          className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/50 to-amber-900/20" />

        {/* Upcoming badge */}
        <div className="absolute top-4 left-4 flex items-center gap-2">
          <span className="text-xs font-bold text-amber-900 bg-amber-400 px-3 py-1 rounded-full">
            KOMMER
          </span>
          <span className="text-xs font-semibold text-white bg-black/40 backdrop-blur-sm px-3 py-1 rounded-full">
            {vote.expectedDate}
          </span>
        </div>

        {/* Prediction confidence */}
        <div className="absolute top-4 right-4">
          <div className="bg-black/60 backdrop-blur-sm px-3 py-2 rounded-lg text-center">
            <div className="text-lg font-bold text-white">{prediction.confidence}%</div>
            <div className="text-[10px] text-white/60 uppercase tracking-wider">sikkerhet</div>
          </div>
        </div>

        <div className="absolute bottom-0 left-0 right-0 p-5">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xs font-bold text-white bg-white/20 backdrop-blur-sm px-2 py-0.5 rounded">
              {vote.category}
            </span>
            <span className={`text-xs font-bold px-2 py-0.5 rounded ${
              prediction.expectedOutcome === 'vedtatt' ? 'bg-[#2D8F5C]' :
              prediction.expectedOutcome === 'forkastet' ? 'bg-[#C23B3B]' : 'bg-amber-500'
            } text-white`}>
              {prediction.expectedOutcome === 'vedtatt' ? 'VEDTAS' :
               prediction.expectedOutcome === 'forkastet' ? 'FORKASTES' : 'USIKKERT'}
            </span>
          </div>

          <h3 className="font-display text-lg font-bold text-white mb-2 group-hover:text-amber-300 transition line-clamp-2">
            {vote.shortTitle || vote.title}
          </h3>

          {/* Predicted result bar */}
          <div className="flex items-center gap-3">
            <div className="flex-1">
              <div className="h-2 rounded-full overflow-hidden flex bg-white/20">
                <div className="bg-[#2D8F5C]" style={{ width: `${forPercent}%` }} />
                <div className="bg-[#C23B3B]" style={{ width: `${100 - forPercent}%` }} />
              </div>
            </div>
            <span className="text-white/80 font-mono text-xs">
              ~{prediction.predictedFor}–{prediction.predictedAgainst}
            </span>
          </div>
        </div>
      </article>
    </Link>
  );
}

// Upcoming vote list card - compact list style
function UpcomingListCard({ vote }: { vote: UpcomingVote }) {
  // Handle both old format (prediction on vote) and new format (in article)
  const prediction = vote.prediction || vote.article?.prediction;
  if (!prediction) return null;

  const forPercent = (prediction.predictedFor / (prediction.predictedFor + prediction.predictedAgainst)) * 100;

  return (
    <Link href={`/kommende/${vote.id}`} className="group block">
      <article className="flex gap-3 py-3 border-b border-amber-200 hover:bg-amber-100/50 px-2 -mx-2 rounded transition">
        <div className="relative w-20 h-14 flex-shrink-0 rounded overflow-hidden">
          <img
            src={vote.imageUrl}
            alt=""
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
          {/* Confidence badge */}
          <span className="absolute bottom-0.5 right-0.5 text-[8px] font-bold px-1 py-0.5 rounded bg-amber-500 text-white">
            {prediction.confidence}%
          </span>
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${
              prediction.expectedOutcome === 'vedtatt' ? 'bg-[#2D8F5C]' :
              prediction.expectedOutcome === 'forkastet' ? 'bg-[#C23B3B]' : 'bg-amber-500'
            }`} />
            <span className="text-[10px] text-amber-700 uppercase tracking-wide truncate">{vote.category}</span>
            <span className="text-[10px] text-amber-500">{vote.expectedDate}</span>
          </div>
          <h5 className="text-sm text-[#1A2B4C] group-hover:text-amber-700 transition line-clamp-2 font-medium leading-tight mb-1">
            {vote.shortTitle}
          </h5>
          <div className="flex items-center gap-2">
            <div className="flex-1 h-1 rounded-full overflow-hidden flex bg-amber-200">
              <div className="bg-[#2D8F5C]" style={{ width: `${forPercent}%` }} />
              <div className="bg-[#C23B3B]" style={{ width: `${100 - forPercent}%` }} />
            </div>
            <span className="text-[10px] text-amber-600 font-mono">~{prediction.predictedFor}–{prediction.predictedAgainst}</span>
          </div>
        </div>
      </article>
    </Link>
  );
}

// Hearing list card - compact list style for hearings
function HearingListCard({ hearing }: { hearing: Hearing }) {
  const deadlineDate = new Date(hearing.deadline);
  const formattedDeadline = deadlineDate.toLocaleDateString('nb-NO', { day: 'numeric', month: 'short' });
  const displayTitle = hearing.article?.articleTitle || hearing.shortTitle;

  // Calculate urgency color based on days until deadline
  const getUrgencyColor = () => {
    if (hearing.daysUntilDeadline <= 3) return 'bg-red-500';
    if (hearing.daysUntilDeadline <= 7) return 'bg-orange-500';
    return 'bg-sky-500';
  };

  // Get committee short name
  const getCommitteeShort = (committee: string) => {
    if (committee.includes('Helse')) return 'HELSE';
    if (committee.includes('Utdanning')) return 'UTDANNING';
    if (committee.includes('Finans')) return 'FINANS';
    if (committee.includes('Energi') || committee.includes('miljø')) return 'ENERGI';
    if (committee.includes('Transport')) return 'TRANSPORT';
    if (committee.includes('Justis')) return 'JUSTIS';
    if (committee.includes('Familie') || committee.includes('kultur')) return 'KULTUR';
    if (committee.includes('Nærings')) return 'NÆRING';
    if (committee.includes('Kommunal')) return 'KOMMUNAL';
    if (committee.includes('Arbeids')) return 'ARBEID';
    if (committee.includes('Utenriks') || committee.includes('forsvar')) return 'UTENRIKS';
    if (committee.includes('Kontroll')) return 'KONTROLL';
    return 'STORTINGET';
  };

  return (
    <Link href={`/horinger/${hearing.id}`} className="group block">
      <article className="flex gap-3 py-3 border-b border-sky-200 hover:bg-sky-100/50 px-2 -mx-2 rounded transition">
        <div className="relative w-20 h-14 flex-shrink-0 rounded overflow-hidden">
          <img
            src={hearing.imageUrl}
            alt=""
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
          {/* Days until deadline badge */}
          <span className={`absolute bottom-0.5 right-0.5 text-[8px] font-bold px-1 py-0.5 rounded text-white ${getUrgencyColor()}`}>
            {hearing.daysUntilDeadline}d
          </span>
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ backgroundColor: hearing.committeeColor }} />
            <span className="text-[10px] text-sky-700 uppercase tracking-wide truncate">{getCommitteeShort(hearing.committee)}</span>
            <span className="text-[10px] text-sky-500">{formattedDeadline}</span>
          </div>
          <h5 className="text-sm text-[#1A2B4C] group-hover:text-sky-700 transition line-clamp-2 font-medium leading-tight">
            {displayTitle}
          </h5>
        </div>
      </article>
    </Link>
  );
}

export default function Home() {
  const votes = cachedData.votes as CachedVote[];
  const upcomingVotes = upcomingData.votes as UpcomingVote[];
  const allHearings = hearingsData.hearings as Hearing[];
  // Filter to only show open hearings with positive days until deadline
  const openHearings = allHearings
    .filter(h => h.status !== 'avsluttet' && h.daysUntilDeadline > 0);
  const sidebarHearings = openHearings.slice(0, 4);
  const lastUpdated = new Date(cachedData.lastUpdated).toLocaleDateString('nb-NO', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  // Create mixed "Aktuelt nå" feed - hearings and upcoming votes sorted by urgency
  type AktueltItem =
    | { type: 'hearing'; data: Hearing; urgency: number }
    | { type: 'upcoming'; data: UpcomingVote; urgency: number };

  const aktueltFeed: AktueltItem[] = [
    // Add hearings with urgency score (lower = more urgent)
    ...openHearings.slice(0, 6).map(h => ({
      type: 'hearing' as const,
      data: h,
      urgency: h.daysUntilDeadline // Days until deadline
    })),
    // Add upcoming votes with urgency score
    ...upcomingVotes.slice(0, 6).map(v => {
      // Parse expected date to get urgency
      const dateMatch = v.expectedDate.match(/(\d+)/);
      const daysUntil = dateMatch ? parseInt(dateMatch[0]) : 30;
      return {
        type: 'upcoming' as const,
        data: v,
        urgency: daysUntil
      };
    })
  ].sort((a, b) => a.urgency - b.urgency).slice(0, 6); // Sort by urgency, take top 6

  // Split votes into sections for varied layout
  const heroVote = votes[0];
  const topRowVotes = votes.slice(1, 4); // 1 large + 2 stacked
  const secondRowVotes = votes.slice(4, 7); // 3 medium cards
  const thirdRowVotes = votes.slice(7, 11); // 4 in sidebar list
  const smallCardVotes = votes.slice(11, 15); // 4 small cards
  const listVotes = votes.slice(15); // Rest in bottom list

  return (
    <div className="min-h-screen bg-white">
      <Header />

      {/* Top Bar - NRK style info bar */}
      <div className="bg-gray-100 border-b border-gray-200 py-2 text-sm">
        <div className="max-w-7xl mx-auto px-4 flex items-center justify-between">
          <div className="flex items-center gap-4 text-gray-600">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
              <span className="font-medium">Oppdatert</span>
            </span>
            <span className="text-gray-400">|</span>
            <span>{lastUpdated}</span>
          </div>
          <div className="hidden md:flex items-center gap-4 text-gray-600">
            <span><strong className="text-[#0066CC]">{openHearings.length}</strong> høringer</span>
            <span className="text-gray-300">|</span>
            <span><strong className="text-amber-600">{upcomingVotes.length}</strong> kommende</span>
            <span className="text-gray-300">|</span>
            <span><strong className="text-gray-900">{votes.length}</strong> avstemninger</span>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Hero Section with Upcoming Votes sidebar */}
        <div className="grid lg:grid-cols-5 gap-8 mb-10">
          {/* Main content - 3 columns */}
          <div className="lg:col-span-3">
            <div className="flex items-center gap-4 mb-4">
              <h2 className="font-display text-xl font-bold text-[#1A2B4C] flex items-center gap-3">
                <span className="w-1.5 h-6 bg-[#2D8F5C] rounded"></span>
                Siste avstemninger
              </h2>
            </div>
            <HeroCard vote={heroVote} />
          </div>

          {/* Sidebar with Hearings and Upcoming Votes - 2 columns */}
          <div className="lg:col-span-2 space-y-6">
            {/* Åpne høringer - NRK style */}
            {openHearings.length > 0 && (
              <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
                <div className="bg-[#0066CC] px-4 py-3">
                  <h2 className="text-base font-bold text-white">
                    Åpne høringer
                  </h2>
                </div>
                <div className="p-4">
                  <div className="space-y-0">
                    {sidebarHearings.map((hearing) => (
                      <HearingListCard key={hearing.id} hearing={hearing} />
                    ))}
                  </div>
                  <Link href="/horinger" className="mt-4 pt-3 border-t border-gray-100 text-sm text-[#0066CC] hover:underline text-center block font-medium">
                    Alle høringer →
                  </Link>
                </div>
              </div>
            )}

            {/* Kommende avstemninger - NRK style */}
            {upcomingVotes.length > 0 && (
              <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
                <div className="bg-amber-500 px-4 py-3">
                  <h2 className="text-base font-bold text-white">
                    Kommende avstemninger
                  </h2>
                </div>
                <div className="p-4">
                  <div className="space-y-0">
                    {upcomingVotes.slice(0, 4).map((vote) => (
                      <UpcomingListCard key={`upcoming-list-${vote.id}`} vote={vote} />
                    ))}
                  </div>
                  <Link href="/kommende" className="mt-4 pt-3 border-t border-gray-100 text-sm text-amber-600 hover:underline text-center block font-medium">
                    Alle kommende →
                  </Link>
                </div>
              </div>
            )}

            {/* Sidebar Ad */}
            <div className="bg-gray-50 rounded-lg p-4 text-center border border-gray-200">
              <span className="text-[10px] text-gray-400 uppercase tracking-wider block mb-2">Annonse</span>
              <div className="bg-white border border-gray-200 rounded h-[250px] flex items-center justify-center">
                <span className="text-gray-300 text-sm">300x250</span>
              </div>
            </div>
          </div>
        </div>

        {/* Row 1 - Large featured + 2 stacked */}
        <div className="grid lg:grid-cols-5 gap-6 mb-8">
          {/* Large featured card - 3 columns */}
          {topRowVotes[0] && (
            <div className="lg:col-span-3">
              <Link href={`/sak/${topRowVotes[0].id}`} className="group block">
                <article className="relative h-[320px] rounded-xl overflow-hidden">
                  <img
                    src={topRowVotes[0].imageUrl}
                    alt=""
                    className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />
                  <div className="absolute bottom-0 left-0 right-0 p-6">
                    <div className="flex items-center gap-2 mb-3">
                      <span className="text-xs font-bold text-white bg-white/20 backdrop-blur-sm px-3 py-1 rounded">
                        {topRowVotes[0].category}
                      </span>
                      <span className={`text-xs font-bold px-3 py-1 rounded ${topRowVotes[0].passed ? 'bg-[#2D8F5C]' : 'bg-[#C23B3B]'} text-white`}>
                        {topRowVotes[0].passed ? 'VEDTATT' : 'FORKASTET'}
                      </span>
                    </div>
                    <h3 className="font-display text-2xl font-bold text-white mb-3 group-hover:text-[#2D8F5C] transition line-clamp-2">
                      {topRowVotes[0].title}
                    </h3>
                    <div className="flex items-center gap-3">
                      <div className="flex-1 max-w-xs">
                        <div className="h-2 rounded-full overflow-hidden flex bg-white/20">
                          <div className="bg-[#2D8F5C]" style={{ width: `${(topRowVotes[0].forVotes / (topRowVotes[0].forVotes + topRowVotes[0].againstVotes)) * 100}%` }} />
                          <div className="bg-[#C23B3B]" style={{ width: `${(topRowVotes[0].againstVotes / (topRowVotes[0].forVotes + topRowVotes[0].againstVotes)) * 100}%` }} />
                        </div>
                      </div>
                      <span className="text-white/80 font-mono text-sm">{topRowVotes[0].forVotes}–{topRowVotes[0].againstVotes}</span>
                    </div>
                  </div>
                </article>
              </Link>
            </div>
          )}

          {/* 2 stacked cards - 2 columns */}
          <div className="lg:col-span-2 flex flex-col gap-6">
            {topRowVotes.slice(1, 3).map((vote, index) => (
              <Link key={`stack-${vote.id}-${index}`} href={`/sak/${vote.id}`} className="group block flex-1">
                <article className="relative h-full min-h-[147px] rounded-xl overflow-hidden">
                  <img
                    src={vote.imageUrl}
                    alt=""
                    className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />
                  <div className="absolute bottom-0 left-0 right-0 p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-[10px] font-bold text-white bg-white/20 backdrop-blur-sm px-2 py-0.5 rounded">
                        {vote.category}
                      </span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${vote.passed ? 'bg-[#2D8F5C]' : 'bg-[#C23B3B]'} text-white`}>
                        {vote.passed ? 'VEDTATT' : 'FORKASTET'}
                      </span>
                    </div>
                    <h4 className="font-display text-base font-bold text-white group-hover:text-[#2D8F5C] transition line-clamp-2">
                      {vote.title}
                    </h4>
                  </div>
                </article>
              </Link>
            ))}
          </div>
        </div>

        {/* Row 2 - 3 medium cards */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          {secondRowVotes.slice(0, 3).map((vote, index) => (
            <MediumCard key={`row2-${vote.id}-${index}`} vote={vote} />
          ))}
        </div>

        {/* Leaderboard Ad - NRK style */}
        <div className="mb-10 py-4 border-y border-gray-100 text-center">
          <span className="text-[10px] text-gray-400 uppercase tracking-wider block mb-2">Annonse</span>
          <div className="bg-gray-50 border border-gray-200 rounded h-[90px] max-w-[728px] mx-auto flex items-center justify-center">
            <span className="text-gray-300 text-sm">728x90</span>
          </div>
        </div>

        {/* Aktuelt nå - Mixed feed of hearings and upcoming votes */}
        {aktueltFeed.length > 0 && (
          <div className="mb-10">
            <div className="flex items-center justify-between mb-6 pb-3 border-b-2 border-[#0066CC]">
              <h2 className="text-xl font-bold text-[#1A1A1A]">
                Aktuelt nå
              </h2>
              <div className="flex items-center gap-4 text-xs">
                <span className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#0066CC]"></span>
                  Høringer
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                  Kommende
                </span>
              </div>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {aktueltFeed.map((item, index) => (
                item.type === 'hearing' ? (
                  <HearingMediumCard key={`hearing-${item.data.id}`} hearing={item.data} />
                ) : (
                  <UpcomingMediumCard key={`upcoming-${item.data.id}`} vote={item.data} />
                )
              ))}
            </div>
            <div className="mt-6 flex justify-center gap-6">
              <Link href="/horinger" className="text-sm text-[#0066CC] hover:underline font-medium">
                Alle høringer →
              </Link>
              <Link href="/kommende" className="text-sm text-amber-600 hover:underline font-medium">
                Alle kommende →
              </Link>
            </div>
          </div>
        )}

        {/* Row 3 - 2 large + sidebar list */}
        <div className="grid lg:grid-cols-5 gap-6 mb-10">
          {/* 2 larger cards - 3 columns */}
          <div className="lg:col-span-3 grid md:grid-cols-2 gap-6">
            {secondRowVotes.slice(3, 5).map((vote, index) => (
              <MediumCard key={`row3-${vote.id}-${index}`} vote={vote} />
            ))}
          </div>

          {/* Quick list - NRK style */}
          <div className="lg:col-span-2 bg-white rounded-lg border border-gray-200 overflow-hidden">
            <div className="bg-gray-800 px-4 py-3">
              <h3 className="text-base font-bold text-white">
                Flere saker
              </h3>
            </div>
            <div className="p-4">
              {thirdRowVotes.slice(0, 4).map((vote, index) => (
                <ListCard key={`sidebar-${vote.id}-${index}`} vote={vote} />
              ))}
            </div>
          </div>
        </div>

        {/* Billboard Ad Banner - 970x250 */}
        <AdBanner size="billboard" className="mb-10" />

        {/* Split Section - Small cards + List with images */}
        <div className="grid lg:grid-cols-5 gap-8 mb-10">
          {/* Small Cards - takes 3 columns */}
          <div className="lg:col-span-3">
            <div className="mb-6 pb-3 border-b-2 border-[#2D8F5C]">
              <h2 className="text-xl font-bold text-[#1A1A1A]">
                Flere avstemninger
              </h2>
            </div>
            <div className="space-y-0">
              {smallCardVotes.map((vote, index) => (
                <SmallCard key={`small-${vote.id}-${index}`} vote={vote} />
              ))}
            </div>

            {/* In-feed Ad */}
            <div className="my-6 py-4 border-y border-gray-100 text-center">
              <span className="text-[10px] text-gray-400 uppercase tracking-wider block mb-2">Annonse</span>
              <div className="bg-gray-50 border border-gray-200 rounded h-[100px] flex items-center justify-center">
                <span className="text-gray-300 text-sm">Innholdsreklame</span>
              </div>
            </div>
          </div>

          {/* Sticky Sidebar Ad - takes 2 columns */}
          <div className="lg:col-span-2">
            <div className="sticky top-4">
              <div className="bg-gray-50 rounded-lg p-4 text-center border border-gray-200">
                <span className="text-[10px] text-gray-400 uppercase tracking-wider block mb-2">Annonse</span>
                <div className="bg-white border border-gray-200 rounded h-[600px] flex items-center justify-center">
                  <span className="text-gray-300 text-sm">300x600</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* List Section - NRK style */}
        <div className="mb-8">
          <div className="mb-6 pb-3 border-b-2 border-gray-800">
            <h2 className="text-xl font-bold text-[#1A1A1A]">
              Tidligere saker
            </h2>
            <p className="text-sm text-gray-500 mt-1">
              Eldre avstemninger fra Stortinget
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {listVotes.slice(0, 6).map((vote, index) => (
              <MediumCard key={`list-${vote.id}-${index}`} vote={vote} />
            ))}
          </div>
          <div className="mt-6 text-center">
            <Link href="/avstemninger" className="inline-block px-6 py-2 bg-[#0066CC] text-white rounded font-medium hover:bg-[#0052a3] transition">
              Se alle {votes.length} avstemninger
            </Link>
          </div>
        </div>

        {/* Leaderboard Ad Banner */}
        <AdBanner size="leaderboard" className="mb-8" />

        {/* How it works - NRK style clean */}
        <section id="om" className="bg-gray-50 py-10 -mx-4 px-4 mb-8">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-xl font-bold text-[#1A1A1A] mb-8 text-center">
              Slik fungerer Maktspill
            </h2>

            <div className="grid md:grid-cols-3 gap-8">
              <div className="text-center">
                <div className="w-14 h-14 bg-[#0066CC] rounded-lg flex items-center justify-center mx-auto mb-4">
                  <svg className="w-7 h-7 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                </div>
                <h3 className="font-bold text-[#1A1A1A] mb-2">Sanntidsdata</h3>
                <p className="text-sm text-gray-600 leading-relaxed">
                  Alle avstemninger hentes direkte fra Stortingets offisielle API.
                </p>
              </div>

              <div className="text-center">
                <div className="w-14 h-14 bg-[#C23B3B] rounded-lg flex items-center justify-center mx-auto mb-4">
                  <svg className="w-7 h-7 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                  </svg>
                </div>
                <h3 className="font-bold text-[#1A1A1A] mb-2">Avhoppersporing</h3>
                <p className="text-sm text-gray-600 leading-relaxed">
                  Se hvilke representanter som bryter med partilinjen.
                </p>
              </div>

              <div className="text-center">
                <div className="w-14 h-14 bg-[#2D8F5C] rounded-lg flex items-center justify-center mx-auto mb-4">
                  <svg className="w-7 h-7 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                  </svg>
                </div>
                <h3 className="font-bold text-[#1A1A1A] mb-2">AI-analyse</h3>
                <p className="text-sm text-gray-600 leading-relaxed">
                  Pragmatiske kompromissforslag og analyser generert av AI.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Newsletter - NRK style */}
        <section className="bg-[#0066CC] rounded-lg p-6 md:p-8 text-white mb-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            <div>
              <h2 className="text-lg font-bold mb-1">
                Ukentlig oppsummering
              </h2>
              <p className="text-white/80 text-sm">
                Få de 5 viktigste avstemningene rett i innboksen hver fredag.
              </p>
            </div>
            <form className="flex gap-2 w-full md:w-auto">
              <input
                type="email"
                placeholder="din@epost.no"
                className="flex-1 md:w-64 px-4 py-3 rounded text-[#1A1A1A] text-sm focus:outline-none focus:ring-2 focus:ring-white"
              />
              <button
                type="submit"
                className="bg-[#1A1A1A] hover:bg-black px-6 py-3 rounded font-semibold text-sm transition whitespace-nowrap"
              >
                Abonner
              </button>
            </form>
          </div>
        </section>
      </main>

      {/* Footer - NRK style */}
      <footer className="bg-[#1A1A1A] text-white">
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            {/* Logo and description */}
            <div className="md:col-span-2">
              <div className="flex items-center gap-1 mb-3">
                <span className="text-xl font-bold">MAKTSPILL</span>
                <span className="text-sm text-gray-400">.no</span>
              </div>
              <p className="text-sm text-gray-400 leading-relaxed">
                Maktspill gjør norsk politikk tilgjengelig for alle.
                Vi henter data direkte fra Stortingets offisielle API og presenterer det på en forståelig måte.
              </p>
            </div>

            {/* Links */}
            <div>
              <h4 className="font-bold text-sm mb-3">Innhold</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><a href="/" className="hover:text-white transition">Avstemninger</a></li>
                <li><a href="/horinger" className="hover:text-white transition">Høringer</a></li>
                <li><a href="/partier" className="hover:text-white transition">Partier</a></li>
                <li><a href="/representanter" className="hover:text-white transition">Representanter</a></li>
              </ul>
            </div>

            {/* About */}
            <div>
              <h4 className="font-bold text-sm mb-3">Om Maktspill</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><a href="/om" className="hover:text-white transition">Om oss</a></li>
                <li><a href="#om" className="hover:text-white transition">Slik fungerer det</a></li>
                <li><a href="#" className="hover:text-white transition">Kontakt</a></li>
              </ul>
            </div>
          </div>

          {/* Bottom bar */}
          <div className="pt-6 border-t border-gray-800 flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-xs text-gray-500">
              Data fra Stortingets åpne API. AI-analyser er utgangspunkt for debatt, ikke fasit.
            </p>
            <div className="flex items-center gap-4">
              <a href="#" className="text-gray-400 hover:text-white transition">
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
              </a>
              <a href="#" className="text-gray-400 hover:text-white transition">
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/></svg>
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
