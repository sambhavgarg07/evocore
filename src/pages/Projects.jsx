import React from "react";
function Projects(){return <div className="page-panel"><div className="page-head"><div><h1>Projects</h1><p>Build proof of skill, not just progress bars.</p></div><button className="primary">+ New Project</button></div><div className="project-grid">{["Personal Portfolio","Campus Event App","AI Study Buddy"].map((x,i)=><div className="project-card" key={x}><span>{["🌐","🎓","🤖"][i]}</span><h3>{x}</h3><p>{["Frontend · React","Full Stack","Python · AI"][i]}</p><div className="bar"><i style={{width:`${[72,38,18][i]}%`}}/></div><small>{[72,38,18][i]}% complete</small></div>)}</div></div>}

export default Projects;
