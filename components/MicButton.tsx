"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Mic, Square } from "lucide-react";
import { Button } from "@/components/ui/button";

// 浏览器原生语音识别 API（Chrome、Edge、Safari 支持）。TypeScript 默认未内置其类型，这里只声明用到的字段。
type Recognition = {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: (event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
  onend: () => void;
  start: () => void;
  stop: () => void;
  abort: () => void;
};
type RecognitionConstructor = new () => Recognition;

// 获取浏览器语音识别构造函数（兼容标准 SpeechRecognition 与带 webkit 前缀的旧版）。
function getRecognition() {
  const w = window as unknown as Record<string, RecognitionConstructor | undefined>;
  return w.SpeechRecognition ?? w.webkitSpeechRecognition;
}

// 浏览器是否支持语音识别只能在客户端判断；服务端固定返回 false（如 Firefox 始终不渲染按钮），避免水合报错。
const noopSubscribe = () => () => {};
const isSupported = () => getRecognition() !== undefined;
const isSupportedOnServer = () => false;

// 语音听写按钮：把说出的内容追加到当前输入框文字之后，且听写完仍可自由编辑。
export function MicButton({
  value,
  onChange,
  disabled,
  className,
}: {
  value: string;
  onChange: (text: string) => void;
  disabled?: boolean;
  className?: string;
}) {
  const supported = useSyncExternalStore(noopSubscribe, isSupported, isSupportedOnServer);
  const [listening, setListening] = useState(false);
  const recognitionRef = useRef<Recognition | null>(null);

  // 组件卸载时中止录音，防止切走页面后麦克风仍在后台占用。
  useEffect(() => () => recognitionRef.current?.abort(), []);

  if (!supported) return null;

  const toggle = () => {
    if (listening) {
      recognitionRef.current?.stop();
      return;
    }
    const Recognition = getRecognition();
    if (!Recognition) return;

    const recognition = new Recognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = navigator.language;

    // 先保留听写前输入框里已有的文字，后续把识别结果追加在其后，不覆盖原内容。
    const base = value.trim() ? `${value.trim()} ` : "";
    recognition.onresult = (event) => {
      const spoken = Array.from(event.results, (result) => result[0].transcript).join("");
      onChange(base + spoken);
    };
    recognition.onend = () => setListening(false);

    recognitionRef.current = recognition;
    recognition.start();
    setListening(true);
  };

  return (
    <Button
      type="button"
      size="icon"
      variant={listening ? "destructive" : "ghost"}
      onClick={toggle}
      disabled={disabled}
      className={className}
      aria-label={listening ? "Stop dictation" : "Dictate"}
      title={listening ? "Stop dictation" : "Dictate"}
    >
      {listening ? <Square className="size-3.5" /> : <Mic className="size-4" />}
    </Button>
  );
}
