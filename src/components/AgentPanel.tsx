import { useMemo, useState } from 'react';
import type { Claim, ClaimStatus, RiskLevel, Segment } from '../types.ts';

interface AgentPanelProps {
  claim: Claim | null;
  onUpdateClaim: (id: string, updates: Partial<Claim>) => void;
  onUpdateStatus: (id: string, status: ClaimStatus) => void;
}

const AgentPanel = ({ claim, onUpdateClaim, onUpdateStatus }: AgentPanelProps) => {
  if (!claim) {
    return (
      <div className="empty-state">
        <p>Select a claim to orchestrate the agent workflow.</p>
      </div>
    );
  }

  return (
    <div className="agent-grid">
      <SegmentationAgentCard claim={claim} onUpdateClaim={onUpdateClaim} />
      <DocumentAgentCard claim={claim} onUpdateClaim={onUpdateClaim} />
      <CoverageAgentCard claim={claim} />
      <SettlementAgentCard
        claim={claim}
        onUpdateClaim={onUpdateClaim}
        onUpdateStatus={onUpdateStatus}
      />
    </div>
  );
};

interface SegmentationAgentCardProps {
  claim: Claim;
  onUpdateClaim: (id: string, updates: Partial<Claim>) => void;
}

const SegmentationAgentCard = ({ claim, onUpdateClaim }: SegmentationAgentCardProps) => {
  const [notes, setNotes] = useState<string[]>([]);

  const runSegmentation = () => {
    const underCap = claim.estimatedAmount < 20000;
    const docsClean = claim.docStatus !== 'Issue' && claim.docStatus !== 'Pending';

    let segment: Segment = 'Non-Minor OD';
    let risk: RiskLevel = 'Amber';
    let stpEligible = false;
    const reasons: string[] = [];

    if (underCap && docsClean) {
      segment = 'Minor OD candidate';
      risk = 'Green';
      stpEligible = true;
      reasons.push('Estimate under ₹20k guardrail', 'No document red flags detected');
    } else {
      const highEstimate = claim.estimatedAmount > 17000;
      risk = highEstimate || claim.docStatus === 'Issue' ? 'Red' : 'Amber';
      reasons.push(
        underCap ? 'Docs incomplete / flagged' : 'Estimate close to guardrail',
        'Recommend human review before STP',
      );
    }

    onUpdateClaim(claim.id, {
      segment,
      risk,
      stpEligible,
      stpRecommended: stpEligible ? claim.stpRecommended : false,
      stpNetPayable: stpEligible ? claim.stpNetPayable : undefined,
    });
    setNotes(reasons);
  };

  return (
    <div className="agent-card">
      <div className="agent-card__header">
        <div>
          <div className="eyebrow">Agent</div>
          <h4>Segmentation & Risk Agent</h4>
        </div>
        <span className={`pill ${claim.risk.toLowerCase()}`}>{claim.risk}</span>
      </div>
      <p className="label">Segment</p>
      <p className="value">{claim.segment}</p>
      <p className="label">Risk Level</p>
      <p className="value">{claim.risk}</p>
      <button className="ghost" onClick={runSegmentation}>
        Run Segmentation & Risk
      </button>
      {notes.length > 0 && (
        <ul className="notes">
          {notes.map((note) => (
            <li key={note}>{note}</li>
          ))}
        </ul>
      )}
    </div>
  );
};

interface DocumentAgentCardProps {
  claim: Claim;
  onUpdateClaim: (id: string, updates: Partial<Claim>) => void;
}

const DocumentAgentCard = ({ claim, onUpdateClaim }: DocumentAgentCardProps) => {
  const [message, setMessage] = useState<string>('');

  const docComplete = claim.docStatus === 'Complete';
  const hasEdgeIssue = claim.docStatus === 'Issue';

  const checklist = [
    { label: 'RC', done: docComplete || claim.docStatus === 'Partial' || hasEdgeIssue },
    { label: 'DL', done: docComplete && !hasEdgeIssue, warning: hasEdgeIssue },
    { label: 'Estimate', done: docComplete || claim.docStatus === 'Partial' || hasEdgeIssue },
    { label: 'Photos', done: docComplete || hasEdgeIssue },
  ];

  const runDocCheck = () => {
    if (docComplete) {
      setMessage('All required documents received. No critical issues detected.');
      onUpdateClaim(claim.id, { stpEligible: true });
    } else if (hasEdgeIssue) {
      setMessage('DL expired - flag for manual review. STP on hold.');
      onUpdateClaim(claim.id, {
        stpEligible: false,
        stpRecommended: false,
        stpNetPayable: undefined,
      });
    } else {
      setMessage('Awaiting required documents. STP not yet possible.');
      onUpdateClaim(claim.id, {
        stpEligible: false,
        stpRecommended: false,
        stpNetPayable: undefined,
      });
    }
  };

  return (
    <div className="agent-card">
      <div className="agent-card__header">
        <div>
          <div className="eyebrow">Agent</div>
          <h4>Document Orchestration Agent</h4>
        </div>
        <span className={`pill neutral status-${claim.docStatus.toLowerCase()}`}>{claim.docStatus}</span>
      </div>
      <div className="checklist">
        {checklist.map((item) => (
          <div key={item.label} className="checklist__item">
            <input type="checkbox" readOnly checked={item.done} />
            <span>{item.label}</span>
            {item.warning && <span className="pill warning">Issue</span>}
          </div>
        ))}
      </div>
      <button className="ghost" onClick={runDocCheck}>
        Re-run Doc Check
      </button>
      {message && <div className="callout">{message}</div>}
    </div>
  );
};

