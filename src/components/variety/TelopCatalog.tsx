
import React from "react";
import { AbsoluteFill, Sequence, useVideoConfig } from "remotion";
import { TelopStyles } from "./TelopStyles";
import { UniversalTelop } from "./UniversalTelop";

export const TelopCatalog: React.FC = () => {
    const { fps } = useVideoConfig();
    const styles = Object.keys(TelopStyles) as (keyof typeof TelopStyles)[];
    const durationPerItem = fps * 2; // 2 seconds per item

    return (
        <AbsoluteFill style={{ backgroundColor: "#333" }}>
            {styles.map((styleId, index) => {
                const startFrame = index * durationPerItem;
                return (
                    <Sequence
                        key={styleId}
                        from={startFrame}
                        durationInFrames={durationPerItem}
                    >
                        <AbsoluteFill
                            style={{
                                justifyContent: "center",
                                alignItems: "center",
                            }}
                        >
                            <div
                                style={{
                                    position: "absolute",
                                    top: 50,
                                    left: 50,
                                    color: "#AAA",
                                    fontSize: 24,
                                    fontFamily: "sans-serif",
                                }}
                            >
                                Style ID: {styleId}
                            </div>
                            <UniversalTelop
                                text="バラエティ番組風"
                                styleId={styleId}
                                x="50%"
                                y="50%"
                                fontSize={100}
                                animation="pop"
                            />
                            <UniversalTelop
                                text="テロップサンプル"
                                styleId={styleId}
                                x="50%"
                                y="65%"
                                fontSize={60}
                                animation="slide"
                                delay={10}
                            />
                        </AbsoluteFill>
                    </Sequence>
                );
            })}
        </AbsoluteFill>
    );
};
