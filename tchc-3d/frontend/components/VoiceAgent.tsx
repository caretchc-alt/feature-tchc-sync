"use client";

import { useEffect, useRef, useState } from "react";
import { API_BASE } from "@/lib/api";

type Msg = { role: "user" | "assistant"; content: string };
type Status = "idle" | "connecting" | "listening" | "thinking" | "speaking" | "error";

interface DeepgramMsg {
  type?: string;
  role?: string;
  content?: string;
  description?: string;
  message?: string;
}

const SETTINGS = {
  type: "Settings",
  audio: {
    input: { encoding: "linear16", sample_rate: 16000 },
    output: { encoding: "linear16", sample_rate: 24000, container: "none" },
  },
  agent: {
    language: "en",
    listen: { provider: { type: "deepgram", model: "nova-3" } },
    think: {
      provider: { type: "open_ai", model: "gpt-4o-mini" },
      prompt:
        "You are a caring voice assistant for The Complete Health Care (TCHC), a home healthcare service in Chennai, India. Help callers with doctor visits at home, home nursing, elder care, physiotherapy, dressing care and recovery support. We are available 24 hours, every day. Our phone numbers are +91 91760 03303 and +91 99622 03303. Our email is care@thecompletehealthcare.com and we are at 75/6B-1, Mugalivakkam, Manapakkam Main Road, Chennai 600125. Keep replies short, warm and in spoken conversation style. Ask for their name, phone number and the care they need so the team can call back and plan a visit. Do not invent prices, staff names or availability beyond 24/7 doctor visits. Do not give medical diagnosis or treatment advice. For urgent medical problems, advise calling emergency services or going to a hospital immediately, then calling TCHC.",
    },
    speak: { provider: { type: "deepgram", version: "v1", model: "aura-2-thalia-en" } },
    greeting:
      "Hello, this is the TCHC care team assistant. How can I help you or your family today?",
  },
};

const statusText: Record<Status, string> = {
  idle: "Voice assistant",
  connecting: "Connecting...",
  listening: "Listening, please speak",
  thinking: "Thinking...",
  speaking: "Speaking...",
  error: "Voice assistant paused",
};

