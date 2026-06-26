export interface ApprovedJob {
  title: string;
  tier: number; // 1 = Executive, 2 = Director, 3 = Manager, 4 = Lead, 5 = Individual Contributor, 6 = Support
  department: 'Executive' | 'Engineering' | 'Finance' | 'Operations' | 'HR';
}

export const APPROVED_JOB_CATALOG: ApprovedJob[] = [
  { title: 'CEO', tier: 1, department: 'Executive' },
  { title: 'CTO', tier: 2, department: 'Engineering' },
  { title: 'CFO', tier: 2, department: 'Finance' },
  { title: 'COO', tier: 2, department: 'Operations' },
  { title: 'HR Director', tier: 2, department: 'HR' },
  { title: 'Project Manager', tier: 3, department: 'Engineering' },
  { title: 'Chief Accountant', tier: 3, department: 'Finance' },
  { title: 'Operation Manager', tier: 3, department: 'Operations' },
  { title: 'Product Owner', tier: 4, department: 'Engineering' },
  { title: 'Internal Audit', tier: 4, department: 'Finance' },
  { title: 'Customer Relation Lead', tier: 4, department: 'Operations' },
  { title: 'Tech Lead', tier: 5, department: 'Engineering' },
  { title: 'QA Lead', tier: 5, department: 'Engineering' },
  { title: 'Financial Analyst', tier: 5, department: 'Finance' },
  { title: 'Frontend Developer', tier: 6, department: 'Engineering' },
  { title: 'Backend Developer', tier: 6, department: 'Engineering' },
  { title: 'DevOps Engineer', tier: 6, department: 'Engineering' },
  { title: 'Account and Payable Clerk', tier: 6, department: 'Finance' },
];

export const validateJobPlacement = (
  chosenJobTitle: string,
  parentJobTitle: string | null
): { valid: boolean; reason?: string } => {
  const childJob = APPROVED_JOB_CATALOG.find(j => j.title === chosenJobTitle);
  if (!childJob) return { valid: false, reason: 'This job title is not registered in the approved catalog.' };
  if (!parentJobTitle) {
    if (childJob.tier === 1) return { valid: true };
    return { valid: false, reason: 'The root position must be the CEO.' };
  }
  if (childJob.tier === 1) return { valid: false, reason: 'An organization cannot contain multiple CEOs.' };
  const parentJob = APPROVED_JOB_CATALOG.find(j => j.title === parentJobTitle);
  if (!parentJob) return { valid: true };
  if (parentJob.tier > 2 && childJob.department !== parentJob.department) {
    return { valid: false, reason: `Department Mismatch: [${childJob.department}] cannot report to [${parentJob.department}].` };
  }
  if (childJob.tier > parentJob.tier) return { valid: true };
  return { valid: false, reason: `Hierarchy Violation: [${chosenJobTitle}] holds equal/higher authority than [${parentJobTitle}].` };
};
