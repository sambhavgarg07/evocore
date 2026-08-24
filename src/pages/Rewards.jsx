import React from "react";
function Rewards({coins}){return <div className="page-panel"><div className="page-head"><div><h1>Rewards Store</h1><p>Turn your learning streak into things you actually want.</p></div><div className="coin-pill">🪙 {coins}</div></div><div className="reward-grid">{[["☕","Café Coupon","150 coins"],["🎧","Student Earbuds","2,500 coins"],["📚","Bookstore Voucher","500 coins"],["🍕","Food Coupon","250 coins"],["💻","Dev Course Coupon","1,000 coins"],["🎁","Mystery Box","750 coins"]].map(x=><div className="reward-card" key={x[1]}><span>{x[0]}</span><h3>{x[1]}</h3><p>Redeem with learning coins</p><b>🪙 {x[2]}</b><button className="primary full">Redeem</button></div>)}</div></div>}

export default Rewards;
