import React from "react";
import Badge from "../components/Badge";
import Icon from "../components/Icon";
import PageHeader from "../components/PageHeader";
import ProgressBar from "../components/ProgressBar";
import ProgressRing from "../components/ProgressRing";

const stages = [
  { title: "Frontend Fundamentals", skills: ["HTML", "CSS", "JavaScript"], pct: 100 },
  { title: "React Development", skills: ["React", "Tailwind CSS", "Redux"], pct: 75 },
  { title: "Backend Development", skills: ["Node.js", "Express", "MongoDB"], pct: 25 },
  { title: "DevOps & Deployment", skills: ["Git", "Docker", "AWS"], pct: 0 },
  { title: "Advanced & Projects", skills: ["Next.js", "System Design", "Testing"], pct: 0 },
];

function skillState(stage, index) {
  const doneCount = Math.floor((stage.pct / 100) * stage.skills.length + 1e-9);
  if (index < doneCount) return "done";
  return stage.pct > 0 && index === doneCount ? "current" : "upcoming";
}

function Roadmap() {
  const completedStages = stages.filter((stage) => stage.pct === 100).length;
  const currentIndex = stages.findIndex((stage) => stage.pct > 0 && stage.pct < 100);
  return (
    <div className="page-panel roadmap-page">
      <PageHeader title="Full Stack Developer" description="Master modern web development from front-end to back-end." action={<ProgressRing value={65} size={64} label="Roadmap progress"><b>65%</b></ProgressRing>} />

      <div className="roadmap-summary">
        <div><small>Stages completed</small><strong>{completedStages} / {stages.length}</strong></div>
        <div><small>Current stage</small><strong>{stages[currentIndex]?.title}</strong></div>
        <div><small>Skills in progress</small><strong>{stages.reduce((sum, stage, i) => sum + stage.skills.filter((_, s) => skillState(stage, s) === "current").length, 0)}</strong></div>
      </div>

      <ol className="timeline">
        {stages.map((stage, i) => {
          const status = stage.pct === 100 ? "done" : stage.pct > 0 ? "current" : "upcoming";
          return (
            <li className={`timeline-item is-${status}`} key={stage.title}>
              <span className="timeline-node" aria-hidden="true"><Icon name={status === "done" ? "check" : status === "upcoming" ? "lock" : "play"} size={16} strokeWidth={2.4} /></span>
              <div className="timeline-card">
                <div className="timeline-head">
                  <h3>{i + 1}. {stage.title}</h3>
                  <Badge tone={status === "done" ? "mint" : status === "current" ? "accent" : "neutral"}>{status === "done" ? "Completed" : status === "current" ? "In progress" : "Upcoming"}</Badge>
                </div>
                <ul className="skill-chips">
                  {stage.skills.map((skill, s) => {
                    const state = skillState(stage, s);
                    return <li key={skill} className={`skill is-${state}`}>{state === "done" && <Icon name="check" size={12} strokeWidth={2.6} />}{skill}</li>;
                  })}
                </ul>
                <div className="timeline-progress">
                  <ProgressBar value={stage.pct} size="sm" tone={status === "done" ? "mint" : "accent"} label={`${stage.title} progress`} />
                  <b>{stage.pct}%</b>
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

export default Roadmap;
