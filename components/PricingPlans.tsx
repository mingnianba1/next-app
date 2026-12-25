"use client";

import { useState } from "react";
import Link from "next/link";
import { Check } from "lucide-react";
import { useAuth, useOrganization } from "@clerk/nextjs";
import { CheckoutButton, usePlans, useSubscription } from "@clerk/nextjs/experimental";
import { Button } from "@/components/ui/button";

type PayerType = "user" | "organization";
type Plan = NonNullable<ReturnType<typeof usePlans>["data"]>[number];

const TABS: { value: PayerType; label: string }[] = [
  { value: "user", label: "Personal" },
  { value: "organization", label: "Team" },
];

// 按席位计费的组织套餐显示“每人/月”；其余付费套餐显示固定月费；免费版显示 $0 forever。
function planPrice(plan: Plan) {
  const seatFee = plan.unitPrices?.find((u) => u.name === "seats")?.tiers[0]?.feePerBlock;
  if (seatFee && seatFee.amount > 0) {
    return { amount: `${seatFee.currencySymbol}${seatFee.amountFormatted}`, unit: "per member / month" };
  }
  if (plan.fee && plan.fee.amount > 0) {
    return { amount: `${plan.fee.currencySymbol}${plan.fee.amountFormatted}`, unit: "per month" };
  }
  return { amount: "$0", unit: "forever" };
}

// 排序规则：免费套餐排最前，付费套餐按价格从低到高排列。
function sortPlans(plans: Plan[]) {
  const cost = (plan: Plan) =>
    plan.isDefault ? -1 : (plan.unitPrices?.[0]?.tiers[0]?.feePerBlock.amount ?? plan.fee?.amount ?? 0);
  return [...plans].sort((a, b) => cost(a) - cost(b));
}

