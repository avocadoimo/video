
import React, { useMemo } from "react";
import { useCurrentFrame, useVideoConfig, spring, interpolate } from "remotion";
import { TelopStyles, TelopStyle } from "./TelopStyles";

const generateTextShadowFromStroke = (strokeDef: string | undefined): string => {
    if (!strokeDef || strokeDef === "none") return "";

    const layers = strokeDef.split(",").map((s) => s.trim());
    const shadows: string[] = [];

    layers.forEach((layer) => {
        const parts = layer.split(" ");
        if (parts.length < 2) return;

        const sizeStr = parts[0].replace("px", "");
        const color = parts.slice(1).join(" ");
        const size = parseFloat(sizeStr);

        if (isNaN(size)) return;

        for (let angle = 0; angle < 360; angle += 15) {
            const rad = (angle * Math.PI) / 180;
            const x = Math.cos(rad) * size;
            const y = Math.sin(rad) * size;
            shadows.push(`${x.toFixed(1)}px ${y.toFixed(1)}px 0 ${color}`);
        }
    });

    return shadows.join(", ");
};

export type AnimationType = "none" | "pop" | "slide" | "shake" | "float" | "fade";

interface UniversalTelopProps {
    text: string;
    styleId: keyof typeof TelopStyles;
    x?: number | string;
    y?: number | string;
    fontSize?: number;
    rotation?: number;
    scale?: number;
    animation?: AnimationType;
    delay?: number;
    customStyle?: React.CSSProperties;
}

export const UniversalTelop: React.FC<UniversalTelopProps> = ({
    text,
    styleId,
    x = "50%",
    y = "50%",
    fontSize = 80,
    rotation = 0,
    scale = 1,
    animation = "pop",
    delay = 0,
    customStyle = {},
}) => {
    const frame = useCurrentFrame();
    const { fps } = useVideoConfig();
    const styleDef = TelopStyles[styleId] || TelopStyles.standard_gold;

    const adjustedFrame = Math.max(0, frame - delay);

    if (adjustedFrame < 0) return null;

    let animTransform = "";
    let animOpacity = 1;

    if (animation === "pop") {
        const s = spring({
            frame: adjustedFrame,
            fps,
            config: { damping: 10, stiffness: 100 },
        });
        animTransform = `scale(${s})`;
    } else if (animation === "slide") {
        const slideY = interpolate(adjustedFrame, [0, 10], [50, 0], { extrapolateRight: "clamp" });
        animOpacity = interpolate(adjustedFrame, [0, 10], [0, 1], { extrapolateRight: "clamp" });
        animTransform = `translateY(${slideY}px)`;
    } else if (animation === "shake") {
        const shakeX = Math.sin(adjustedFrame * 0.8) * 5;
        const shakeY = Math.cos(adjustedFrame * 0.5) * 3;
        animTransform = `translate(${shakeX}px, ${shakeY}px)`;
    } else if (animation === "float") {
        const floatY = Math.sin(adjustedFrame * 0.05) * 10;
        animTransform = `translateY(${floatY}px)`;
    } else if (animation === "fade") {
        animOpacity = interpolate(adjustedFrame, [0, 15], [0, 1], { extrapolateRight: "clamp" });
    }

    const outlineShadow = useMemo(() => {
        return generateTextShadowFromStroke(styleDef.stroke);
    }, [styleDef.stroke]);

    const finalTextShadow = [outlineShadow, styleDef.shadow].filter(Boolean).join(", ");
    const isGradient = styleDef.color?.includes("gradient");

    const containerStyle: React.CSSProperties = {
        position: "absolute",
        left: x,
        top: y,
        transform: `translate(-50%, -50%) rotate(${rotation}deg) scale(${scale}) ${animTransform}`,
        opacity: animOpacity,
        zIndex: 100,
        whiteSpace: "nowrap",
        ...customStyle,
    };

    const textBaseStyle: React.CSSProperties = {
        fontFamily: styleDef.fontFamily,
        fontSize,
        fontWeight: styleDef.fontWeight ?? 900,
        filter: styleDef.filter,
        letterSpacing: styleDef.letterSpacing ?? "0.02em",
    };

    // レイヤー描画モード: 背面spanで太いフチ、前面spanで細い白縁＋文字本体
    // フチと塗りを完全分離することで文字の潰れを防ぐ
    if ((styleDef as any).useLayeredStroke) {
        const backWidth = (styleDef as any).strokeBackWidth ?? 8;
        const backColor = (styleDef as any).strokeBackColor ?? "#000000";
        const frontShadow = [outlineShadow, styleDef.shadow].filter(Boolean).join(", ");
        return (
            <div style={{ ...containerStyle, position: "absolute" }}>
                {/* 背面: 太いフチのみ（paint-order: stroke fill で文字の外側に描画） */}
                <span
                    style={{
                        ...textBaseStyle,
                        position: "absolute",
                        top: 0,
                        left: 0,
                        color: "transparent",
                        WebkitTextStroke: `${backWidth}px ${backColor}`,
                        paintOrder: "stroke fill",
                    } as React.CSSProperties}
                    aria-hidden="true"
                >
                    {text}
                </span>
                {/* 前面: 細い白縁 + 文字の塗り（paint-orderで外側描画） */}
                <span
                    style={{
                        ...textBaseStyle,
                        color: styleDef.color,
                        WebkitTextStroke: styleDef.stroke
                            ? `${styleDef.stroke.replace(/,.*/, "")}`
                            : "0px transparent",
                        paintOrder: "stroke fill",
                        textShadow: frontShadow || undefined,
                    } as React.CSSProperties}
                >
                    {text}
                </span>
            </div>
        );
    }

    if (isGradient) {
        return (
            <div style={containerStyle}>
                <span
                    style={{
                        ...textBaseStyle,
                        position: "absolute",
                        top: 0,
                        left: 0,
                        zIndex: -1,
                        color: "transparent",
                        textShadow: finalTextShadow,
                    }}
                >
                    {text}
                </span>
                <span
                    style={{
                        ...textBaseStyle,
                        backgroundImage: styleDef.color,
                        WebkitBackgroundClip: "text",
                        WebkitTextFillColor: "transparent",
                        color: "transparent",
                    }}
                >
                    {text}
                </span>
            </div>
        );
    }

    return (
        <div style={containerStyle}>
            <span
                style={{
                    ...textBaseStyle,
                    color: styleDef.color,
                    textShadow: finalTextShadow,
                    background: styleDef.background,
                    padding: styleDef.background ? "0.1em 0.4em" : undefined,
                    borderRadius: styleDef.background ? "0.2em" : undefined,
                    border: (styleDef as any).border,
                    boxShadow: (styleDef as any).boxShadow,
                }}
            >
                {text}
            </span>
        </div>
    );
};
