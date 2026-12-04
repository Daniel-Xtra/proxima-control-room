import type { RequestFilters } from "../model/types";

/**
 * The heading of the column saying who or what each request is about, or null where the column
 * is left out: "My requests" and "Other approvals" mix subjects that are mostly internal ids.
 */
export function subjectHeading(kind: RequestFilters["kind"]) {
  if (!kind || kind === "other") return null;
  if (kind === "staff") return "requests.col.staffMember";
  if (kind === "reversal" || kind === "refund") return "requests.col.transaction";
  return "requests.col.customer";
}