// 首页定价区与全站升级弹窗共用的套餐卡片组件：套餐、价格与权益列表均直接拉取自 Clerk 后台。
// 点击付费按钮弹出 Clerk 结账抽屉；团队套餐面向当前激活组织计费；onCheckoutStart 用于在结账前先关闭外层弹窗。
export function PricingPlans({
  title,
  description,
  onCheckoutStart,
}: {
  title?: string;
  description?: string;
  onCheckoutStart?: () => void;
}) {
  const { isSignedIn, orgId } = useAuth();
  const [tab, setTab] = useState<PayerType | null>(null);
  // 用户手动切换标签前，默认展示当前所处身份（组织或个人）对应的套餐列表。
  const payerType = tab ?? (orgId ? "organization" : "user");

  const { data: plans, isLoading } = usePlans({ for: payerType, pageSize: 10 });
  const { data: subscription } = useSubscription({
    for: payerType,
    enabled: !!isSignedIn && (payerType === "user" || !!orgId),
  });
  const activePlanIds = new Set(
    subscription?.subscriptionItems.filter((item) => item.status === "active").map((item) => item.plan.id)
  );
  const sortedPlans = sortPlans(plans ?? []);
  // 只高亮推荐入门付费档（Pro 或 Team），而不是给所有付费卡片都高亮。
  const featuredPlanId = sortedPlans.find((plan) => !plan.isDefault)?.id;

  return (
    // 加上 w-full：放在弹窗等 grid 容器内时，仅靠 mx-auto 会导致宽度被内容撑缩。
    <div className="mx-auto w-full max-w-5xl">
      {title && (
        <div className="mb-8 text-center">
          <h2 className="text-3xl font-semibold tracking-tight md:text-4xl">{title}</h2>
          {description && <p className="mx-auto mt-3 max-w-lg text-muted-foreground">{description}</p>}
        </div>
      )}

      <div className="mx-auto mb-10 flex w-fit rounded-full border border-white/10 bg-white/3 p-1">
        {TABS.map(({ value, label }) => (
          <button
            key={value}
            type="button"
            onClick={() => setTab(value)}
            className={`rounded-full px-5 py-1.5 text-sm transition-colors ${
              payerType === value ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className={`grid gap-6 ${sortedPlans.length > 2 ? "md:grid-cols-3" : "md:grid-cols-2"}`}>
        {isLoading
          ? [0, 1].map((i) => <div key={i} className="h-96 animate-pulse rounded-2xl border border-white/8 bg-white/3" />)
          : sortedPlans.map((plan) => {
              const price = planPrice(plan);
              const isCurrent =
                activePlanIds.has(plan.id) || (!!isSignedIn && plan.isDefault && activePlanIds.size === 0);
              const isFeatured = plan.id === featuredPlanId;

              return (
                <div
                  key={plan.id}
                  className={`relative flex flex-col rounded-2xl border p-7 ${
                    isFeatured
                      ? "border-primary/40 bg-primary/4 shadow-2xl shadow-primary/5"
                      : "border-white/10 bg-white/2"
                  }`}
                >
                  {/* 居中压在卡片顶部边框上的推荐角标。 */}
                  {isFeatured && payerType === "organization" && (
                    <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-primary px-3 py-1 text-xs font-medium text-primary-foreground shadow-lg shadow-primary/20">
                      Popular
                    </span>
                  )}
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold">{plan.name}</h3>
                    {isCurrent && (
                      <span className="rounded-full border border-white/15 px-2.5 py-0.5 text-xs text-muted-foreground">
                        Current plan
                      </span>
                    )}
                  </div>
                  {plan.description && <p className="mt-1.5 text-sm text-muted-foreground">{plan.description}</p>}

                  <div className="mt-6 flex items-baseline gap-2">
                    <span className="font-heading text-4xl font-semibold tracking-tight">{price.amount}</span>
                    <span className="text-sm text-muted-foreground">{price.unit}</span>
                  </div>

                  <ul className="mt-6 mb-8 flex-1 space-y-2.5">
                    {plan.features.length === 0 ? (
                      <li className="text-sm text-muted-foreground">The core workspace: docs, canvas and the agent</li>
                    ) : (
                      plan.features.map((feature) => (
                        <li key={feature.id} className="flex items-start gap-2.5 text-sm">
                          <Check className="mt-0.5 size-4 shrink-0 text-primary" />
                          {feature.name}
                        </li>
                      ))
                    )}
                  </ul>

                  <PlanAction
                    plan={plan}
                    payerType={payerType}
                    isFeatured={isFeatured}
                    isCurrent={isCurrent}
                    onCheckoutStart={onCheckoutStart}
                  />
                </div>
              );
            })}
      </div>
    </div>
  );
}

function PlanAction({
  plan,
  payerType,
  isFeatured,
  isCurrent,
  onCheckoutStart,
}: {
  plan: Plan;
  payerType: PayerType;
  isFeatured: boolean;
  isCurrent: boolean;
  onCheckoutStart?: () => void;
}) {
  const { isSignedIn, orgId, has } = useAuth();
  const { organization } = useOrganization();
  const isPaid = !plan.isDefault;

  if (!isSignedIn) {
    return (
      <Button asChild size="lg" variant={isFeatured ? "default" : "outline"} className="w-full">
        <Link href="/sign-up">{isPaid ? `Get ${plan.name}` : "Get started"}</Link>
      </Button>
    );
  }

  if (isCurrent || !isPaid) {
    return (
      <Button size="lg" variant="outline" className="w-full" disabled>
        {isCurrent ? "Current plan" : "Included"}
      </Button>
    );
  }

  if (payerType === "organization") {
    if (!orgId) {
      return <Note>Select or create a team in the header to upgrade it.</Note>;
    }
    // Clerk 只允许拥有计费管理权限的成员（默认管理员）为组织升级套餐。
    if (!has?.({ permission: "org:sys_billing:manage" })) {
      return <Note>Ask an admin of {organization?.name ?? "your team"} to upgrade.</Note>;
    }
  }

  return (
    <div className="space-y-2">
      {payerType === "organization" && organization && (
        <p className="text-center text-xs text-muted-foreground">
          Upgrading <span className="text-foreground">{organization.name}</span>
        </p>
      )}
      {/* CheckoutButton 会先触发内部 Button 的 onClick（关闭外层弹窗），再弹出 Clerk 结账抽屉。 */}
      <CheckoutButton planId={plan.id} planPeriod="month" for={payerType}>
        <Button size="lg" variant={isFeatured ? "default" : "outline"} className="w-full" onClick={onCheckoutStart}>
          Upgrade to {plan.name}
        </Button>
      </CheckoutButton>
    </div>
  );
}

function Note({ children }: { children: React.ReactNode }) {
  return (
    <p className="rounded-lg border border-white/10 bg-white/3 px-4 py-3 text-center text-sm text-muted-foreground">
      {children}
    </p>
  );
}
