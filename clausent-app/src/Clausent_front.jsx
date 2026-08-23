import React, { useState, useEffect, useRef, useMemo } from "react";

const CLAUSES = [
  { id: 1, type: "Definitions", risk: "low", text: "Capitalized terms used in this Agreement shall have the meanings ascribed to them in Schedule A.", explain: "Standard boilerplate that just points to defined terms elsewhere in the contract.", why: "No obligations or exposure are created by this clause.", action: "No action needed.", conf: 97 },
  { id: 2, type: "Payment Terms", risk: "low", text: "Client shall remit payment within thirty (30) days of invoice date via wire transfer or ACH.", explain: "A standard 30-day payment window, common across service agreements.", why: "The timeline and payment method are both reasonable and typical.", action: "No action needed.", conf: 95 },
  { id: 3, type: "Confidentiality", risk: "low", text: "Each party agrees to protect the other's confidential information using reasonable care for a period of three years following disclosure.", explain: "A mutual, time-limited confidentiality obligation.", why: "The obligation is mutual and the three-year term is standard.", action: "No action needed.", conf: 93 },
  { id: 4, type: "Limitation of Liability", risk: "high", text: "In no event shall either party's liability be limited, and each party shall be fully liable for any and all direct, indirect, incidental, or consequential damages arising from this Agreement.", explain: "This clause may expose you to financial responsibility without a defined maximum.", why: "Most contracts cap liability at the contract value or a fixed amount. This one removes any cap entirely.", action: "Consider negotiating a reasonable liability cap.", conf: 91 },
  { id: 5, type: "Termination for Convenience", risk: "medium", text: "Either party may terminate this Agreement for convenience upon fifteen (15) days written notice, without further obligation.", explain: "Either side can walk away with only two weeks' notice.", why: "A short notice window gives you little time to plan around losing the arrangement.", action: "Consider whether 15 days gives you enough time to transition if the other party exits.", conf: 84 },
  { id: 6, type: "Automatic Renewal", risk: "high", text: "This Agreement shall automatically renew for successive one-year terms unless either party provides written notice of non-renewal at least ninety (90) days prior to the end of the then-current term.", explain: "You could be locked into another full year if you miss a narrow cancellation window.", why: "A 90-day advance notice requirement is easy to miss and commits you well before the term actually ends.", action: "Set a calendar reminder well ahead of the 90-day cutoff, or negotiate a shorter notice window.", conf: 89 },
  { id: 7, type: "Indemnification", risk: "high", text: "Contractor shall indemnify, defend, and hold harmless Client from and against any and all claims, losses, damages, liabilities, and expenses, including reasonable attorneys' fees, arising out of or related to Contractor's performance under this Agreement.", explain: "You may be responsible for covering a wide range of losses or legal claims.", why: "The scope of 'any and all claims... related to performance' is very broad and not limited to the contractor's own negligence.", action: "Review the scope of indemnification before signing, and consider limiting it to claims caused by your own fault.", conf: 88 },
  { id: 8, type: "Governing Law and Dispute Resolution", risk: "medium", text: "This Agreement shall be governed by the laws of the State of Delaware, and any disputes shall be resolved through binding arbitration in Wilmington, Delaware.", explain: "Disputes go to arbitration in a specific location rather than a local court.", why: "Binding arbitration in a distant venue can be costly to attend and waives your right to a jury trial.", action: "Consider whether the arbitration location is practical for you, or negotiate a more neutral venue.", conf: 82 },
  { id: 9, type: "Non-Compete", risk: "medium", text: "During the term of this Agreement and for twelve (12) months thereafter, Contractor shall not provide similar services to any direct competitor of Client.", explain: "You're restricted from similar work for a year after this ends.", why: "A 12-month restriction can limit your future income if this client relationship ends.", action: "Confirm the scope of 'similar services' and 'direct competitor' are clearly and narrowly defined.", conf: 80 },
  { id: 10, type: "Warranty Disclaimer", risk: "medium", text: "Except as expressly stated herein, the services are provided \"as is\" without warranties of any kind, whether express or implied, including merchantability or fitness for a particular purpose.", explain: "You have limited recourse if the service doesn't work as expected.", why: "Disclaiming implied warranties removes a common legal fallback if something goes wrong.", action: "Consider asking for a specific performance warranty for critical deliverables.", conf: 79 },
  { id: 11, type: "Force Majeure", risk: "low", text: "Neither party shall be liable for delays caused by circumstances beyond its reasonable control, including natural disasters, war, or governmental action.", explain: "A standard clause excusing delays caused by events outside anyone's control.", why: "This is mutual and limited to genuinely uncontrollable events.", action: "No action needed.", conf: 94 },
  { id: 12, type: "Assignment", risk: "low", text: "Neither party may assign this Agreement without the prior written consent of the other party, except in connection with a merger or sale of substantially all assets.", explain: "Neither party can hand this contract off to someone else without agreement.", why: "This is mutual and includes a standard carve-out for mergers or acquisitions.", action: "No action needed.", conf: 92 }
];

const LANGS = ["English", "Tamil", "Hindi", "Malayalam", "Telugu"];
const TRANSLATIONS = {
  English: "This clause renews automatically unless you cancel at least 90 days before it ends.",
  Tamil: "இந்தப் பிரிவு தானாகவே புதுப்பிக்கப்படும், நீங்கள் அது முடிவதற்கு குறைந்தது 90 நாட்களுக்கு முன் ரத்து செய்யாவிட்டால்.",
  Hindi: "यह खंड अपने आप नवीनीकृत हो जाता है जब तक कि आप इसके समाप्त होने से कम से कम 90 दिन पहले रद्द न करें।",
  Malayalam: "ഇത് അവസാനിക്കുന്നതിന് കുറഞ്ഞത് 90 ദിവസം മുമ്പ് നിങ്ങൾ റദ്ദാക്കിയില്ലെങ്കിൽ, ഈ വ്യവസ്ഥ സ്വയമേവ പുതുക്കപ്പെടും.",
  Telugu: "మీరు దీని ముగింపుకు కనీసం 90 రోజుల ముందు రద్దు చేయకపోతే, ఈ నిబంధన స్వయంచాలకంగా పునరుద్ధరించబడుతుంది."
};
const ORIGINAL_EN = "This Agreement shall automatically renew for successive one-year terms unless notice is given at least ninety (90) days prior to the end of the term.";

const SAMPLE_CONTRACTS = [
  { name: "Vendor_Services_Agreement.pdf", date: "2026-07-18", lang: "English", risk: "high", flagged: 3, status: "Complete" },
  { name: "Regional_Lease_Chennai.pdf", date: "2026-07-14", lang: "Tamil", risk: "medium", flagged: 2, status: "Complete" },
  { name: "Freelance_NDA.docx", date: "2026-07-10", lang: "English", risk: "low", flagged: 0, status: "Complete" },
  { name: "Franchise_Agreement_Kochi.pdf", date: "2026-07-05", lang: "Malayalam", risk: "high", flagged: 4, status: "Complete" },
  { name: "Employment_Offer_Hyderabad.pdf", date: "2026-06-29", lang: "Telugu", risk: "medium", flagged: 2, status: "Complete" },
  { name: "Rental_Deposit_Terms.txt", date: "2026-06-21", lang: "Hindi", risk: "low", flagged: 1, status: "Complete" }
];

