import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame, interpolate, useVideoConfig } from "remotion";

export const EyeCatch: React.FC = () => {
    const frame = useCurrentFrame();

    // フェードイン・アウトのみ（飛び出す演出なし）
    // 0-10f: Fade In
    // 65-75f: Fade Out
    const opacity = interpolate(
        frame,
        [0, 10, 65, 75],
        [0, 1, 1, 0]
    );

    return (
        <AbsoluteFill style={{ backgroundColor: "black", zIndex: 10000 }}>
            {/* SE */}
            <Audio src={staticFile("se/eyecatch.mp3")} />

            {/* アイキャッチ画像（フルスクリーン表示） */}
            <div style={{ width: '100%', height: '100%', overflow: 'hidden' }}>
                <img
                    src={staticFile("backgrounds/eyecatch.jpg")}
                    style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                        opacity: opacity,
                    }}
                />
            </div>

            {/* テキストオーバーレイ（静的に表示・下部に配置） */}
        </AbsoluteFill>
    );
};
