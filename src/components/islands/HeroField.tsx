import MagnetLines from "../lib/MagnetLines";

// Every line turns toward whatever is asking for attention: the visitor's
// cursor, or a stray thought once the game is running.
export default function HeroField() {
  return (
    <MagnetLines
      mode="attract"
      spacing={46}
      lineHeight={20}
      lineWidth={2}
      lineColor="#6b6052"
      accentColor="#f59a2f"
      radius={230}
      fade={0.35}
      stretch={0.5}
      baseAngle={-18}
      clickPulse={false}
      maxDevicePixelRatio={1.5}
    />
  );
}
