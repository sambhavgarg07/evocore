import React from "react";
function Stats({level,xp,completed}){return <div className="stats">
  <div className="stat level-stat"><div className="ring">{level}</div><div><small>Level</small><b>{xp.toLocaleString()} / 6,000 XP</b><div className="bar"><i style={{width:`${Math.min(100,xp/60)}%`}}/></div><small>Keep it up!</small></div></div>
  <div className="stat"><small>Total XP</small><strong>24,350</strong><em>↑ 850 this week</em></div>
  <div className="stat"><small>Quests Completed</small><strong>{38+completed.size-1}</strong><em>↑ 5 this week</em></div>
  <div className="stat orange"><small>Current Streak</small><strong>14 days</strong><span>Keep it going. 🔥</span></div>
</div>}

export default Stats;
