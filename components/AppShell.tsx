'use client'

import { usePathname } from "next/navigation"
import React from "react";
import {SiteHeader} from "./SiteHeader";

// 全局外壳组件：工作区（/workspace/）和公开分享页（/shared/）走全屏布局，不显示顶部导航栏；
// 其他页面固定展示 SiteHeader，并为下方页面内容预留 pt-18 顶部间距避免遮挡。
const AppShell = ({children}:{children: React.ReactNode}) => {
    const pathname = usePathname()
    const isFullScreenRoute = pathname?.startsWith("/workspace/") || pathname?.startsWith("/shared/");
    if (isFullScreenRoute) {
        return <>{children}</>;
    }
    return (
        <>
        <SiteHeader/>
        <div className="flex flex-1 flex-col pt-18">{children}</div>
        </>
    )
}

export default AppShell