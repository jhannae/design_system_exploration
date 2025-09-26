import React, { useMemo } from 'react';

interface DocProps {
	context: string;
	platform: string;
	density?: string;
	ramp: number[];
	baseFontSize: number;
	steps: number;
	ratio: number;
	negativeSteps: number;
	rawPrompt?: string;
	onBack: ()=> void;
	onRestart: ()=> void;
	suggestedRamp?: number[]; // optional for diff
}

const roleNames = [
	'Display','H1','H2','H3','H4','H5','Body','Body Small','Caption','Footnote'
];

function mapRoles(ramp: number[]) {
	// Heuristic mapping
	return ramp.map((size, i)=> ({
		role: roleNames[i] || `Level ${i+1}`,
		size,
	}));
}

export const DocumentationScreen: React.FC<DocProps> = ({ context, platform, density='standard', ramp, baseFontSize, steps, ratio, negativeSteps, rawPrompt, onBack, onRestart, suggestedRamp }) => {
	const roleMap = useMemo(()=> mapRoles(ramp), [ramp]);
	const diff = useMemo(()=> {
		if(!suggestedRamp) return null;
		return ramp.map((v,i)=> ({ index:i, custom:v, suggested: suggestedRamp[i], delta: suggestedRamp[i] != null ? v - suggestedRamp[i] : 0 }));
	}, [ramp, suggestedRamp]);

	return (
		<div style={{ minHeight:'100vh', background:'#f6f8fa', padding:'40px clamp(20px,4vw,72px)', display:'flex', flexDirection:'column', gap:32 }}>
			<header style={{ display:'flex', flexDirection:'column', gap:8 }}>
				<div style={{ display:'flex', gap:12, alignItems:'center', flexWrap:'wrap' }}>
					<button onClick={onBack} style={{ background:'#fff', border:'1px solid #d0d7de', padding:'8px 14px', borderRadius:24, cursor:'pointer', fontSize:12 }}>← Back to Studio</button>
					<button onClick={onRestart} style={{ background:'#111827', color:'#fff', border:'none', padding:'8px 18px', borderRadius:24, cursor:'pointer', fontSize:12, fontWeight:600 }}>Start New Prompt</button>
				</div>
				<h1 style={{ margin:'8px 0 0', fontSize:30, letterSpacing:-0.5 }}>Contextual Typography Report</h1>
				<p style={{ margin:0, fontSize:14, opacity:0.7 }}>Generated scale and rationale for <strong>{context}</strong> on <strong>{platform}</strong> at <strong>{density}</strong> density.</p>
				{rawPrompt && <div style={{ marginTop:4, fontSize:12, opacity:0.55 }}>Prompt: {rawPrompt}</div>}
			</header>
			<main style={{ display:'grid', gap:32, gridTemplateColumns:'minmax(340px,400px) 1fr' }}>
				<section style={{ background:'#fff', border:'1px solid #e2e8f0', borderRadius:28, padding:'28px 30px', display:'flex', flexDirection:'column', gap:18 }}>
					<h2 style={{ margin:0, fontSize:18 }}>Scale Summary</h2>
					<ul style={{ listStyle:'none', padding:0, margin:0, fontSize:13, display:'flex', flexDirection:'column', gap:6 }}>
						<li><strong>Base Size:</strong> {baseFontSize}px</li>
						<li><strong>Total Positive Steps:</strong> {steps}</li>
						<li><strong>Negative Steps:</strong> {negativeSteps}</li>
						<li><strong>Ratio:</strong> {ratio}</li>
						<li><strong>Total Tokens:</strong> {ramp.length}</li>
					</ul>
					<div style={{ fontSize:12, opacity:0.6, marginTop:4 }}>Export JSON</div>
					<pre style={{ margin:0, fontSize:12, lineHeight:1.4, background:'#0f172a', color:'#e2e8f0', padding:16, borderRadius:16, overflowX:'auto' }}>{JSON.stringify({ context, platform, density, baseFontSize, steps, ratio, negativeSteps, ramp }, null, 2)}</pre>
				</section>
				<section style={{ display:'flex', flexDirection:'column', gap:28 }}>
					<div style={{ background:'#fff', border:'1px solid #e2e8f0', borderRadius:28, padding:'28px 30px', display:'flex', flexDirection:'column', gap:22 }}>
						<h2 style={{ margin:0, fontSize:18 }}>Role Mapping</h2>
						<div style={{ display:'grid', gap:18, gridTemplateColumns:'repeat(auto-fill,minmax(170px,1fr))' }}>
							{roleMap.map((r,i)=> (
								<div key={i} style={{ display:'flex', flexDirection:'column', gap:6 }}>
									<div style={{ fontSize:11, fontWeight:600, letterSpacing:0.5, textTransform:'uppercase', opacity:0.6 }}>{r.role}</div>
									<div style={{ fontSize:r.size, lineHeight:1.15, fontWeight: i<2?700: i<4?600:400 }}>The quick brown fox.</div>
									<div style={{ fontSize:11, opacity:0.55 }}>{r.size}px</div>
								</div>
							))}
						</div>
					</div>
					{diff && (
						<div style={{ background:'#fff', border:'1px solid #e2e8f0', borderRadius:28, padding:'24px 28px', display:'flex', flexDirection:'column', gap:16 }}>
							<h2 style={{ margin:0, fontSize:18 }}>Custom vs Suggested Deltas</h2>
							<table style={{ width:'100%', borderCollapse:'collapse', fontSize:12 }}>
								<thead>
									<tr style={{ textAlign:'left' }}>
										<th style={{ padding:'6px 8px', borderBottom:'1px solid #e2e8f0' }}>Index</th>
										<th style={{ padding:'6px 8px', borderBottom:'1px solid #e2e8f0' }}>Suggested</th>
										<th style={{ padding:'6px 8px', borderBottom:'1px solid #e2e8f0' }}>Custom</th>
										<th style={{ padding:'6px 8px', borderBottom:'1px solid #e2e8f0' }}>Δ (px)</th>
									</tr>
								</thead>
								<tbody>
									{diff.map(d => (
										<tr key={d.index}>
											<td style={{ padding:'6px 8px', borderBottom:'1px solid #f1f5f9' }}>{d.index}</td>
											<td style={{ padding:'6px 8px', borderBottom:'1px solid #f1f5f9' }}>{d.suggested ?? '—'}</td>
											<td style={{ padding:'6px 8px', borderBottom:'1px solid #f1f5f9' }}>{d.custom}</td>
											<td style={{ padding:'6px 8px', borderBottom:'1px solid #f1f5f9', color: d.delta===0? '#475569': d.delta>0? '#166534':'#9f1239' }}>{d.delta}</td>
										</tr>
									))}
								</tbody>
							</table>
							<div style={{ fontSize:11, opacity:0.6 }}>Positive delta indicates enlargement over suggested baseline for that level.</div>
						</div>
					)}
					<div style={{ background:'#fff', border:'1px solid #e2e8f0', borderRadius:28, padding:'28px 30px', display:'flex', flexDirection:'column', gap:18 }}>
						<h2 style={{ margin:0, fontSize:18 }}>Usage Guidance</h2>
						<ul style={{ margin:0, paddingInlineStart:20, fontSize:14, lineHeight:1.55, display:'flex', flexDirection:'column', gap:10 }}>
							<li><strong>Display / H1</strong>: Use sparingly for hero entry points or primary surface anchors.</li>
							<li><strong>H2–H3</strong>: Structural section headers optimized for scan velocity.</li>
							<li><strong>Body</strong>: Default narrative text calibrated for sustained reading comfort.</li>
							<li><strong>Caption / Footnote</strong>: Meta-information, legal, or dense UI clusters; avoid long-paragraph usage.</li>
							<li><strong>Negative Steps</strong>: Provide compact affordances (labels, controls) while maintaining vertical rhythm coherence.</li>
						</ul>
					</div>
					<div style={{ background:'#fff', border:'1px solid #e2e8f0', borderRadius:28, padding:'28px 30px', display:'flex', flexDirection:'column', gap:14 }}>
						<h2 style={{ margin:0, fontSize:18 }}>Accessibility Notes</h2>
						<p style={{ margin:0, fontSize:14, lineHeight:1.55 }}>Check contrast ratios when pairing largest headings with brand color overlays. Maintain a minimum of 12px for interactive text, 14px for body in dense data contexts, and 16px+ for long-form reading depending on platform pixel density. Avoid relying solely on size to convey hierarchy—pair with weight, spacing, or color temperature.</p>
					</div>
					<div style={{ background:'#fff', border:'1px solid #e2e8f0', borderRadius:28, padding:'24px 28px', display:'flex', flexDirection:'column', gap:12 }}>
						<h2 style={{ margin:0, fontSize:18 }}>Rationale</h2>
						<p style={{ margin:0, fontSize:14, lineHeight:1.6 }}>The modular ratio of {ratio} mediates contrast between headings to prevent cognitive jumps while still creating a discernible vertical rhythm. Negative steps ({negativeSteps}) ensure micro-typography remains aligned to the same growth curve, preserving predictability for UI adjacency.</p>
					</div>
				</section>
			</main>
		</div>
	);
};

