import { useCallback, useEffect, useState } from "react";
import { io } from "socket.io-client";

export default function useLiveChat(chatId, setChats) {
    const key = "support:" + chatId;
    const [token, setToken] = useState(() => sessionStorage.getItem(key));
    const [status, setStatus] = useState("connecting");
    const [leaving, setLeaving] = useState(false);
    const [error, setError] = useState("");

    function start(handoff) {
        sessionStorage.setItem(key, handoff.token);
        setStatus("connecting");
        setToken(handoff.token);
    }

    const receive = useCallback(message => {
        setChats(prev => prev.some(c => c.id === message._id) ? prev : [...prev, {
            id: message._id, type: message.role, chat: message.content, createdAt: message.createdAt
        }]);
    }, [setChats]);

    const end = useCallback(next => {
        if (!sessionStorage.getItem(key)) return;
        sessionStorage.removeItem(key);
        setToken(null);
        setError("");
        const reason = next === "cancelled" ? "You left the queue." : "Live chat ended.";
        setChats(prev => [...prev, { type: "notice", chat: reason + " You\u2019re back with the AI assistant." }]);
    }, [key, setChats]);

    useEffect(() => {
        if (!token) return;
        const socket = io(import.meta.env.VITE_API_URL, { auth: { role: "visitor", token } });
        let disposed = false;
        let timer;
        let latestStatus;

        function update(next) {
            if (disposed) return;
            if (next === "resolve" || next === "cancelled") {
                end(next);
            } else {
                setStatus(next);
            }
        }
        
        function subscribe() {
            latestStatus = null;
            socket.timeout(8000).emit("visitor:join_chat", (err, snapshot) => {
                if (disposed || !socket.connected) return;
                if ([401, 404].includes(snapshot?.error)) return update("resolve");
                if (err || snapshot?.error) {
                    timer = setTimeout(subscribe, 3000);
                    return;
                }
                snapshot.messages.forEach(receive);
                update(latestStatus || snapshot.status);
            });
        }
        socket.on("connect", subscribe);
        socket.on("connect_error", err => {
            if ([401, 404].includes(err.data?.status)) return update("resolve");
            if (!socket.active) timer = setTimeout(() => socket.connect(), 3000);
        });
        socket.on("disconnect", () => {
            clearTimeout(timer);
            setStatus("connecting");
        });
        socket.on("chat:message", receive);
        socket.on("chat:status", next => {
            latestStatus = next;
            update(next);
        });
        return () => {
            disposed = true;
            clearTimeout(timer);
            socket.removeAllListeners();
            socket.disconnect();
        };
    }, [end, token, receive]);

    async function send(query) {
        const response = await fetch(import.meta.env.VITE_API_URL + "/api/v1/agent/chat", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ visitorToken: token, query }),
            signal: AbortSignal.timeout(15000)
        });
        const result = await response.json();
        if (!response.ok) throw new Error(result.err || "Could not send message.");
        receive(result.data);
    }

    async function leave() {
        setLeaving(true);
        setError("");
        try {
            const response = await fetch(import.meta.env.VITE_API_URL + "/api/v1/agent/leave-queue", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ visitorToken: token }),
                signal: AbortSignal.timeout(15000)
            });
            const result = await response.json();
            if (!response.ok) throw new Error(result.err || "Unable to leave the queue.");
            end(result.status);
        } catch (err) {
            setError(err.message);
        } finally {
            setLeaving(false);
        }
    }

    const label = status === "pending" ? "Waiting for an agent" :
        status === "ongoing" ? "Live support" : "Connecting to support…";
    return { pending: !!token && status === "pending", leave, leaving, active: !!token, waiting: !!token && status !== "ongoing", start, send, label, error, setError };
}
