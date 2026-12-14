"use client";

import { useState } from "react";
import AppShell from "@/components/AppShell";
import { Bot, Send } from "lucide-react";

export default function AiAssistantPage() {
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      text: "Salam! AzEstetik Club AI Köməkçisiyəm. Cihazlar (A7, Vintex, Diolasheer, Melisa, Quartet), 10% bonus sistemi və ya satış strategiyası haqqında sualınızı verə bilərsiniz.",
    },
  ]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;
    const q = input.trim();
    setMessages((prev) => [...prev, { role: "user", text: q }]);
    setInput("");
    setLoading(true);

    try {
      const prompt = encodeURIComponent(
        `Sən AzEstetik Club-ın rəsmi AI köməkçisisən. Azərbaycan dilində qısa və peşəkar cavab ver. Sual: ${q}`
      );
      const res = await fetch(`https://text.pollinations.ai/${prompt}`);
      if (!res.ok) throw new Error("API error");
      const text = await res.text();
      setMessages((prev) => [
        ...prev,
        { role: "assistant", text: text.trim() || "Cavab alına bilmədi." },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: "Hazırda AI xidmətinə qoşulmaq mümkün olmadı. Bir az sonra yenidən cəhd edin.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppShell>
      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">AI Köməkçi</h1>
        <p className="text-sm text-[#94A3A0] mt-1">
          Pulsuz AI satış, məhsul və bonus köməkçisi
        </p>
      </div>

      <div className="max-w-3xl rounded-2xl bg-white/[0.035] border border-white/[0.09] p-5 flex flex-col h-[480px]">
        <div className="flex-1 overflow-y-auto space-y-3 pr-1">
          {messages.map((m, i) => (
            <div
              key={i}
              className={`flex items-start gap-2.5 ${
                m.role === "user" ? "justify-end" : ""
              }`}
            >
              {m.role === "assistant" && (
                <div className="h-7 w-7 rounded-lg bg-emerald-500/15 text-emerald-400 flex items-center justify-center shrink-0">
                  <Bot className="h-4 w-4" />
                </div>
              )}
              <div
                className={`rounded-xl px-3.5 py-2.5 text-xs leading-relaxed max-w-[80%] whitespace-pre-wrap ${
                  m.role === "user"
                    ? "bg-emerald-500 text-slate-950 font-medium"
                    : "bg-white/[0.05] text-white/90"
                }`}
              >
                {m.text}
              </div>
            </div>
          ))}
          {loading && (
            <div className="text-xs text-emerald-400 animate-pulse pl-9">
              AI cavab yazır...
            </div>
          )}
        </div>

        <form onSubmit={handleSend} className="mt-4 flex gap-2">
          <input
            type="text"
            placeholder="Sualınızı yazın..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="flex-1 rounded-xl bg-white/[0.04] border border-white/[0.09] px-4 py-2.5 text-sm focus:border-emerald-500 focus:outline-none"
          />
          <button
            type="submit"
            disabled={loading}
            className="rounded-xl bg-emerald-500 px-4 py-2.5 text-slate-950 font-semibold hover:bg-emerald-400 disabled:opacity-50 transition"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>
      </div>
    </AppShell>
  );
}