const PROC_STEPS = [
  "Document uploaded", "Language detected", "Text extracted and normalized", "Translation completed",
  "Segmenting clauses", "Classifying risks", "Generating explanations", "Building final report"
];
const PROC_MESSAGES = [
  "Reading document structure...", "Identifying document language...", "Extracting and normalizing text...",
  "Translating contract for analysis...", "Identifying termination clauses...", "Checking liability conditions...",
  "Analyzing renewal terms...", "Evaluating indemnification obligations...",
  "Generating plain-language explanations...", "Building final risk report..."
];
const PIPELINE = [
  ["01", "Upload", "PDF, DOCX, or TXT"],
  ["02", "Detect language", "Any of 5 supported languages"],
  ["03", "Translate", "Only if not already English"],
  ["04", "Normalize text", "Clean OCR noise, formatting"],
  ["05", "Segment clauses", "Split into individual provisions"],
  ["06", "Classify risk", "Low, medium, or high"],
  ["07", "Explain", "Plain-language reasoning"],
  ["08", "Report", "Full risk breakdown"]
];

function riskLabel(r) { return r === "high" ? "HIGH RISK" : r === "medium" ? "MEDIUM RISK" : "LOW RISK"; }
function riskClass(r) { return r === "high" ? "high" : r === "medium" ? "med" : "low"; }

