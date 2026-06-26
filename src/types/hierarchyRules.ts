import { Position } from '@/types';

/**
 * Enterprise Hierarchy Rule Engine
 * Enforces corporate structure rules dynamically on manual text entries
 */
export const validateReportingStructure = (
  typedTitle: string,
  chosenParentId: string | null,
  allPositionsFlat: Position[]
): { valid: boolean; reason?: string } => {
  const cleanTitle = typedTitle.trim().toUpperCase();

  if (!cleanTitle) {
    return { valid: false, reason: 'Position name cannot be left empty.' };
  }

  // Find if an ultimate root CEO anchor already exists in the system state
  const existingRoot = allPositionsFlat.find(p => p.parentId === null);

  // RULE 1: Initial System Entry Configuration
  if (allPositionsFlat.length === 0) {
    if (cleanTitle === 'CEO') return { valid: true };
    return { 
      valid: false, 
      reason: 'The very first position created in this architecture must be designated exactly as the "CEO".' 
    };
  }

  // RULE 2: Exactly One CEO / Root Anchor allowed
  if (cleanTitle === 'CEO' && existingRoot) {
    return { 
      valid: false, 
      reason: 'Organizational Conflict: There can only be exactly one ultimate CEO root position at the top.' 
    };
  }

  // RULE 3: Every non-CEO role MUST report to exactly one supervisor
  if (cleanTitle !== 'CEO' && !chosenParentId) {
    return { 
      valid: false, 
      reason: `Reporting Line Violation: The position "${typedTitle}" must report to exactly one supervisor role.` 
    };
  }

  // RULE 4: A position cannot report to itself
  if (chosenParentId) {
    const parentNode = allPositionsFlat.find(p => p.id === chosenParentId);
    if (parentNode && parentNode.name.trim().toUpperCase() === cleanTitle) {
      return {
        valid: false,
        reason: `Reporting Line Loop: A position cannot report directly to another role holding the identical structural name.`
      };
    }
  }

  return { valid: true };
};
