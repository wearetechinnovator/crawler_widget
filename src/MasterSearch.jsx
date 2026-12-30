import { useEffect, useEffectEvent, useMemo, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { LuArrowRight, LuArrowUpRight, LuSearch, LuSparkles, LuX } from "react-icons/lu";
import { GoArrowUpRight } from "react-icons/go";
import { HiOutlineArrowUturnLeft } from "react-icons/hi2";
import { BsChatLeft, BsStars } from "react-icons/bs";
import { VscSearchSparkle } from "react-icons/vsc";
import { motion as Motion } from "motion/react";


function findSearchField(trigger, fieldClass) {
    if (!fieldClass) return null;
    const selector = `.${CSS.escape(fieldClass)}:is(input:not([type]), input[type="text"], input[type="search"], textarea)`;
    // Prefer the local search box when a page repeats the same classes.
    for (let scope = trigger; scope; scope = scope.parentElement) {
        const field = scope.querySelector(selector);
        if (field) return field;
        if (scope.matches("form")) break;
    }
    return null;
}

export default function MasterSearch({ launcherStyle, onConversionClick }) {
    const apiKey = window.__CRAWLBOT_KEY__;
    const [config, setConfig] = useState(null);
    const [open, setOpen] = useState(false);
    const dragBounds = useRef(null);
    const dragged = useRef(false);
    const [query, setQuery] = useState("");
    const dialog = useRef(null);
    const input = useRef(null);
    const reduceMotion = useReducedMotion();
    const enabled = config?.is_master_search_enable;
    const triggerClass = config?.trigger_class;
    const fieldClass = config?.default_search_field_class;
    const [searchResult, setSearchResult] = useState([]);
    const [searchLoading, setSearchLoading] = useState(false);
    const [searchResultSummery, setSearchResultSummery] = useState(null);

    const smallWindow = config?.window_type === "small";
    const { top, bottom, left, right, width, height } = launcherStyle;
    const gap = parseInt(height, 10) + 10;
    const chatTop = parseInt(top, 10);
    const searchPosition = bottom === "auto"
        ? { top: chatTop >= gap ? chatTop - gap : chatTop + gap }
        : { bottom: parseInt(bottom, 10) + gap };

    const questions = useMemo(() => {
        if (!Array.isArray(config?.suggest_questions)) return [];
        return [...new Set(config.suggest_questions)].slice(0, 6);
    }, [config]);



    // Get Search configuration;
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
                setOpen(!result.data?.is_floating_searach && !result.data?.trigger_class);
            } catch (error) {
                if (!controller.signal.aborted) console.warn("AI Search unavailable", error);
            }
        }

        loadConfig();
        return () => controller.abort();
    }, [apiKey]);

    const openFromTrigger = useEffectEvent((trigger) => {
        const field = findSearchField(trigger, fieldClass);
        const value = field?.value.trim();
        if (value) {
            setQuery(value);
            handleSearch(value);
            field.value = "";
        }
        setOpen(true);
    });

    // The host page may render or replace triggers after the widget loads.
    useEffect(() => {
        if (!enabled || !triggerClass) return;
        const selector = `.${CSS.escape(triggerClass)}`;

        function handleTriggerClick(event) {
            if (!(event.target instanceof Element)) return;
            const trigger = event.target.closest(selector);
            if (!trigger) return;
            event.preventDefault();
            openFromTrigger(trigger);
        }

        document.addEventListener("click", handleTriggerClick);
        return () => document.removeEventListener("click", handleTriggerClick);
    }, [enabled, triggerClass]);


    useEffect(() => {
        if (!enabled) return;

        function toggle(event) {
            if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
                event.preventDefault();
                if (!event.repeat) setOpen(value => !value);
            }
        }

        document.addEventListener("keydown", toggle);
        return () => document.removeEventListener("keydown", toggle);
    }, [enabled]);


    useEffect(() => {
        if (!enabled || !open) return;
        const panel = dialog.current;
        panel.showModal();
        input.current.focus({ preventScroll: true });

        return () => panel.close();
    }, [enabled, open]);


    // Animate the hint only. The user's input and selection stay untouched.
    useEffect(() => {
        if (questions.length === 0) return;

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
        if (!text) return;

        handleSearch(text);
    }


    async function handleSearch(query) {
        try {
            setSearchLoading(true);
            const url = `${import.meta.env.VITE_API_URL}/api/v1/master-search/search`;
            const req = await fetch(url, {
                method: "POST",
                headers: {
                    "Content-Type": 'application/json'
                },
                body: JSON.stringify({ apiKey, query })
            });
            const res = await req.json();
            if (req.status !== 200) return alert(res.err);

            setSearchResult(res.data)
            setSearchResultSummery(res.summery)

        } catch {
            return alert("Something went wrong!")
        } finally {
            setSearchLoading(false);
        }
    }

    const handleNewSearch = () => {
        setQuery("");
        setSearchResult([]);
        setSearchResultSummery(null);
    }

    return (
        <>
            {config.is_floating_searach && (
                <div ref={dragBounds} className="pointer-events-none fixed inset-0 z-999">
                    <Motion.button
                        type="button"
                        aria-label="Open AI Search"
                        title="AI Search"
                        drag
                        dragConstraints={dragBounds}
                        dragElastic={0}
                        dragMomentum={false}
                        onPointerDown={() => { dragged.current = false; }}
                        onDragStart={() => { dragged.current = true; }}
                        onTouchEnd={() => {
                            if (!dragged.current) requestAnimationFrame(() => setOpen(true));
                        }}
                        onClick={event => {
                            if (!dragged.current || event.detail === 0) setOpen(true);
                        }}
                        style={{ width, height, left, right, ...searchPosition }}
                        className="search-launcher pointer-events-auto absolute grid touch-none cursor-pointer
                            place-items-center rounded-full text-white active:cursor-grabbing"
                    >
                        <VscSearchSparkle size="60%" aria-hidden="true" />
                    </Motion.button>
                </div>
            )}

            <dialog
                ref={dialog}
                aria-labelledby="master-search-title"
                onCancel={() => setOpen(false)}
                onClick={event => {
                    if (smallWindow && event.target === event.currentTarget) setOpen(false);
                }}
                className={`master__search fixed inset-0 m-auto overflow-hidden bg-white p-0 font-sans text-slate-900
                backdrop:bg-slate-950/50 backdrop:backdrop-blur-sm
                ${smallWindow
                    ? "w-[calc(100%-1.5rem)] max-w-4xl rounded-3xl [box-shadow:0_28px_100px_#0f172a40]"
                    : "h-dvh max-h-none w-full max-w-none rounded-none"}`}
            >
                <div className={`flex flex-col ${smallWindow ? "max-h-[88dvh]" : "mx-auto h-full max-w-4xl overflow-y-auto overscroll-contain"}`}>
                    <div className={`${smallWindow ? "" : "shrink-0"} bg-[linear-gradient(180deg,#f3f5ff, white_50%)] p-5 sm:p-8 sm:pb-3`}>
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
                            <button aria-label="Search in AI chat" type="submit" disabled={!query.trim()}
                                className="grid h-10 w-11 shrink-0 cursor-pointer place-items-center rounded-xl bg-indigo-600 text-white transition-colors hover:bg-indigo-700 disabled:cursor-default disabled:bg-slate-800 sm:h-11 sm:w-14">
                                <LuArrowRight size={20} />
                            </button>
                        </form>

                        {questions.length > 0 && (
                            <h2 className="mb-3 mt-4 text-[13px] font-semibold text-slate-600">
                                Suggested questions
                            </h2>
                        )}
                        <div className="flex flex-wrap gap-2">
                            {questions.map(question => (
                                <button key={question} type="button"
                                    onClick={() => {
                                        setQuery(question);
                                        handleSearch(question);
                                        input.current.focus();
                                    }}
                                    style={query === question ? { borderColor: "violet", color: "blue" } : undefined}
                                    className="flex max-w-full cursor-pointer items-center gap-2 rounded-full 
                                    border border-solid border-slate-200 bg-slate-50 px-4 py-2 text-left text-[13px] 
                                    font-medium text-slate-700 transition-colors hover:border-indigo-300
                                    hover:bg-indigo-50 hover:text-indigo-700"
                                >
                                    <span className="min-w-0 wrap-anywhere">{question}</span>
                                    <LuArrowUpRight size={14} className="shrink-0 text-slate-500" aria-hidden="true" />
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* ==================== [Search Result] =================== */}
                    {/* ======================================================== */}
                    <div className={`overflow-y-auto overscroll-contain ${smallWindow ? "" : "not-empty:min-h-24"} px-5 sm:px-8 mb-6 bg-[linear-gradient(180deg,#f3f5ff, white_50%)]`}>
                        {
                            (searchResult.length > 0 || searchResultSummery) && <Motion.div
                                initial={{ opacity: 0, y: -10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.3, ease: "easeOut" }}
                            >
                                {/* Summery */}
                                <div className="my-4">
                                    <div>
                                        <BsStars className="inline text-gray-400" size={15} />
                                        <p className="font-semibold text-gray-400 inline">Summery</p>
                                    </div>
                                    <p className="text-[15px] text-black bg-slate-100 rounded py-2 px-2 mt-1">
                                        {searchResultSummery}
                                    </p>
                                </div>

                                <div className="w-full pb-4">
                                    <p className="text-xs text-gray-400 ">
                                        AI can make mistakes, so double-check responses.
                                    </p>
                                    <div className="flex items-center gap-2 mt-3">
                                        <button
                                            onClick={handleNewSearch}
                                            className="font-bold border border-blue-300 hover:border-blue-500
                                            text-blue-400 hover:text-blue-500 cursor-pointer bg-blue-50 px-2 py-1 rounded-full text-xs"
                                        >
                                            <HiOutlineArrowUturnLeft className="inline -mt-1 mr-1" size={15} />
                                            New Search
                                        </button>
                                        <button
                                            onClick={() => {
                                                setOpen(false)
                                                onConversionClick(query);
                                            }}
                                            className="font-bold border border-blue-500 text-blue-500
                                            cursor-pointer bg-blue-50 px-2 py-1 rounded-full text-xs"
                                        >
                                            <BsChatLeft className="inline mr-1" size={13} />
                                            Conversation
                                        </button>
                                    </div>
                                </div>

                                {searchResult?.map((s, i) => {
                                    const isLast = searchResult.length === (i + 1);

                                    return (
                                        <div key={s.id}
                                            className={`py-3 px-4 hover:bg-gray-100 group
                                        cursor-pointer ${!isLast && 'border-b'} border-gray-200`}
                                            onClick={() => window.open(s.url, "_blank", "noopener,noreferrer")}
                                        >
                                            <div className="w-full flex justify-between items-center">
                                                <h1 className="text-semibold text-blue-500 font-semibold hover:underline">
                                                    {s.title}
                                                </h1>
                                                <GoArrowUpRight size={20} className="text-gray-500" />
                                            </div>

                                            <p className="text-gray-400 text-[13px] my-0.5">{s.url}</p>

                                            <div className="text-[13px] text-gray-600 text-wrap pl-4 py-1 border-l border-gray-300 mt-2">
                                                {s.content?.split(" ").slice(1, 30).join(" ")}...
                                            </div>
                                        </div>
                                    )
                                })}
                            </Motion.div>
                        }

                        {searchLoading && (
                            <p className="w-full text-center text-gray-400">Searching...</p>
                        )}
                    </div>

                    <footer className={`${smallWindow ? "" : "mt-auto"} flex shrink-0 items-center justify-center gap-4 border-t border-solid border-slate-200 bg-slate-50/70 px-5 py-4 text-xs text-slate-500 sm:justify-between sm:px-8`}>
                        <div className="hidden items-center gap-5 sm:flex [&_kbd]:mr-1.5 [&_kbd]:rounded-md [&_kbd]:border [&_kbd]:border-solid [&_kbd]:border-slate-200 [&_kbd]:bg-white [&_kbd]:px-1.5 [&_kbd]:py-1 [&_kbd]:text-[11px]">
                            <span><kbd>Ctrl K</kbd>Toggle</span>
                            <span><kbd>Esc</kbd>Close</span>
                        </div>
                        <span>Powered by
                            <a href="https://www.wearetechinnovator.com/" target="_blank"
                                rel="noopener noreferrer"
                                className="font-semibold text-slate-700 hover:text-indigo-600"
                            >
                                Techinnovator
                            </a>
                        </span>
                    </footer>
                </div>
            </dialog>
        </>
    );
}