const CSS = `
:root{
  --paper:#EDE7D9; --paper-panel:#E4DCC8; --paper-raised:#F6F1E5;
  --ink:#1F2340; --ink-soft:#565C7D; --ink-faint:#8A8FA8;
  --rule:#C7BCA0; --rule-strong:#B2A583;
  --risk-high:#A63A34; --risk-high-bg:#F3DEDB;
  --risk-med:#93641F; --risk-med-bg:#F1E2C4;
  --risk-low:#3E6B5C; --risk-low-bg:#DCE9E1;
  --accent:#6E2C3C; --accent-soft:#F0DCD9; --accent-dark:#4E1E2A;
  --font-display:'Fraunces', serif; --font-body:'IBM Plex Sans', sans-serif; --font-mono:'IBM Plex Mono', monospace;
}
.clausent-root{background:var(--paper);color:var(--ink);font-family:var(--font-body);line-height:1.55;-webkit-font-smoothing:antialiased;}
.clausent-root *{box-sizing:border-box;}
.clausent-root h1,.clausent-root h2,.clausent-root h3,.clausent-root h4{font-family:var(--font-display);font-weight:560;color:var(--ink);margin:0;}
.clausent-root p{margin:0;}
.clausent-root .mono{font-family:var(--font-mono);}
.clausent-root .eyebrow{font-family:var(--font-mono);font-size:12px;letter-spacing:0.08em;text-transform:uppercase;color:var(--accent);}
.clausent-root button{font-family:var(--font-body);cursor:pointer;}
.clausent-root select,.clausent-root input{font-family:var(--font-body);}
.topnav{position:sticky;top:0;z-index:100;display:flex;align-items:center;justify-content:space-between;padding:14px 32px;background:rgba(237,231,217,0.92);backdrop-filter:blur(6px);border-bottom:1px solid var(--rule);}
.logo{display:flex;align-items:center;gap:10px;cursor:pointer;}
.logo-mark{height:30px;width:auto;display:block;flex-shrink:0;image-rendering:-webkit-optimize-contrast;}
.logo-word{font-family:var(--font-display);font-weight:650;font-size:21px;letter-spacing:0.01em;}
.navlinks{display:flex;gap:4px;align-items:center;flex-wrap:wrap;}
.navlink{padding:8px 14px;border-radius:3px;border:none;background:none;font-size:14px;color:var(--ink-soft);font-weight:500;}
.navlink:hover{color:var(--ink);background:var(--paper-panel);}
.navlink.active{color:var(--accent);background:var(--accent-soft);}
.nav-cta{padding:9px 18px;border-radius:3px;border:1px solid var(--ink);background:var(--ink);color:var(--paper);font-size:14px;font-weight:500;}
.nav-cta:hover{background:var(--accent-dark);border-color:var(--accent-dark);}
main{max-width:1180px;margin:0 auto;padding:0 32px;}
section.block{padding:88px 0;border-bottom:1px solid var(--rule);}
section.block:last-child{border-bottom:none;}
.section-head{max-width:640px;margin-bottom:48px;}
.section-head h2{font-size:34px;line-height:1.15;margin-top:10px;}
.section-head p{color:var(--ink-soft);font-size:16px;margin-top:14px;}
.hero{padding:76px 0 60px;display:grid;grid-template-columns:1.05fr 1fr;gap:56px;align-items:center;border-bottom:1px solid var(--rule);}
.hero h1{font-size:52px;line-height:1.06;letter-spacing:-0.01em;}
.hero .eyebrow{margin-bottom:16px;display:block;}
.hero-desc{margin-top:22px;font-size:17px;color:var(--ink-soft);max-width:460px;}
.hero-cta-row{margin-top:34px;display:flex;gap:14px;flex-wrap:wrap;}
.btn-primary{padding:13px 24px;border-radius:3px;border:1px solid var(--accent);background:var(--accent);color:#fff;font-size:15px;font-weight:500;transition:background 0.15s;}
.btn-primary:hover{background:var(--accent-dark);border-color:var(--accent-dark);}
.btn-secondary{padding:13px 24px;border-radius:3px;border:1px solid var(--ink);background:transparent;color:var(--ink);font-size:15px;font-weight:500;}
.btn-secondary:hover{background:var(--paper-panel);}
.btn-ghost{padding:10px 16px;border-radius:3px;border:1px solid var(--rule-strong);background:var(--paper-raised);color:var(--ink);font-size:13px;font-weight:500;}
.btn-ghost:hover{border-color:var(--ink-soft);}
.btn-ghost.on{background:var(--accent);color:#fff;border-color:var(--accent);}
.doc-card{background:var(--paper-raised);border:1px solid var(--rule-strong);border-radius:4px;padding:30px 32px;position:relative;overflow:hidden;box-shadow:0 18px 40px -28px rgba(31,35,64,0.35);}
.doc-card::before{content:"AGREEMENT — SAMPLE";position:absolute;top:14px;right:18px;font-family:var(--font-mono);font-size:10px;letter-spacing:0.08em;color:var(--ink-faint);}
.doc-line{font-family:var(--font-display);font-size:15.5px;line-height:1.7;color:var(--ink-soft);margin-bottom:12px;}
.doc-clause{position:relative;border-radius:2px;padding:1px 4px;margin:0 -4px;transition:background 0.5s, color 0.5s;}
.doc-clause.tagged-high{background:var(--risk-high-bg);color:var(--risk-high);}
.doc-clause.tagged-med{background:var(--risk-med-bg);color:var(--risk-med);}
.doc-clause.tagged-low{background:var(--risk-low-bg);color:var(--risk-low);}
.scanline{position:absolute;left:0;right:0;height:38px;background:linear-gradient(180deg, rgba(110,44,60,0) 0%, rgba(110,44,60,0.16) 50%, rgba(110,44,60,0) 100%);animation:sweep 3.6s ease-in-out infinite;pointer-events:none;}
@keyframes sweep{0%{top:0%;opacity:0;}8%{opacity:1;}92%{opacity:1;}100%{top:100%;opacity:0;}}
.float-card{position:absolute;bottom:-14px;right:-14px;width:230px;background:var(--paper);border:1px solid var(--rule-strong);border-radius:4px;padding:14px 16px;box-shadow:0 12px 28px -14px rgba(31,35,64,0.4);opacity:0;transform:translateY(10px);transition:all 0.5s;}
.float-card.show{opacity:1;transform:translateY(0);}
.float-card .tag{font-family:var(--font-mono);font-size:10.5px;letter-spacing:0.06em;font-weight:500;}
.float-card .tag.high{color:var(--risk-high);}
.float-card p.explain{font-size:12.5px;color:var(--ink-soft);margin-top:6px;line-height:1.45;}
.pipeline{display:flex;gap:0;overflow-x:auto;padding-bottom:8px;}
.pipe-step{flex:1;min-width:150px;padding:20px 18px 20px 0;position:relative;}
.pipe-step:not(:last-child)::after{content:"";position:absolute;top:22px;right:0;width:100%;height:1px;background:var(--rule-strong);}
.pipe-step:not(:last-child)::before{content:"→";position:absolute;top:12px;right:-4px;color:var(--rule-strong);font-size:14px;z-index:2;}
.pipe-num{font-family:var(--font-mono);font-size:12px;color:var(--accent);margin-bottom:10px;}
.pipe-title{font-size:15px;font-weight:600;color:var(--ink);}
.pipe-sub{font-size:12.5px;color:var(--ink-soft);margin-top:4px;}
.pipe-step.is-active .pipe-num{color:var(--risk-low);}
.lang-row{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:28px;}
.lang-chip{padding:8px 16px;border-radius:20px;border:1px solid var(--rule-strong);background:var(--paper-raised);font-size:13.5px;font-weight:500;color:var(--ink-soft);}
.lang-chip.active{background:var(--ink);color:var(--paper);border-color:var(--ink);}
.ml-demo{display:grid;grid-template-columns:1fr auto 1fr;gap:24px;align-items:center;}
.ml-panel{background:var(--paper-raised);border:1px solid var(--rule-strong);border-radius:4px;padding:22px 24px;min-height:120px;}
.ml-panel .cap{font-family:var(--font-mono);font-size:11px;color:var(--ink-faint);letter-spacing:0.06em;text-transform:uppercase;margin-bottom:10px;}
.ml-panel .txt{font-family:var(--font-display);font-size:16px;line-height:1.6;}
.ml-arrow{font-size:20px;color:var(--ink-faint);text-align:center;}
.ml-tag{display:inline-block;margin-top:14px;font-family:var(--font-mono);font-size:11px;padding:3px 8px;border-radius:2px;}
.clause-demo-wrap{display:grid;grid-template-columns:1.1fr 0.9fr;gap:32px;}
.mini-doc{background:var(--paper-raised);border:1px solid var(--rule-strong);border-radius:4px;padding:26px 28px;}
.mini-clause{font-family:var(--font-display);font-size:14.5px;line-height:1.75;padding:3px 6px;margin:0 -6px 4px;border-radius:2px;cursor:pointer;transition:filter 0.15s;}
.mini-clause:hover{filter:brightness(0.97);}
.mini-clause.high{background:var(--risk-high-bg);color:var(--risk-high);}
.mini-clause.med{background:var(--risk-med-bg);color:var(--risk-med);}
.mini-clause.low{background:var(--risk-low-bg);color:var(--risk-low);}
.mini-clause.selected{outline:1.5px solid currentColor;}
.explain-panel{background:var(--ink);color:var(--paper);border-radius:4px;padding:26px 26px;}
.explain-panel h4{color:var(--paper);font-size:19px;margin-bottom:4px;}
.explain-row{margin-top:16px;}
.explain-row .lbl{font-family:var(--font-mono);font-size:10.5px;letter-spacing:0.08em;text-transform:uppercase;color:#B8A8AE;margin-bottom:5px;}
.explain-row .val{font-size:14px;color:var(--paper);line-height:1.55;}
.explain-row .val.q{font-family:var(--font-display);font-style:italic;color:#D9CFC2;}
.conf-bar-track{background:rgba(255,255,255,0.12);height:5px;border-radius:3px;margin-top:6px;overflow:hidden;}
.conf-bar-fill{height:100%;background:#C7896D;}
.feat-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:1px;background:var(--rule);border:1px solid var(--rule);}
.feat-card{background:var(--paper-raised);padding:26px 24px;min-height:132px;}
.feat-card .fnum{font-family:var(--font-mono);font-size:11px;color:var(--ink-faint);}
.feat-card h4{font-size:15.5px;margin-top:10px;}
.feat-card p{font-size:13px;color:var(--ink-soft);margin-top:8px;line-height:1.5;}
.footer-cta{text-align:center;padding:80px 0;}
.footer-cta h2{font-size:32px;max-width:560px;margin:0 auto;}
.site-footer{border-top:1px solid var(--rule);padding:26px 32px;display:flex;justify-content:space-between;font-size:12.5px;color:var(--ink-faint);}
.analyze-wrap{max-width:720px;margin:60px auto;text-align:center;}
.dropzone{border:1.5px dashed var(--rule-strong);border-radius:6px;padding:56px 32px;background:var(--paper-raised);transition:border-color 0.15s,background 0.15s;margin-top:32px;}
.dropzone.drag{border-color:var(--accent);background:var(--accent-soft);}
.dz-title{font-size:16px;font-weight:500;margin-top:16px;}
.dz-sub{font-size:13px;color:var(--ink-soft);margin-top:6px;}
.dz-formats{font-family:var(--font-mono);font-size:11px;color:var(--ink-faint);margin-top:14px;}
.file-chosen{margin-top:24px;text-align:left;background:var(--paper-raised);border:1px solid var(--rule-strong);border-radius:4px;padding:16px 20px;display:flex;align-items:center;justify-content:space-between;}
.file-chosen .fname{font-weight:500;font-size:14.5px;}
.file-chosen .fmeta{font-family:var(--font-mono);font-size:11.5px;color:var(--ink-soft);margin-top:3px;}
.analyze-opts{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-top:22px;text-align:left;}
.opt-field label{font-family:var(--font-mono);font-size:11px;letter-spacing:0.05em;text-transform:uppercase;color:var(--ink-soft);}
.opt-field select{width:100%;margin-top:6px;padding:10px 12px;border-radius:3px;border:1px solid var(--rule-strong);background:var(--paper-raised);font-size:14px;color:var(--ink);}
.secure-note{margin-top:20px;font-size:12.5px;color:var(--ink-faint);}
.analyze-btn-row{margin-top:28px;}
.processing-wrap{max-width:560px;margin:70px auto;}
.proc-doc{background:var(--paper-raised);border:1px solid var(--rule-strong);border-radius:4px;padding:22px 24px;position:relative;overflow:hidden;margin-bottom:8px;}
.proc-msg{text-align:center;font-family:var(--font-mono);font-size:13px;color:var(--ink-soft);height:20px;margin:18px 0 22px;}
.proc-steps{display:flex;flex-direction:column;gap:0;}
.proc-step{display:flex;align-items:center;gap:12px;padding:10px 0;border-bottom:1px solid var(--rule);font-size:14px;color:var(--ink-faint);}
.proc-step:last-child{border-bottom:none;}
.proc-step .mark{width:16px;height:16px;border-radius:50%;border:1.5px solid var(--rule-strong);flex-shrink:0;position:relative;}
.proc-step.done{color:var(--ink);}
.proc-step.done .mark{background:var(--risk-low);border-color:var(--risk-low);}
.proc-step.done .mark::after{content:"";position:absolute;left:4px;top:1px;width:4px;height:8px;border:solid #fff;border-width:0 1.5px 1.5px 0;transform:rotate(45deg);}
.proc-step.active{color:var(--ink);font-weight:500;}
.proc-step.active .mark{border-color:var(--accent);}
.proc-step.active .mark::after{content:"";position:absolute;inset:3px;border-radius:50%;background:var(--accent);animation:pulse 1s ease-in-out infinite;}
@keyframes pulse{0%,100%{opacity:0.4;}50%{opacity:1;}}
.dash-top{display:flex;justify-content:space-between;align-items:flex-start;padding-top:40px;flex-wrap:wrap;gap:20px;}
.dash-id .dsub{font-size:13px;color:var(--ink-soft);margin-top:4px;}
.dash-id h2{font-size:26px;}
.score-card{display:flex;align-items:center;gap:18px;background:var(--paper-raised);border:1px solid var(--rule-strong);border-radius:4px;padding:16px 24px;}
.score-num{font-family:var(--font-mono);font-size:34px;font-weight:500;}
.score-num.high{color:var(--risk-high);}
.score-lbl{font-family:var(--font-mono);font-size:11px;letter-spacing:0.06em;color:var(--ink-soft);}
.stat-row{display:grid;grid-template-columns:repeat(4,1fr);gap:1px;background:var(--rule);border:1px solid var(--rule);margin-top:28px;}
.stat-card{background:var(--paper-raised);padding:18px 20px;}
.stat-num{font-family:var(--font-mono);font-size:26px;font-weight:500;}
.stat-num.high{color:var(--risk-high);}
.stat-num.med{color:var(--risk-med);}
.stat-num.low{color:var(--risk-low);}
.stat-lbl{font-size:12px;color:var(--ink-soft);margin-top:4px;}
.summary-box{margin-top:24px;background:var(--accent-soft);border-left:3px solid var(--accent);border-radius:0 4px 4px 0;padding:18px 22px;}
.summary-box p{font-size:14.5px;color:var(--accent-dark);line-height:1.6;}
.dash-body{display:grid;grid-template-columns:1fr 1fr 1.1fr;gap:0;margin-top:36px;border:1px solid var(--rule);border-radius:4px;overflow:hidden;}
.dash-col{border-right:1px solid var(--rule);}
.dash-col:last-child{border-right:none;}
.col-head{padding:16px 18px;border-bottom:1px solid var(--rule);background:var(--paper-panel);}
.col-head h4{font-size:13px;font-family:var(--font-mono);letter-spacing:0.04em;text-transform:uppercase;color:var(--ink-soft);margin:0;}
.filter-row{display:flex;gap:6px;padding:12px 18px;border-bottom:1px solid var(--rule);flex-wrap:wrap;}
.map-list{max-height:520px;overflow-y:auto;}
.map-item{display:flex;align-items:center;justify-content:space-between;padding:13px 18px;border-bottom:1px solid var(--rule);cursor:pointer;font-size:13.5px;}
.map-item:hover{background:var(--paper-panel);}
.map-item.selected{background:var(--accent-soft);}
.map-item .mi-num{font-family:var(--font-mono);color:var(--ink-faint);margin-right:8px;}
.risk-dot{width:9px;height:9px;border-radius:50%;flex-shrink:0;display:inline-block;}
.risk-dot.high{background:var(--risk-high);}
.risk-dot.med{background:var(--risk-med);}
.risk-dot.low{background:var(--risk-low);}
.viewer{max-height:520px;overflow-y:auto;padding:20px 22px;}
.v-clause{font-family:var(--font-display);font-size:14px;line-height:1.75;padding:4px 8px;margin:0 -8px 6px;border-radius:2px;cursor:pointer;}
.v-clause.high{background:var(--risk-high-bg);color:var(--risk-high);}
.v-clause.med{background:var(--risk-med-bg);color:var(--risk-med);}
.v-clause.low{background:var(--risk-low-bg);color:var(--risk-low);}
.v-clause.selected{outline:1.5px solid currentColor;}
.v-clause.dim{opacity:0.28;}
.detail-pane{max-height:520px;overflow-y:auto;padding:20px 22px;}
.detail-empty{color:var(--ink-faint);font-size:13.5px;padding:20px 0;text-align:center;}
.detail-risk-badge{display:inline-block;font-family:var(--font-mono);font-size:11px;letter-spacing:0.05em;padding:4px 10px;border-radius:2px;margin-bottom:12px;}
.detail-risk-badge.high{background:var(--risk-high-bg);color:var(--risk-high);}
.detail-risk-badge.med{background:var(--risk-med-bg);color:var(--risk-med);}
.detail-risk-badge.low{background:var(--risk-low-bg);color:var(--risk-low);}
.detail-type{font-size:17px;margin-bottom:2px;font-family:var(--font-display);font-weight:560;}
.d-row{margin-top:14px;}
.d-row .lbl{font-family:var(--font-mono);font-size:10px;letter-spacing:0.07em;text-transform:uppercase;color:var(--ink-faint);margin-bottom:4px;}
.d-row .val{font-size:13.5px;color:var(--ink);line-height:1.55;}
.d-row .val.orig{font-family:var(--font-display);font-style:italic;color:var(--ink-soft);}
.conf-track{background:var(--rule);height:5px;border-radius:3px;margin-top:5px;overflow:hidden;}
.conf-fill{height:100%;background:var(--accent);}
.reason-toggle{margin-top:16px;font-size:12.5px;color:var(--accent);border:none;background:none;padding:0;font-weight:500;}
.reason-flow{margin-top:14px;background:var(--paper-panel);border-radius:4px;padding:14px 16px;}
.rf-step{font-size:12px;padding:6px 0;border-bottom:1px dashed var(--rule-strong);color:var(--ink-soft);}
.rf-step:last-child{border-bottom:none;}
.rf-step b{color:var(--ink);}
.lang-switch-row{display:flex;gap:4px;margin-top:14px;flex-wrap:wrap;}
.lang-switch-row button{font-size:11px;padding:5px 9px;}
.report-doc{max-width:760px;margin:44px auto 80px;background:var(--paper-raised);border:1px solid var(--rule-strong);border-radius:4px;padding:48px 52px;}
.rmasthead{display:flex;justify-content:space-between;align-items:flex-start;border-bottom:2px solid var(--ink);padding-bottom:20px;}
.rmasthead h2{font-size:24px;}
.rmasthead .stamp{font-family:var(--font-mono);font-size:11px;color:var(--ink-faint);text-align:right;}
.rsection{margin-top:30px;}
.rsection h3{font-size:15px;font-family:var(--font-mono);text-transform:uppercase;letter-spacing:0.05em;color:var(--accent);border-bottom:1px solid var(--rule);padding-bottom:8px;margin-bottom:14px;}
.rsection p{font-size:14px;line-height:1.7;color:var(--ink-soft);}
.rlist{display:flex;flex-direction:column;gap:8px;}
.rlist-item{display:flex;justify-content:space-between;font-size:13.5px;padding:8px 12px;border-radius:3px;background:var(--paper-panel);}
.rlist-item .rl-tag{font-family:var(--font-mono);font-size:11px;}
.rstat-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:14px;}
.rstat-grid .rs{text-align:center;}
.rstat-grid .rsnum{font-family:var(--font-mono);font-size:22px;font-weight:500;}
.rstat-grid .rslbl{font-size:11.5px;color:var(--ink-soft);margin-top:2px;}
.report-actions{display:flex;gap:12px;justify-content:center;margin-top:36px;flex-wrap:wrap;}
.disclaimer{margin-top:34px;padding-top:18px;border-top:1px solid var(--rule);font-size:11.5px;color:var(--ink-faint);text-align:center;font-style:italic;}
.mc-toolbar{display:flex;gap:12px;padding:36px 0 20px;flex-wrap:wrap;align-items:center;}
.mc-toolbar input[type=text]{flex:1;min-width:200px;padding:10px 14px;border-radius:3px;border:1px solid var(--rule-strong);background:var(--paper-raised);font-size:14px;}
.mc-toolbar select{padding:10px 12px;border-radius:3px;border:1px solid var(--rule-strong);background:var(--paper-raised);font-size:13.5px;}
table.mc-table{width:100%;border-collapse:collapse;margin-bottom:60px;}
table.mc-table th{text-align:left;font-family:var(--font-mono);font-size:11px;text-transform:uppercase;letter-spacing:0.05em;color:var(--ink-soft);padding:10px 14px;border-bottom:1px solid var(--rule-strong);}
table.mc-table td{padding:14px 14px;border-bottom:1px solid var(--rule);font-size:13.5px;}
table.mc-table tr:hover td{background:var(--paper-raised);}
.mc-risk-pill{font-family:var(--font-mono);font-size:11px;padding:3px 9px;border-radius:10px;}
.mc-actions button{margin-right:6px;font-size:12px;padding:6px 10px;}
@media (max-width:900px){
  .hero{grid-template-columns:1fr;} .feat-grid{grid-template-columns:repeat(2,1fr);}
  .dash-body{grid-template-columns:1fr;} .dash-col{border-right:none;border-bottom:1px solid var(--rule);}
  .clause-demo-wrap{grid-template-columns:1fr;} .ml-demo{grid-template-columns:1fr;}
  .rstat-grid{grid-template-columns:repeat(2,1fr);} .stat-row{grid-template-columns:repeat(2,1fr);}
}
`;

