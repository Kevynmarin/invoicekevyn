import { useEffect, useState } from 'react';
import { subscriptionsApi, Subscription } from '../api/subscriptions';
import { plansApi, Plan } from '../api/plans';
import { useAuth } from '../context/AuthContext';

export interface SubscriptionState {
  loading: boolean;
  activeSub: Subscription | null;
  pendingSub: Subscription | null;
  activePlan: Plan | null;
  hasAccess: boolean; // true if admin OR has active subscription
  isAdmin: boolean;
}

export function useSubscription(): SubscriptionState {
  const { isAdmin } = useAuth();
  const [loading, setLoading] = useState(true);
  const [activeSub, setActiveSub] = useState<Subscription | null>(null);
  const [pendingSub, setPendingSub] = useState<Subscription | null>(null);
  const [activePlan, setActivePlan] = useState<Plan | null>(null);

  useEffect(() => {
    Promise.all([subscriptionsApi.getAll(), plansApi.getAll()])
      .then(([subs, plans]) => {
        const active  = subs.find((s) => s.status === 'active')  ?? null;
        const pending = subs.find((s) => s.status === 'pending') ?? null;
        setActiveSub(active);
        setPendingSub(pending);
        if (active) setActivePlan(plans.find((p) => p.id === active.planId) ?? null);
      })
      .finally(() => setLoading(false));
  }, []);

  return {
    loading,
    activeSub,
    pendingSub,
    activePlan,
    hasAccess: isAdmin || activeSub !== null,
    isAdmin,
  };
}
