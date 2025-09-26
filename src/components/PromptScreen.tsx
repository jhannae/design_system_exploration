import React, { useState } from 'react';
import { parsePrompt } from '../utils/promptParser';

export interface PromptContinuePayload {
	context: string; platform: string; density: string; rawPrompt: string; intentKeywords: string[];
}

interface PromptScreenProps {
	onContinue: (data: PromptContinuePayload) => void;
}


const TemplateDropdowns: React.FC<{
	scenarioHints: string[];
	platformHints: string[];
	onContinue: (data: PromptContinuePayload) => void;
}> = ({ scenarioHints, platformHints, onContinue }) => {
	const [scenario, setScenario] = React.useState<string>('');
	const [platform, setPlatform] = React.useState<string>('');
	const densityOptions = ['compact','standard','comfortable'];
	const [density, setDensity] = React.useState<string>('');
	const canContinue = !!(scenario && platform && density);
	return (
		<div style={{ position:'absolute', left:'5%', bottom:'6%', zIndex:10, display:'flex', flexDirection:'column', alignItems:'flex-start', gap:32 }}>
			<div style={{ display:'flex', flexDirection:'column', gap:24 }}>
				{/* Scenario Dropdown */}
				<div style={{ minWidth:320, position:'relative' }}>
					<select
						style={{ width:'100%', fontSize:22, fontWeight:600, padding:'22px 24px', borderRadius:18, border:'2px solid #e0e7ef', background:'#fff', color:'#1e293b', boxShadow:'0 2px 12px rgba(0,0,0,0.10)', appearance:'none', outline:'none', cursor:'pointer' }}
						value={scenario}
						onChange={e => setScenario(e.target.value)}
					>
						<option value="" disabled>Product Scenario</option>
						{scenarioHints.map(s => (
							<option key={s} value={s}>{s}</option>
						))}
					</select>
					<span style={{ position:'absolute', right:18, top:'50%', transform:'translateY(-50%)', pointerEvents:'none', fontSize:28, color:'#64748b' }}>▼</span>
				</div>
				{/* Platform Dropdown */}
				<div style={{ minWidth:320, position:'relative' }}>
					<select
						style={{ width:'100%', fontSize:22, fontWeight:600, padding:'22px 24px', borderRadius:18, border:'2px solid #e0e7ef', background:'#fff', color:'#1e293b', boxShadow:'0 2px 12px rgba(0,0,0,0.10)', appearance:'none', outline:'none', cursor:'pointer' }}
						value={platform}
						onChange={e => setPlatform(e.target.value)}
					>
						<option value="" disabled>Platform</option>
						{platformHints.map(p => (
							<option key={p} value={p}>{p}</option>
						))}
					</select>
					<span style={{ position:'absolute', right:18, top:'50%', transform:'translateY(-50%)', pointerEvents:'none', fontSize:28, color:'#64748b' }}>▼</span>
				</div>
				{/* Density Dropdown */}
				<div style={{ minWidth:320, position:'relative' }}>
					<select
						style={{ width:'100%', fontSize:22, fontWeight:600, padding:'22px 24px', borderRadius:18, border:'2px solid #e0e7ef', background:'#fff', color:'#1e293b', boxShadow:'0 2px 12px rgba(0,0,0,0.10)', appearance:'none', outline:'none', cursor:'pointer' }}
						value={density}
						onChange={e => setDensity(e.target.value)}
					>
						<option value="" disabled>Density</option>
						{densityOptions.map(d => (
							<option key={d} value={d}>{d.charAt(0).toUpperCase()+d.slice(1)}</option>
						))}
					</select>
					<span style={{ position:'absolute', right:18, top:'50%', transform:'translateY(-50%)', pointerEvents:'none', fontSize:28, color:'#64748b' }}>▼</span>
				</div>
			</div>
			{/* Continue Button */}
			<button
				style={{ marginTop:18, fontSize:22, fontWeight:700, padding:'18px 44px', borderRadius:20, background:'linear-gradient(90deg,#0b62d6,#5d2fd6)', color:'#fff', border:'none', boxShadow:'0 2px 12px rgba(0,0,0,0.10)', cursor: canContinue ? 'pointer' : 'not-allowed', letterSpacing:0.5, opacity: canContinue ? 1 : 0.6 }}
				disabled={!canContinue}
				onClick={() => canContinue && onContinue({ context: scenario, platform, density, rawPrompt: '', intentKeywords: [] })}
			>Continue</button>
		</div>
	);
};