export default function VoiceAgent() {
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState<Status>("idle");
  const [messages, setMessages] = useState<Msg[]>([]);
  const [typed, setTyped] = useState("");
  const [error, setError] = useState<string | null>(null);

  const wsRef = useRef<WebSocket | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const inputCtxRef = useRef<AudioContext | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const sourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const outputCtxRef = useRef<AudioContext | null>(null);
  const playAtRef = useRef(0);
  const sourcesRef = useRef<AudioBufferSourceNode[]>([]);
  const settingsAppliedRef = useRef(false);
  const manualCloseRef = useRef(false);

  function stopPlayback() {
    sourcesRef.current.forEach((s) => {
      try {
        s.stop();
      } catch {
        /* already stopped */
      }
    });
    sourcesRef.current = [];
    if (outputCtxRef.current) {
      playAtRef.current = outputCtxRef.current.currentTime + 0.05;
    }
  }

  function stopMedia() {
    try {
      processorRef.current?.disconnect();
    } catch {
      /* ignore */
    }
    try {
      sourceRef.current?.disconnect();
    } catch {
      /* ignore */
    }
    processorRef.current = null;
    sourceRef.current = null;
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    if (inputCtxRef.current) {
      void inputCtxRef.current.close().catch(() => undefined);
      inputCtxRef.current = null;
    }
    stopPlayback();
    if (outputCtxRef.current) {
      void outputCtxRef.current.close().catch(() => undefined);
      outputCtxRef.current = null;
    }
    settingsAppliedRef.current = false;
  }

  function stopCall() {
    manualCloseRef.current = true;
    const ws = wsRef.current;
    wsRef.current = null;
    stopMedia();
    try {
      ws?.close(1000);
    } catch {
      /* ignore */
    }
    setStatus("idle");
  }

  useEffect(() => {
    return () => stopCall();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function playChunk(data: ArrayBuffer) {
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!outputCtxRef.current) {
      outputCtxRef.current = new Ctx({ sampleRate: 24000 });
    }
    const ctx = outputCtxRef.current;
    void ctx.resume();
    const int16 = new Int16Array(data);
    const float = new Float32Array(int16.length);
    for (let i = 0; i < int16.length; i++) {
      float[i] = int16[i] / 32768;
    }
    const buffer = ctx.createBuffer(1, float.length, 24000);
    buffer.getChannelData(0).set(float);
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.connect(ctx.destination);
    const now = ctx.currentTime;
    if (playAtRef.current < now) playAtRef.current = now + 0.05;
    src.start(playAtRef.current);
    playAtRef.current += buffer.duration;
    sourcesRef.current.push(src);
    src.onended = () => {
      sourcesRef.current = sourcesRef.current.filter((s) => s !== src);
    };
  }

  function startMic() {
    const stream = streamRef.current;
    if (!stream) return;
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    const ctx = new Ctx({ sampleRate: 16000 });
    inputCtxRef.current = ctx;
    void ctx.resume();
    const source = ctx.createMediaStreamSource(stream);
    sourceRef.current = source;
    const processor = ctx.createScriptProcessor(4096, 1, 1);
    processorRef.current = processor;
    const gain = ctx.createGain();
    gain.gain.value = 0;
    processor.onaudioprocess = (e) => {
      const ws = wsRef.current;
      if (!ws || ws.readyState !== WebSocket.OPEN || !settingsAppliedRef.current) return;
      const input = e.inputBuffer.getChannelData(0);
      const int16 = new Int16Array(input.length);
      for (let i = 0; i < input.length; i++) {
        const clamped = Math.max(-1, Math.min(1, input[i]));
        int16[i] = clamped < 0 ? clamped * 0x8000 : clamped * 0x7fff;
      }
      ws.send(int16.buffer);
    };
    source.connect(processor);
    processor.connect(gain);
    gain.connect(ctx.destination);
  }

  async function startCall() {
    setError(null);
    setMessages([]);
    manualCloseRef.current = false;
    settingsAppliedRef.current = false;
    setStatus("connecting");

    let micError: string | null = null;
    try {
      streamRef.current = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true },
      });
    } catch {
      streamRef.current = null;
      micError =
        "Microphone permission was not available. You can type a message below instead.";
    }

    const wsBase = API_BASE.replace(/^http:/, "ws:").replace(/^https:/, "wss:");
    const ws = new WebSocket(`${wsBase}/api/voice/agent`);
    ws.binaryType = "arraybuffer";
    wsRef.current = ws;

    ws.onmessage = (event) => {
      if (typeof event.data !== "string") {
        playChunk(event.data as ArrayBuffer);
        return;
      }
      let msg: DeepgramMsg;
      try {
        msg = JSON.parse(event.data) as DeepgramMsg;
      } catch {
        return;
      }
      switch (msg.type) {
        case "Welcome":
          ws.send(JSON.stringify(SETTINGS));
          break;
        case "SettingsApplied":
          settingsAppliedRef.current = true;
          startMic();
          setStatus("listening");
          if (micError) setError(micError);
          break;
        case "ConversationText":
          if (msg.content) {
            const role = msg.role === "assistant" ? "assistant" : "user";
            setMessages((prev) => [...prev, { role, content: msg.content as string }]);
          }
          break;
        case "AgentThinking":
          setStatus("thinking");
          break;
        case "UserStartedSpeaking":
          stopPlayback();
          setStatus("listening");
          break;
        case "AgentStartedSpeaking":
          setStatus("speaking");
          break;
        case "AgentAudioDone":
          setStatus("listening");
          break;
        case "Error":
        case "Warning":
          setError(
            msg.description || msg.message || msg.content || "Voice service error."
          );
          setStatus("error");
          break;
        default:
          break;
      }
    };

    ws.onerror = () => {
      if (!manualCloseRef.current) {
        setError((prev) => prev ?? "Could not connect to the voice service.");
        setStatus("error");
      }
    };

    ws.onclose = () => {
      wsRef.current = null;
      stopMedia();
      if (!manualCloseRef.current) {
        setStatus((prev) => (prev === "error" ? prev : "idle"));
      }
      manualCloseRef.current = false;
    };
  }

  function sendTyped(e: React.FormEvent) {
    e.preventDefault();
    const text = typed.trim();
    const ws = wsRef.current;
    if (!text || !ws || ws.readyState !== WebSocket.OPEN || !settingsAppliedRef.current) {
      return;
    }
    ws.send(JSON.stringify({ type: "InjectUserMessage", content: text }));
    setTyped("");
    setStatus("thinking");
  }

  const inCall = status !== "idle" && status !== "error";

  return (
    <>
      {open && (
        <div
          className="fixed bottom-24 right-4 z-[90] flex max-h-[70vh] w-[calc(100vw-2rem)] max-w-sm flex-col overflow-hidden rounded-3xl border border-line bg-navy text-white shadow-[0_24px_60px_rgba(10,31,51,0.45)] sm:right-6"
          role="dialog"
          aria-label="TCHC voice assistant"
        >
          <div className="flex items-center gap-3 border-b border-white/10 bg-white/5 px-5 py-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/tchc-mark.png"
              alt=""
              className="h-10 w-10 object-contain"
            />
            <div>
              <p className="font-serif text-lg font-medium leading-tight">Talk to TCHC</p>
              <p className="text-xs text-pale/70">{statusText[status]}</p>
            </div>
            <button
              type="button"
              aria-label="Close voice assistant"
              onClick={() => {
                stopCall();
                setOpen(false);
              }}
              className="btn-3d btn-ghost btn-icon-3d ml-auto"
            >
              <svg
                viewBox="0 0 24 24"
                className="h-5 w-5"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                aria-hidden="true"
              >
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
            </button>
          </div>

          <div className="flex-1 space-y-2 overflow-y-auto px-4 py-4">
            {messages.length === 0 && (
              <p className="text-sm leading-6 text-pale/80">
                Press Start voice call and speak, or type a message after connecting. Your
                microphone audio goes to our voice provider to transcribe and reply.
              </p>
            )}
            {messages.map((m, i) => (
              <p
                key={i}
                className={`max-w-[85%] rounded-2xl px-3 py-2 text-sm leading-6 ${
                  m.role === "user"
                    ? "ml-auto bg-healing text-white"
                    : "mr-auto bg-white/10 text-white"
                }`}
              >
                {m.content}
              </p>
            ))}
          </div>

          {error && (
            <p
              role="alert"
              className="mx-4 mb-3 rounded-xl bg-red-500/20 px-3 py-2 text-xs leading-5 text-red-100"
            >
              {error}
            </p>
          )}

          {inCall && (
            <form
              onSubmit={sendTyped}
              className="flex items-center gap-2 border-t border-white/10 p-3"
            >
              <input
                value={typed}
                onChange={(e) => setTyped(e.target.value)}
                placeholder="Type a message..."
                aria-label="Type a message to the voice assistant"
                className="min-w-0 flex-1 rounded-full bg-white/10 px-4 py-2.5 text-sm text-white outline-none placeholder:text-pale/50 focus:ring-2 focus:ring-healing"
              />
              <button
                type="submit"
                disabled={!typed.trim()}
                className="btn-3d btn-primary btn-sm"
              >
                Send
              </button>
            </form>
          )}

          <div className="px-4 pb-4">
            {inCall ? (
              <button type="button" onClick={stopCall} className="btn-3d btn-light w-full">
                End call
              </button>
            ) : (
              <button
                type="button"
                onClick={() => void startCall()}
                className="btn-3d btn-primary w-full"
              >
                Start voice call
              </button>
            )}
          </div>
        </div>
      )}

      <div className="fixed bottom-5 right-4 z-[90] sm:right-6">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-label="Talk to the TCHC voice assistant"
          aria-expanded={open}
          title="Talk to TCHC"
          className="btn-3d btn-primary btn-icon-3d relative"
        >
          <svg
            viewBox="0 0 24 24"
            className="h-6 w-6"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
            <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
            <path d="M12 19v3" />
          </svg>
          {inCall && (
            <span className="absolute -right-1 -top-1 flex h-4 w-4" aria-hidden="true">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-healing opacity-75" />
              <span className="relative inline-flex h-4 w-4 rounded-full border-2 border-white bg-healing" />
            </span>
          )}
        </button>
      </div>
    </>
  );
}
