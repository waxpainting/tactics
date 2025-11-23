import React, { useState, useEffect } from 'react';
import { 
  Shield, 
  Map, 
  Users, 
  BookOpen, 
  Crosshair, 
  CheckSquare, 
  Menu, 
  X, 
  ChevronDown, 
  ChevronUp, 
  Target, 
  Activity, 
  Award,
  Zap
} from 'lucide-react';

// --- DATA SOURCE: EXTRACTED FROM AFTTP 3-4.31V1.2 ---

const ROLES_DATA = [
  {
    title: "Flight Commander",
    rank: "Officer",
    responsibilities: [
      "Responsible for all the flight does or fails to do [1.5.1].",
      "Exercises initiative within commander's intent.",
      "Maneuvers squads and synchronizes efforts.",
      "Issues accurate and timely reports.",
      "Coordinates obstacle plans in the defense."
    ]
  },
  {
    title: "Flight Chief",
    rank: "SNCO",
    responsibilities: [
      "Second-in-charge; accountable for discipline, training, and welfare [1.5.2].",
      "Supervises PCCs/PCIs.",
      "Establishes and operates the Casualty Collection Point (CCP).",
      "Requests logistical support (Class I, III, V).",
      "Ensures ammo distribution post-engagement."
    ]
  },
  {
    title: "Squad Leader",
    rank: "NCO",
    responsibilities: [
      "SME on battle drills and organic weapons employment [1.5.3].",
      "Controls movement and rate/distribution of fire.",
      "Selects fire team locations and sectors of fire.",
      "Communicates SITREPs and SALUTE reports.",
      "Conducts Troop Leading Procedures (TLPs)."
    ]
  },
  {
    title: "Fire Team Leader",
    rank: "NCO/SrA",
    responsibilities: [
      "Leads team in fire and movement [1.6.8.1].",
      "Controls rates and distribution of fire.",
      "Ensures security of team's sector.",
      "Determines combat load and manages supplies.",
      "Enforces field discipline and preventive medicine."
    ]
  }
];

const TLP_STEPS = [
  { id: 1, step: "Receive the Mission", desc: "Clarify instructions. Perform initial assessment (METT-TC). [2.3.1]" },
  { id: 2, step: "Issue WARNORD", desc: "Provide initial details to subordinates immediately. Do not wait for a perfect plan. [2.3.2]" },
  { id: 3, step: "Make a Tentative Plan", desc: "Develop COAs. Analyze combat power. Create the scheme of maneuver. [2.3.3]" },
  { id: 4, step: "Initiate Movement", desc: "Move to assembly areas or position assets/ISR while planning continues. [2.3.4]" },
  { id: 5, step: "Conduct Reconnaissance", desc: "Verify terrain and enemy analysis. Focus on information gaps. [2.3.5]" },
  { id: 6, step: "Complete the Plan", desc: "Incorporate recon intel. Finalize overlays, sustainment, and signals. [2.3.6]" },
  { id: 7, step: "Issue the Order", desc: "Issue Patrol Order or OPORD using 5-paragraph format. Use terrain models. [2.3.7]" },
  { id: 8, step: "Supervise and Refine", desc: "Conduct rehearsals (Confirmation, Backbrief, Battle Drills). Inspect PCCs/PCIs. [2.3.8]" }
];

const SUPPLY_CLASSES = [
  { class: "I", name: "Subsistence", desc: "Food (MREs/UGRs) and Water. Plan for 3 MREs/day. [14.4.3.1]" },
  { class: "II", name: "Clothing/Individual", desc: "Uniforms, kits, maps, compasses, batteries. [14.4.3.2]" },
  { class: "III", name: "POL", desc: "Petroleum, Oils, Lubricants. Fuel for vehicles and generators. [14.4.3.3]" },
  { class: "IV", name: "Construction", desc: "Barrier materials, wire, sandbags, lumber. [14.4.3.4]" },
  { class: "V", name: "Ammunition", desc: "Small arms, explosives, pyrotechnics. [14.4.3.5]" },
  { class: "VI", name: "Personal Demand", desc: "Hygiene items, snacks, non-military sales items. [14.4.3.6]" },
  { class: "VII", name: "Major End Items", desc: "Vehicles, weapons systems, radios (serialized items). [14.4.3.7]" },
  { class: "VIII", name: "Medical", desc: "Medical supplies, first aid kits, CLS bags. [14.4.3.8]" },
  { class: "IX", name: "Repair Parts", desc: "Batteries, spark plugs, weapon spare parts. [14.4.3.9]" },
  { class: "X", name: "Non-Military", desc: "Material to support non-military programs (Stability Ops)." }
];

