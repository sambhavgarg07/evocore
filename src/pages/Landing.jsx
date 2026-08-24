import React from "react";
import Logo from "../components/Logo";
function Landing({onNext,onLogin,onSignup}){ return <div className="landing-v2">
  <div className="landing-noise"></div>
  <header className="landing-header-v2"><Logo/><nav className="landing-nav-links"><span>How it works</span><span>Features</span><span>University battles</span></nav><div className="landing-actions-v2"><button className="landing-login-link" onClick={onLogin}>Log in</button><button className="landing-signup-btn" onClick={onSignup}>Sign up</button><button className="landing-arrow" onClick={onNext} aria-label="Next page" title="Get started">→</button></div></header>
  <main className="landing-main-v2">
    <section className="landing-copy-v2">
      <div className="eyebrow landing-eyebrow">PERSONAL GROWTH OS FOR STUDENTS</div>
      <h1>Your college journey,<br/><span>made worth playing.</span></h1>
      <p>Turn everyday learning into quests, build real skills, earn rewards, and climb the leaderboard with your university.</p>
      <div className="landing-cta-row"><button className="landing-primary-cta" onClick={onNext}>Get started free <span>→</span></button><button className="landing-secondary-cta" onClick={onLogin}>I already have an account</button></div>
      <div className="landing-trust"><span>✓ No credit card</span><span>✓ Student-first</span><span>✓ Start in 2 minutes</span></div>
    </section>
    <section className="landing-preview-v2" aria-label="EVОCORE preview">
      <div className="preview-glow"></div>
      <div className="preview-window">
        <div className="preview-top"><div className="window-dots"><i></i><i></i><i></i></div><span>EVОCORE · Personal Growth OS</span><b>Level 12</b></div>
        <div className="preview-body"><div className="preview-welcome"><small>GOOD MORNING 👋</small><h3>Keep learning. Keep levelling up.</h3></div><div className="preview-stats"><div><small>LEVEL</small><b>12</b><em>2,450 / 6,000 XP</em></div><div><small>STREAK</small><b>14 days</b><em>Keep it going 🔥</em></div><div><small>QUESTS</small><b>38</b><em>+5 this week</em></div></div><div className="preview-content"><div className="preview-quest"><div className="preview-title"><span>🎯</span><div><b>Today's quest</b><small>Solve 3 JavaScript problems</small></div><strong>+150 XP</strong></div><div className="preview-progress"><i></i></div><div className="preview-foot"><span>1 / 3 completed</span><button>Continue</button></div></div><div className="preview-rank"><small>UNIVERSITY LEADERBOARD</small><div><span>🥇</span><b>IIT Bombay</b><strong>2.85M XP</strong></div><div><span>🥈</span><b>SRM University</b><strong>2.35M XP</strong></div><div className="you"><span>4</span><b>Chitkara University</b><strong>Your campus</strong></div></div></div></div>
      </div>
      <div className="preview-float"><span>🔥</span><div><b>14 day streak</b><small>You're on a roll.</small></div></div>
      <div className="preview-float coins"><span>🪙</span><div><b>1,310 coins</b><small>Earned by learning.</small></div></div>
    </section>
  </main>
  <footer className="landing-footer-v2"><span>Built for students who want more from college.</span><div><b>Quests</b><b>Roadmaps</b><b>Rewards</b><b>University battles</b></div></footer>
</div>}

export default Landing;
