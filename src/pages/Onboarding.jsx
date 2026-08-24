import React from "react";
import Logo from "../components/Logo";
import { universities, branches, specializations, medicalCourses } from "../data/projectData";
function Onboarding({user,setUser,step,setStep,onDone,onBack}){
  const field = user.field;
  const valid = step===1 ? user.name.trim() : step===2 ? user.field : step===3 ? user.university && user.year : (field.startsWith("Medical") ? user.medicalCourse : user.branch && user.specialization);
  function previous(){ if(step>1){ setStep(step-1); return; } onBack(); }
  function next(){ if(!valid) return; step<4?setStep(step+1):onDone(); }
  const titles=["Let’s start with you","What are you studying?","Tell us about your college","Choose your learning track"];
  const subtitles=["A name makes the experience feel a little more personal.","We’ll use this to tailor quests, roadmaps and recommendations.","Your campus helps power university rankings and battles.","Pick the path that matches what you want to build next."];
  return <div className="onboard-v2"><div className="onboard-bg-grid"></div><div className="onboard-card-v2"><div className="onboard-top"><Logo/><div className="step-copy"><span>PROFILE SETUP</span><b>Step {step} of 4</b></div></div><div className="stepper-v2">{[1,2,3,4].map(n=><React.Fragment key={n}><span className={step>=n?"on":""}>{step>n?"✓":n}</span>{n<4&&<b className={step>n?"filled":""}></b>}</React.Fragment>)}</div><div className="onboard-heading"><div className="eyebrow">SET UP YOUR STUDENT PROFILE</div><h1>{titles[step-1]}</h1><p>{subtitles[step-1]}</p></div>
    <div className="onboard-form">
    {step===1 && <label>Your name<input autoFocus value={user.name} onChange={e=>setUser({...user,name:e.target.value})} placeholder="e.g. Sambhav Garg"/><small>We’ll use this to greet you inside EVОCORE.</small></label>}
    {step===2 && <label>Field of study<select value={user.field} onChange={e=>setUser({...user,field:e.target.value,branch:"",specialization:"",medicalCourse:""})}><option>Engineering / Technology</option><option>Medical / Healthcare</option><option>Management / Commerce</option><option>Arts / Humanities</option><option>Science</option></select></label>}
    {step===3 && <div className="form-grid"><label>University<select size="7" value={user.university} onChange={e=>setUser({...user,university:e.target.value})}><option value="">Select university</option>{universities.map(u=><option key={u}>{u}</option>)}</select></label><label>Year<select value={user.year} onChange={e=>setUser({...user,year:e.target.value})}><option value="">Select year</option><option>1st Year</option><option>2nd Year</option><option>3rd Year</option><option>4th Year</option><option>5th Year</option><option>Intern / Graduate</option></select></label></div>}
    {step===4 && field==="Medical / Healthcare" && <label>Course<select size="8" value={user.medicalCourse} onChange={e=>setUser({...user,medicalCourse:e.target.value})}><option value="">Select course</option>{medicalCourses.map(x=><option key={x}>{x}</option>)}</select></label>}
    {step===4 && field!=="Medical / Healthcare" && <div className="form-grid"><label>Branch<select size="7" value={user.branch} onChange={e=>setUser({...user,branch:e.target.value})}><option value="">Select branch</option>{branches.map(x=><option key={x}>{x}</option>)}</select></label><label>Specialization<select size="7" value={user.specialization} onChange={e=>setUser({...user,specialization:e.target.value})}><option value="">Select specialization</option>{specializations.map(x=><option key={x}>{x}</option>)}</select></label></div>}
    </div>{!valid && <small className="validation-note">Please complete this step to continue.</small>}
    <div className="flow-actions onboard-flow"><button className="flow-arrow" aria-label="Previous page" title="Previous page" onClick={previous}>←</button><div className="onboard-tip">You can change these details later.</div><button className="flow-arrow primary" aria-label="Next page" title={step===4?"Finish setup":"Next page"} onClick={next} disabled={!valid}>→</button></div>
  </div></div>
}

export default Onboarding;