const QUIZ_DATA = [
  {
    question: "What is the standard interval between Defenders in a wedge formation?",
    options: ["5 meters", "10 meters", "20 meters", "50 meters"],
    correct: 1, // Index
    cite: "[7.3.3.1]"
  },
  {
    question: "Which movement technique is used when contact is expected?",
    options: ["Traveling", "Traveling Overwatch", "Bounding Overwatch", "Successive Sector"],
    correct: 2,
    cite: "[7.4]"
  },
  {
    question: "In the '5 Ss' of EPW handling, what are they?",
    options: [
      "Search, Silence, Segregate, Speed, Safeguard",
      "Shoot, Scoot, Signal, Secure, Supply",
      "Search, Secure, Silence, Separate, Send",
      "Secure, Scan, Sketch, Send, Support"
    ],
    correct: 0,
    cite: "[10.4.6]"
  },
  {
    question: "Who is responsible for establishing the Casualty Collection Point (CCP)?",
    options: ["Flight Commander", "Flight Chief", "Senior Medic", "Squad Leader"],
    correct: 1,
    cite: "[1.5.2]"
  },
  {
    question: "What is the primary purpose of a 'Screen' security patrol?",
    options: [
      "Destroy enemy armor",
      "Provide early warning to the protected force",
      "Hold key terrain at all costs",
      "Conduct civil engagement"
    ],
    correct: 1,
    cite: "[7.7.2.2]"
  }
];

// --- COMPONENT UTILITIES ---

const Card = ({ children, className = "" }) => (
  <div className={`bg-slate-900 border border-slate-800 rounded-lg p-4 shadow-lg ${className}`}>
    {children}
  </div>
);

