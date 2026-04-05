import { createEnumMetaGetter } from '@/lib/enum-meta';

/**
 * @see App\Enums\ApprovalDecision
 */
export enum ApprovalDecision {
    APPROVED = 1,
    REJECTED = 2,
}

export const ApprovalDecisionLabel: Record<ApprovalDecision, { label: string; color: string }> = {
    [ApprovalDecision.APPROVED]: { label: 'Approved', color: '#16a34a' },
    [ApprovalDecision.REJECTED]: { label: 'Rejected', color: '#dc2626' },
};

export const ApprovalDecisionOptions = Object.values(ApprovalDecision)
    .filter((v): v is ApprovalDecision => typeof v === 'number')
    .map((v) => ({ value: v, label: ApprovalDecisionLabel[v].label }));

export const getApprovalDecisionMeta = createEnumMetaGetter(ApprovalDecision, ApprovalDecisionLabel);
