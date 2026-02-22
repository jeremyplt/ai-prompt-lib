"use client";

import { useState, useEffect, useCallback } from "react";

interface Prompt {
  id: string;
  title: string;
  prompt: string;
  category: string;
  tags: string[];
  variables: string[];
  isFavorite: boolean;
  useCount: number;
}

const CATEGORIES = ["All", "Writing", "Code", "Marketing", "Business", "Creative", "Analysis", "Education"];

const SAMPLE_PROMPTS: Prompt[] = [
  {
    id: "1", title: "Blog Post Outline", category: "Writing",
    prompt: "Create a detailed blog post outline about {topic}. Include:\n- Compelling headline options (3)\n- Introduction hook\n- 5-7 main sections with subpoints\n- Key takeaways\n- CTA suggestion\n\nTarget audience: {audience}\nTone: {tone}",
    tags: ["blog", "content"], variables: ["topic", "audience", "tone"], isFavorite: false, useCount: 0,
  },
  {
    id: "2", title: "Code Review", category: "Code",
    prompt: "Review this {language} code for:\n1. Bugs and potential issues\n2. Performance optimizations\n3. Security vulnerabilities\n4. Code style and best practices\n5. Suggestions for improvement\n\nCode:\n```\n{code}\n```",
    tags: ["code", "review"], variables: ["language", "code"], isFavorite: false, useCount: 0,
  },
  {
    id: "3", title: "Product Description", category: "Marketing",
    prompt: "Write a compelling product description for {product}.\n\nKey features: {features}\nTarget customer: {customer}\nPrice point: {price}\n\nInclude:\n- Attention-grabbing headline\n- Benefit-focused copy (not feature-focused)\n- Social proof element\n- Urgency/scarcity element\n- Clear CTA",
    tags: ["marketing", "copy"], variables: ["product", "features", "customer", "price"], isFavorite: false, useCount: 0,
  },
  {
    id: "4", title: "YouTube Title Generator", category: "Marketing",
    prompt: "Generate 10 YouTube video title options for a video about {topic}.\n\nRequirements:\n- Under 60 characters each\n- Include power words\n- Create curiosity gap\n- Some with numbers\n- Mix of styles: how-to, listicle, story, controversy\n\nChannel niche: {niche}\nTarget viewer: {viewer}",
    tags: ["youtube", "titles"], variables: ["topic", "niche", "viewer"], isFavorite: false, useCount: 0,
  },
  {
    id: "5", title: "User Story Generator", category: "Business",
    prompt: "Generate user stories for {feature} in this format:\n\nAs a {persona}, I want to {action} so that {benefit}.\n\nAcceptance criteria:\n- Given {context}\n- When {action}\n- Then {result}\n\nGenerate 5 user stories covering main use cases, edge cases, and error states.",
    tags: ["agile", "product"], variables: ["feature", "persona", "action", "benefit"], isFavorite: false, useCount: 0,
  },
  {
    id: "6", title: "Explain Like I'm 5", category: "Education",
    prompt: "Explain {concept} as if I'm 5 years old.\n\nUse:\n- Simple analogies from everyday life\n- Short sentences\n- No jargon\n- A fun example or story\n\nThen explain it at a {level} level with more technical detail.",
    tags: ["explain", "learning"], variables: ["concept", "level"], isFavorite: false, useCount: 0,
  },
];

const KEY = "ai_prompts";
const get = (): Prompt[] => {
  if (typeof window === "undefined") return [];
  const saved = localStorage.getItem(KEY);
  if (!saved) { localStorage.setItem(KEY, JSON.stringify(SAMPLE_PROMPTS)); return SAMPLE_PROMPTS; }
  return JSON.parse(saved);
};
const save = (p: Prompt[]) => localStorage.setItem(KEY, JSON.stringify(p));

