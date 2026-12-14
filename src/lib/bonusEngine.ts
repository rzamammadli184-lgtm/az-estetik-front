export type RoleCode =
  | "CUSTOMER"
  | "COMPANION"
  | "AMBASSADOR_1"
  | "AMBASSADOR_2"
  | "AMBASSADOR_3"
  | "AMBASSADOR_4"
  | "AMBASSADOR_5";

export type SaleType = "COMPANION_SALE" | "AMBASSADOR_DIRECT" | "AMBASSADOR_SELF";

export type BonusType =
  | "CASHBACK"
  | "THANKS"
  | "SELLER_ROLE"
  | "UPLINE_DIFFERENTIAL"
  | "NEW_TEAM"
  | "M1_RESIDUAL";

export const ROLE_RATES: Record<RoleCode, { label: string; rate: number }> = {
  CUSTOMER: { label: "Müştəri", rate: 0 },
  COMPANION: { label: "Kompanyon", rate: 4 },
  AMBASSADOR_1: { label: "Ambassador 1", rate: 6 },
  AMBASSADOR_2: { label: "Ambassador 2", rate: 7 },
  AMBASSADOR_3: { label: "Ambassador 3", rate: 8 },
  AMBASSADOR_4: { label: "Ambassador 4", rate: 9 },
  AMBASSADOR_5: { label: "Ambassador 5", rate: 10 },
};

export interface SponsorNode {
  name: string;
  roleCode: RoleCode;
}

export interface BonusLedgerEntry {
  beneficiary: string;
  roleLabel: string;
  bonusType: BonusType;
  rate: number;
  amount: number;
}

export interface SkippedUpline {
  beneficiary: string;
  roleLabel: string;
  reason: string;
}

export function calculateBonus(params: {
  saleAmount: number;
  sellerName: string;
  sellerRole: RoleCode;
  saleType: SaleType;
  uplinesNearestFirst: SponsorNode[];
  m1Name?: string;
}): {
  poolAmount: number;
  allocatedRate: number;
  residualRate: number;
  entries: BonusLedgerEntry[];
  skipped: SkippedUpline[];
  chainSplits: BonusLedgerEntry[];
} {
  const {
    saleAmount,
    sellerName,
    sellerRole,
    saleType,
    uplinesNearestFirst,
    m1Name = "M1 (Şirkət)",
  } = params;

  const sellerRate = ROLE_RATES[sellerRole].rate;
  let allocatedRate = 0;
  let previousPaidRate = sellerRate;
  const entries: BonusLedgerEntry[] = [];
  const skipped: SkippedUpline[] = [];
  const chainSplits: BonusLedgerEntry[] = [];

  if (sellerRate > 0) {
    const sellerBonusType: BonusType =
      saleType === "AMBASSADOR_SELF"
        ? "CASHBACK"
        : saleType === "COMPANION_SALE"
        ? "THANKS"
        : "SELLER_ROLE";

    const sellerEntry: BonusLedgerEntry = {
      beneficiary: sellerName,
      roleLabel: ROLE_RATES[sellerRole].label,
      bonusType: sellerBonusType,
      rate: sellerRate,
      amount: Math.round((saleAmount * sellerRate) / 100),
    };
    entries.push(sellerEntry);
    chainSplits.push(sellerEntry);
    allocatedRate += sellerRate;
  }

  let firstEligibleUsed = false;
  for (const upline of uplinesNearestFirst) {
    const uplineRate = ROLE_RATES[upline.roleCode].rate;
    const delta = uplineRate - previousPaidRate;
    if (delta > 0 && allocatedRate + delta <= 10) {
      const type: BonusType =
        saleType === "AMBASSADOR_SELF"
          ? !firstEligibleUsed
            ? "THANKS"
            : "NEW_TEAM"
          : "UPLINE_DIFFERENTIAL";

      firstEligibleUsed = true;
      const uplineEntry: BonusLedgerEntry = {
        beneficiary: upline.name,
        roleLabel: ROLE_RATES[upline.roleCode].label,
        bonusType: type,
        rate: delta,
        amount: Math.round((saleAmount * delta) / 100),
      };
      entries.push(uplineEntry);
      chainSplits.push(uplineEntry);
      allocatedRate += delta;
      previousPaidRate = uplineRate;
    } else {
      skipped.push({
        beneficiary: upline.name,
        roleLabel: ROLE_RATES[upline.roleCode].label,
        reason: "Delta = 0% (Pass keçildi)",
      });
      chainSplits.push({
        beneficiary: upline.name,
        roleLabel: ROLE_RATES[upline.roleCode].label,
        bonusType: "UPLINE_DIFFERENTIAL",
        rate: 0,
        amount: 0,
      });
    }
  }

  const residualRate = 10 - allocatedRate;
  if (residualRate > 0) {
    entries.push({
      beneficiary: m1Name,
      roleLabel: "M1 Residual",
      bonusType: "M1_RESIDUAL",
      rate: residualRate,
      amount: Math.round((saleAmount * residualRate) / 100),
    });
  }

  return {
    poolAmount: Math.round((saleAmount * 10) / 100),
    allocatedRate,
    residualRate,
    entries,
    skipped,
    chainSplits,
  };
}
