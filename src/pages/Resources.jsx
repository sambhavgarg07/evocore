import React from "react";
function Resources(){
  const resources=[["📘","Learning Library","Short guides, cheat sheets and references for the skills in your roadmap."],["🎥","Video Playlists","Curated tutorials for coding, projects and interview preparation."],["🧩","Practice Sets","Quick exercises to turn a topic you just learned into actual practice."],["💼","Career Toolkit","Resume tips, project ideas and interview prep for your next step."],["🏫","Campus Resources","University-focused opportunities, events and learning communities."],["🔗","Useful Links","A handy collection of docs, tools and student-friendly platforms."]];
  return <div className="page-panel"><div className="page-head"><div><h1>Resources</h1><p>Useful stuff for the moments when you’re stuck, curious, or ready to go deeper.</p></div></div><div className="resource-grid">{resources.map(([icon,title,desc])=><div className="resource-card" key={title}><span>{icon}</span><h3>{title}</h3><p>{desc}</p><button className="ghost">Explore →</button></div>)}</div></div>
}

export default Resources;
