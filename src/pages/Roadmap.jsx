import React from "react";
function Roadmap(){return <div className="page-panel"><div className="page-head"><div><h1>Full Stack Developer</h1><p>Master modern web development from front-end to back-end.</p></div><div className="big-progress">65%</div></div><div className="timeline">{["Frontend Fundamentals","React Development","Backend Development","DevOps & Deployment","Advanced & Projects"].map((x,i)=><div className="timeline-item" key={x}><span className={i<2?"complete":""}>{i<2?"✓":i+1}</span><div><h3>{i+1}. {x}</h3><p>{["HTML · CSS · JavaScript","React · Tailwind CSS · Redux","Node.js · Express · MongoDB","Git · Docker · AWS","Next.js · System Design · Testing"][i]}</p></div><b>{[100,75,25,0,0][i]}%</b></div>)}</div></div>}

export default Roadmap;
