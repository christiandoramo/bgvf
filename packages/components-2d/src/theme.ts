export const TACTICAL_PALETTE = {
  voidNight: "#101018",
  stageShadow: "#191927",
  slateGrid: "#2C2C3E",
  amberSignal: "#F0C75E",
  bonePaper: "#ECECF4",
  mutedAsh: "#9A9AB2",
  alertCrimson: "#D94854",
  gardenMoss: "#5EA880",
  ps1WoodDark: "#2A1F24",
} as const;

export function accentColorForTone(tone: "amber" | "crimson" | "moss" = "amber"): string {
  switch (tone) {
    case "crimson":
      return TACTICAL_PALETTE.alertCrimson;
    case "moss":
      return TACTICAL_PALETTE.gardenMoss;
    default:
      return TACTICAL_PALETTE.amberSignal;
  }
}

