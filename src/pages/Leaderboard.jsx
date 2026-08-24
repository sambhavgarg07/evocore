import React from "react";
function Leaderboard({compact=false}){const rows=[["🥇","IIT Bombay","2.85M XP"],["🥈","SRM University","2.35M XP"],["🥉","Chitkara University","1.98M XP"],["4","VIT University","1.65M XP"],["5","Manipal University","1.45M XP"],["6","NIT Kurukshetra","1.25M XP"]];return <section className={compact?"panel leaderboard":"page-panel"}><div className="page-head"><div><h1>Leaderboard</h1><p>Students compete. Universities rise together.</p></div><select><option>Universities</option><option>Students</option></select></div><div className="leader-list">{rows.map(r=><div className="leader-row" key={r[1]}><span>{r[0]}</span><div><b>{r[1]}</b><small>University</small></div><strong>{r[2]}</strong></div>)}</div></section>}

export default Leaderboard;
