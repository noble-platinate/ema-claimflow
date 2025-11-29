import { useMemo, useState } from 'react';
import './App.css';
import AgentPanel from './components/AgentPanel';
import ClaimOverview from './components/ClaimOverview';
import ClaimsList from './components/ClaimsList';
import type { Claim, ClaimStatus, DocStatus, RiskLevel, Segment } from './types.ts';

const initialClaims: Claim[] = [
  {
    id: 'CLM-4821',
    policyholder: 'Asha Nair',
    vehicleReg: 'KA01 AB 4821',
    lossDate: '2024-05-12',
    incidentSummary: 'Rear bumper scuff in mall parking lot. No third-party damage.',
    channel: 'App',
    estimatedAmount: 9500,
    segment: 'Minor OD candidate',
    risk: 'Green',
    docStatus: 'Complete',
    stpEligible: true,
    stpRecommended: true,
    stpNetPayable: 8000,
    status: 'In Progress',
  },
  {
    id: 'CLM-2047',
    policyholder: 'Rohan Iyer',
    vehicleReg: 'MH02 DE 2047',
    lossDate: '2024-06-18',
    incidentSummary: 'Right fender dent after low-speed brush with gate.',
    channel: 'Garage',
    estimatedAmount: 16500,
    segment: 'Minor OD candidate',
    risk: 'Amber',
    docStatus: 'Partial',
    stpEligible: false,
    stpRecommended: false,
    status: 'New',
  },
  {
    id: 'CLM-7793',
    policyholder: 'Meera Patil',
    vehicleReg: 'DL05 CN 7793',
    lossDate: '2024-04-29',
    incidentSummary: 'Side door scratch and mirror crack while reversing.',
    channel: 'Call Center',
    estimatedAmount: 12200,
    segment: 'Minor OD candidate',
    risk: 'Green',
    docStatus: 'Pending',
    stpEligible: false,
    stpRecommended: false,
    status: 'In Progress',
  },
  {
    id: 'CLM-3189',
    policyholder: 'Neha Kapoor',
    vehicleReg: 'TN10 FG 3189',
    lossDate: '2024-06-02',
    incidentSummary: 'Windshield crack from flying debris on highway.',
    channel: 'App',
    estimatedAmount: 18900,
    segment: 'Non-Minor OD',
    risk: 'Red',
    docStatus: 'Issue',
    stpEligible: false,
    stpRecommended: false,
    status: 'New',
  },
];

function App() {
  const [claims, setClaims] = useState<Claim[]>(initialClaims);
  const [selectedClaimId, setSelectedClaimId] = useState<string | null>(
    initialClaims[0]?.id ?? null,
  );

  const selectedClaim = useMemo(
    () => claims.find((claim) => claim.id === selectedClaimId) ?? null,
    [claims, selectedClaimId],
  );

  const handleSelectClaim = (id: string) => {
    setSelectedClaimId(id);
  };

  const handleUpdateClaim = (id: string, updates: Partial<Claim>) => {
    setClaims((prev) =>
      prev.map((claim) => (claim.id === id ? { ...claim, ...updates } : claim)),
    );
  };

  const randomFrom = <T,>(list: T[]): T => list[Math.floor(Math.random() * list.length)];

  const createRandomClaim = (): Claim => {
    const names = ['Devika Menon', 'Kunal Deshmukh', 'Zoya Khan', 'Aditya Rao', 'Simran Shah'];
    const registrations = ['MH01 GH 1122', 'DL01 PT 3344', 'KA05 MN 5566', 'TN09 AB 7788'];
    const summaries = [
      'Minor scratch while exiting basement ramp.',
      'Tail-light crack due to bumper-to-bumper traffic.',
      'Door ding in supermarket parking.',
      'Rear quarter panel dent near petrol bunk.',
    ];
    const channels: Claim['channel'][] = ['App', 'Call Center', 'Garage'];
    const docStatuses: DocStatus[] = ['Pending', 'Partial'];
    const estimatedAmount = Math.max(4500, Math.floor(Math.random() * 14000) + 4000);
    const docStatus = randomFrom(docStatuses);
    const segment: Segment = estimatedAmount < 20000 ? 'Minor OD candidate' : 'Non-Minor OD';
    const risk: RiskLevel = docStatus === 'Pending' ? 'Amber' : 'Green';

    return {
      id: `CLM-${Math.floor(Math.random() * 9000 + 1000)}`,
      policyholder: randomFrom(names),
      vehicleReg: randomFrom(registrations),
      lossDate: new Date().toISOString().slice(0, 10),
      incidentSummary: randomFrom(summaries),
      channel: randomFrom(channels),
      estimatedAmount,
      segment,
      risk,
      docStatus,
      stpEligible: false,
      stpRecommended: false,
      status: 'New',
    };
  };

  const handleSimulateFnol = () => {
    const newClaim = createRandomClaim();
    setClaims((prev) => [newClaim, ...prev]);
    setSelectedClaimId(newClaim.id);
  };

  const handleMarkDocsComplete = (id: string) => {
    handleUpdateClaim(id, { docStatus: 'Complete' });
  };

  const handleApprove = (id: string, status: ClaimStatus) => {
    handleUpdateClaim(id, { status });
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <div>
          <div className="eyebrow">Ema ClaimFlow</div>
          <h1>Ema ClaimFlow – Minor OD STP Orchestrator</h1>
          <p className="subtitle">
            Agentic STP for Minor Own-Damage claims (&lt; ₹20k) with human oversight.
          </p>
        </div>
      </header>

      <main className="layout-grid">
        <section className="panel">
          <div className="panel-title">Claims</div>
          <ClaimsList
            claims={claims}
            selectedClaimId={selectedClaimId}
            onSelectClaim={handleSelectClaim}
            onSimulateFnol={handleSimulateFnol}
          />
        </section>

        <section className="panel">
          <div className="panel-title">Claim Overview</div>
          <ClaimOverview claim={selectedClaim} onMarkDocsComplete={handleMarkDocsComplete} />
        </section>

        <section className="panel">
          <div className="panel-title">Agents</div>
          <AgentPanel
            claim={selectedClaim}
            onUpdateClaim={handleUpdateClaim}
            onUpdateStatus={handleApprove}
          />
        </section>
      </main>
    </div>
  );
}

export default App;
