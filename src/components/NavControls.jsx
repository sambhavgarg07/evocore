import React from "react";
function NavControls({onBack,onForward,canBack,canForward}){ return <div className="global-nav"><button className="nav-arrow" aria-label="Previous page" title="Previous page" onClick={onBack} disabled={!canBack}>←</button><button className="nav-arrow" aria-label="Next page" title="Next page" onClick={onForward} disabled={!canForward}>→</button></div> }

export default NavControls;
