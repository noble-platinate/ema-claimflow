import type { Claim } from '../types.ts';

interface ClaimOverviewProps {
  claim: Claim | null;
  onMarkDocsComplete: (id: string) => void;
}

const ClaimOverview = ({ claim, onMarkDocsComplete }: ClaimOverviewProps) => {
  if (!claim) {
    return (
      <div className="empty-state">
        <p>Select a claim from the left to see its details.</p>
      </div>
    );
  }

  const docItems = () => {
    switch (claim.docStatus) {
      case 'Complete':
        return [
          { label: 'RC', status: 'Received' },
          { label: 'DL', status: 'Received' },
          { label: 'Estimate', status: 'Received' },
          { label: 'Photos', status: 'Received' },
        ];
      case 'Partial':
        return [
          { label: 'RC', status: 'Received' },
          { label: 'DL', status: 'Pending' },
          { label: 'Estimate', status: 'Received' },
          { label: 'Photos', status: 'Pending' },
        ];
      case 'Issue':
        return [
          { label: 'RC', status: 'Received' },
          { label: 'DL', status: 'Expired' },
          { label: 'Estimate', status: 'Received' },
          { label: 'Photos', status: 'Received' },
        ];
      default:
        return [
          { label: 'RC', status: 'Pending' },
          { label: 'DL', status: 'Pending' },
          { label: 'Estimate', status: 'Pending' },
          { label: 'Photos', status: 'Pending' },
        ];
    }
  };

  const docStatusClass = claim.docStatus.toLowerCase();

  return (
    <div className="claim-overview">
      <div className="section">
        <div className="section-header">
          <div>
            <div className="eyebrow">Claim</div>
            <h3>
              {claim.id} · {claim.policyholder}
            </h3>
          </div>
          <span className={`pill neutral status-${docStatusClass}`}>{claim.docStatus}</span>
        </div>
        <div className="grid two-col">
          <div>
            <p className="label">Vehicle Reg</p>
            <p className="value">{claim.vehicleReg}</p>
          </div>
          <div>
            <p className="label">Loss Date</p>
            <p className="value">{claim.lossDate}</p>
          </div>
          <div>
            <p className="label">Channel</p>
            <p className="value">{claim.channel}</p>
          </div>
          <div>
            <p className="label">Estimated Amount</p>
            <p className="value">₹{claim.estimatedAmount.toLocaleString('en-IN')}</p>
          </div>
        </div>
        <div className="incident">
          <p className="label">Incident Summary</p>
          <p className="value">{claim.incidentSummary}</p>
        </div>
        <div className="fnol">
          <p className="label">FNOL</p>
          <p className="value">
            Reported via {claim.channel}. Time gap: ~2 hours from incident (simulated).
          </p>
        </div>
      </div>

      <div className="section">
        <div className="section-header">
          <div>
            <div className="eyebrow">Documents</div>
            <h4>Checklist</h4>
          </div>
          <span className={`pill neutral status-${docStatusClass}`}>Overall: {claim.docStatus}</span>
        </div>
        <div className="doc-grid">
          {docItems().map((item) => (
            <div key={item.label} className="doc-item">
              <span className="label">{item.label}</span>
              <span className={`pill neutral status-${item.status.toLowerCase()}`}>{item.status}</span>
            </div>
          ))}
        </div>
        <button
          className="primary"
          onClick={() => onMarkDocsComplete(claim.id)}
          disabled={claim.docStatus === 'Complete'}
        >
          Mark Docs as Complete (simulate uploads)
        </button>
      </div>
    </div>
  );
};

export default ClaimOverview;