const Badge = ({ children, color = "emerald" }) => (
  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-${color}-900 text-${color}-200 border border-${color}-700`}>
    {children}
  </span>
);

const Accordion = ({ title, children }) => {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <div className="border-b border-slate-800 last:border-0">
      <button 
        className="w-full flex justify-between items-center py-4 text-left hover:bg-slate-800/50 px-2 rounded transition-colors"
        onClick={() => setIsOpen(!isOpen)}
      >
        <span className="font-semibold text-slate-200">{title}</span>
        {isOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
      </button>
      {isOpen && <div className="pb-4 px-2 text-slate-400 text-sm">{children}</div>}
    </div>
  );
};

// --- MODULES ---

const Dashboard = ({ setView }) => (
  <div className="space-y-6">
    <div className="bg-gradient-to-r from-emerald-900/50 to-slate-900 p-6 rounded-xl border border-emerald-800/50">
      <h2 className="text-2xl font-bold text-white mb-2">Welcome, TSgt Horsley</h2>
      <p className="text-slate-400">673 SFS Weapons & Tactics // JBER, AK</p>
      <div className="mt-4 flex items-center gap-2">
        <Badge>Ready</Badge>
        <span className="text-xs text-slate-500">AFTTP 3-4.31V1.2 Loaded</span>
      </div>
    </div>

    <div className="grid grid-cols-2 gap-4">
      <button onClick={() => setView('roles')} className="p-4 bg-slate-800 hover:bg-slate-700 rounded-lg border border-slate-700 transition-all text-left">
        <Users className="text-emerald-400 mb-2" />
        <h3 className="font-bold text-slate-200">Roles & Org</h3>
        <p className="text-xs text-slate-500">Sqd/Flt Structure</p>
      </button>
      <button onClick={() => setView('planning')} className="p-4 bg-slate-800 hover:bg-slate-700 rounded-lg border border-slate-700 transition-all text-left">
        <CheckSquare className="text-emerald-400 mb-2" />
        <h3 className="font-bold text-slate-200">Mission Plan</h3>
        <p className="text-xs text-slate-500">Interactive TLPs</p>
      </button>
      <button onClick={() => setView('tactics')} className="p-4 bg-slate-800 hover:bg-slate-700 rounded-lg border border-slate-700 transition-all text-left">
        <Crosshair className="text-emerald-400 mb-2" />
        <h3 className="font-bold text-slate-200">Tactics</h3>
        <p className="text-xs text-slate-500">Offense/Defense</p>
      </button>
      <button onClick={() => setView('formations')} className="p-4 bg-slate-800 hover:bg-slate-700 rounded-lg border border-slate-700 transition-all text-left">
        <Target className="text-emerald-400 mb-2" />
        <h3 className="font-bold text-slate-200">Formations</h3>
        <p className="text-xs text-slate-500">Visual Guide</p>
      </button>
    </div>

    <Card className="border-l-4 border-l-emerald-500">
      <h3 className="font-bold text-white flex items-center gap-2 mb-2">
        <Zap size={16} className="text-yellow-400" />
        Daily Doctrine Tip
      </h3>
      <p className="text-sm text-slate-300 italic">
        "The best use of GPS is for confirming the unit’s location. Over reliance can cause leaders to ignore the effects of terrain." [7.5.6.4]
      </p>
    </Card>
  </div>
);

const RolesModule = () => (
  <div className="space-y-4">
    <h2 className="text-xl font-bold text-emerald-400 mb-4">Roles & Responsibilities</h2>
    <div className="grid gap-4">
      {ROLES_DATA.map((role, idx) => (
        <Card key={idx}>
          <div className="flex justify-between items-start mb-2">
            <h3 className="font-bold text-lg text-white">{role.title}</h3>
            <Badge>{role.rank}</Badge>
          </div>
          <ul className="list-disc pl-5 text-sm text-slate-400 space-y-1">
            {role.responsibilities.map((item, i) => (
              <li key={i}>{item}</li>
            ))}
          </ul>
        </Card>
      ))}
    </div>
    
    <div className="mt-8">
      <h3 className="text-lg font-bold text-white mb-2">Rifle Flight Structure [1.6.2]</h3>
      <div className="bg-slate-900 border border-slate-700 rounded-lg p-4 flex flex-col items-center gap-4">
        <div className="w-32 h-10 bg-emerald-900/50 border border-emerald-600 flex items-center justify-center rounded font-bold text-emerald-100">Flight HQ</div>
        <div className="w-0.5 h-4 bg-slate-600"></div>
        <div className="w-full h-0.5 bg-slate-600 max-w-xs relative">
          <div className="absolute -top-1 left-0 w-2 h-2 rounded-full bg-slate-600"></div>
          <div className="absolute -top-1 right-0 w-2 h-2 rounded-full bg-slate-600"></div>
          <div className="absolute -top-1 left-1/2 w-2 h-2 rounded-full bg-slate-600"></div>
        </div>
        <div className="flex gap-2 w-full justify-between max-w-xs text-xs text-center">
          <div className="bg-slate-800 p-2 rounded w-20 border border-slate-700">Squad 1</div>
          <div className="bg-slate-800 p-2 rounded w-20 border border-slate-700">Squad 2</div>
          <div className="bg-slate-800 p-2 rounded w-20 border border-slate-700">Squad 3</div>
          <div className="bg-slate-800 p-2 rounded w-20 border border-slate-700">Wpns Sqd</div>
        </div>
        <p className="text-xs text-slate-500 text-center italic">
          Includes 2+ Rifle Squads and 1 Weapons Flight/Squad attachment.
        </p>
      </div>
    </div>
  </div>
);

const PlanningModule = () => {
  const [checked, setChecked] = useState({});

  const toggle = (id) => {
    setChecked(prev => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold text-emerald-400 mb-4">Troop Leading Procedures (TLP)</h2>
      <p className="text-sm text-slate-400 mb-4">
        "TLPs are a dynamic process used by small-unit leaders to analyze a mission, develop a plan, and prepare for an operation." [2.3]
      </p>
      
      <div className="space-y-3">
        {TLP_STEPS.map((item) => (
          <div 
            key={item.id} 
            className={`flex items-start gap-3 p-3 rounded-lg border transition-all ${
              checked[item.id] 
                ? "bg-emerald-900/20 border-emerald-800/50" 
                : "bg-slate-900 border-slate-800"
            }`}
            onClick={() => toggle(item.id)}
          >
            <div className={`mt-1 w-5 h-5 rounded flex items-center justify-center border ${
              checked[item.id] ? "bg-emerald-500 border-emerald-500 text-black" : "border-slate-600"
            }`}>
              {checked[item.id] && <CheckSquare size={14} />}
            </div>
            <div>
              <h4 className={`font-bold ${checked[item.id] ? "text-emerald-400 line-through" : "text-slate-200"}`}>
                Step {item.id}: {item.step}
              </h4>
              <p className="text-xs text-slate-400">{item.desc}</p>
            </div>
          </div>
        ))}
      </div>

      <Card className="mt-6">
        <h3 className="font-bold text-white mb-2">1/3 - 2/3 Rule [2.2.3]</h3>
        <div className="h-4 w-full bg-slate-700 rounded-full overflow-hidden flex">
          <div className="h-full bg-blue-500 w-1/3 flex items-center justify-center text-[10px] text-white font-bold">Planning</div>
          <div className="h-full bg-emerald-500 w-2/3 flex items-center justify-center text-[10px] text-white font-bold">Subordinate Prep</div>
        </div>
        <p className="text-xs text-slate-400 mt-2">
          Leaders use 1/3 of available time for planning/issuing orders. Subordinates get 2/3 for their own planning and prep.
        </p>
      </Card>
    </div>
  );
};

const TacticsModule = () => (
  <div className="space-y-4">
    <h2 className="text-xl font-bold text-emerald-400 mb-4">Tactical Operations</h2>
    
    <div className="bg-slate-900 border border-slate-800 rounded-lg">
      <div className="p-3 border-b border-slate-800 bg-slate-800/50 font-bold text-emerald-300">
        Chapter 3: Defense
      </div>
      <Accordion title="Area Defense">
        <p className="mb-2">Focuses on denying key terrain to the attacking adversary rather than destroying the enemy outright. Organized around a security area, main battle area (MBA), reserve, and sustainment force. [3.1.3.1]</p>
      </Accordion>
      <Accordion title="Battle Positions">
        <ul className="list-disc pl-4 space-y-1">
          <li><strong>Primary:</strong> Covers most likely avenue of approach.</li>
          <li><strong>Alternate:</strong> Same sector, different location (if primary becomes untenable).</li>
          <li><strong>Supplementary:</strong> Covers different avenue of approach.</li>
          <li><strong>Subsequent:</strong> Position unit expects to move to during battle.</li>
          <li><strong>Strongpoint:</strong> Heavily fortified, tied to obstacles. [3.1.5.2]</li>
        </ul>
      </Accordion>
      <Accordion title="Engagement Area (EA) Dev">
        <p>Masses fires at critical points. Uses obstacles to canalize enemy into EA. Sectors of fire assigned to distribute and shift fires throughout the EA. [3.2.2.1]</p>
      </Accordion>
    </div>

    <div className="bg-slate-900 border border-slate-800 rounded-lg">
      <div className="p-3 border-b border-slate-800 bg-slate-800/50 font-bold text-red-300">
        Chapter 4: Offense
      </div>
      <Accordion title="Movement to Contact">
        <p>Designed to establish or regain contact with enemy to develop the situation. Often used by mobile security forces. [4.1.3.1]</p>
      </Accordion>
      <Accordion title="Ambush (Point & Area)">
        <p>Surprise attack from concealed positions. Does not require seizing terrain. Elements: Assault, Support, Security. [7.7.3]</p>
        <p className="mt-2 text-xs text-slate-500">Key: Violence of action and controlled withdrawal.</p>
      </Accordion>
      <Accordion title="Actions on Contact (5 Steps)">
        <ol className="list-decimal pl-4 space-y-1">
          <li>Deploy and Report</li>
          <li>Evaluate and Develop Situation</li>
          <li>Choose Course of Action</li>
          <li>Execute COA</li>
          <li>Recommend COA to Commander [4.3.2]</li>
        </ol>
      </Accordion>
    </div>
  </div>
);

const FormationsModule = () => {
  // Helper to render a dot (Soldier)
  const Dot = ({ role, label }) => {
    let color = "bg-slate-400";
    if (role === "TL") color = "bg-emerald-500";
    if (role === "SL") color = "bg-blue-500";
    if (role === "AR") color = "bg-red-500";
    
    return (
      <div className="flex flex-col items-center">
        <div className={`w-4 h-4 rounded-full ${color} border border-black shadow-sm`}></div>
        {label && <span className="text-[9px] mt-1 text-slate-400 font-mono">{label}</span>}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold text-emerald-400 mb-4">Visual Formation Guide</h2>
      
      <div className="grid gap-6 md:grid-cols-2">
        {/* SQUAD WEDGE */}
        <Card>
          <div className="flex justify-between mb-4">
            <h3 className="font-bold text-white">Fire Team Wedge</h3>
            <Badge>Basic Formation</Badge>
          </div>
          <div className="h-40 bg-slate-950 border border-slate-800 rounded relative flex justify-center pt-4">
            {/* Triangle Layout */}
            <div className="relative w-32 h-32">
              <div className="absolute top-0 left-1/2 -translate-x-1/2"><Dot role="TL" label="TL" /></div>
              <div className="absolute top-12 left-0"><Dot role="AR" label="AR" /></div>
              <div className="absolute top-12 right-0"><Dot role="GRN" label="GRN" /></div>
              <div className="absolute top-24 right-4"><Dot role="RFL" label="RFLM" /></div>
            </div>
          </div>
          <p className="mt-2 text-xs text-slate-400">
            10m interval. Easy control, good flexibility, all-round security. [7.3.3.1]
          </p>
        </Card>

        {/* SQUAD FILE */}
        <Card>
          <div className="flex justify-between mb-4">
            <h3 className="font-bold text-white">Fire Team File</h3>
            <Badge color="red">Restricted Terrain</Badge>
          </div>
          <div className="h-40 bg-slate-950 border border-slate-800 rounded flex flex-col items-center justify-center gap-4">
            <Dot role="TL" label="TL" />
            <Dot role="AR" label="AR" />
            <Dot role="GRN" label="GRN" />
            <Dot role="RFL" label="RFLM" />
          </div>
          <p className="mt-2 text-xs text-slate-400">
            Used in dense veg/limited vis. Easiest control, least security to front/rear. [7.3.3.2]
          </p>
        </Card>

        {/* SQUAD LINE */}
        <Card className="md:col-span-2">
          <div className="flex justify-between mb-4">
            <h3 className="font-bold text-white">Squad Line</h3>
            <Badge color="blue">Assault</Badge>
          </div>
          <div className="h-32 bg-slate-950 border border-slate-800 rounded flex items-center justify-around px-4">
             {/* Alpha Team */}
             <Dot role="RFL" label="RFL" />
             <Dot role="GRN" label="GRN" />
             <Dot role="AR" label="AR" />
             <Dot role="TL" label="TL" />
             
             {/* SL */}
             <div className="mb-8"><Dot role="SL" label="SL" /></div>

             {/* Bravo Team */}
             <Dot role="TL" label="TL" />
             <Dot role="AR" label="AR" />
             <Dot role="GRN" label="GRN" />
             <Dot role="RFL" label="RFL" />
          </div>
          <p className="mt-2 text-xs text-slate-400">
            Max firepower to front. Used to assault. Hard to control. [7.3.4.2]
          </p>
        </Card>
      </div>

      <div className="flex gap-4 text-xs text-slate-500 justify-center mt-2">
        <div className="flex items-center gap-1"><div className="w-2 h-2 bg-emerald-500 rounded-full"></div> Leader</div>
        <div className="flex items-center gap-1"><div className="w-2 h-2 bg-blue-500 rounded-full"></div> SL</div>
        <div className="flex items-center gap-1"><div className="w-2 h-2 bg-red-500 rounded-full"></div> Auto Rifle</div>
        <div className="flex items-center gap-1"><div className="w-2 h-2 bg-slate-400 rounded-full"></div> Rifleman</div>
      </div>
    </div>
  );
};

const QuizModule = () => {
  const [currentQ, setCurrentQ] = useState(0);
  const [selected, setSelected] = useState(null);
  const [showResult, setShowResult] = useState(false);
  const [score, setScore] = useState(0);

  const handleAnswer = (idx) => {
    if (showResult) return;
    setSelected(idx);
    setShowResult(true);
    if (idx === QUIZ_DATA[currentQ].correct) setScore(s => s + 1);
  };

  const nextQ = () => {
    if (currentQ < QUIZ_DATA.length - 1) {
      setCurrentQ(c => c + 1);
      setSelected(null);
      setShowResult(false);
    } else {
      alert(`Quiz Complete! Score: ${score}/${QUIZ_DATA.length}`);
      setCurrentQ(0);
      setSelected(null);
      setShowResult(false);
      setScore(0);
    }
  };

  const q = QUIZ_DATA[currentQ];

  return (
    <div className="max-w-lg mx-auto">
      <h2 className="text-xl font-bold text-emerald-400 mb-4 flex justify-between">
        <span>Knowledge Check</span>
        <span className="text-sm text-slate-500">Q {currentQ + 1} / {QUIZ_DATA.length}</span>
      </h2>
      
      <Card className="min-h-[300px] flex flex-col justify-between">
        <div>
          <h3 className="text-lg font-semibold text-white mb-6">{q.question}</h3>
          <div className="space-y-3">
            {q.options.map((opt, idx) => (
              <button
                key={idx}
                onClick={() => handleAnswer(idx)}
                disabled={showResult}
                className={`w-full p-3 rounded text-left border transition-all ${
                  showResult
                    ? idx === q.correct
                      ? "bg-emerald-900/50 border-emerald-500 text-white"
                      : idx === selected
                      ? "bg-red-900/50 border-red-500 text-white"
                      : "bg-slate-800 border-slate-700 text-slate-500"
                    : selected === idx
                    ? "bg-emerald-900 border-emerald-500"
                    : "bg-slate-800 border-slate-700 hover:bg-slate-700 text-slate-200"
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
        </div>

        {showResult && (
          <div className="mt-6 pt-4 border-t border-slate-700 animate-in fade-in slide-in-from-bottom-2">
            <div className="flex justify-between items-center mb-2">
              <span className={selected === q.correct ? "text-emerald-400 font-bold" : "text-red-400 font-bold"}>
                {selected === q.correct ? "Correct!" : "Incorrect"}
              </span>
              <span className="text-xs text-slate-500">Source: AFTTP {q.cite}</span>
            </div>
            <button 
              onClick={nextQ}
              className="w-full py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded font-bold transition-colors"
            >
              {currentQ < QUIZ_DATA.length - 1 ? "Next Question" : "Finish Quiz"}
            </button>
          </div>
        )}
      </Card>
    </div>
  );
};

