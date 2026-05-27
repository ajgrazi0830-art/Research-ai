"use client";

import { useEffect, useRef, useState } from "react";

type Message = {
  role: "user" | "assistant";
  content: string;
};

const SCENARIOS = [
  {
    label: "Storm damage homeowner",
    text: "Hi, we had that big hail storm come through Tuesday and I think my roof is messed up. Can you guys come take a look?",
  },
  {
    label: "Active leak (urgent)",
    text: "MY ROOF IS LEAKING RIGHT NOW into my kitchen. I need someone here ASAP. Can you help??",
  },
  {
    label: "Insurance claim",
    text: "My adjuster came out yesterday and approved the claim. I need a contractor to do the work. Are you guys on State Farm's list?",
  },
  {
    label: "Just shopping",
    text: "I'm just gathering quotes right now. How much does a new roof cost?",
  },
];

const GREETING =
  "Hey there! Sarah here with Summit Peak Roofing 👋 Saw you popped onto our site — anything I can help with? Whether it's a leak, storm damage, or you're just gathering info, I've got you.";

export default function DemoPage() {
  const [messages, setMessages] = useState<Message[]>([
    { role: "assistant", content: GREETING },
  ]);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [showBehindScenes, setShowBehindScenes] = useState(false);
  const [usage, setUsage] = useState<{
    input: number;
    output: number;
    cache_read: number;
    cache_write: number;
  } | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages, streaming]);

  async function send(text: string) {
    if (!text.trim() || streaming) return;

    const newMessages: Message[] = [
      ...messages,
      { role: "user", content: text },
    ];
    setMessages(newMessages);
    setInput("");
    setStreaming(true);

    // Skip the greeting message — it's pre-rendered, not from the model
    const apiMessages = newMessages.filter(
      (m, i) => !(i === 0 && m.role === "assistant" && m.content === GREETING),
    );

    setMessages((m) => [...m, { role: "assistant", content: "" }]);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: apiMessages }),
      });

      if (!res.body) throw new Error("No response body");

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        const lines = buffer.split("\n\n");
        buffer = lines.pop() ?? "";

        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          const json = line.slice(6);
          try {
            const data = JSON.parse(json);
            if (data.text) {
              setMessages((m) => {
                const last = m[m.length - 1];
                return [
                  ...m.slice(0, -1),
                  { ...last, content: last.content + data.text },
                ];
              });
            }
            if (data.done && data.usage) setUsage(data.usage);
            if (data.error) throw new Error(data.error);
          } catch {
            // Ignore JSON parse errors on partial chunks
          }
        }
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Unknown error";
      setMessages((m) => [
        ...m.slice(0, -1),
        { role: "assistant", content: `[Error: ${msg}]` },
      ]);
    } finally {
      setStreaming(false);
    }
  }

  function reset() {
    setMessages([{ role: "assistant", content: GREETING }]);
    setShowBehindScenes(false);
    setUsage(null);
  }

  return (
    <main className="min-h-screen bg-brand-light">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-6 lg:flex-row">
        {/* Left column: fake roofer website */}
        <div className="hidden flex-1 rounded-2xl bg-white p-8 shadow-sm lg:block">
          <div className="border-b border-stone-200 pb-4">
            <div className="font-display text-2xl font-bold text-brand">
              Summit Peak Roofing
            </div>
            <div className="text-sm text-stone-500">
              Denver's trusted residential roofer since 2008
            </div>
          </div>
          <div className="mt-8 space-y-4">
            <h1 className="font-display text-4xl font-bold leading-tight text-stone-900">
              Storm-damaged roof? <br />
              We can be there tomorrow.
            </h1>
            <p className="text-stone-600">
              Free inspection. No obligation. 1,200+ five-star reviews. Licensed,
              bonded, and insured in Colorado.
            </p>
            <div className="flex gap-3 pt-2">
              <button className="rounded-md bg-brand-accent px-6 py-3 font-semibold text-white">
                Get Free Inspection
              </button>
              <button className="rounded-md border border-stone-300 bg-white px-6 py-3 font-semibold text-stone-700">
                Call (303) 555-0142
              </button>
            </div>
            <div className="grid grid-cols-3 gap-4 pt-6">
              <div className="rounded-lg bg-stone-50 p-4 text-center">
                <div className="text-2xl font-bold text-brand">2,400+</div>
                <div className="text-xs text-stone-500">Roofs Installed</div>
              </div>
              <div className="rounded-lg bg-stone-50 p-4 text-center">
                <div className="text-2xl font-bold text-brand">4.9★</div>
                <div className="text-xs text-stone-500">Google Rating</div>
              </div>
              <div className="rounded-lg bg-stone-50 p-4 text-center">
                <div className="text-2xl font-bold text-brand">15 yrs</div>
                <div className="text-xs text-stone-500">In Denver</div>
              </div>
            </div>
          </div>
        </div>

        {/* Right column: chat widget */}
        <div className="flex w-full flex-col lg:w-[420px]">
          <div className="overflow-hidden rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between bg-brand px-4 py-3 text-white">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-accent text-lg font-bold">
                  S
                </div>
                <div>
                  <div className="text-sm font-semibold">Sarah</div>
                  <div className="flex items-center gap-1.5 text-xs text-stone-200">
                    <span className="h-2 w-2 rounded-full bg-green-400" />
                    Online · Replies in under a minute
                  </div>
                </div>
              </div>
              <button
                onClick={reset}
                className="rounded px-2 py-1 text-xs text-stone-200 hover:bg-white/10"
                title="Restart conversation"
              >
                Restart
              </button>
            </div>

            <div
              ref={scrollRef}
              className="h-[480px] space-y-3 overflow-y-auto bg-stone-50 px-4 py-4"
            >
              {messages.map((m, i) => (
                <div
                  key={i}
                  className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[85%] px-4 py-2.5 text-sm shadow-sm ${
                      m.role === "user" ? "chat-bubble-user" : "chat-bubble-bot"
                    }`}
                  >
                    {m.content || (
                      <span className="flex gap-1 py-1">
                        <span className="typing-dot h-2 w-2 rounded-full bg-stone-400" />
                        <span className="typing-dot h-2 w-2 rounded-full bg-stone-400" />
                        <span className="typing-dot h-2 w-2 rounded-full bg-stone-400" />
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                send(input);
              }}
              className="flex gap-2 border-t border-stone-200 bg-white px-3 py-3"
            >
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Type a message..."
                disabled={streaming}
                className="flex-1 rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-brand focus:outline-none disabled:bg-stone-100"
              />
              <button
                type="submit"
                disabled={streaming || !input.trim()}
                className="rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
              >
                Send
              </button>
            </form>
          </div>

          {/* Demo controls — for the salesperson, not visible to "homeowner" */}
          <div className="mt-4 rounded-xl border border-stone-300 bg-stone-100 p-4">
            <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-stone-500">
              Demo Controls (for sales calls)
            </div>
            <div className="mb-3 grid grid-cols-2 gap-2">
              {SCENARIOS.map((s) => (
                <button
                  key={s.label}
                  onClick={() => send(s.text)}
                  disabled={streaming}
                  className="rounded border border-stone-300 bg-white px-2 py-1.5 text-left text-xs hover:bg-stone-50 disabled:opacity-50"
                >
                  {s.label}
                </button>
              ))}
            </div>
            <button
              onClick={() => setShowBehindScenes(!showBehindScenes)}
              className="w-full rounded bg-brand-accent px-3 py-2 text-sm font-semibold text-white"
            >
              {showBehindScenes ? "Hide" : "Show"} "Behind the Scenes"
            </button>
            {usage && (
              <div className="mt-3 text-xs text-stone-500">
                Last turn: {usage.input} in · {usage.output} out
                {usage.cache_read > 0 && (
                  <span className="text-green-700">
                    {" "}
                    · {usage.cache_read} cached ✓
                  </span>
                )}
              </div>
            )}
          </div>

          {/* "Behind the scenes" panel — shows what would happen in production */}
          {showBehindScenes && (
            <div className="mt-4 rounded-xl bg-brand p-4 text-white shadow-lg">
              <div className="mb-3 text-sm font-bold">
                ⚡ What just happened in your CRM
              </div>
              <ul className="space-y-2 text-sm">
                <li className="flex gap-2">
                  <span className="text-green-300">✓</span>
                  <span>Lead captured in AccuLynx pipeline</span>
                </li>
                <li className="flex gap-2">
                  <span className="text-green-300">✓</span>
                  <span>SMS sent to owner with full lead summary</span>
                </li>
                <li className="flex gap-2">
                  <span className="text-green-300">✓</span>
                  <span>Inspection booked on Mike's calendar</span>
                </li>
                <li className="flex gap-2">
                  <span className="text-green-300">✓</span>
                  <span>Confirmation text sent to customer</span>
                </li>
                <li className="flex gap-2">
                  <span className="text-green-300">✓</span>
                  <span>15-min reminder scheduled for day-of</span>
                </li>
                <li className="flex gap-2">
                  <span className="text-green-300">✓</span>
                  <span>Review request queued for post-job</span>
                </li>
              </ul>
              <div className="mt-3 border-t border-white/20 pt-3 text-xs text-stone-200">
                Average time from form-fill to booked inspection:{" "}
                <span className="font-bold text-white">47 seconds</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
