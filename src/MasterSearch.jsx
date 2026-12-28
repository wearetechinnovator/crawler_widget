import { useEffect, useMemo, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { LuArrowRight, LuArrowUpRight, LuSearch, LuSparkles, LuX } from "react-icons/lu";

const examples = [
    "What services do you offer?",
    "How can I get started?",
    "Where can I find pricing?",
    "How can I contact support?",
    "What are your opening hours?",
    "How do I request a quote?",
];

export default function MasterSearch({ suggestions = [], busy, liveActive, onSearch }) {
    const apiKey = window.__CRAWLBOT_KEY__;
    const [config, setConfig] = useState(null);
    const [open, setOpen] = useState(true);
    const [query, setQuery] = useState("");
    const dialog = useRef(null);
    const input = useRef(null);
    const reduceMotion = useReducedMotion();
    const enabled = config?.is_master_search_enable;
    const questions = useMemo(() => {
        const saved = suggestions.map(text => typeof text === "string" ? text.trim() : "").filter(Boolean);
        return saved.length ? [...new Set(saved)].slice(0, 6) : examples;
    }, [suggestions]);



    useEffect(() => {
        if (!apiKey) return;
        const controller = new AbortController();

        async function loadConfig() {
            try {
                const url = `${import.meta.env.VITE_API_URL}/api/v1/master-search/widget/${apiKey}`;
                const response = await fetch(url, { signal: controller.signal });
                if (response.status === 404) return;
                if (!response.ok) throw new Error("Could not load search settings");
                const result = await response.json();
                setConfig(result.data);
            } catch (error) {
                if (!controller.signal.aborted) console.warn("AI Search unavailable", error);
            }
        }

        loadConfig();
        return () => controller.abort();
    }, [apiKey]);
    

    useEffect(() => {
        if (!enabled) return;

        function toggle(event) {
            if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
                event.preventDefault();
                if (!event.repeat) setOpen(value => !value);
            }
        }

        const trigger = config.trigger_id && document.getElementById(config.trigger_id);
        const show = () => setOpen(true);
        if (trigger) trigger.addEventListener("click", show);
        document.addEventListener("keydown", toggle);
        return () => {
            if (trigger) trigger.removeEventListener("click", show);
            document.removeEventListener("keydown", toggle);
        };
    }, [enabled, config]);

    useEffect(() => {
        if (!enabled || !open) return;
        const panel = dialog.current;
        panel.showModal();
        input.current.focus({ preventScroll: true });

        return () => panel.close();
    }, [enabled, open]);

    // Animate the hint only. The user's input and selection stay untouched.
    useEffect(() => {
        if (!enabled || !open || query || reduceMotion) return;
        const field = input.current;
        let index = 0;
        let length = 0;
        let deleting = false;
        let timer;

        function tick() {
            const question = questions[index];
            length += deleting ? -1 : 1;
            field.placeholder = question.slice(0, length);
            let delay = deleting ? 24 : 60;
            
            if (length === question.length) {
                deleting = true;
                delay = 2000;
            } else if (length === 0) {
                deleting = false;
                index = (index + 1) % questions.length;
                delay = 300;
            }

            timer = window.setTimeout(tick, delay);
        }

        tick();
        return () => window.clearTimeout(timer);
    }, [enabled, open, query, questions, reduceMotion]);

    if (!enabled) return null;

    function submit(event) {
        event.preventDefault();
        const text = query.trim();
        if (busy || liveActive || !text) return;
        setOpen(false);
        setQuery("");
        onSearch(text);
    }

    return (
        <dialog
            ref={dialog}
            aria-labelledby="master-search-title"
            onCancel={() => setOpen(false)}
            onClick={event => {
                if (event.target === event.currentTarget) setOpen(false);
            }}
            className={`master__search fixed inset-0 m-auto w-[calc(100%-1.5rem)] overflow-hidden rounded-3xl
                bg-white p-0 font-sans text-slate-900 [box-shadow:0_28px_100px_#0f172a40]
                backdrop:bg-slate-950/50 backdrop:backdrop-blur-sm
                ${config.window_type === "small" ? "max-w-xl" : "max-w-4xl"}`}
        >
            <div className="flex max-h-[88dvh] flex-col">
                <div className="overflow-y-auto overscroll-contain bg-[linear-gradient(180deg,#f3f5ff, white_50%)] p-5 sm:p-8">
                    <header className="mb-6 flex items-center gap-3">
                        <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-indigo-600 bg-[linear-gradient(135deg,#6366f1,#7c3aed)] text-white [box-shadow:0_4px_10px_#6366f138]">
                            <LuSparkles size={23} aria-hidden="true" />
                        </span>
                        <div className="flex-1">
                            <h1 id="master-search-title" className="text-xl font-bold tracking-tight">AI Search</h1>
                            <p className="text-[13px] text-slate-600">Search in plain language</p>
                        </div>
                        <button type="button" aria-label="Close search" onClick={() => setOpen(false)}
                            className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-xl border border-solid border-slate-200 bg-white text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900">
                            <LuX size={18} />
                        </button>
                    </header>

                    <form role="search" onSubmit={submit}
                        className="flex items-center gap-2.5 rounded-2xl border border-solid border-slate-300 bg-white p-2 pl-3.5 transition-shadow focus-within:border-indigo-500 focus-within:[box-shadow:0_0_0_4px_#6366f11a] sm:gap-4 sm:pl-5">
                        <LuSearch size={21} className="shrink-0 text-indigo-600" aria-hidden="true" />
                        <input
                            ref={input}
                            type="text"
                            aria-label="Ask a question"
                            enterKeyHint="search"
                            autoComplete="off"
                            maxLength={5000}
                            value={query}
                            onChange={event => setQuery(event.target.value)}
                            placeholder={reduceMotion ? "Ask a question" : ""}
                            className="min-w-0 flex-1 bg-transparent py-2 text-base text-ellipsis text-slate-900 caret-indigo-600 outline-none placeholder:text-slate-500 sm:text-lg"
                        />
                        <button aria-label="Search in AI chat" type="submit" disabled={busy || liveActive || !query.trim()}
                            className="grid h-10 w-11 shrink-0 cursor-pointer place-items-center rounded-xl bg-indigo-600 text-white transition-colors hover:bg-indigo-700 disabled:cursor-default disabled:bg-slate-800 sm:h-11 sm:w-14">
                            <LuArrowRight size={20} />
                        </button>
                    </form>

                    <h2 className="mt-7 mb-3 text-[13px] font-semibold text-slate-600">Suggested questions</h2>
                    <div className="flex flex-wrap gap-2.5">
                        {questions.map(question => (
                            <button key={question} type="button"
                                onClick={() => {
                                    setQuery(question);
                                    input.current.focus();
                                }}
                                className="flex max-w-full cursor-pointer items-center gap-2 rounded-full border border-solid border-slate-200 bg-slate-50 px-4 py-2 text-left text-[13px] font-medium text-slate-700 transition-colors hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700">
                                <span className="min-w-0 wrap-anywhere">{question}</span>
                                <LuArrowUpRight size={14} className="shrink-0 text-slate-500" aria-hidden="true" />
                            </button>
                        ))}
                    </div>
                    <p className="mt-7 text-center text-xs text-slate-500">
                        {liveActive ? "Finish your live chat to use AI Search." : "Answers open in AI chat."}
                    </p>
                </div>

                <footer className="flex shrink-0 items-center justify-center gap-4 border-t border-solid border-slate-200 bg-slate-50/70 px-5 py-4 text-xs text-slate-500 sm:justify-between sm:px-8">
                    <div className="hidden items-center gap-5 sm:flex [&_kbd]:mr-1.5 [&_kbd]:rounded-md [&_kbd]:border [&_kbd]:border-solid [&_kbd]:border-slate-200 [&_kbd]:bg-white [&_kbd]:px-1.5 [&_kbd]:py-1 [&_kbd]:text-[11px]">
                        <span><kbd>Ctrl K</kbd>Toggle</span>
                        <span><kbd>Esc</kbd>Close</span>
                    </div>
                    <span>Powered by <a href="https://www.wearetechinnovator.com/" target="_blank" rel="noopener noreferrer" className="font-semibold text-slate-700 hover:text-indigo-600">Techinnovator</a></span>
                </footer>
            </div>
        </dialog>
    );
}