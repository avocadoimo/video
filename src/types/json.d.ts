declare module "*.json" {
  const value: any;
  export default value;
}

declare module "*/mouth-timing.json" {
  interface MouthTimingData {
    duration: number;
    frames: boolean[];
    volume: number[];
  }

  const value: Record<string, MouthTimingData>;
  export default value;
}

declare module "*/mora-timing.json" {
  interface MoraTiming {
    text: string;
    vowel: string;
    start: number;
    duration: number;
  }

  interface MoraData {
    id: number;
    text: string;
    displayText: string;
    totalDuration: number;
    moras: MoraTiming[];
  }

  const value: Record<string, MoraData>;
  export default value;
}
