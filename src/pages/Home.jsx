import React from "react";
import Stats from "../components/Stats";
import QuestsPage from "./Quests";
import Leaderboard from "./Leaderboard";
function Dashboard({user,level,xp,completed,quests,startQuest,setActiveNav,navigateTo,coins}){return <><Stats level={level} xp={xp} completed={completed}/><div className="grid-main">
  <section className="panel roadmap-card"><div className="panel-head"><div><h2>Continue Your Roadmap</h2><p>Full Stack Developer</p></div><b>65% Completed</b></div><div className="tech-flow">{["HTML","CSS","JS","React","Node","Mongo"].map((x,i)=><React.Fragment key={x}><div className="tech"><span>{["🌐","🎨","🟨","⚛️","🟢","🍃"][i]}</span><b>{x}</b><small>{i<2?"Completed":i<4?"In Progress":"Locked"}</small></div>{i<5&&<i>→</i>}</React.Fragment>)}</div><button className="ghost full" onClick={()=>navigateTo("Roadmaps")}>View Roadmap →</button></section>
  <section className="panel daily-card"><div className="panel-head"><div><h2>Daily Quest</h2><p>Small wins that compound into real progress.</p></div><span>🧠</span></div><div className="featured-quest"><span>🎯</span><div><b>Solve 3 JavaScript problems</b><small>1 / 3 · +150 XP · +35 coins</small></div></div><button className="primary full" onClick={()=>startQuest(quests[0])}>Continue Quest</button></section>
  <section className="panel recent"><h2>Recently Earned</h2><div className="badges">{[["⭐","First Project","+500 XP"],["🔷","Problem Solver","+300 XP"],["🟥","Git Initiate","+200 XP"],["🔥","Streak 7 Days","+150 XP"]].map(x=><div className="badge" key={x[1]}><span>{x[0]}</span><b>{x[1]}</b><em>{x[2]}</em></div>)}</div></section>
  <section className="panel quick"><h2>Quick Stats</h2><p>⚙ Problems Solved <b>120</b></p><p>♧ Code Submissions <b>85</b></p><p>◉ Quizzes Attempted <b>45</b></p><p>◔ Accuracy <b>78%</b></p></section>
</div><div className="bottom-grid"><QuestsPage quests={quests.slice(0,4)} startQuest={startQuest} compact onQuizHub={()=>navigateTo("Quests")}/><Leaderboard compact/></div></>}

export default Dashboard;