const PromptScreen: React.FC<PromptScreenProps> = ({ onContinue }) => {
	const scenarioHints = ['Marketing Landing','Dashboard','Email Client','Word Processing','Code Editor','Chat','Kanban Board','Spreadsheet'];
	const platformHints = ['Web/Desktop','Mobile','Tablet']; // retained only for template dropdown mode
	const densityOptions = ['compact','standard','comfortable'];
	// Initial prompt now empty; guidance moved to placeholder per request
	const [value, setValue] = useState('');
	const [mode, setMode] = useState<'template'|'custom'>('template');
	const [density, setDensity] = useState<string>('standard'); // default selection for custom mode
	const parsed = parsePrompt(value);
	const canContinue = !!(parsed.context && parsed.platform);

	return (
		<div style={{ minHeight:'100vh', width:'100vw', position:'relative', overflow:'hidden', background:'#f5f7fa' }}>
			{/* Editorial scenario mockup background */}
			<div style={{ position:'absolute', inset:0, zIndex:0, pointerEvents:'none', width:'100%', height:'100%' }}>
				<div style={{ position:'absolute', top:'8%', left:'6%', width:'340px', height:'220px', background:'#fff', borderRadius:'32px', boxShadow:'0 8px 32px rgba(0,0,0,0.13)', transform:'rotate(-8deg)', border:'2px solid #e0e7ef', overflow:'hidden', display:'flex', flexDirection:'column', justifyContent:'center', alignItems:'center' }}>
					<span style={{ fontSize:18, fontWeight:600, color:'#0b62d6', marginBottom:8 }}>Dashboard</span>
					<span style={{ fontSize:13, color:'#64748b' }}>Web/Desktop</span>
				</div>
				<div style={{ position:'absolute', top:'60%', left:'12%', width:'220px', height:'140px', background:'#fff', borderRadius:'24px', boxShadow:'0 6px 24px rgba(0,0,0,0.10)', transform:'rotate(7deg)', border:'2px solid #e0e7ef', display:'flex', flexDirection:'column', justifyContent:'center', alignItems:'center' }}>
					<span style={{ fontSize:16, fontWeight:600, color:'#5d2fd6', marginBottom:6 }}>Email</span>
					<span style={{ fontSize:12, color:'#64748b' }}>Tablet</span>
				</div>
				<div style={{ position:'absolute', top:'18%', right:'8%', width:'260px', height:'180px', background:'#fff', borderRadius:'28px', boxShadow:'0 8px 32px rgba(0,0,0,0.13)', transform:'rotate(5deg)', border:'2px solid #e0e7ef', display:'flex', flexDirection:'column', justifyContent:'center', alignItems:'center' }}>
					<span style={{ fontSize:17, fontWeight:600, color:'#d97706', marginBottom:7 }}>Marketing</span>
					<span style={{ fontSize:13, color:'#64748b' }}>Mobile</span>
				</div>
				<div style={{ position:'absolute', top:'68%', right:'12%', width:'180px', height:'120px', background:'#fff', borderRadius:'20px', boxShadow:'0 4px 16px rgba(0,0,0,0.09)', transform:'rotate(-6deg)', border:'2px solid #e0e7ef', display:'flex', flexDirection:'column', justifyContent:'center', alignItems:'center' }}>
					<span style={{ fontSize:15, fontWeight:600, color:'#059669', marginBottom:5 }}>Code Editor</span>
					<span style={{ fontSize:12, color:'#64748b' }}>Web/Desktop</span>
				</div>
				<div style={{ position:'absolute', top:'40%', left:'50%', width:'220px', height:'140px', background:'#fff', borderRadius:'24px', boxShadow:'0 6px 24px rgba(0,0,0,0.10)', transform:'rotate(-3deg) translateX(-50%)', border:'2px solid #e0e7ef', display:'flex', flexDirection:'column', justifyContent:'center', alignItems:'center' }}>
					<span style={{ fontSize:16, fontWeight:600, color:'#db2777', marginBottom:6 }}>Chat</span>
					<span style={{ fontSize:12, color:'#64748b' }}>Mobile</span>
				</div>
			{/* Overlay for legibility */}
			<div style={{ position:'absolute', inset:0, background:'linear-gradient(120deg,rgba(30,41,59,0.55) 60%,rgba(30,41,59,0.75) 100%)', zIndex:1 }} />
			</div>
			{/* Top toggle */}
			<div style={{ position:'absolute', top:32, left:0, width:'100%', display:'flex', justifyContent:'center', zIndex:2 }}>
				<div style={{ background:'#fff', borderRadius:18, boxShadow:'0 2px 8px rgba(0,0,0,0.07)', padding:'4px 18px', display:'inline-flex', gap:2 }}>
					<button type="button" onClick={()=>setMode('template')} style={{ fontWeight:600, fontSize:15, border:'none', background: mode==='template'?'#e6f2ff':'#fff', color: mode==='template'?'#0b62d6':'#475569', borderRadius:14, padding:'8px 22px', cursor:'pointer', transition:'background .2s' }}>Template</button>
					<button type="button" onClick={()=>setMode('custom')} style={{ fontWeight:600, fontSize:15, border:'none', background: mode==='custom'?'#e6f2ff':'#fff', color: mode==='custom'?'#0b62d6':'#475569', borderRadius:14, padding:'8px 22px', cursor:'pointer', transition:'background .2s' }}>Custom</button>
				</div>
			</div>
							{/* Centered prompt box or dropdowns depending on mode */}
			{mode === 'template' ? (
              <TemplateDropdowns
                scenarioHints={scenarioHints}
                platformHints={platformHints}
                onContinue={onContinue}
              />
            ) : (
              <div style={{ position:'absolute', top:'50%', left:'50%', transform:'translate(-50%,-50%)', zIndex:3, width:'100%', display:'flex', justifyContent:'center', alignItems:'center' }}>
                <div style={{ maxWidth:540, width:'100%', background:'#fff', borderRadius:32, boxShadow:'0 8px 32px rgba(0,0,0,0.13)', padding:'44px 38px', display:'flex', flexDirection:'column', gap:24, alignItems:'center' }}>
                  <h1 style={{ margin:0, fontSize:36, letterSpacing:-0.5, background:'linear-gradient(90deg,#0b62d6,#5d2fd6)', WebkitBackgroundClip:'text', color:'transparent', textAlign:'center' }}>Type Ramp Prompt</h1>
                  <p style={{ margin:0, fontSize:15, lineHeight:1.5, color:'#4b5563', textAlign:'center' }}>Describe the product surface and platform. The system parses context & platform, then we refine and generate a harmonic, multi‑script aware ramp with accessibility guards.</p>
										<div style={{ width:'100%', display:'flex', flexDirection:'column', gap:16, position:'relative' }}>
										<label style={{ fontSize:12, fontWeight:600, letterSpacing:0.5, textTransform:'uppercase', opacity:0.8 }}>Prompt</label>
											<div style={{ position:'relative', maxWidth:'100%' }}>
												<textarea
													value={value}
													onChange={e=> setValue(e.target.value)}
													placeholder="Describe the product surface and platform"
													style={{ padding:'18px 56px 18px 18px', fontSize:15, lineHeight:1.5, fontFamily:'system-ui', border:'1px solid #cbd5e1', borderRadius:20, background:'#fff', minHeight:132, resize:'vertical', boxShadow:'0 1px 2px rgba(0,0,0,0.04)', width:'100%', boxSizing:'border-box', overflow:'auto' }}
												/>
												<button
												type="button"
								disabled={!canContinue}
								onClick={()=> canContinue && onContinue({ context: parsed.context, platform: parsed.platform, density, rawPrompt: value, intentKeywords: parsed.intentKeywords })}
												aria-label="Send prompt"
												style={{ position:'absolute', bottom:14, right:14, height:32, width:32, borderRadius:'50%', background: canContinue? 'linear-gradient(95deg,#0b62d6,#5d2fd6)' : '#94a3b8', color:'#fff', border:'none', display:'flex', alignItems:'center', justifyContent:'center', cursor: canContinue? 'pointer':'default', boxShadow:'0 2px 5px -1px rgba(0,0,0,0.18)', transition:'background .25s, opacity .25s', opacity: canContinue?1:0.78 }}
											>
												<span style={{ fontSize:16, transform:'translateX(1px)' }}>➤</span>
											</button>
										</div>
										<div style={{ fontSize:12, color:'#475569', display:'flex', flexWrap:'wrap', gap:16 }}>
                      <div>Context: <strong>{parsed.context || '—'}</strong></div>
                      <div>Platform: <strong>{parsed.platform || '—'}</strong></div>
                      <div>Density: <strong>{density}</strong></div>
                      {parsed.intentKeywords.length>0 && <div>Signals: {parsed.intentKeywords.map(k=> <span key={k} style={{ marginRight:8, background:'#eef2ff', padding:'2px 8px', borderRadius:12, fontSize:11 }}>{k}</span>)}</div>}
                    </div>
						{/* Density selector chips */}
						<div style={{ display:'flex', gap:8, flexWrap:'wrap', marginTop:8 }}>
							{densityOptions.map(d => (
								<button key={d} type="button" onClick={()=> setDensity(d)} style={{ padding:'6px 14px', borderRadius:18, fontSize:12, fontWeight:600, cursor:'pointer', border: density===d? '1px solid #0b62d6':'1px solid #cbd5e1', background: density===d? '#e6f2ff':'#f8fafc', color: density===d? '#0b62d6':'#475569' }}>{d.charAt(0).toUpperCase()+d.slice(1)}</button>
							))}
							<span style={{ fontSize:10, opacity:0.55, alignSelf:'center' }}>Density</span>
						</div>
										{/* Former Continue → Studio button removed; send action now integrated into textarea control */}
                  </div>
                </div>
              </div>
            )}
		</div>
	);
};

export default PromptScreen;
