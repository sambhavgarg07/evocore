/** Static EVОCORE demo data used by the pages. */
export const questData = [
  { id:"js", icon:"🎯", title:"Solve 3 JavaScript problems", subtitle:"Complete three coding problems", reward:"+150 XP · +35 coins", type:"quiz", progress:"1 / 3", color:"purple",
    quiz:[
      {q:"Which keyword declares a block-scoped variable in JavaScript?", options:["var","let","define","constant"], answer:1},
      {q:"What does === compare?", options:["Only value","Value and type","Only type","Object keys"], answer:1},
      {q:"Which method adds an item to the end of an array?", options:["push()","pop()","shift()","join()"], answer:0}
    ]},
  { id:"book", icon:"📖", title:"Read 1 chapter of a technical book", subtitle:"Learn something useful today", reward:"+100 XP · +25 coins", type:"quiz", progress:"0 / 1",
    quiz:[
      {q:"What is the main purpose of version control?", options:["Store passwords","Track changes to code","Increase RAM","Design logos"], answer:1},
      {q:"Which file commonly documents a project?", options:["README.md","secret.key","memory.bin","screen.png"], answer:0}
    ]},
  { id:"git", icon:"🐙", title:"Make a commit to your GitHub repo", subtitle:"Push one meaningful change", reward:"+120 XP · +30 coins", type:"coding", progress:"0 / 1"},
  { id:"video", icon:"▶️", title:"Watch a tutorial and take notes", subtitle:"Turn content into notes", reward:"+80 XP · +20 coins", type:"quiz", progress:"1 / 1",
    quiz:[{q:"Good study notes should primarily capture:", options:["Every word","Key ideas and examples","Only screenshots","Random facts"], answer:1}]},
  { id:"html", icon:"🟩", title:"Solve 5 HTML/CSS challenges", subtitle:"Practice frontend fundamentals", reward:"+200 XP · +50 coins", type:"quiz", progress:"2 / 5",
    quiz:[
      {q:"Which HTML element creates a hyperlink?", options:["<link>","<a>","<href>","<url>"], answer:1},
      {q:"Which CSS property changes text color?", options:["font-style","text-color","color","foreground"], answer:2},
      {q:"Flexbox is mainly used for:", options:["Layout","Database storage","Video editing","Encryption"], answer:0}
    ]}
];

export const universities = ["Chitkara University","IIT Bombay","IIT Delhi","NIT Kurukshetra","SRM University","VIT University","Manipal University","Amity University","Delhi Technological University","Sharda University"];
export const branches = ["Computer Science / IT","Electronics & Communication","Mechanical Engineering","Electrical Engineering","Civil Engineering","Artificial Intelligence / ML","Information Technology","Biomedical Engineering"];
export const specializations = ["Artificial Intelligence","Machine Learning","Data Science","Cyber Security","Cloud Computing","Full Stack Development","DevOps","IoT","Robotics","Software Engineering"];
export const medicalCourses = ["MBBS","BDS","B.Sc Nursing","B.Pharm","D.Pharm","BAMS","BHMS","BUMS","Allied Health Sciences","Physiotherapy"];
