"use client";

import { FormEvent, KeyboardEvent, useRef, useState } from "react";
import { FileText, Menu, MessageSquare, Paperclip, Plus, Send, Sparkles, X, Loader2, Bot, User, PanelLeftClose } from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

type Source = { source?: string; file_name?: string; filename?: string; page?: number; page_number?: number; content?: string };
type Message = { id: string; role: "user" | "assistant"; content: string; sources?: Source[] };
type Conversation = { id: string; title: string; messages: Message[] };

const API_BASE = (process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000").replace(/\/$/, "");
const QUERY_PATH = process.env.NEXT_PUBLIC_QUERY_PATH || "/query";
const UPLOAD_PATH = process.env.NEXT_PUBLIC_UPLOAD_PATH || "/documents/upload";

function getAnswer(payload: any): { answer: string; sources: Source[] } {
  const answer =
    payload?.answer ?? payload?.response ?? payload?.result ??
    payload?.output ?? payload?.message ??
    (typeof payload === "string" ? payload : null);
  const sources = payload?.sources ?? payload?.source_documents ?? payload?.documents ?? payload?.context ?? [];
  return {
    answer: typeof answer === "string" ? answer : JSON.stringify(payload, null, 2),
    sources: Array.isArray(sources) ? sources : []
  };
}

export default function Home() {
  const [conversations, setConversations] = useState<Conversation[]>([
    { id: "welcome", title: "New conversation", messages: [] }
  ]);
  const [activeId, setActiveId] = useState("welcome");
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [notice, setNotice] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  const active = conversations.find(c => c.id === activeId) || conversations[0];

  function updateMessages(messages: Message[]) {
    setConversations(prev => prev.map(c => c.id === activeId ? { ...c, messages } : c));
  }

  function newChat() {
    const id = crypto.randomUUID();
    setConversations(prev => [{ id, title: "New conversation", messages: [] }, ...prev]);
    setActiveId(id);
    setInput("");
    setNotice("");
  }

  function selectChat(id: string) {
    setActiveId(id);
    setNotice("");
  }

  async function sendMessage(text = input) {
    const question = text.trim();
    if (!question || busy) return;
    const userMessage: Message = { id: crypto.randomUUID(), role: "user", content: question };
    const history = [...active.messages, userMessage];
    updateMessages(history);
    setInput("");
    setBusy(true);
    setNotice("");
    setConversations(prev => prev.map(c => c.id === activeId && c.title === "New conversation"
      ? { ...c, title: question.slice(0, 34) + (question.length > 34 ? "…" : "") } : c));

    try {
      const response = await fetch(`${API_BASE}${QUERY_PATH}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        // Adjust this object to match your Pydantic QueryRequest schema.
        body: JSON.stringify({prompt: question,top_k: 3,user_id: "default_user"})
      });
      const raw = await response.text();
      let payload: any;
      try { payload = raw ? JSON.parse(raw) : {}; } catch { payload = { answer: raw }; }
      if (!response.ok) throw new Error(payload?.detail || payload?.message || `Request failed (${response.status})`);
      const parsed = getAnswer(payload);
      const assistantMessage: Message = {
        id: crypto.randomUUID(), role: "assistant",
        content: parsed.answer || "The API returned an empty response.",
        sources: parsed.sources
      };
      updateMessages([...history, assistantMessage]);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Something went wrong.";
      updateMessages([...history, { id: crypto.randomUUID(), role: "assistant", content: `I couldn't reach your RAG API. ${message}\n\nCheck that FastAPI is running, CORS allows this frontend origin, and the API URL and request schema are correct.` }]);
    } finally {
      setBusy(false);
    }
  }

  async function uploadFile(file?: File) {
    if (!file) return;
    if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
      setNotice("Please choose a PDF file.");
      return;
    }
    setUploading(true);
    setNotice("");
    try {
      const form = new FormData();
      form.append("file", file);
      const response = await fetch(`${API_BASE}${UPLOAD_PATH}`, { method: "POST", body: form });
      const raw = await response.text();
      let payload: any;
      try { payload = raw ? JSON.parse(raw) : {}; } catch { payload = { message: raw }; }
      if (!response.ok) throw new Error(payload?.detail || `Upload failed (${response.status})`);
      setNotice(payload?.message || `${file.name} uploaded. You can now ask questions about it.`);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Upload failed. Check your upload endpoint.");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    void sendMessage();
  }
  function onKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      void sendMessage();
    }
  }

  return (
    <main className="flex h-screen overflow-hidden bg-[#212121]">
      {sidebarOpen && <aside className="flex w-[260px] shrink-0 flex-col border-r border-white/10 bg-[#171717] p-3 max-md:absolute max-md:z-20 max-md:h-full">
        <div className="mb-5 flex items-center justify-between px-2 pt-1">
          <div className="flex items-center gap-2 font-semibold"><div className="grid h-8 w-8 place-items-center rounded-xl bg-white text-black"><Sparkles size={17}/></div> RAG Assistant</div>
          <button onClick={() => setSidebarOpen(false)} aria-label="Close sidebar" className="rounded-lg p-2 text-white/60 hover:bg-white/10"><PanelLeftClose size={18}/></button>
        </div>
        <button onClick={newChat} className="flex items-center gap-2 rounded-xl border border-white/15 px-3 py-3 text-sm hover:bg-white/10"><Plus size={17}/> New chat</button>
        <div className="mt-7 px-2 text-xs font-medium text-white/40">YOUR CHATS</div>
        <div className="mt-2 flex-1 space-y-1 overflow-y-auto">
          {conversations.map(c => <button key={c.id} onClick={() => selectChat(c.id)} className={`flex w-full items-center gap-2 truncate rounded-lg px-3 py-2.5 text-left text-sm ${activeId === c.id ? "bg-white/10" : "hover:bg-white/5"}`}><MessageSquare size={15} className="shrink-0 text-white/50"/><span className="truncate">{c.title}</span></button>)}
        </div>
        <div className="rounded-xl bg-white/5 p-3 text-xs leading-5 text-white/50"><div className="mb-1 flex items-center gap-2 text-white/75"><FileText size={14}/> Document Q&A</div>Ask questions grounded in your uploaded documents.</div>
      </aside>}

      <section className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 shrink-0 items-center justify-between border-b border-white/10 px-4">
          <div className="flex items-center gap-2">
            {!sidebarOpen && <button onClick={() => setSidebarOpen(true)} aria-label="Open sidebar" className="rounded-lg p-2 hover:bg-white/10"><Menu size={19}/></button>}
            <span className="text-sm font-medium">Chat</span><span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] text-white/50">RAG</span>
          </div>
          <div className="text-xs text-white/40">Document assistant</div>
        </header>

        <div className="flex-1 overflow-y-auto">
          {active.messages.length === 0 ? <div className="mx-auto flex min-h-full max-w-3xl flex-col justify-center px-5 pb-12">
            <div className="mb-8 text-center"><div className="mx-auto mb-5 grid h-14 w-14 place-items-center rounded-2xl bg-white/10"><Sparkles size={26}/></div><h1 className="text-3xl font-semibold tracking-tight">What can I help you understand?</h1><p className="mt-3 text-sm text-white/45">Ask a question about your knowledge base or upload a PDF.</p></div>
            <div className="grid gap-3 sm:grid-cols-2">
              {["Summarize the key points in my documents","Explain a concept in simple terms","What are the most important findings?","Compare two ideas from my documents"].map((q, i) => <button key={q} onClick={() => void sendMessage(q)} className="rounded-2xl border border-white/10 p-4 text-left text-sm transition hover:border-white/25 hover:bg-white/5"><div className="mb-2 text-white/80">{q}</div><div className="text-xs text-white/35">{i % 2 === 0 ? "Explore your documents" : "Get a clear explanation"}</div></button>)}
            </div>
          </div> : <div className="mx-auto max-w-3xl px-5 py-8">
            {active.messages.map(m => <article key={m.id} className={`mb-8 flex gap-4 ${m.role === "user" ? "justify-end" : "justify-start"}`}>
              {m.role === "assistant" && <div className="mt-1 grid h-8 w-8 shrink-0 place-items-center rounded-full bg-emerald-500/15 text-emerald-300"><Bot size={17}/></div>}
              <div className={`min-w-0 max-w-[85%] ${m.role === "user" ? "rounded-3xl bg-[#303030] px-5 py-3" : "pt-1"}`}>
                {m.role === "assistant" ? <div className="markdown text-[15px]"><ReactMarkdown remarkPlugins={[remarkGfm]}>{m.content}</ReactMarkdown></div> : <div className="whitespace-pre-wrap text-[15px] leading-7">{m.content}</div>}
                {!!m.sources?.length && <div className="mt-5 border-t border-white/10 pt-3"><div className="mb-2 text-xs font-semibold text-white/50">Sources</div><div className="flex flex-wrap gap-2">{m.sources.map((s, i) => <div key={i} title={s.content || ""} className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-xs text-white/65"><FileText className="mr-1 inline" size={12}/>{s.file_name || s.filename || s.source || `Source ${i+1}`}{(s.page ?? s.page_number) != null ? ` · p. ${s.page ?? s.page_number}` : ""}</div>)}</div></div>}
              </div>
              {m.role === "user" && <div className="mt-1 grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white/10 text-white/70"><User size={16}/></div>}
            </article>)}
            {busy && <div className="flex items-center gap-3 text-sm text-white/50"><div className="grid h-8 w-8 place-items-center rounded-full bg-emerald-500/15 text-emerald-300"><Bot size={17}/></div><Loader2 className="animate-spin" size={16}/> Thinking…</div>}
            <div className="h-4"/>
          </div>}
        </div>

        <div className="mx-auto w-full max-w-3xl px-4 pb-5">
          {notice && <div className="mb-3 flex items-start justify-between gap-3 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs text-white/70"><span>{notice}</span><button onClick={() => setNotice("")} aria-label="Dismiss" className="shrink-0"><X size={14}/></button></div>}
          <form onSubmit={onSubmit} className="rounded-3xl border border-white/15 bg-[#2f2f2f] p-2 shadow-lg focus-within:border-white/25">
            <textarea value={input} onChange={e => setInput(e.target.value)} onKeyDown={onKeyDown} placeholder="Message your RAG assistant…" rows={1} className="max-h-40 min-h-12 w-full resize-y bg-transparent px-3 py-3 text-sm outline-none placeholder:text-white/35" />
            <div className="flex items-center justify-between px-1 pb-1">
              <div className="flex items-center gap-1">
                <input ref={fileRef} type="file" accept=".pdf,application/pdf" className="hidden" onChange={e => void uploadFile(e.target.files?.[0])}/>
                <button type="button" onClick={() => fileRef.current?.click()} disabled={uploading} title="Upload PDF" className="flex items-center gap-2 rounded-full p-2 text-white/55 hover:bg-white/10 disabled:opacity-40"><Paperclip size={17}/><span className="text-xs max-sm:hidden">{uploading ? "Uploading…" : "Attach PDF"}</span></button>
              </div>
              <button type="submit" disabled={!input.trim() || busy} aria-label="Send message" className="grid h-9 w-9 place-items-center rounded-full bg-white text-black transition hover:bg-white/80 disabled:cursor-not-allowed disabled:opacity-30"><Send size={16}/></button>
            </div>
          </form>
          <p className="mt-2 text-center text-[10px] text-white/30">AI can make mistakes. Verify important information against your source documents.</p>
        </div>
      </section>
    </main>
  );
}
