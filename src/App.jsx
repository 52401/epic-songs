import { useEffect, useState } from 'react';
import { supabase } from './supabase';
import {
  Headphones, Search, Home, Compass, Library, Plus, Heart, Play,
  Radio, Crown, UserRound, LogOut, Menu, X, Music2, UploadCloud
} from 'lucide-react';

const demoTracks = [
  { id: 'a', title: 'Midnight Motion', artist: 'Nova Lane', tag: 'NEW RELEASE', art: 'linear-gradient(135deg,#f5a623,#e84a5f)' },
  { id: 'b', title: 'Golden Hour', artist: 'The Coastline', tag: 'TRENDING', art: 'linear-gradient(135deg,#1c9c8c,#164b77)' },
  { id: 'c', title: 'After the Rain', artist: 'Mira Sol', tag: 'EDITOR’S PICK', art: 'linear-gradient(135deg,#8264c7,#d36b9c)' },
  { id: 'd', title: 'City Lights', artist: 'Juno Park', tag: 'FRESH SOUND', art: 'linear-gradient(135deg,#354b82,#1b1e31)' }
];

export default function App() {
  const [session, setSession] = useState(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authMode, setAuthMode] = useState('signup');
  const [message, setMessage] = useState('');
  const [tracks, setTracks] = useState([]);
  const [search, setSearch] = useState('');
  const [active, setActive] = useState('Home');
  const [playing, setPlaying] = useState(null);
  const [mobileMenu, setMobileMenu] = useState(false);

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data: listener } = supabase.auth.onAuthStateChange((_event, next) => setSession(next));
    return () => listener.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!supabase) return;
    let alive = true;
    supabase.from('tracks').select('*').order('created_at', { ascending: false }).limit(24)
      .then(({ data, error }) => {
        if (alive && !error && data) setTracks(data);
      });
    return () => { alive = false; };
  }, []);

  async function authenticate(e) {
    e.preventDefault();
    setMessage('');
    if (!supabase) {
      setMessage('Supabase is not configured yet. Add your publishable key to the .env file.');
      return;
    }
    const result = authMode === 'signup'
      ? await supabase.auth.signUp({ email, password })
      : await supabase.auth.signInWithPassword({ email, password });
    if (result.error) setMessage(result.error.message);
    else if (authMode === 'signup') setMessage('Check your email for the confirmation message, then return here to sign in.');
    else setMessage('Welcome back.');
  }

  async function signOut() {
    if (supabase) await supabase.auth.signOut();
  }

  const shownTracks = (tracks.length ? tracks : demoTracks).filter(t =>
    `${t.title || ''} ${t.artist_name || t.artist || ''}`.toLowerCase().includes(search.toLowerCase())
  );

  const nav = [
    { name: 'Home', icon: Home }, { name: 'Discover', icon: Compass },
    { name: 'Your Library', icon: Library }, { name: 'Weekly Crown', icon: Crown }
  ];

  return <div className="app-shell">
    <aside className={`sidebar ${mobileMenu ? 'open' : ''}`}>
      <div className="brand"><div className="brand-mark"><Headphones size={22}/></div><span>EPIC<span className="brand-light"> SONGS</span></span><button className="close-menu" onClick={() => setMobileMenu(false)}><X/></button></div>
      <div className="nav-label">MENU</div>
      {nav.map(item => <button key={item.name} className={`nav-item ${active === item.name ? 'selected' : ''}`} onClick={() => {setActive(item.name);setMobileMenu(false);}}><item.icon size={19}/>{item.name}</button>)}
      <div className="sidebar-rule"/>
      <div className="nav-label">YOUR MUSIC</div>
      <button className="nav-item"><Heart size={19}/>Liked songs</button>
      <button className="nav-item"><Plus size={19}/>Create playlist</button>
      <div className="sidebar-bottom"><div className="mini-card"><Crown size={20}/><b>Unlock the full experience</b><p>Explore listening plans and EP Card access.</p><button onClick={() => setActive('EP Card')}>Explore EP Card</button></div>
        {session ? <button className="nav-item logout" onClick={signOut}><LogOut size={18}/>Sign out</button> : <span className="side-note">Your music. Your world.</span>}
      </div>
    </aside>

    <main className="main-area">
      <header className="topbar">
        <button className="mobile-menu" onClick={() => setMobileMenu(true)}><Menu/></button>
        <div className="searchbox"><Search size={18}/><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search songs, artists, albums..."/></div>
        <div className="top-actions">{session ? <div className="user-chip"><UserRound size={17}/><span>{session.user.email}</span></div> : <button className="outline-btn" onClick={() => document.getElementById('auth-panel')?.scrollIntoView({behavior:'smooth'})}>Sign in</button>}<button className="primary-btn small" onClick={() => setActive('Upload')}> <UploadCloud size={16}/> Upload</button></div>
      </header>

      <div className="content">
        <section className="hero">
          <div className="hero-copy"><div className="eyebrow"><span className="live-dot"/> THE SOUND OF WHAT’S NEXT</div><h1>Find your next<br/><em>favorite sound.</em></h1><p>Discover new artists, explore fresh releases, and make every moment sound better.</p><div className="hero-buttons"><button className="primary-btn" onClick={() => setActive('Discover')}><Play size={17} fill="currentColor"/> Explore music</button><button className="ghost-btn" onClick={() => setActive('Weekly Crown')}><Crown size={17}/> Weekly Crown</button></div></div>
          <div className="hero-art"><div className="orb orb-one"/><div className="orb orb-two"/><div className="hero-disc"><div className="disc-center"><Music2 size={34}/></div></div><div className="floating-note">♫</div><div className="hero-caption">YOUR NEXT OBSESSION <span>↗</span></div></div>
        </section>

        <section className="section-heading"><div><div className="eyebrow muted">MADE FOR YOUR MOMENTS</div><h2>{search ? 'Search results' : 'Popular right now'}</h2></div><button className="text-btn" onClick={() => setActive('Discover')}>View all <span>↗</span></button></section>
        <div className="track-grid">{shownTracks.map((track, i) => <article className="track-card" key={track.id || i}><div className="cover" style={{background: track.cover_url ? `url(${track.cover_url}) center/cover` : (track.art || demoTracks[i % 4].art)}}><span className="track-tag">{track.tag || 'EPIC PICK'}</span><button className="play-float" onClick={() => setPlaying(track)}><Play size={20} fill="currentColor"/></button></div><div className="track-info"><div><h3>{track.title}</h3><p>{track.artist_name || track.artist || 'Independent artist'}</p></div><button className="heart-btn" aria-label="Like song"><Heart size={18}/></button></div></article>)}</div>
        {!shownTracks.length && <div className="empty-state">No tracks found. Try another search.</div>}

        <section className="feature-row">
          <div className="feature-card vote-card"><div className="feature-icon"><Crown/></div><div><div className="eyebrow">THIS WEEK’S SPOTLIGHT</div><h2>One song. One crown.</h2><p>Discover the weekly contest and support the artists you believe in.</p><button className="ghost-btn" onClick={() => setActive('Weekly Crown')}>Explore the contest ↗</button></div></div>
          <div className="feature-card artist-card"><div className="feature-icon"><Radio/></div><div><div className="eyebrow">FOR CREATORS</div><h2>Your sound belongs here.</h2><p>Share your music and grow your audience with EPIC SONGS.</p><button className="ghost-btn" onClick={() => setActive('Upload')}>Artist upload ↗</button></div></div>
        </section>

        <section className="auth-section" id="auth-panel"><div><div className="eyebrow muted">JOIN THE COMMUNITY</div><h2>{session ? 'You’re signed in.' : 'Your EPIC journey starts here.'}</h2><p>{session ? 'Your account is connected.' : 'Create an account or sign in to continue.'}</p></div>{!session && <form className="auth-form" onSubmit={authenticate}><div className="mode-switch"><button type="button" className={authMode==='signup'?'active':''} onClick={() => {setAuthMode('signup');setMessage('');}}>Create account</button><button type="button" className={authMode==='login'?'active':''} onClick={() => {setAuthMode('login');setMessage('');}}>Sign in</button></div><input type="email" required placeholder="Email address" value={email} onChange={e=>setEmail(e.target.value)}/><input type="password" required minLength="6" placeholder="Password (at least 6 characters)" value={password} onChange={e=>setPassword(e.target.value)}/><button className="primary-btn full" type="submit">{authMode==='signup'?'Create account':'Sign in'}</button>{authMode==='login' && <button type="button" className="text-btn forgot" onClick={async()=>{if(!supabase){setMessage('Configure Supabase first.');return;}const {error}=await supabase.auth.resetPasswordForEmail(email);setMessage(error?error.message:'Password reset email sent if the address is registered.');}}>Forgot password?</button>}{message && <p className="form-message">{message}</p>}</form>}</section>
        <footer><div className="brand footer-brand"><div className="brand-mark"><Headphones size={18}/></div><span>EPIC<span className="brand-light"> SONGS</span></span></div><span>© 2026 EPIC SONGS. Made for music lovers.</span></footer>
      </div>
    </main>
    {playing && <div className="player-bar"><div className="now-playing"><div className="tiny-art"/><div><b>{playing.title}</b><small>{playing.artist_name || playing.artist || 'Independent artist'}</small></div></div><div className="player-controls"><button onClick={() => setPlaying(null)}>Ⅱ</button><span>Preview player UI — audio playback will be connected next.</span></div><button className="player-close" onClick={() => setPlaying(null)}>×</button></div>}
  </div>;
}