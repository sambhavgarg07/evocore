import React, { useState } from "react";
import Logo from "../components/Logo";
function Auth({mode,setMode,user,setUser,onContinue,onBack}){
  const [error,setError]=useState("");
  function submit(){
    const emailOk=/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(user.email);
    if(mode==="signup" && !user.name.trim()){setError("Tell us your name first.");return;}
    if(!emailOk){setError("Enter a valid college email.");return;}
    if(user.password.length<6){setError("Password should be at least 6 characters.");return;}
    setError(""); onContinue();
  }
  function switchMode(next){setMode(next);setError("");}
  return <div className="auth-page-v2"><div className="auth-orb orb-one"></div><div className="auth-orb orb-two"></div>
    <div className="auth-layout"><div className="auth-intro"><Logo/><div className="eyebrow">YOUR NEXT LEVEL STARTS HERE</div><h1>{mode==="login"?<>Good to see you <span>again.</span></>:<>Let’s build your <span>EVОCORE.</span></>}</h1><p>{mode==="login"?"Pick up where you left off — your quests, streak and progress are waiting.":"A few details are all we need to make your student journey feel personal."}</p><div className="auth-benefits"><span>🎯 Personalized quests</span><span>🏆 Campus competition</span><span>⚡ Skill-based progress</span></div></div>
    <div className="auth-card-v2"><div className="auth-card-top"><div><small>EVОCORE ACCOUNT</small><h2>{mode==="login"?"Welcome back":"Create your account"}</h2></div><div className="auth-mini-step">1 <span>/</span> 2</div></div><div className="auth-tabs"><button className={mode==="login"?"active":""} onClick={()=>switchMode("login")}>Login</button><button className={mode==="signup"?"active":""} onClick={()=>switchMode("signup")}>Sign up</button></div><p className="muted">{mode==="login"?"Nice to have you back. Let’s keep the streak going.":"Start with the basics — you can finish your student profile next."}</p>
    {mode==="signup" && <label>Full name<input value={user.name} onChange={e=>setUser({...user,name:e.target.value})} placeholder="e.g. Sambhav Garg"/></label>}
    <label>College email<input type="email" value={user.email} onChange={e=>setUser({...user,email:e.target.value})} placeholder="you@college.edu"/></label>
    <label>Password<input type="password" value={user.password} onChange={e=>setUser({...user,password:e.target.value})} placeholder="At least 6 characters"/></label>
    {error && <div className="auth-error">{error}</div>}<div className="auth-demo-note">Demo mode · your details stay in this session.</div>
    <div className="flow-actions"><button className="flow-arrow" aria-label="Previous page" title="Previous page" onClick={onBack}>←</button><button className="flow-arrow primary" aria-label="Continue" title="Continue" onClick={submit}>→</button></div></div></div>
  </div>
}

export default Auth;
