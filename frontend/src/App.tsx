import { useState } from "react";
import { useAccount, useReadContract, useWriteContract, useWaitForTransactionReceipt } from "wagmi";
import { ConnectButton } from "@rainbow-me/rainbowkit";
const ADDR = import.meta.env.VITE_CONTRACT_ADDRESS as `0x${string}`;
const ACCENT = "#14b8a6";
const ABI = [
  { name:"register", type:"function", stateMutability:"nonpayable", inputs:[{name:"username",type:"string"},{name:"bio",type:"string"},{name:"avatar",type:"string"}], outputs:[] },
  { name:"update", type:"function", stateMutability:"nonpayable", inputs:[{name:"bio",type:"string"},{name:"avatar",type:"string"}], outputs:[] },
  { name:"getProfile", type:"function", stateMutability:"view", inputs:[{name:"user",type:"address"}], outputs:[{components:[{name:"owner",type:"address"},{name:"username",type:"string"},{name:"bio",type:"string"},{name:"avatar",type:"string"},{name:"createdAt",type:"uint256"}],type:"tuple"}] },
  { name:"resolve", type:"function", stateMutability:"view", inputs:[{name:"username",type:"string"}], outputs:[{type:"address"}] },
  { name:"totalProfiles", type:"function", stateMutability:"view", inputs:[], outputs:[{type:"uint256"}] },
] as const;
const s: Record<string, React.CSSProperties> = {
  page:{minHeight:"100vh",background:"#080b14",color:"#e2e8f0",fontFamily:"Inter,sans-serif",padding:"24px"},
  header:{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:32},
  title:{fontSize:24,fontWeight:700,color:ACCENT},
  tabs:{display:"flex",gap:8,marginBottom:24},
  tab:(a:boolean)=>({padding:"8px 20px",borderRadius:8,border:"none",cursor:"pointer",background:a?ACCENT:"#1e2533",color:a?"#000":"#94a3b8",fontWeight:600}),
  card:{background:"#111827",borderRadius:12,padding:20,marginBottom:16,border:"1px solid #1e2533"},
  label:{display:"block",fontSize:13,color:"#94a3b8",marginBottom:6},
  input:{width:"100%",background:"#1e2533",border:"1px solid #374151",borderRadius:8,padding:"10px 14px",color:"#e2e8f0",fontSize:14,boxSizing:"border-box" as const,marginBottom:14},
  btn:{background:ACCENT,color:"#000",border:"none",borderRadius:8,padding:"10px 20px",fontWeight:700,cursor:"pointer",fontSize:14},
};
export default function App(){
  const {isConnected,address}=useAccount();
  const [tab,setTab]=useState<"profile"|"lookup"|"register">("profile");
  const [form,setForm]=useState({username:"",bio:"",avatar:""});
  const [lookupName,setLookupName]=useState("");
  const addr=address??("0x0" as `0x${string}`);
  const {data:myProfile}=useReadContract({address:ADDR,abi:ABI,functionName:"getProfile",args:[addr]});
  const {data:total}=useReadContract({address:ADDR,abi:ABI,functionName:"totalProfiles"});
  const {data:resolvedAddr}=useReadContract({address:ADDR,abi:ABI,functionName:"resolve",args:[lookupName],query:{enabled:lookupName.length>0}});
  const {writeContract,data:hash,isPending}=useWriteContract();
  const {isLoading}=useWaitForTransactionReceipt({hash});
  const p=myProfile as {owner:string;username:string;bio:string;avatar:string;createdAt:bigint}|undefined;
  const hasProfile=p&&p.createdAt>0n;
  return(<div style={s.page}>
    <div style={s.header}><div><div style={s.title}>🪪 NovaID</div><div style={{fontSize:13,color:"#64748b"}}>On-chain identity • {total?.toString()??0} profiles</div></div><ConnectButton/></div>
    {!isConnected?<div style={{textAlign:"center",padding:60,color:"#64748b"}}>Connect wallet to register your identity</div>:(
    <><div style={s.tabs}>
      <button style={s.tab(tab==="profile")} onClick={()=>setTab("profile")}>My Profile</button>
      <button style={s.tab(tab==="lookup")} onClick={()=>setTab("lookup")}>Lookup</button>
      <button style={s.tab(tab==="register")} onClick={()=>setTab("register")}>{hasProfile?"Edit":"Register"}</button>
    </div>
    {tab==="profile"&&<div style={s.card}>
      {hasProfile?<>
        <div style={{fontSize:32,marginBottom:8}}>{p.avatar||"🪪"}</div>
        <div style={{fontWeight:700,fontSize:18,color:ACCENT,marginBottom:4}}>@{p.username}</div>
        <div style={{fontSize:14,color:"#94a3b8",marginBottom:8}}>{p.bio||"(no bio)"}</div>
        <div style={{fontSize:12,color:"#64748b"}}>{p.owner.slice(0,20)}...</div>
      </>:<div style={{color:"#64748b"}}>No profile yet — go to Register tab</div>}
    </div>}
    {tab==="lookup"&&<div style={s.card}>
      <div style={{fontWeight:700,marginBottom:16}}>Resolve Username</div>
      <label style={s.label}>Username</label><input style={s.input} value={lookupName} onChange={e=>setLookupName(e.target.value)} placeholder="username..."/>
      {resolvedAddr&&resolvedAddr!=="0x0000000000000000000000000000000000000000"&&<div style={{color:ACCENT,fontWeight:700,fontSize:13}}>{resolvedAddr as string}</div>}
      {lookupName&&resolvedAddr==="0x0000000000000000000000000000000000000000"&&<div style={{color:"#f87171",fontSize:13}}>Username not found</div>}
    </div>}
    {tab==="register"&&<div style={s.card}>
      <div style={{fontWeight:700,marginBottom:16}}>{hasProfile?"Update Profile":"Create Profile"}</div>
      {!hasProfile&&<><label style={s.label}>Username</label><input style={s.input} value={form.username} onChange={e=>setForm({...form,username:e.target.value})} placeholder="yourname"/></>}
      <label style={s.label}>Bio</label><input style={s.input} value={form.bio} onChange={e=>setForm({...form,bio:e.target.value})} placeholder="Tell us about yourself..."/>
      <label style={s.label}>Avatar (emoji or URL)</label><input style={s.input} value={form.avatar} onChange={e=>setForm({...form,avatar:e.target.value})} placeholder="🦊 or https://..."/>
      <button style={{...s.btn,opacity:isPending||isLoading?.6:1}} disabled={isPending||isLoading}
        onClick={()=>hasProfile?writeContract({address:ADDR,abi:ABI,functionName:"update",args:[form.bio,form.avatar]}):writeContract({address:ADDR,abi:ABI,functionName:"register",args:[form.username,form.bio,form.avatar]})}>
        {isPending||isLoading?"Saving...":(hasProfile?"Update Profile":"Register 🪪")}
      </button>
    </div>}
    </>)}
  </div>);
}