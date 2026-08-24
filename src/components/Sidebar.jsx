import React from "react";
import Logo from "./Logo";
function Sidebar({active,setActive,user}){const items=[["⌂","Home"],["⌁","Roadmaps"],["♢","Quests"],["▣","Projects"],["☆","XP & Levels"],["🎁","Rewards"],["♜","Leaderboard"],["▧","Resources"],["⚙","Settings"]];return <aside className="sidebar"><Logo/><nav>{items.map(([i,n])=><button className={active===n?"selected":""} key={n} onClick={()=>setActive(n)}><span>{i}</span>{n}</button>)}</nav><div className="profile-mini"><div className="avatar">{(user.name || "S")[0].toUpperCase()}</div><div><b>{user.name || "Student"}</b><small>Level 12</small></div><span>⌄</span></div></aside>}

export default Sidebar;
