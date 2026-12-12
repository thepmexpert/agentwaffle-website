import React, { useMemo, useState } from 'react';
import { ArrowRight, RotateCcw } from 'lucide-react';

type PresetId = 'smb' | 'growth' | 'enterprise';
type CalcMode = 'guide' | 'assist' | 'delegate';
type CurrencyCode = 'USD' | 'GBP' | 'EUR';

interface RoiPreset {
  id: PresetId;
  label: string;
  projects: number;
  pms: number;
  adminHoursPerProject: number;
  tradeoffsPerMonth: number;
  hourlyRate: number;
  mode: CalcMode;
}

const PRESETS: RoiPreset[] = [
  {
    id: 'smb',
    label: 'SMB Team',
    projects: 4,
    pms: 1,
    adminHoursPerProject: 3.0,
    tradeoffsPerMonth: 4,
    hourlyRate: 85,
    mode: 'assist',
  },
  {
    id: 'growth',
    label: 'Mid-Market PMO',
    projects: 14,
    pms: 4,
    adminHoursPerProject: 3.5,
    tradeoffsPerMonth: 12,
    hourlyRate: 115,
    mode: 'assist',
  },
  {
    id: 'enterprise',
    label: 'Enterprise PMO',
    projects: 36,
    pms: 10,
    adminHoursPerProject: 4.0,
    tradeoffsPerMonth: 28,
    hourlyRate: 140,
    mode: 'delegate',
  },
];

const MODE_FACTORS: Record<
  CalcMode,
  { label: string; automationShare: number; reviewOverhead: number; note: string }
> = {
  guide: {
    label: 'Guide',
    automationShare: 0.38,
    reviewOverhead: 0.28,
    note: 'Preview-only drafts and private coaching — conservative first-week benchmark.',
  },
  assist: {
    label: 'Assist',
    automationShare: 0.62,
    reviewOverhead: 0.2,
    note: 'Default balance — automated drafts, drift checks, and one-click Slack approvals.',
  },
  delegate: {
    label: 'Delegate',
    automationShare: 0.78,
    reviewOverhead: 0.14,
    note: 'Scoped artefact maintenance on cadence, with external sends still gated.',
  },
};

const CURRENCY_SYMBOLS: Record<CurrencyCode, string> = {
  USD: '$',
  GBP: '£',
  EUR: '€',
};

interface RoiCalculatorSectionProps {
  onCarryToBriefing: (summary: string) => void;
}

