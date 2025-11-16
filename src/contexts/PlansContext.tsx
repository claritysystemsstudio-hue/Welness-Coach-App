import React, { createContext, useMemo, useState } from 'react';
import { WellnessPlan } from '../services/aiService';

export type PlansContextValue = {
  plans: WellnessPlan[];
  addPlan: (plan: WellnessPlan) => void;
  removePlan: (id: string) => void;
  clearPlans: () => void;
};

export const PlansContext = createContext<PlansContextValue>({
  plans: [],
  addPlan: () => {},
  removePlan: () => {},
  clearPlans: () => {},
});

export const PlansProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [plans, setPlans] = useState<WellnessPlan[]>([]);

  const addPlan = (plan: WellnessPlan) => setPlans((prev) => [plan, ...prev]);
  const removePlan = (id: string) => setPlans((prev) => prev.filter((p) => p.id !== id));
  const clearPlans = () => setPlans([]);

  const value = useMemo(() => ({ plans, addPlan, removePlan, clearPlans }), [plans]);

  return <PlansContext.Provider value={value}>{children}</PlansContext.Provider>;
};

export const usePlans = () => React.useContext(PlansContext);