export default function Home() {
  const [prompts, setPrompts] = useState<Prompt[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [showAdd, setShowAdd] = useState(false);
  const [varValues, setVarValues] = useState<Record<string, string>>({});
  const [copied, setCopied] = useState(false);

  // Add form
  const [newTitle, setNewTitle] = useState("");
  const [newPrompt, setNewPrompt] = useState("");
  const [newCategory, setNewCategory] = useState("Writing");
  const [newTags, setNewTags] = useState("");

  const refresh = useCallback(() => setPrompts(get()), []);
  useEffect(() => { refresh(); }, [refresh]);

  const current = prompts.find((p) => p.id === selected);

  const filtered = prompts
    .filter((p) => filter === "All" || p.category === filter)
    .filter((p) => !search || p.title.toLowerCase().includes(search.toLowerCase()) || p.tags.some((t) => t.includes(search.toLowerCase())));

  const filledPrompt = current ? current.prompt.replace(/\{(\w+)\}/g, (_, key) => varValues[key] || `{${key}}`) : "";

  const copyFilled = () => {
    navigator.clipboard.writeText(filledPrompt);
    if (current) {
      const items = get();
      const item = items.find((p) => p.id === current.id);
      if (item) { item.useCount++; save(items); refresh(); }
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const toggleFavorite = (id: string) => {
    const items = get();
    const item = items.find((p) => p.id === id);
    if (item) { item.isFavorite = !item.isFavorite; save(items); refresh(); }
  };

  const addPrompt = (e: React.FormEvent) => {
    e.preventDefault();
    const vars = (newPrompt.match(/\{(\w+)\}/g) || []).map((v) => v.slice(1, -1));
    const items = get();
    items.push({ id: crypto.randomUUID(), title: newTitle, prompt: newPrompt, category: newCategory, tags: newTags.split(",").map((t) => t.trim()).filter(Boolean), variables: vars, isFavorite: false, useCount: 0 });
    save(items);
    setShowAdd(false);
    setNewTitle(""); setNewPrompt(""); setNewTags("");
    refresh();
  };

  const deletePrompt = (id: string) => {
    save(get().filter((p) => p.id !== id));
    if (selected === id) setSelected(null);
    refresh();
  };

  return (
    <main className="min-h-screen flex">
      {/* Sidebar */}
      <div className="w-80 border-r border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-4 space-y-4 overflow-y-auto shrink-0">
        <div className="flex justify-between items-center">
          <h1 className="font-bold">🤖 Prompt Library</h1>
          <button onClick={() => setShowAdd(true)} className="text-sm bg-blue-600 text-white px-3 py-1 rounded-lg">+ New</button>
        </div>

        <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search prompts..."
          className="w-full rounded border px-3 py-2 text-sm dark:bg-gray-800" />

        <div className="flex gap-1 flex-wrap">
          {CATEGORIES.map((cat) => (
            <button key={cat} onClick={() => setFilter(cat)}
              className={`px-2 py-1 rounded text-xs ${filter === cat ? "bg-blue-600 text-white" : "bg-gray-100 dark:bg-gray-800"}`}>
              {cat}
            </button>
          ))}
        </div>

        <div className="space-y-1">
          {filtered.sort((a, b) => (b.isFavorite ? 1 : 0) - (a.isFavorite ? 1 : 0)).map((p) => (
            <button key={p.id} onClick={() => { setSelected(p.id); setVarValues({}); }}
              className={`w-full text-left rounded-lg px-3 py-2 text-sm ${selected === p.id ? "bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800" : "hover:bg-gray-50 dark:hover:bg-gray-800"}`}>
              <div className="flex justify-between">
                <span className="font-medium">{p.isFavorite ? "⭐ " : ""}{p.title}</span>
                <span className="text-xs text-gray-400">{p.useCount}x</span>
              </div>
              <p className="text-xs text-gray-400">{p.category} · {p.variables.length} vars</p>
            </button>
          ))}
        </div>
      </div>

      {/* Main */}
      <div className="flex-1 p-6 overflow-y-auto">
        {current ? (
          <div className="max-w-3xl mx-auto space-y-6">
            <div className="flex justify-between items-start">
              <div>
                <h2 className="text-2xl font-bold">{current.title}</h2>
                <div className="flex gap-2 mt-1">
                  <span className="text-xs bg-blue-100 dark:bg-blue-900/30 text-blue-600 px-2 py-0.5 rounded">{current.category}</span>
                  {current.tags.map((t) => <span key={t} className="text-xs bg-gray-100 dark:bg-gray-800 px-2 py-0.5 rounded">{t}</span>)}
                </div>
              </div>
              <div className="flex gap-2">
                <button onClick={() => toggleFavorite(current.id)} className="text-lg">{current.isFavorite ? "⭐" : "☆"}</button>
                <button onClick={() => deletePrompt(current.id)} className="text-sm text-red-500">🗑️</button>
              </div>
            </div>

            {/* Variables */}
            {current.variables.length > 0 && (
              <div className="bg-white dark:bg-gray-900 rounded-xl p-4 border border-gray-200 dark:border-gray-800 space-y-3">
                <h3 className="text-sm font-semibold">Variables</h3>
                <div className="grid grid-cols-2 gap-3">
                  {current.variables.map((v) => (
                    <div key={v}>
                      <label className="text-xs text-gray-400 block mb-1">{`{${v}}`}</label>
                      <input type="text" value={varValues[v] || ""} onChange={(e) => setVarValues({ ...varValues, [v]: e.target.value })}
                        placeholder={v} className="w-full rounded border px-3 py-2 text-sm dark:bg-gray-800" />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Filled prompt */}
            <div className="bg-white dark:bg-gray-900 rounded-xl p-4 border border-gray-200 dark:border-gray-800">
              <div className="flex justify-between items-center mb-2">
                <h3 className="text-sm font-semibold">Prompt</h3>
                <button onClick={copyFilled} className={`px-4 py-1.5 rounded-lg text-sm ${copied ? "bg-green-600 text-white" : "bg-blue-600 text-white"}`}>
                  {copied ? "✓ Copied" : "📋 Copy"}
                </button>
              </div>
              <pre className="text-sm whitespace-pre-wrap font-mono bg-gray-50 dark:bg-gray-800 rounded-lg p-4">{filledPrompt}</pre>
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-center h-full text-gray-400">
            <div className="text-center">
              <p className="text-6xl mb-4">🤖</p>
              <p>Select a prompt or create a new one</p>
            </div>
          </div>
        )}
      </div>

      {/* Add modal */}
      {showAdd && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={() => setShowAdd(false)}>
          <form onSubmit={addPrompt} onClick={(e) => e.stopPropagation()}
            className="bg-white dark:bg-gray-900 rounded-xl p-6 w-full max-w-lg shadow-xl space-y-4">
            <h2 className="text-xl font-bold">New Prompt</h2>
            <input type="text" value={newTitle} onChange={(e) => setNewTitle(e.target.value)} placeholder="Title" className="w-full rounded border px-3 py-2 dark:bg-gray-800" />
            <select value={newCategory} onChange={(e) => setNewCategory(e.target.value)} className="w-full rounded border px-3 py-2 dark:bg-gray-800">
              {CATEGORIES.filter((c) => c !== "All").map((c) => <option key={c}>{c}</option>)}
            </select>
            <textarea value={newPrompt} onChange={(e) => setNewPrompt(e.target.value)} rows={8} placeholder="Prompt text (use {variable} for variables)"
              className="w-full rounded border px-3 py-2 font-mono text-sm dark:bg-gray-800" />
            <input type="text" value={newTags} onChange={(e) => setNewTags(e.target.value)} placeholder="Tags (comma separated)" className="w-full rounded border px-3 py-2 dark:bg-gray-800" />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setShowAdd(false)} className="px-4 py-2 border rounded-lg">Cancel</button>
              <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-lg">Create</button>
            </div>
          </form>
        </div>
      )}
    </main>
  );
}