const LOGO_SRC = "data:image/png;base64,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";

function Logo({ onClick }) {
  return (
    <div className="logo" onClick={onClick}>
<img src={LOGO_SRC} alt="Clausent logo" className="logo-mark" />
      <span className="logo-word">Clausent</span>
    </div>
  );
}

function ClauseDetail({ clause, dashLang, setDashLang, reasonOpen, setReasonOpen }) {
  if (!clause) return <div className="detail-empty">Select a clause to see its full risk analysis.</div>;
  return (
    <div>
      <span className={"detail-risk-badge " + riskClass(clause.risk)}>{riskLabel(clause.risk)}</span>
      <div className="detail-type">{clause.type}</div>
      <div className="d-row"><div className="lbl">Original text</div><div className="val orig">&quot;{clause.text}&quot;</div></div>
      <div className="d-row"><div className="lbl">Simplified explanation</div><div className="val">{clause.explain}</div></div>
      <div className="d-row"><div className="lbl">Why it may be risky</div><div className="val">{clause.why}</div></div>
      <div className="d-row"><div className="lbl">Suggested action</div><div className="val">{clause.action}</div></div>
      <div className="d-row">
        <div className="lbl">Confidence score</div>
        <div className="conf-track"><div className="conf-fill" style={{ width: clause.conf + "%" }} /></div>
        <div className="val mono" style={{ marginTop: 4, fontSize: 12 }}>{clause.conf}%</div>
      </div>
      <button className="reason-toggle" onClick={() => setReasonOpen(!reasonOpen)}>
        {reasonOpen ? "Hide reasoning ↑" : "Show how this was decided →"}
      </button>
      {reasonOpen && (
        <div className="reason-flow">
          <div className="rf-step"><b>Original text</b> → clause extracted from paragraph {clause.id}</div>
          <div className="rf-step"><b>Clause identification</b> → classified as {clause.type}</div>
          <div className="rf-step"><b>Risk classification</b> → {riskLabel(clause.risk)}</div>
          <div className="rf-step"><b>Why it was flagged</b> → {clause.why}</div>
          <div className="rf-step"><b>Plain-language explanation</b> → {clause.explain}</div>
          <div className="rf-step"><b>Suggested action</b> → {clause.action}</div>
        </div>
      )}
      <div className="lang-switch-row">
        {LANGS.map((l) => (
          <button key={l} className={"btn-ghost" + (l === dashLang ? " on" : "")} onClick={() => setDashLang(l)}>{l}</button>
        ))}
      </div>
    </div>
  );
}

