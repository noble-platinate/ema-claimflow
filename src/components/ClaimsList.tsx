import { useMemo, useState } from 'react';
import type { Claim } from '../types.ts';

interface ClaimsListProps {
  claims: Claim[];
  selectedClaimId: string | null;
  onSelectClaim: (id: string) => void;
  onSimulateFnol: () => void;
}

const ClaimsList = ({
  claims,
  selectedClaimId,
  onSelectClaim,
  onSimulateFnol,
}: ClaimsListProps) => {
  const [minorOnly, setMinorOnly] = useState(false);

  const filteredClaims = useMemo(
    () => (minorOnly ? claims.filter((claim) => claim.segment === 'Minor OD candidate') : claims),
    [claims, minorOnly],
  );

  const getStpLabel = (claim: Claim) => {
    if (claim.stpRecommended) return 'Yes';
    if (claim.stpNetPayable !== undefined && claim.stpRecommended === false) return 'No';
    return 'Pending';
  };

  return (
    <div className="claims-list">
      <div className="claims-list__header">
        <div>
          <div className="eyebrow">FNOL</div>
          <h3>Claims Queue</h3>
        </div>
        <button className="primary" onClick={onSimulateFnol}>
          Simulate New FNOL
        </button>
      </div>

      <div className="toggle">
        <span className={!minorOnly ? 'active' : ''} onClick={() => setMinorOnly(false)}>
          All
        </span>
        <span className="divider">|</span>
        <span className={minorOnly ? 'active' : ''} onClick={() => setMinorOnly(true)}>
          Minor OD only
        </span>
      </div>

      <div className="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>Claim ID</th>
              <th>Policyholder</th>
              <th>Segment</th>
              <th>Risk</th>
              <th>Doc Status</th>
              <th>STP Rec</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {filteredClaims.length === 0 && (
              <tr>
                <td colSpan={7} className="empty-row">
                  No claims in this view.
                </td>
              </tr>
            )}
            {filteredClaims.map((claim) => (
              <tr
                key={claim.id}
                className={claim.id === selectedClaimId ? 'selected' : ''}
                onClick={() => onSelectClaim(claim.id)}
              >
                <td>{claim.id}</td>
                <td>{claim.policyholder}</td>
                <td>{claim.segment}</td>
                <td>
                  <span className={`pill ${claim.risk.toLowerCase()}`}>{claim.risk}</span>
                </td>
                <td>
                  <span className={`pill neutral status-${claim.docStatus.toLowerCase()}`}>
                    {claim.docStatus}
                  </span>
                </td>
                <td>{getStpLabel(claim)}</td>
                <td>{claim.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ClaimsList;
