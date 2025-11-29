export type RiskLevel = 'Green' | 'Amber' | 'Red';
export type DocStatus = 'Pending' | 'Partial' | 'Complete' | 'Issue';
export type ClaimStatus = 'New' | 'In Progress' | 'Settled' | 'Escalated';
export type Segment = 'Minor OD candidate' | 'Non-Minor OD';

export interface Claim {
  id: string;
  policyholder: string;
  vehicleReg: string;
  lossDate: string;
  incidentSummary: string;
  channel: 'App' | 'Call Center' | 'Garage';
  estimatedAmount: number;
  segment: Segment;
  risk: RiskLevel;
  docStatus: DocStatus;
  stpEligible: boolean;
  stpRecommended: boolean;
  stpNetPayable?: number;
  status: ClaimStatus;
}