export default function ClausentApp() {
  const [view, setView] = useState("home");

  const go = (v) => { setView(v); window.scrollTo({ top: 0, behavior: "instant" }); };

  // hero animation
  const [heroTags, setHeroTags] = useState({ hc1: "", hc2: "", hc3: "", hc4: "" });
  const [showFloat, setShowFloat] = useState(false);
  useEffect(() => {
    const sequence = [
      ["hc1", "tagged-low"], ["hc2", "tagged-high"], ["hc3", "tagged-med"], ["hc4", "tagged-low"]
    ];
    let timeouts = [];
    function run() {
      setHeroTags({ hc1: "", hc2: "", hc3: "", hc4: "" });
      setShowFloat(false);
      sequence.forEach(([key, cls], i) => {
        timeouts.push(setTimeout(() => {
          setHeroTags((prev) => ({ ...prev, [key]: cls }));
          if (key === "hc2") setShowFloat(true);
        }, 600 + i * 750));
      });
    }
    run();
    const interval = setInterval(run, 7200);
    return () => { timeouts.forEach(clearTimeout); clearInterval(interval); };
  }, []);

  // pipeline scroll highlight
  const pipeRefs = useRef([]);
  const [activePipe, setActivePipe] = useState({});
  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const idx = Number(entry.target.dataset.idx);
          setActivePipe((prev) => ({ ...prev, [idx]: true }));
        }
      });
    }, { threshold: 0.6 });
    pipeRefs.current.forEach((el) => el && observer.observe(el));
    return () => observer.disconnect();
  }, [view]);

  // multilingual demo
  const [currentLang, setCurrentLang] = useState("Tamil");

  // clause demo teaser
  const [selectedMini, setSelectedMini] = useState(4);
  const miniClause = CLAUSES.find((c) => c.id === selectedMini);

  // upload / analyze
  const [dragOver, setDragOver] = useState(false);
  const [file, setFile] = useState(null);
  const [docLang, setDocLang] = useState("Auto detect");
  const [explainLang, setExplainLang] = useState("English");
  const fileInputRef = useRef(null);

  function handleFiles(files) {
    if (!files || !files.length) return;
    const f = files[0];
    setFile({ name: f.name, sizeMb: Math.max(1, Math.round((f.size / 102400)) / 10) });
  }

  // processing
  const [processing, setProcessing] = useState(false);
  const [procIndex, setProcIndex] = useState(-1);

  function startProcessing() {
    setProcessing(true);
    setProcIndex(-1);
    let i = 0;
    function tick() {
      if (i < PROC_STEPS.length) {
        setProcIndex(i);
        i++;
        setTimeout(tick, 650);
      } else {
        setTimeout(() => { setProcessing(false); setProcIndex(-1); go("dashboard"); }, 500);
      }
    }
    tick();
  }

  // dashboard
  const [dashFilter, setDashFilter] = useState("all");
  const [selectedClauseId, setSelectedClauseId] = useState(null);
  const [dashLang, setDashLang] = useState("English");
  const [reasonOpen, setReasonOpen] = useState(false);
  const selectedClause = CLAUSES.find((c) => c.id === selectedClauseId) || null;

  function selectClause(id) {
    setSelectedClauseId(id);
    setReasonOpen(false);
    const el = document.getElementById("vclause-" + id);
    if (el) el.scrollIntoView({ block: "center", behavior: "smooth" });
  }

  const highCount = CLAUSES.filter((c) => c.risk === "high").length;
  const medCount = CLAUSES.filter((c) => c.risk === "medium").length;
  const lowCount = CLAUSES.filter((c) => c.risk === "low").length;

  // my contracts
  const [mcSearch, setMcSearch] = useState("");
  const [mcRiskFilter, setMcRiskFilter] = useState("all");
  const [mcLangFilter, setMcLangFilter] = useState("all");
  const [mcSort, setMcSort] = useState("date");

  const contractRows = useMemo(() => {
    let rows = SAMPLE_CONTRACTS.filter((r) =>
      r.name.toLowerCase().includes(mcSearch.toLowerCase()) &&
      (mcRiskFilter === "all" || r.risk === mcRiskFilter) &&
      (mcLangFilter === "all" || r.lang === mcLangFilter)
    );
    if (mcSort === "date") rows = [...rows].sort((a, b) => b.date.localeCompare(a.date));
    if (mcSort === "risk") { const order = { high: 0, medium: 1, low: 2 }; rows = [...rows].sort((a, b) => order[a.risk] - order[b.risk]); }
    return rows;
  }, [mcSearch, mcRiskFilter, mcLangFilter, mcSort]);

  const reportHigh = CLAUSES.filter((c) => c.risk === "high");
  const reportMed = CLAUSES.filter((c) => c.risk === "medium");

  return (
    <div className="clausent-root">
      <style>{"@import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,300;9..144,450;9..144,560;9..144,650&family=IBM+Plex+Sans:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500&display=swap');" + CSS}</style>

      <nav className="topnav">
        <Logo onClick={() => go("home")} />
        <div className="navlinks">
          {["home", "analyze", "dashboard", "report", "contracts"].map((v) => (
            <button key={v} className={"navlink" + (view === v ? " active" : "")} onClick={() => go(v)}>
              {v === "home" ? "Home" : v === "analyze" ? "Analyze" : v === "dashboard" ? "Dashboard" : v === "report" ? "Report" : "My contracts"}
            </button>
          ))}
        </div>
        <button className="nav-cta" onClick={() => go("analyze")}>Analyze a contract</button>
      </nav>

      <main>
        {view === "home" && (
          <section>
            <div className="hero">
              <div>
                <span className="eyebrow">Multilingual contract risk analysis</span>
                <h1>Understand the contract<br />before you sign it.</h1>
                <p className="hero-desc">Clausent reads a contract clause by clause, in whatever language it was written in, and tells you plainly what's risky, what's routine, and why — before you put your name on it.</p>
                <div className="hero-cta-row">
                  <button className="btn-primary" onClick={() => go("analyze")}>Analyze a contract</button>
                  <button className="btn-secondary" onClick={() => document.getElementById("how-it-works").scrollIntoView()}>See how it works</button>
                </div>
              </div>
              <div className="doc-card">
                <div className="scanline" />
                <div className="doc-line">1. <span className={"doc-clause " + heroTags.hc1}>Payment shall be remitted within thirty days of invoice date.</span></div>
                <div className="doc-line">2. <span className={"doc-clause " + heroTags.hc2}>Either party shall be fully liable for any and all direct, indirect, or consequential damages arising from this Agreement, without limitation.</span></div>
                <div className="doc-line">3. <span className={"doc-clause " + heroTags.hc3}>This Agreement renews automatically for successive one year terms unless notice is given ninety days prior.</span></div>
                <div className="doc-line">4. <span className={"doc-clause " + heroTags.hc4}>Each party shall protect the other's confidential information using reasonable care.</span></div>
                <div className={"float-card" + (showFloat ? " show" : "")}>
                  <span className="tag high">UNLIMITED LIABILITY — HIGH RISK</span>
                  <p className="explain">This clause removes any cap on damages. A single dispute could expose you to costs far beyond the contract's value.</p>
                </div>
              </div>
            </div>

            <section className="block" id="how-it-works">
              <div className="section-head">
                <span className="eyebrow">How it works</span>
                <h2>Eight stages, one clause at a time.</h2>
                <p>Clausent doesn't summarize a document — it takes it apart clause by clause, so nothing risky hides inside a wall of legal text.</p>
              </div>
              <div className="pipeline">
                {PIPELINE.map(([num, title, sub], i) => (
                  <div key={num} ref={(el) => (pipeRefs.current[i] = el)} data-idx={i} className={"pipe-step" + (activePipe[i] ? " is-active" : "")}>
                    <div className="pipe-num">{num}</div>
                    <div className="pipe-title">{title}</div>
                    <div className="pipe-sub">{sub}</div>
                  </div>
                ))}
              </div>
            </section>

            <section className="block">
              <div className="section-head">
                <span className="eyebrow">Multilingual analysis</span>
                <h2>Read in one language. Understood in yours.</h2>
                <p>A contract written in a regional language goes through the same risk analysis as one written in English — and the explanation comes back in the language you actually read.</p>
              </div>
              <div className="lang-row">
                {LANGS.map((l) => (
                  <button key={l} className={"lang-chip" + (l === currentLang ? " active" : "")} onClick={() => setCurrentLang(l)}>{l}</button>
                ))}
              </div>
              <div className="ml-demo">
                <div className="ml-panel"><div className="cap">Original clause</div><div className="txt">{ORIGINAL_EN}</div></div>
                <div className="ml-arrow">→</div>
                <div className="ml-panel">
                  <div className="cap">Explained in your language</div>
                  <div className="txt">{TRANSLATIONS[currentLang]}</div>
                  <span className="ml-tag detail-risk-badge high">HIGH RISK — preserved across languages</span>
                </div>
              </div>
            </section>

            <section className="block">
              <div className="section-head">
                <span className="eyebrow">Clause-level detail</span>
                <h2>Click any clause. See exactly why it's flagged.</h2>
                <p>Every clause gets a risk level, a plain explanation, and a suggested action — not just a document-wide score.</p>
              </div>
              <div className="clause-demo-wrap">
                <div className="mini-doc">
                  {CLAUSES.slice(0, 7).map((c) => (
                    <div key={c.id} className={"mini-clause " + riskClass(c.risk) + (c.id === selectedMini ? " selected" : "")} onClick={() => setSelectedMini(c.id)}>
                      {c.type} — {c.text}
                    </div>
                  ))}
                </div>
                <div className="explain-panel">
                  <span className="risk-badge detail-risk-badge" style={{ background: "transparent", border: "1px solid currentColor", color: "#fff" }}>{riskLabel(miniClause.risk)}</span>
                  <h4>{miniClause.type}</h4>
                  <div className="explain-row"><div className="lbl">Original clause</div><div className="val q">&quot;{miniClause.text}&quot;</div></div>
                  <div className="explain-row"><div className="lbl">Plain-language explanation</div><div className="val">{miniClause.explain}</div></div>
                  <div className="explain-row"><div className="lbl">Why it may be risky</div><div className="val">{miniClause.why}</div></div>
                  <div className="explain-row"><div className="lbl">Suggested action</div><div className="val">{miniClause.action}</div></div>
                  <div className="explain-row">
                    <div className="lbl">Confidence score</div>
                    <div className="conf-bar-track"><div className="conf-bar-fill" style={{ width: miniClause.conf + "%" }} /></div>
                  </div>
                </div>
              </div>
            </section>

            <section className="block">
              <div className="section-head">
                <span className="eyebrow">What Clausent does</span>
                <h2>Built for the moment before you sign.</h2>
              </div>
              <div className="feat-grid">
                {[
                  ["01", "Multilingual understanding", "Analyzes contracts in English, Tamil, Hindi, Malayalam, and Telugu."],
                  ["02", "Automatic language detection", "No need to tell it what language the document is in."],
                  ["03", "Contract translation", "Translates for analysis, then translates the findings back."],
                  ["04", "Clause segmentation", "Breaks a contract into its individual provisions."],
                  ["05", "Clause-level risk classification", "Each clause is scored on its own, not the document as a whole."],
                  ["06", "Low, medium, high risk detection", "A consistent three-tier scale across every clause type."],
                  ["07", "Plain-language explanations", "No legal jargon — just what a clause means for you."],
                  ["08", "Explainable reasoning", "See the path from legal text to risk verdict."],
                  ["09", "Full risk reports", "A complete, exportable summary of the whole contract."]
                ].map(([num, title, desc]) => (
                  <div className="feat-card" key={num}><div className="fnum">{num}</div><h4>{title}</h4><p>{desc}</p></div>
                ))}
              </div>
            </section>

            <section className="footer-cta">
              <h2>Read it once. Understand every clause.</h2>
              <div className="hero-cta-row" style={{ justifyContent: "center", marginTop: 24 }}>
                <button className="btn-primary" onClick={() => go("analyze")}>Analyze a contract</button>
              </div>
            </section>

            <footer className="site-footer">
              <span>Clausent — NLP course project</span>
              <span>Informational only. Not legal advice.</span>
            </footer>
          </section>
        )}

        {view === "analyze" && !processing && (
          <div className="analyze-wrap">
            <span className="eyebrow">Analyze a contract</span>
            <h2 style={{ fontSize: 28, marginTop: 10 }}>Upload your document</h2>
            <div
              className={"dropzone" + (dragOver ? " drag" : "")}
              onClick={() => fileInputRef.current.click()}
              onDragEnter={(e) => { e.preventDefault(); setDragOver(true); }}
              onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={(e) => { e.preventDefault(); setDragOver(false); }}
              onDrop={(e) => { e.preventDefault(); setDragOver(false); handleFiles(e.dataTransfer.files); }}
            >
              <svg width="40" height="40" viewBox="0 0 24 24" fill="none" style={{ margin: "0 auto", display: "block" }}>
                <path d="M12 3v12m0-12l-4 4m4-4l4 4M5 17v2a2 2 0 002 2h10a2 2 0 002-2v-2" stroke="#1F2340" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <div className="dz-title">Drag and drop your contract here</div>
              <div className="dz-sub">or click to browse your files</div>
              <div className="dz-formats">PDF · DOCX · TXT</div>
            </div>
            <input ref={fileInputRef} type="file" style={{ display: "none" }} accept=".pdf,.docx,.txt" onChange={(e) => handleFiles(e.target.files)} />
            {file && (
              <div className="file-chosen">
                <div>
                  <div className="fname">{file.name}</div>
                  <div className="fmeta">{file.sizeMb} MB · Uploaded</div>
                </div>
                <button className="btn-ghost" onClick={() => setFile(null)}>Remove</button>
              </div>
            )}
            <div className="analyze-opts">
              <div className="opt-field">
                <label>Document language</label>
                <select value={docLang} onChange={(e) => setDocLang(e.target.value)}>
                  <option>Auto detect</option>
                  {LANGS.map((l) => <option key={l}>{l}</option>)}
                </select>
              </div>
              <div className="opt-field">
                <label>Explanation language</label>
                <select value={explainLang} onChange={(e) => setExplainLang(e.target.value)}>
                  {LANGS.map((l) => <option key={l}>{l}</option>)}
                </select>
              </div>
            </div>
            <p className="secure-note">Uploaded contracts are processed for this analysis only and are not shared with third parties.</p>
            <div className="analyze-btn-row">
              <button className="btn-primary" style={{ opacity: file ? 1 : 0.4, pointerEvents: file ? "auto" : "none" }} onClick={startProcessing}>Analyze contract</button>
            </div>
          </div>
        )}

        {view === "analyze" && processing && (
          <div className="processing-wrap">
            <div className="proc-doc">
              <div className="scanline" />
              <div className="doc-line" style={{ fontSize: 13.5 }}>Sample Services Agreement — page 1 of 4</div>
              <div className="doc-line" style={{ fontSize: 13.5 }}>Clause segmentation and classification in progress...</div>
            </div>
            <div className="proc-msg">{PROC_MESSAGES[procIndex] || PROC_MESSAGES[0]}</div>
            <div className="proc-steps">
              {PROC_STEPS.map((s, i) => (
                <div key={s} className={"proc-step" + (i < procIndex ? " done" : i === procIndex ? " active" : "")}>
                  <div className="mark" />{s}
                </div>
              ))}
            </div>
          </div>
        )}

        {view === "dashboard" && (
          <section>
            <div className="dash-top">
              <div className="dash-id">
                <span className="eyebrow">Analysis dashboard</span>
                <h2>Vendor_Services_Agreement.pdf</h2>
                <div className="dsub">Detected language: English · {CLAUSES.length} clauses analyzed</div>
              </div>
              <div className="score-card">
                <div>
                  <div className="score-num high">72<span style={{ fontSize: 16 }}>/100</span></div>
                  <div className="score-lbl">HIGH RISK</div>
                </div>
              </div>
            </div>

            <div className="stat-row">
              <div className="stat-card"><div className="stat-num high">{highCount}</div><div className="stat-lbl">High-risk clauses</div></div>
              <div className="stat-card"><div className="stat-num med">{medCount}</div><div className="stat-lbl">Medium-risk clauses</div></div>
              <div className="stat-card"><div className="stat-num low">{lowCount}</div><div className="stat-lbl">Low-risk clauses</div></div>
              <div className="stat-card"><div className="stat-num">{CLAUSES.length}</div><div className="stat-lbl">Clauses analyzed</div></div>
            </div>

            <div className="summary-box">
              <p>This contract contains several clauses that may require attention before signing. The most significant concerns involve unlimited liability, automatic renewal, and a broadly worded indemnification obligation.</p>
            </div>

            <div className="dash-body">
              <div className="dash-col">
                <div className="col-head"><h4>Risk map</h4></div>
                <div className="map-list">
                  {CLAUSES.map((c) => (
                    <div key={c.id} className={"map-item" + (c.id === selectedClauseId ? " selected" : "")} onClick={() => selectClause(c.id)}>
                      <span><span className="mi-num">{c.id}.</span>{c.type}</span>
                      <span className={"risk-dot " + riskClass(c.risk)} />
                    </div>
                  ))}
                </div>
              </div>
              <div className="dash-col">
                <div className="col-head"><h4>Contract viewer</h4></div>
                <div className="filter-row">
                  {[["all", "All"], ["high", "High risk"], ["medium", "Medium risk"], ["low", "Low risk"]].map(([val, label]) => (
                    <button key={val} className={"btn-ghost" + (dashFilter === val ? " on" : "")} onClick={() => setDashFilter(val)}>{label}</button>
                  ))}
                </div>
                <div className="viewer">
                  {CLAUSES.map((c) => {
                    const dimmed = dashFilter !== "all" && c.risk !== dashFilter;
                    return (
                      <div key={c.id} id={"vclause-" + c.id} className={"v-clause " + riskClass(c.risk) + (c.id === selectedClauseId ? " selected" : "") + (dimmed ? " dim" : "")} onClick={() => selectClause(c.id)}>
                        {c.id}. {c.text}
                      </div>
                    );
                  })}
                </div>
              </div>
              <div className="dash-col">
                <div className="col-head"><h4>Clause analysis</h4></div>
                <div className="detail-pane">
                  <ClauseDetail clause={selectedClause} dashLang={dashLang} setDashLang={setDashLang} reasonOpen={reasonOpen} setReasonOpen={setReasonOpen} />
                </div>
              </div>
            </div>
          </section>
        )}

        {view === "report" && (
          <section>
            <div className="report-doc">
              <div className="rmasthead">
                <div>
                  <h2>Contract risk report</h2>
                  <div className="dsub" style={{ marginTop: 6 }}>Vendor_Services_Agreement.pdf</div>
                </div>
                <div className="stamp">Generated by Clausent<br />English · {CLAUSES.length} clauses</div>
              </div>

              <div className="rsection">
                <h3>Overall risk score</h3>
                <div style={{ display: "flex", alignItems: "baseline", gap: 14 }}>
                  <span className="score-num high" style={{ fontSize: 40 }}>72<span style={{ fontSize: 18 }}>/100</span></span>
                  <span className="detail-risk-badge high">HIGH RISK</span>
                </div>
              </div>

              <div className="rsection">
                <h3>Executive summary</h3>
                <p>This contract contains several clauses that may require attention before signing. The most significant concerns involve unlimited liability, automatic renewal, and a broadly worded indemnification obligation. Medium-risk clauses around termination, governing law, non-compete, and warranty disclaimers are worth a closer read but are common in agreements of this type.</p>
              </div>

              <div className="rsection">
                <h3>Clause statistics</h3>
                <div className="rstat-grid">
                  <div className="rs"><div className="rsnum high">{highCount}</div><div className="rslbl">High risk</div></div>
                  <div className="rs"><div className="rsnum med">{medCount}</div><div className="rslbl">Medium risk</div></div>
                  <div className="rs"><div className="rsnum low">{lowCount}</div><div className="rslbl">Low risk</div></div>
                  <div className="rs"><div className="rsnum">{CLAUSES.length}</div><div className="rslbl">Total clauses</div></div>
                </div>
              </div>

              <div className="rsection">
                <h3>High-risk clauses</h3>
                <div className="rlist">
                  {reportHigh.map((c) => (
                    <div className="rlist-item" key={c.id}><span>{c.type}</span><span className="rl-tag" style={{ color: "var(--risk-high)" }}>HIGH</span></div>
                  ))}
                </div>
              </div>
              <div className="rsection">
                <h3>Medium-risk clauses</h3>
                <div className="rlist">
                  {reportMed.map((c) => (
                    <div className="rlist-item" key={c.id}><span>{c.type}</span><span className="rl-tag" style={{ color: "var(--risk-med)" }}>MEDIUM</span></div>
                  ))}
                </div>
              </div>
              <div className="rsection">
                <h3>Suggested review areas</h3>
                <p>Before signing, consider negotiating a liability cap, shortening or clarifying the automatic renewal notice window, and narrowing the scope of the indemnification clause.</p>
              </div>

              <div className="report-actions">
                <button className="btn-secondary" onClick={() => window.print()}>Download report</button>
                <button className="btn-secondary" onClick={() => window.print()}>Export as PDF</button>
                <button className="btn-primary" onClick={() => go("analyze")}>Analyze another contract</button>
              </div>

              <div className="disclaimer">Clausent provides AI-assisted contract analysis for informational purposes and does not replace professional legal advice.</div>
            </div>
          </section>
        )}

        {view === "contracts" && (
          <section>
            <span className="eyebrow" style={{ marginTop: 36, display: "block" }}>My contracts</span>
            <h2 style={{ fontSize: 28, marginTop: 10 }}>Previously analyzed</h2>
            <div className="mc-toolbar">
              <input type="text" placeholder="Search contracts..." value={mcSearch} onChange={(e) => setMcSearch(e.target.value)} />
              <select value={mcRiskFilter} onChange={(e) => setMcRiskFilter(e.target.value)}>
                <option value="all">All risk levels</option>
                <option value="high">High risk</option>
                <option value="medium">Medium risk</option>
                <option value="low">Low risk</option>
              </select>
              <select value={mcLangFilter} onChange={(e) => setMcLangFilter(e.target.value)}>
                <option value="all">All languages</option>
                {LANGS.map((l) => <option key={l} value={l}>{l}</option>)}
              </select>
              <select value={mcSort} onChange={(e) => setMcSort(e.target.value)}>
                <option value="date">Sort by date</option>
                <option value="risk">Sort by risk</option>
              </select>
            </div>
            <table className="mc-table">
              <thead><tr><th>Contract</th><th>Date analyzed</th><th>Language</th><th>Overall risk</th><th>Flagged clauses</th><th>Status</th><th /></tr></thead>
              <tbody>
                {contractRows.map((r) => (
                  <tr key={r.name}>
                    <td>{r.name}</td>
                    <td>{r.date}</td>
                    <td>{r.lang}</td>
                    <td><span className="mc-risk-pill" style={{ background: "var(--risk-" + (r.risk === "medium" ? "med" : r.risk) + "-bg)", color: "var(--risk-" + (r.risk === "medium" ? "med" : r.risk) + ")" }}>{r.risk.toUpperCase()}</span></td>
                    <td>{r.flagged}</td>
                    <td>{r.status}</td>
                    <td className="mc-actions">
                      <button className="btn-ghost" onClick={() => go("dashboard")}>Open</button>
                      <button className="btn-ghost" onClick={() => go("analyze")}>Re-analyze</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        )}
      </main>
    </div>
  );
}
