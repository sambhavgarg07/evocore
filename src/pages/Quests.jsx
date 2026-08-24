import React from "react";
function QuestsPage({quests,startQuest,compact=false,onQuizHub}){return <section className={compact?"panel quest-panel":"page-panel"}><div className="page-head"><div><h1>{compact?"Quests":"Daily Quests"}</h1><p>Small wins that compound into real progress.</p></div>{!compact&&<button className="primary" onClick={onQuizHub}>🧠 Open Quiz Hub</button>}</div><div className="quest-list">{quests.map(q=><div className="quest-row" key={q.id}><span className="qicon">{q.icon}</span><div className="qbody"><h3>{q.title}</h3><p>{q.subtitle}</p><small>{q.progress} · {q.reward}</small></div><button className={q.progress==="1 / 1"||q.id==="video"?"done":"primary"} onClick={()=>startQuest(q)}>{completedHas(q)?"Completed":q.type==="quiz"?"Start Quiz":"Start Practice"}</button></div>)}</div></section>}
function completedHas(q){return q.id==="video"}

export { completedHas };
export default QuestsPage;