const SustainmentModule = () => (
  <div className="space-y-6">
    <h2 className="text-xl font-bold text-emerald-400 mb-4">Sustainment & Medical</h2>

    <Card>
      <h3 className="font-bold text-white mb-3 border-b border-slate-700 pb-2">9-Line MEDEVAC (Standard) [8.4.4.2]</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-2 text-sm">
        <div className="flex justify-between border-b border-slate-800 py-1">
          <span className="text-emerald-400 font-mono">Line 1</span>
          <span className="text-slate-300">Location (Grid)</span>
        </div>
        <div className="flex justify-between border-b border-slate-800 py-1">
          <span className="text-emerald-400 font-mono">Line 2</span>
          <span className="text-slate-300">Freq / Call Sign</span>
        </div>
        <div className="flex justify-between border-b border-slate-800 py-1">
          <span className="text-emerald-400 font-mono">Line 3</span>
          <span className="text-slate-300">Patients by Precedence</span>
        </div>
        <div className="flex justify-between border-b border-slate-800 py-1">
          <span className="text-emerald-400 font-mono">Line 4</span>
          <span className="text-slate-300">Special Equipment</span>
        </div>
        <div className="flex justify-between border-b border-slate-800 py-1">
          <span className="text-emerald-400 font-mono">Line 5</span>
          <span className="text-slate-300">Patients by Type</span>
        </div>
        <div className="flex justify-between border-b border-slate-800 py-1">
          <span className="text-emerald-400 font-mono">Line 6</span>
          <span className="text-slate-300">Security at Pickup Site</span>
        </div>
      </div>
    </Card>

    <div className="bg-slate-900 border border-slate-800 rounded-lg overflow-hidden">
      <div className="bg-slate-800 p-3 font-bold text-white">Classes of Supply</div>
      <div className="divide-y divide-slate-800">
        {SUPPLY_CLASSES.map((item, idx) => (
          <div key={idx} className="p-3 flex gap-4">
            <div className="w-8 h-8 bg-slate-800 rounded flex items-center justify-center font-bold text-emerald-400 shrink-0">
              {item.class}
            </div>
            <div>
              <div className="font-bold text-slate-200 text-sm">{item.name}</div>
              <div className="text-xs text-slate-500">{item.desc}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  </div>
);

// --- MAIN APP SHELL ---

export default function App() {
  const [activeView, setActiveView] = useState('dashboard');
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const renderView = () => {
    switch(activeView) {
      case 'dashboard': return <Dashboard setView={setActiveView} />;
      case 'roles': return <RolesModule />;
      case 'planning': return <PlanningModule />;
      case 'tactics': return <TacticsModule />;
      case 'formations': return <FormationsModule />;
      case 'quiz': return <QuizModule />;
      case 'sustainment': return <SustainmentModule />;
      default: return <Dashboard setView={setActiveView} />;
    }
  };

  const NavItem = ({ id, icon: Icon, label }) => (
    <button
      onClick={() => {
        setActiveView(id);
        setIsMenuOpen(false);
      }}
      className={`flex items-center gap-3 px-4 py-3 w-full transition-colors ${
        activeView === id 
          ? "bg-emerald-900/30 text-emerald-400 border-r-2 border-emerald-400" 
          : "text-slate-400 hover:bg-slate-800 hover:text-white"
      }`}
    >
      <Icon size={20} />
      <span className="font-medium">{label}</span>
    </button>
  );

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 font-sans">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-slate-950/80 backdrop-blur-md border-b border-slate-800 h-16 flex items-center justify-between px-4">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-emerald-600 rounded flex items-center justify-center text-white font-bold shadow-[0_0_15px_rgba(16,185,129,0.5)]">
            <Shield size={18} />
          </div>
          <div>
            <h1 className="font-bold text-white leading-tight">673 SFS // W&T</h1>
            <p className="text-[10px] text-emerald-500 font-mono tracking-wider">AFTTP 3-4.31V1.2</p>
          </div>
        </div>
        <button 
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          className="p-2 hover:bg-slate-800 rounded-lg transition-colors md:hidden"
        >
          {isMenuOpen ? <X /> : <Menu />}
        </button>
      </header>

      <div className="flex h-[calc(100vh-64px)]">
        {/* Sidebar (Desktop) */}
        <aside className="hidden md:block w-64 bg-slate-950 border-r border-slate-800 overflow-y-auto py-4">
          <nav className="space-y-1">
            <NavItem id="dashboard" icon={Activity} label="Dashboard" />
            <NavItem id="roles" icon={Users} label="Roles & Org" />
            <NavItem id="planning" icon={CheckSquare} label="Mission Planning" />
            <NavItem id="tactics" icon={Crosshair} label="Tactics" />
            <NavItem id="formations" icon={Target} label="Formations" />
            <NavItem id="sustainment" icon={BookOpen} label="Sustainment" />
            <NavItem id="quiz" icon={Award} label="Knowledge Check" />
          </nav>
        </aside>

        {/* Mobile Menu Overlay */}
        {isMenuOpen && (
          <div className="fixed inset-0 z-40 bg-slate-950/95 backdrop-blur-sm pt-20 px-4 md:hidden">
            <nav className="space-y-2">
              <NavItem id="dashboard" icon={Activity} label="Dashboard" />
              <NavItem id="roles" icon={Users} label="Roles & Org" />
              <NavItem id="planning" icon={CheckSquare} label="Mission Planning" />
              <NavItem id="tactics" icon={Crosshair} label="Tactics" />
              <NavItem id="formations" icon={Target} label="Formations" />
              <NavItem id="sustainment" icon={BookOpen} label="Sustainment" />
              <NavItem id="quiz" icon={Award} label="Knowledge Check" />
            </nav>
          </div>
        )}

        {/* Main Content Area */}
        <main className="flex-1 overflow-y-auto p-4 md:p-8">
          <div className="max-w-4xl mx-auto animate-in fade-in duration-300">
            {renderView()}
          </div>
          
          {/* Footer */}
          <footer className="mt-12 text-center text-slate-600 text-xs pb-8">
            <p>FOR OFFICIAL USE ONLY // 673 SFS TRAINING AID</p>
            <p>Data sourced from AFTTP 3-4.31V1.2 Draft</p>
          </footer>
        </main>
      </div>
    </div>
  );
}