interface CoverageAgentCardProps {
  claim: Claim;
}

const CoverageAgentCard = ({ claim }: CoverageAgentCardProps) => {
  const zeroDep = useMemo(() => claim.estimatedAmount < 15000 || claim.channel === 'App', [claim]);
  const covered = claim.segment === 'Minor OD candidate' && claim.risk === 'Green' && claim.docStatus === 'Complete';

  return (
    <div className="agent-card">
      <div className="agent-card__header">
        <div>
          <div className="eyebrow">Agent</div>
          <h4>Coverage & Rules Agent</h4>
        </div>
        <span className="pill neutral">Read-only</span>
      </div>
      <div className="list">
        <div className="list__row">
          <span>Own Damage coverage</span>
          <span className="pill success">Active</span>
        </div>
        <div className="list__row">
          <span>Zero-Dep add-on</span>
          <span className={`pill ${zeroDep ? 'success' : 'neutral'}`}>{zeroDep ? 'Yes' : 'No'}</span>
        </div>
      </div>
      <div className="callout">
        {covered ? (
          <>
            <p>Damage is covered under Own Damage section.</p>
            {zeroDep && <p>Zero-Dep applies: depreciation waived on parts.</p>}
          </>
        ) : (
          <p>Requires manual coverage review due to risk or incomplete documents.</p>
        )}
      </div>
    </div>
  );
};

interface SettlementAgentCardProps {
  claim: Claim;
  onUpdateClaim: (id: string, updates: Partial<Claim>) => void;
  onUpdateStatus: (id: string, status: ClaimStatus) => void;
}

const SettlementAgentCard = ({
  claim,
  onUpdateClaim,
  onUpdateStatus,
}: SettlementAgentCardProps) => {
  const [message, setMessage] = useState<string>('');
  const deductions = { deductible: 1000, nonPayable: 500 };
  const proposedNet = Math.max(0, claim.estimatedAmount - (deductions.deductible + deductions.nonPayable));

  const runSettlement = () => {
    const withinGuardrail = claim.stpEligible && proposedNet <= 20000;
    onUpdateClaim(claim.id, {
      stpNetPayable: proposedNet,
      stpRecommended: withinGuardrail,
    });

    setMessage(
      withinGuardrail
        ? `STP: YES – within guardrails. Proposed payout: ₹${proposedNet.toLocaleString('en-IN')}`
        : 'STP: NO – outside guardrails. Needs human review.',
    );
  };

  const approve = () => {
    onUpdateStatus(claim.id, 'Settled');
    setMessage('Approved and sent to payment.');
  };

  const escalate = () => {
    onUpdateStatus(claim.id, 'Escalated');
    setMessage('Escalated to human review.');
  };

  return (
    <div className="agent-card">
      <div className="agent-card__header">
        <div>
          <div className="eyebrow">Agent</div>
          <h4>Settlement & Workbench Agent</h4>
        </div>
        <span className={`pill neutral status-${claim.status.toLowerCase().replace(' ', '-')}`}>
          {claim.status}
        </span>
      </div>
      <div className="list">
        <div className="list__row">
          <span>Garage Estimate</span>
          <span>₹{claim.estimatedAmount.toLocaleString('en-IN')}</span>
        </div>
        <div className="list__row">
          <span>Deductible</span>
          <span>₹{deductions.deductible.toLocaleString('en-IN')}</span>
        </div>
        <div className="list__row">
          <span>Non-payables</span>
          <span>₹{deductions.nonPayable.toLocaleString('en-IN')}</span>
        </div>
        <div className="list__row total">
          <span>Net Payable (proposed)</span>
          <span>₹{proposedNet.toLocaleString('en-IN')}</span>
        </div>
      </div>
      <button className="ghost" onClick={runSettlement}>
        Run Settlement & STP Check
      </button>
      <div className="actions">
        <button className="primary" onClick={approve}>
          Approve & Send to Payment
        </button>
        <button className="secondary" onClick={escalate}>
          Escalate to Human Review
        </button>
      </div>
      {claim.stpNetPayable !== undefined && (
        <p className="micro">
          Last proposed net payable: ₹{claim.stpNetPayable.toLocaleString('en-IN')}
        </p>
      )}
      {message && <div className="callout">{message}</div>}
    </div>
  );
};

export default AgentPanel;
