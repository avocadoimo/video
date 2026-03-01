import React from "react";
import { AbsoluteFill, Sequence } from "remotion";
import { Character } from "../Character"; // Path adjusted as this file is in src/components/character/
import { CharacterId } from "../../config";

const ZUNDAMON_EMOTIONS = [
    "normal", "happy", "happy2", "happy3", "angry", "angry2",
    "sad", "sad2", "surprised", "surprised2", "confused", "confused2",
    "thinking", "thinking2", "shocked", "excited", "excited2",
    "serious", "serious2", "shy", "shy2", "lookup", "lookup2", "lookup3",
    "explain", "explain2", "pain", "love", "dizzy", "pleased",
    "relaxed", "smug", "whisper", "worried"
];

const METAN_EMOTIONS = [
    "normal", "happy", "bold_happy", "angry", "bold_angry", "slightly_angry",
    "sad", "surprised", "confused", "thinking", "shocked", "excited",
    "serious", "shy", "teasing", "whisper", "worried", "worried2",
    "bold_worried", "holding", "lookup", "lookup2"
];

const DURATION_PER_EMOTION = 90; // 3 seconds

export const CharacterCatalog: React.FC = () => {
    const maxEmotions = Math.max(ZUNDAMON_EMOTIONS.length, METAN_EMOTIONS.length);
    const totalDuration = maxEmotions * DURATION_PER_EMOTION;

    const items = Array.from({ length: maxEmotions }).map((_, i) => {
        const zundaEmotion = ZUNDAMON_EMOTIONS[i % ZUNDAMON_EMOTIONS.length];
        const metanEmotion = METAN_EMOTIONS[i % METAN_EMOTIONS.length];
        return { index: i, zundaEmotion, metanEmotion };
    });

    return (
        <AbsoluteFill style={{ backgroundColor: "#f0f0f0" }}>
            {/* Background Pattern */}
            <div style={{
                position: "absolute", inset: 0, opacity: 0.1,
                backgroundImage: "linear-gradient(45deg, #000 25%, transparent 25%, transparent 75%, #000 75%, #000), linear-gradient(45deg, #000 25%, transparent 25%, transparent 75%, #000 75%, #000)",
                backgroundSize: "40px 40px", backgroundPosition: "0 0, 20px 20px"
            }} />

            {/* Header */}
            <div style={{
                position: "absolute", top: 40, width: "100%", textAlign: "center",
                fontSize: 50, fontWeight: "bold", color: "#333", zIndex: 10
            }}>
                Character Emotion Catalog (Speaking)
            </div>

            {items.map((item) => (
                <Sequence
                    key={item.index}
                    from={item.index * DURATION_PER_EMOTION}
                    durationInFrames={DURATION_PER_EMOTION}
                >
                    {/* Zundamon Container (Left) */}
                    <div style={{ position: "absolute", left: 0, width: "50%", height: "100%", borderRight: "2px dashed #999" }}>
                        <div style={{ position: "absolute", top: 120, width: "100%", textAlign: "center" }}>
                            <span style={{ background: "#228B22", color: "white", padding: "8px 16px", borderRadius: 8, fontSize: 32, fontWeight: "bold" }}>
                                {item.zundaEmotion}
                            </span>
                        </div>
                        {/* Character is positioned absolutely bottom, use transform to adjust if needed, but default looks fine */}
                        <Character characterId="zundamon" isSpeaking={true} emotion={item.zundaEmotion} />
                    </div>

                    {/* Metan Container (Right) */}
                    <div style={{ position: "absolute", right: 0, width: "50%", height: "100%" }}>
                        <div style={{ position: "absolute", top: 120, width: "100%", textAlign: "center" }}>
                            <span style={{ background: "#FF1493", color: "white", padding: "8px 16px", borderRadius: 8, fontSize: 32, fontWeight: "bold" }}>
                                {item.metanEmotion}
                            </span>
                        </div>
                        <Character characterId="metan" isSpeaking={true} emotion={item.metanEmotion} />
                    </div>
                </Sequence>
            ))}
        </AbsoluteFill>
    );
};
