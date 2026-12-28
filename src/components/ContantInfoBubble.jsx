import { motion as Motion, useReducedMotion } from "motion/react";
import { FaWhatsapp } from "react-icons/fa6";
import { IoCall, IoMail } from "react-icons/io5";
import { LuArrowUpRight } from "react-icons/lu";

const channels = [
    {
        key: "phone",
        label: "Call us",
        Icon: IoCall,
        href: value => `tel:${value.replace(/[^\d+]/g, "")}`,
        accent: "bg-blue-50 text-blue-700",
        hover: "hover:border-blue-300 hover:bg-blue-50/50",
    },
    {
        key: "whatsapp",
        label: "WhatsApp",
        Icon: FaWhatsapp,
        href: value => `https://wa.me/${value.replace(/\D/g, "")}`,
        accent: "bg-emerald-50 text-emerald-700",
        hover: "hover:border-emerald-300 hover:bg-emerald-50/50",
    },
    {
        key: "email",
        label: "Email us",
        Icon: IoMail,
        href: value => `mailto:${value}`,
        accent: "bg-violet-50 text-violet-700",
        hover: "hover:border-violet-300 hover:bg-violet-50/50",
    },
];

export default function ContantInfoBubble({ contact }) {
    const reduceMotion = useReducedMotion();
    const available = channels
        .map(channel => ({ ...channel, value: String(contact?.[channel.key] || "").trim() }))
        .filter(channel => channel.value);

    if (!available.length) return null;

    return (
        <div className="mt-2 grid w-72 max-w-full gap-2" role="group" aria-label="Contact options">
            {available.map(({ key, label, Icon, href, accent, hover, value }, index) => (
                <Motion.a
                    key={key}
                    href={href(value)}
                    target={key === "whatsapp" ? "_blank" : undefined}
                    rel={key === "whatsapp" ? "noopener noreferrer" : undefined}
                    initial={reduceMotion ? false : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.28, delay: index * 0.08, ease: "easeOut" }}
                    className={`group flex min-w-0 items-center gap-2.5 rounded-3xl border border-slate-200
                        bg-white py-2 pr-3.5 pl-2 no-underline! shadow-xs transition-colors
                        focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${hover}`}
                >
                    <span className={`grid size-9 shrink-0 place-items-center rounded-full ${accent}`}>
                        <Icon size={key === "whatsapp" ? 21 : 17} aria-hidden="true" />
                    </span>
                    <span className="min-w-0 flex-1">
                        <span className="block text-[11px] leading-4 font-medium text-slate-600">{label}</span>
                        <span className="block text-[13px] leading-5 font-semibold text-slate-900 wrap-anywhere">
                            {value}
                        </span>
                    </span>
                    <LuArrowUpRight size={16}
                        aria-hidden="true"
                        className="shrink-0 text-slate-400 group-hover:text-slate-700"
                    />
                </Motion.a>
            ))}
        </div>
    );
}
