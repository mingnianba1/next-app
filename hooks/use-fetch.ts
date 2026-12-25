"use client";

import { useState } from "react";
import { toast } from "sonner";

// 对 Server Action 做一层轻量封装，供客户端按钮点击/表单提交调用：
// 统一管理 data / loading / error 状态，出错时自动弹 toast 提示（流式 AI 对话不走这里，用 AI SDK 自带 Hook）。
export function useFetch<T, Args extends unknown[]>(cb: (...args: Args) => Promise<T>) {
  const [data, setData] = useState<T | undefined>(undefined);
  const [loading, setLoading] = useState<boolean | null>(null);
  const [error, setError] = useState<Error | null>(null);

  const fn = async (...args: Args) => {
    setLoading(true);
    setError(null);

    try {
      const response = await cb(...args);
      setData(response);
      setError(null);
      return response;
    } catch (err) {
      const e = err as Error;
      setError(e);
      toast.error(e.message);
    } finally {
      setLoading(false);
    }
  };

  return { data, loading, error, fn, setData };
}
