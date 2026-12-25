"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Show, SignInButton, SignUpButton, UserButton, OrganizationSwitcher, useAuth } from "@clerk/nextjs";
import { Button } from "@/components/ui/button";
import { PlanButton } from "@/components/PlanButton";

// 全站共用的顶部导航栏（挂载在根布局）。首页展示锚点导航与进入入口；
// 进入应用内部后，点击 Logo 返回仪表盘，右侧由 Dashboard 按钮切换为套餐用量胶囊 PlanButton。
export function SiteHeader() {
  const pathname = usePathname();
  const { isSignedIn } = useAuth();
  const isLandingPage = pathname === "/";

  return (
    <header className="fixed inset-x-0 top-0 z-20 flex h-18 items-center justify-between border-b border-white/6 bg-background/70 px-6 backdrop-blur-md md:px-10">
      <Link href={isSignedIn && !isLandingPage ? "/dashboard" : "/"} className="flex items-center">
        <Image src="/brand/logo-navbar-dark.png" alt="Outpost" width={314} height={160} className="h-9 w-auto" priority />
      </Link>
      {isLandingPage && (
        <nav className="hidden items-center gap-8 text-sm text-muted-foreground md:flex">
          <Link href="#product" className="transition-colors hover:text-foreground">Product</Link>
          <Link href="#how-it-works" className="transition-colors hover:text-foreground">How it works</Link>
          <Link href="#pricing" className="transition-colors hover:text-foreground">Pricing</Link>
        </nav>
      )}
      <div className="flex items-center gap-3">
        {/* <Show> 会在 Clerk 解析完登录会话后自动切换分支，实时反映当前登录状态。 */}
        {/* mode="modal" 在当前页面弹出登录/注册框；独立路由 /sign-in 和 /sign-up 仍保留供重定向使用。 */}
        <Show when="signed-out">
          <SignInButton mode="modal">
            <Button variant="ghost" size="sm">Sign in</Button>
          </SignInButton>
          <SignUpButton mode="modal">
            <Button size="sm">Get started</Button>
          </SignUpButton>
        </Show>
        <Show when="signed-in">
          {/* 组织成员可选模式：不隐藏个人账号，让个人用户可以留在个人空间，不被强制创建或加入组织。 */}
          <OrganizationSwitcher afterCreateOrganizationUrl="/dashboard" afterSelectOrganizationUrl="/dashboard" />
          {isLandingPage ? (
            <Button asChild size="sm">
              <Link href="/dashboard">Dashboard</Link>
            </Button>
          ) : (
            <PlanButton />
          )}
          <UserButton />
        </Show>
      </div>
    </header>
  );
}