export const RoiCalculatorSection: React.FC<RoiCalculatorSectionProps> = ({
  onCarryToBriefing,
}) => {
  const [activePreset, setActivePreset] = useState<PresetId | 'custom'>('growth');
  const [projects, setProjects] = useState<number>(PRESETS[1].projects);
  const [pms, setPms] = useState<number>(PRESETS[1].pms);
  const [adminHoursPerProject, setAdminHoursPerProject] = useState<number>(
    PRESETS[1].adminHoursPerProject
  );
  const [tradeoffsPerMonth, setTradeoffsPerMonth] = useState<number>(
    PRESETS[1].tradeoffsPerMonth
  );
  const [hourlyRate, setHourlyRate] = useState<number>(PRESETS[1].hourlyRate);
  const [mode, setMode] = useState<CalcMode>(PRESETS[1].mode);
  const [currency, setCurrency] = useState<CurrencyCode>('USD');

  const applyPreset = (preset: RoiPreset) => {
    setActivePreset(preset.id);
    setProjects(preset.projects);
    setPms(preset.pms);
    setAdminHoursPerProject(preset.adminHoursPerProject);
    setTradeoffsPerMonth(preset.tradeoffsPerMonth);
    setHourlyRate(preset.hourlyRate);
    setMode(preset.mode);
  };

  const metrics = useMemo(() => {
    const { automationShare, reviewOverhead } = MODE_FACTORS[mode];

    // Weekly admin hours across portfolio split into status/memory drafting (60%) and tracker drift checks (40%)
    const totalWeeklyAdmin = projects * adminHoursPerProject;
    const statusDraftGross = totalWeeklyAdmin * 0.6 * automationShare;
    const driftSyncGross = totalWeeklyAdmin * 0.4 * automationShare;

    // Each scope trade-off + Monte Carlo impact + baseline receipt normally takes ~2.25 hrs manually
    const weeklyTradeoffs = tradeoffsPerMonth / 4.33;
    const tradeoffGross = weeklyTradeoffs * 2.25 * automationShare;

    const grossWeeklyHours = statusDraftGross + driftSyncGross + tradeoffGross;
    const reviewWeeklyHours = grossWeeklyHours * reviewOverhead;
    const netWeeklyHours = Math.max(0, grossWeeklyHours - reviewWeeklyHours);

    const netHoursPerPm = pms > 0 ? netWeeklyHours / pms : 0;
    const annualNetHours = netWeeklyHours * 48; // 48 working weeks per year
    const annualValue = annualNetHours * hourlyRate;
    const fteEquivalent = netWeeklyHours / 40;

    return {
      statusDraftGross,
      driftSyncGross,
      tradeoffGross,
      grossWeeklyHours,
      reviewWeeklyHours,
      netWeeklyHours,
      netHoursPerPm,
      annualNetHours,
      annualValue,
      fteEquivalent,
    };
  }, [projects, pms, adminHoursPerProject, tradeoffsPerMonth, hourlyRate, mode]);

  const symbol = CURRENCY_SYMBOLS[currency];

  const formatMoney = (value: number) =>
    `${symbol}${Math.round(value).toLocaleString('en-US')}`;

  const handleCarryEstimate = () => {
    const summary = `ROI Calculator estimate (${MODE_FACTORS[mode].label} mode): ${projects} active projects, ${pms} PMs, ~${metrics.netWeeklyHours.toFixed(1)} net hours returned/week (${Math.round(metrics.annualNetHours).toLocaleString('en-US')} hrs/yr, ~${formatMoney(metrics.annualValue)}/yr capacity value).`;
    onCarryToBriefing(summary);
  };

  return (
    <section id="roi" className="py-24 lg:py-32 border-t border-[#111318]/8 bg-[#FAF9F7]">
      <div className="max-w-[1280px] mx-auto px-6 lg:px-10 space-y-12">
        {/* Section Header + Profile Presets */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <div className="max-w-2xl space-y-4">
            <p className="text-sm font-medium text-[#9A5B06]">
              Net Hours Returned Calculator
            </p>
            <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-semibold tracking-tight text-[#111318] leading-[1.12]">
              Quantify net PM hours returned — after human review time.
            </h2>
            <p className="text-base text-[#4B5262] leading-relaxed">
              Just like Agent Waffle&apos;s built-in desktop ROI ledger, this model explicitly subtracts the time your PMs and founders spend reviewing approval cards. Adjust the sliders to reflect your real portfolio.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div
              role="group"
              aria-label="Organisation size presets"
              className="inline-flex items-center gap-1 p-1 bg-[#EFECE6] rounded-xl"
            >
              {PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => applyPreset(preset)}
                  className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    activePreset === preset.id
                      ? 'bg-white text-[#111318] shadow-xs'
                      : 'text-[#4B5262] hover:text-[#111318]'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>

            <div
              role="group"
              aria-label="Currency"
              className="inline-flex items-center gap-0.5 p-1 bg-[#EFECE6] rounded-xl"
            >
              {(['USD', 'GBP', 'EUR'] as const).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => setCurrency(code)}
                  className={`px-2.5 py-2 text-xs font-mono font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    currency === code
                      ? 'bg-white text-[#111318] shadow-xs'
                      : 'text-[#4B5262] hover:text-[#111318]'
                  }`}
                >
                  {code}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Main 2-Column Calculator Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Left Inputs Surface */}
          <div className="lg:col-span-7 bg-white rounded-2xl border border-[#111318]/10 p-6 sm:p-8 flex flex-col justify-between gap-7">
            <div className="space-y-6">
              {/* Slider 1: Active Projects */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-4">
                  <label
                    htmlFor="roi-projects"
                    className="text-sm font-semibold text-[#111318]"
                  >
                    Active projects across your team
                  </label>
                  <span className="text-sm font-mono font-semibold tabular-nums text-[#111318]">
                    {projects} {projects === 1 ? 'project' : 'projects'}
                  </span>
                </div>
                <input
                  id="roi-projects"
                  type="range"
                  min={1}
                  max={60}
                  step={1}
                  value={projects}
                  onChange={(e) => {
                    setProjects(Number(e.target.value));
                    setActivePreset('custom');
                  }}
                  className="w-full accent-[#111318] cursor-pointer"
                />
                <div className="flex justify-between text-[11px] font-mono text-[#6C7385] tabular-nums">
                  <span>1</span>
                  <span>15</span>
                  <span>30</span>
                  <span>60</span>
                </div>
              </div>

              {/* Slider 2: PMs / Delivery Leads */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-4">
                  <label
                    htmlFor="roi-pms"
                    className="text-sm font-semibold text-[#111318]"
                  >
                    Project managers &amp; delivery leads
                  </label>
                  <span className="text-sm font-mono font-semibold tabular-nums text-[#111318]">
                    {pms} {pms === 1 ? 'PM' : 'PMs'}
                  </span>
                </div>
                <input
                  id="roi-pms"
                  type="range"
                  min={1}
                  max={25}
                  step={1}
                  value={pms}
                  onChange={(e) => {
                    setPms(Number(e.target.value));
                    setActivePreset('custom');
                  }}
                  className="w-full accent-[#111318] cursor-pointer"
                />
                <div className="flex justify-between text-[11px] font-mono text-[#6C7385] tabular-nums">
                  <span>1</span>
                  <span>5</span>
                  <span>12</span>
                  <span>25</span>
                </div>
              </div>

              {/* Slider 3: Weekly Status & Tracker Reconciliation per Project */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-4">
                  <label
                    htmlFor="roi-admin-hrs"
                    className="text-sm font-semibold text-[#111318]"
                  >
                    Weekly status drafting &amp; tracker checks per project
                  </label>
                  <span className="text-sm font-mono font-semibold tabular-nums text-[#111318]">
                    {adminHoursPerProject.toFixed(1)} hrs/wk
                  </span>
                </div>
                <input
                  id="roi-admin-hrs"
                  type="range"
                  min={1}
                  max={8}
                  step={0.5}
                  value={adminHoursPerProject}
                  onChange={(e) => {
                    setAdminHoursPerProject(Number(e.target.value));
                    setActivePreset('custom');
                  }}
                  className="w-full accent-[#111318] cursor-pointer"
                />
                <div className="flex justify-between text-[11px] text-[#6C7385]">
                  <span>1.0 hr (light status)</span>
                  <span>4.0 hrs (typical PMO)</span>
                  <span>8.0 hrs (heavy compliance)</span>
                </div>
              </div>

              {/* Slider 4 & 5 side by side */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2 border-t border-[#111318]/8">
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor="roi-tradeoffs"
                      className="text-sm font-semibold text-[#111318]"
                    >
                      Scope trade-offs / month
                    </label>
                    <span className="text-sm font-mono font-semibold tabular-nums text-[#111318]">
                      {tradeoffsPerMonth}/mo
                    </span>
                  </div>
                  <input
                    id="roi-tradeoffs"
                    type="range"
                    min={0}
                    max={40}
                    step={1}
                    value={tradeoffsPerMonth}
                    onChange={(e) => {
                      setTradeoffsPerMonth(Number(e.target.value));
                      setActivePreset('custom');
                    }}
                    className="w-full accent-[#111318] cursor-pointer"
                  />
                  <p className="text-[11px] text-[#6C7385]">
                    Change requests, vendor slips &amp; baseline updates
                  </p>
                </div>

                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor="roi-rate"
                      className="text-sm font-semibold text-[#111318]"
                    >
                      Blended PM hourly cost
                    </label>
                    <span className="text-sm font-mono font-semibold tabular-nums text-[#111318]">
                      {symbol}
                      {hourlyRate}/hr
                    </span>
                  </div>
                  <input
                    id="roi-rate"
                    type="range"
                    min={50}
                    max={250}
                    step={5}
                    value={hourlyRate}
                    onChange={(e) => {
                      setHourlyRate(Number(e.target.value));
                      setActivePreset('custom');
                    }}
                    className="w-full accent-[#111318] cursor-pointer"
                  />
                  <p className="text-[11px] text-[#6C7385]">
                    Fully loaded internal cost or agency billable rate
                  </p>
                </div>
              </div>

              {/* Usage Mode Toggle */}
              <div className="pt-4 border-t border-[#111318]/8 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="text-sm font-semibold text-[#111318]">
                    Governance mode
                  </span>
                  <div
                    role="radiogroup"
                    aria-label="Calculator usage mode"
                    className="inline-flex items-center gap-1 p-1 bg-[#EFECE6] rounded-lg"
                  >
                    {(['guide', 'assist', 'delegate'] as const).map((m) => (
                      <button
                        key={m}
                        type="button"
                        role="radio"
                        aria-checked={mode === m}
                        onClick={() => {
                          setMode(m);
                          setActivePreset('custom');
                        }}
                        className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          mode === m
                            ? 'bg-white text-[#111318] shadow-xs'
                            : 'text-[#4B5262] hover:text-[#111318]'
                        }`}
                      >
                        {MODE_FACTORS[m].label}
                      </button>
                    ))}
                  </div>
                </div>
                <p className="text-xs text-[#4B5262] leading-relaxed">
                  {MODE_FACTORS[mode].note}
                </p>
              </div>
            </div>

            <div className="pt-4 border-t border-[#111318]/8 flex items-center justify-between text-xs text-[#6C7385]">
              <span>Assumes 48 working weeks/year · Local-first, zero per-seat markup</span>
              <button
                type="button"
                onClick={() => applyPreset(PRESETS[1])}
                className="inline-flex items-center gap-1.5 font-medium text-[#4B5262] hover:text-[#111318] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset defaults</span>
              </button>
            </div>
          </div>

          {/* Right Results Ledger (Deep Obsidian Precision Card) */}
          <div className="lg:col-span-5 bg-[#111318] text-[#F5F4F0] rounded-2xl border border-[#111318] p-6 sm:p-8 flex flex-col justify-between gap-8">
            <div className="space-y-6">
              <div className="space-y-2 pb-6 border-b border-white/10">
                <div className="flex items-center justify-between text-xs text-white/60">
                  <span>Estimated Net Hours Returned</span>
                  <span className="font-mono text-[#E69924]">
                    {MODE_FACTORS[mode].label} Mode
                  </span>
                </div>
                <div className="flex items-baseline gap-2.5">
                  <span className="text-4xl sm:text-5xl font-semibold font-mono tabular-nums tracking-tight text-white">
                    {metrics.netWeeklyHours.toFixed(1)}
                  </span>
                  <span className="text-base text-white/70">hours / week</span>
                </div>
                <p className="text-xs text-white/65 tabular-nums">
                  {metrics.netHoursPerPm.toFixed(1)} net hours returned per PM each week ({metrics.fteEquivalent.toFixed(2)} FTE capacity recovered)
                </p>
              </div>

              {/* Annualized Summary Grid */}
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-white/[0.04] border border-white/10 space-y-1">
                  <div className="text-[11px] text-white/55">Annual net hours</div>
                  <div className="text-xl font-semibold font-mono tabular-nums text-white">
                    {Math.round(metrics.annualNetHours).toLocaleString('en-US')} hrs
                  </div>
                </div>
                <div className="p-4 rounded-xl bg-white/[0.04] border border-white/10 space-y-1">
                  <div className="text-[11px] text-white/55">Annual capacity value</div>
                  <div className="text-xl font-semibold font-mono tabular-nums text-[#E69924]">
                    {formatMoney(metrics.annualValue)}
                  </div>
                </div>
              </div>

              {/* Honest Gross - Review = Net Ledger */}
              <div className="space-y-2.5 text-xs">
                <div className="text-white/60 font-medium">Weekly ledger breakdown</div>
                <div className="divide-y divide-white/8 border border-white/10 rounded-xl bg-white/[0.02]">
                  <div className="px-4 py-2.5 flex items-center justify-between gap-2">
                    <span className="text-white/75">Status drafts &amp; Slack memory synthesis</span>
                    <span className="font-mono tabular-nums text-white">
                      +{metrics.statusDraftGross.toFixed(1)} h
                    </span>
                  </div>
                  <div className="px-4 py-2.5 flex items-center justify-between gap-2">
                    <span className="text-white/75">Jira, spreadsheet &amp; MS Project drift sync</span>
                    <span className="font-mono tabular-nums text-white">
                      +{metrics.driftSyncGross.toFixed(1)} h
                    </span>
                  </div>
                  <div className="px-4 py-2.5 flex items-center justify-between gap-2">
                    <span className="text-white/75">Scope trade-offs &amp; baseline receipts</span>
                    <span className="font-mono tabular-nums text-white">
                      +{metrics.tradeoffGross.toFixed(1)} h
                    </span>
                  </div>
                  <div className="px-4 py-2.5 flex items-center justify-between gap-2">
                    <span className="text-white/60">
                      Less human approval &amp; review time ({Math.round(MODE_FACTORS[mode].reviewOverhead * 100)}%)
                    </span>
                    <span className="font-mono tabular-nums text-white/65">
                      −{metrics.reviewWeeklyHours.toFixed(1)} h
                    </span>
                  </div>
                  <div className="px-4 py-3 flex items-center justify-between gap-2 bg-white/[0.04]">
                    <span className="font-semibold text-white">Net hours returned / week</span>
                    <span className="font-mono font-semibold tabular-nums text-[#E69924]">
                      {metrics.netWeeklyHours.toFixed(1)} h
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-3 pt-4 border-t border-white/10">
              <button
                type="button"
                onClick={handleCarryEstimate}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-[#111318] bg-[#E69924] hover:bg-[#d58a18] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
              >
                <span>Include Estimate in Walkthrough</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <p className="text-[11px] text-white/50 leading-relaxed">
                Illustrative planning estimate. In production, Agent Waffle measures actual net hours returned locally in <span className="font-mono text-white/70">logs/value-rollup.json</span> from completed, human-verified runs.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
