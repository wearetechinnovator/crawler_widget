import React from "react";
import aiLogoSvg from '../assets/ai_logo.svg'



export function VoiceWave() {
    const leftBars = [3, 6, 11, 7, 15, 9, 5, 12, 21, 14, 6, 10];
    const rightBars = [...leftBars].reverse();

    return (
        <div className="flex flex-col items-center justify-center gap-1 py-2">

            {/* Voice Wave */}
            <div className="flex items-center justify-center gap-1">
                {/* Left Wave */}
                <div className="flex items-center gap-1">
                    {leftBars.map((height, index) => (
                        <span
                            key={index}
                            className="voice-bar"
                            style={{
                                height: `${height}px`,
                                animationDelay: `${index * 0.08}s`,
                            }}
                        />
                    ))}
                </div>

                {/* Microphone */}
                <div className="relative mx-3">
                    {/* Glow */}
                    <div className="absolute inset-0 animate-ping rounded-full bg-blue-500/20" />

                    <button
                        className="
                        relative z-10
                        flex h-8 w-8 items-center justify-center
                        rounded-full
                        border border-blue-500
                        bg-white
                        text-blue-600
                        shadow-lg
                        transition
                        hover:scale-105
                        "
                    >
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            viewBox="0 0 24 24"
                            fill="currentColor"
                            className="h-5 w-5"
                        >
                            <path d="M12 14a3 3 0 003-3V5a3 3 0 00-6 0v6a3 3 0 003 3z" />
                            <path d="M17 11a1 1 0 10-2 0 3 3 0 01-6 0 1 1 0 10-2 0 5 5 0 004 4.9V19H8a1 1 0 100 2h8a1 1 0 100-2h-3v-3.1A5 5 0 0017 11z" />
                        </svg>
                    </button>
                </div>

                {/* Right Wave */}
                <div className="flex items-center gap-1">
                    {rightBars.map((height, index) => (
                        <span
                            key={index}
                            className="voice-bar"
                            style={{
                                height: `${height}px`,
                                animationDelay: `${index * 0.08}s`,
                            }}
                        />
                    ))}
                </div>
            </div>

            {/* Status */}
            <div className="text-center text-xs">
                {/* <p className="font-semibold text-gray-700 text-sm">
                    Tap to speak
                </p> */}

                <p className="mt-1 flex items-center justify-center gap-2 text-blue-600">
                    <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-blue-600" />
                    Listening...
                </p>
            </div>
        </div>
    );
}

export function AiSpeakWave() {
    const leftBars = [3, 6, 11, 7, 15, 9, 5, 12, 21, 14, 6, 10];
    const rightBars = [...leftBars].reverse();

    return (
        <div className="flex flex-col items-center justify-center gap-1 py-2">

            {/* Voice Wave */}
            <div className="flex items-center justify-center gap-1">
                {/* Left Wave */}
                <div className="flex items-center gap-1">
                    {leftBars.map((height, index) => (
                        <span
                            key={index}
                            className="voice-bar"
                            style={{
                                height: `${height}px`,
                                animationDelay: `${index * 0.08}s`,
                            }}
                        />
                    ))}
                </div>

                <div className="relative mx-3">
                    {/* Glow */}
                    <div className="absolute inset-0 animate-ping rounded-full bg-blue-500/20" />
                    <img src={aiLogoSvg} className="h-12" />
                </div>

                {/* Right Wave */}
                <div className="flex items-center gap-1">
                    {rightBars.map((height, index) => (
                        <span
                            key={index}
                            className="voice-bar"
                            style={{
                                height: `${height}px`,
                                animationDelay: `${index * 0.08}s`,
                            }}
                        />
                    ))}
                </div>
            </div>

            {/* Status */}
            <div className="text-center text-xs">
                <p className="mt-1 flex items-center justify-center gap-2 text-blue-600">
                    <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-blue-600" />
                    Speaking...
                </p>
            </div>
        </div>
    );
}