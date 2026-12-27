"use client";

import { useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { findPlanByName, type Plan } from "@/lib/plan-catalog";

interface PlanSelectorProps {
  onPlanSelected: (plan: Plan | null) => void;
}

/** Reads the `?plan=` deep link and reports the catalog plan it names. */
export default function PlanSelector({ onPlanSelected }: PlanSelectorProps) {
  const searchParams = useSearchParams();

  useEffect(() => {
    const planName = searchParams?.get("plan");
    onPlanSelected(planName ? findPlanByName(planName) : null);
  }, [searchParams, onPlanSelected]);

  return null;
}
