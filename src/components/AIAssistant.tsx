import React, { useState } from 'react';
import { useHospital } from '../context/HospitalContext';
import { Sparkles, BrainCircuit, HeartPulse, Send, CheckCircle, Flame, ShieldAlert, Cpu, Lightbulb, Users, Clock, BedDouble } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const AIAssistant: React.FC = () => {
  const { patients, doctors, beds } = useHospital();
  
  const [symptomText, setSymptomText] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<any>(null);

  const presets = [
    { label: 'Chest Tightness', text: '55yo male experiencing heavy central chest tightness radiating to left shoulder, accompanied by cold sweat and dyspnea.' },
    { label: 'High Child Fever', text: '4yo child with persistent fever of 103F, dry barking cough, and mild lethargy for 24 hours.' },
    { label: 'Orthopedic Fracture', text: 'Compound fracture on ankle with localized bruising, deformity, and intense pain after falling from staircase.' },
    { label: 'Routine Rash', text: 'Mild itching skin rash on forearms after hiking in wooded area, no swelling or respiratory hives.' }
  ];

  const handlePresetClick = (text: string) => {
    setSymptomText(text);
    triggerAnalysis(text);
  };

  const triggerAnalysis = (text: string) => {
    if (!text.trim()) return;
    setIsAnalyzing(true);
    setAnalysisResult(null);

    // Simulate clinical neural network response
    setTimeout(() => {
      const lower = text.toLowerCase();
      let score = 30; // Scale of 100
      let priority: 'Emergency' | 'Senior Citizen' | 'Normal' = 'Normal';
      let title = 'Standard OPD Class 3';
      let waitTime = '35 Mins';
      let recommendations = [
        'Place patient in general OPD waiting lounge.',
        'Obtain baseline blood pressure and respiratory diagnostics.',
        'Routine queue order applicable.'
      ];

      if (lower.includes('chest') || lower.includes('heart') || lower.includes('sweat') || lower.includes('breath') || lower.includes('stroke') || lower.includes('bleeding')) {
        score = 95;
        priority = 'Emergency';
        title = 'Critical Category 1 Emergency';
        waitTime = 'Immediate (2 mins)';
        recommendations = [
          'ALERT: Direct ER intake Bay A immediately.',
          'Initiate immediate cardiac telemetry and ECG monitoring.',
          'Prepare crash cart and alert Emergency physician on duty Dr. Elena Rostova.',
          'Administer immediate IV access.'
        ];
      } else if (lower.includes('fever') || lower.includes('cough') || lower.includes('child') || lower.includes('pediatr')) {
        score = 65;
        title = 'Pediatric Urgent Priority';
        waitTime = '12 Mins';
        recommendations = [
          'Divert directly to Pediatrics Room 102 with Dr. Alisha Patel.',
          'Initiate temperature cooling wraps if fever exceeds 103F.',
          'Check hydration stats immediately.'
        ];
      } else if (lower.includes('fracture') || lower.includes('fall') || lower.includes('deform') || lower.includes('broken')) {
        score = 75;
        title = 'Orthopedic Urgent Trauma';
        waitTime = '15 Mins';
        recommendations = [
          'Splint limb in functional alignment.',
          'Administer analgesics and schedule stat portable X-Ray.',
          'Notify Orthopedics physician Dr. Marcus Vance.'
        ];
      }

      setAnalysisResult({
        score,
        priority,
        title,
        waitTime,
        recommendations
      });
      setIsAnalyzing(false);
    }, 1200);
  };

  // Hospital resource optimization predictions based on active status
  const getResourceSuggestions = () => {
    const waitingPatients = patients.filter(p => p.status === 'Waiting');
    const occupiedBeds = beds.filter(b => b.status === 'Occupied');
    const occupancyRate = Math.round((occupiedBeds.length / beds.length) * 100) || 0;
    
    const suggestions = [];

    if (waitingPatients.length > 3) {
      suggestions.push({
        title: 'OPD Congestion Divert',
        desc: `Cardiology & General OPD have high queue count (${waitingPatients.length}). Recommend cross-routing stable normal patients to Pediatrics/Orthopedics for secondary general assessment.`,
        icon: Users,
        color: 'text-amber-500 bg-amber-50 border-amber-200'
      });
    }

    if (occupancyRate > 70) {
      suggestions.push({
        title: 'Critical Bed Shortage Advice',
        desc: `Hospital ward occupancy exceeds 70% (${occupancyRate}%). Advise medical directors to review general ward patients hospitalized for 48+ hours for safe transition to home care or discharge.`,
        icon: BedDouble,
        color: 'text-rose-500 bg-rose-50 border-rose-200'
      });
    } else {
      suggestions.push({
        title: 'Bed Allocation Optimal',
        desc: `Hospital bed occupancy is stable at ${occupancyRate}%. Emergency & ICU reserve margins are healthy. Clean beds are fully sanitized.`,
        icon: BedDouble,
        color: 'text-emerald-500 bg-emerald-50 border-emerald-200'
      });
    }

    suggestions.push({
      title: 'Pharmacy Supply Dispatch',
      desc: 'Three core therapeutics are flagged under limit (Amoxicillin, Metformin, Albuterol). AI predicts stock exhaustion in 36 hours. Auto-drafted supply requisition prepared for administrator signoff.',
      icon: Cpu,
      color: 'text-indigo-500 bg-indigo-50 border-indigo-200'
    });

    return suggestions;
  };

  return (
    <div id="ai-assistant-suite" className="space-y-8">
      
      {/* Intro Banner */}
      <div className="rounded-3xl bg-gradient-to-r from-blue-700 via-indigo-700 to-purple-800 p-6 text-white relative overflow-hidden shadow-md">
        <div className="absolute top-0 right-0 -z-10 h-64 w-64 rounded-full bg-white/10 blur-3xl animate-pulse" />
        
        <div className="max-w-2xl flex items-start gap-4">
          <div className="h-12 w-12 rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center shrink-0">
            <Sparkles className="h-6 w-6 text-blue-200 animate-pulse" />
          </div>
          <div>
            <h2 className="text-xl font-bold tracking-tight">CareFirst AI Copilot Workspace</h2>
            <p className="mt-1 text-xs text-blue-100 leading-relaxed">
              Using clinical NLP models, CareFirst AI analyzes clinical intake statements, predicts emergency severity scores, flags ward bottlenecks, and provides supply chain insights.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* LEFT COLUMN: Severity Predictor (7 spans) */}
        <div className="lg:col-span-7 space-y-6">
          
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
            <div>
              <h3 className="text-sm font-black text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                <BrainCircuit className="h-4 w-4 text-blue-600" />
                Intelligent Clinical Symptom Triage Analyzer
              </h3>
              <p className="text-[10px] text-slate-400 mt-1">Describe symptoms in natural language. Our NLP models will predict complexity and recommended priorities.</p>
            </div>

            {/* Presets */}
            <div className="flex flex-wrap gap-2 pt-2">
              {presets.map((p, i) => (
                <button
                  key={i}
                  onClick={() => handlePresetClick(p.text)}
                  className="rounded-lg border border-slate-100 bg-slate-50 hover:bg-slate-100 py-1.5 px-3 text-[10px] font-bold text-slate-600 cursor-pointer active:scale-95 transition-all"
                >
                  {p.label}
                </button>
              ))}
            </div>

            {/* Main Input Text Area */}
            <div className="relative pt-2">
              <textarea
                rows={4}
                value={symptomText}
                onChange={(e) => setSymptomText(e.target.value)}
                placeholder="Type symptoms here (e.g. child was vomiting, high body temp, cough...)"
                className="w-full rounded-xl border border-slate-200 py-3 pl-4 pr-12 text-xs outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 font-sans leading-relaxed resize-none"
              />
              <button
                onClick={() => triggerAnalysis(symptomText)}
                disabled={isAnalyzing || !symptomText.trim()}
                className="absolute right-3 bottom-5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white p-1.5 cursor-pointer disabled:opacity-40 transition-all active:scale-90"
              >
                <Send className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Neural Net Simulator Output */}
            <AnimatePresence>
              {isAnalyzing && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="p-6 text-center text-slate-500 text-xs flex flex-col items-center justify-center gap-3"
                >
                  <Cpu className="h-8 w-8 text-blue-500 animate-spin" />
                  <span>Parsing clinical vocabularies & predicting severity indices...</span>
                </motion.div>
              )}

              {analysisResult && !isAnalyzing && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="border border-blue-100 rounded-xl bg-blue-50/20 p-5 space-y-4"
                >
                  {/* Analysis Header */}
                  <div className="flex justify-between items-start border-b border-blue-50/50 pb-3">
                    <div>
                      <span className="text-[9px] font-black uppercase text-blue-600 tracking-wider">Predictive Diagnostics Output</span>
                      <h4 className="text-sm font-black text-slate-800 mt-1">{analysisResult.title}</h4>
                    </div>
                    <div className="text-right">
                      <span className="text-[9px] font-bold text-slate-400 block uppercase">Est. Triage Queue Wait</span>
                      <span className="text-xs font-black font-mono text-slate-800">{analysisResult.waitTime}</span>
                    </div>
                  </div>

                  {/* Meter slider */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between items-center text-[10px] font-bold text-slate-500 uppercase">
                      <span>Clinical Severity Index</span>
                      <span className={analysisResult.score > 80 ? 'text-red-500' : analysisResult.score > 50 ? 'text-amber-500' : 'text-emerald-500'}>
                        {analysisResult.score}% Criticality
                      </span>
                    </div>
                    <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${analysisResult.score}%` }}
                        transition={{ duration: 0.5 }}
                        className={`h-full ${
                          analysisResult.score > 80 ? 'bg-gradient-to-r from-orange-500 to-red-600' :
                          analysisResult.score > 50 ? 'bg-gradient-to-r from-amber-400 to-amber-500' : 'bg-gradient-to-r from-emerald-400 to-emerald-500'
                        }`}
                      />
                    </div>
                  </div>

                  {/* AI Smart suggestions list */}
                  <div className="space-y-2">
                    <span className="text-[9px] font-black text-slate-400 uppercase block tracking-wider">Triage Protocol Steps</span>
                    <ul className="space-y-1.5 text-xs text-slate-600 font-medium">
                      {analysisResult.recommendations.map((rec: string, idx: number) => (
                        <li key={idx} className="flex gap-2 items-start">
                          <CheckCircle className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                          <span>{rec}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                </motion.div>
              )}
            </AnimatePresence>

          </div>

        </div>

        {/* RIGHT COLUMN: Optimization Suggestions (5 spans) */}
        <div className="lg:col-span-5 space-y-6">
          
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
            <div className="flex items-center gap-2">
              <span className="p-1.5 bg-indigo-50 text-indigo-600 rounded-lg">
                <Lightbulb className="h-4 w-4" />
              </span>
              <div>
                <h3 className="text-xs font-black text-slate-800 uppercase tracking-wider">Dynamic Hospital Diagnostics</h3>
                <p className="text-[10px] text-slate-400 mt-0.5">Real-time resource and queue bottleneck optimizations.</p>
              </div>
            </div>

            <div className="space-y-4 max-h-[460px] overflow-y-auto pr-1">
              {getResourceSuggestions().map((sug, i) => {
                const Icon = sug.icon;
                return (
                  <div key={i} className={`p-4 rounded-xl border ${sug.color} space-y-2`}>
                    <div className="flex items-center gap-1.5">
                      <Icon className="h-4 w-4 shrink-0" />
                      <h4 className="text-xs font-black text-slate-800 uppercase tracking-wider">{sug.title}</h4>
                    </div>
                    <p className="text-[11px] text-slate-600 leading-relaxed font-medium">{sug.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};
