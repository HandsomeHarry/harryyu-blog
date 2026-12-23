import { useEffect, useRef, useState } from "react";
import PixelTransition from "../lib/PixelTransition";

const STARE = 1600;

/** The Daydream mechanic: keep looking at the torch and it turns into a potion. */
export default function Daydream({ torch, potion }: { torch: string; potion: string }) {
  const [staring, setStaring] = useState(false);
  const [changed, setChanged] = useState(false);
  const timer = useRef(0);

  const look = () => {
    if (changed || timer.current) return;
    setStaring(true);
    timer.current = window.setTimeout(() => {
      timer.current = 0;
      setChanged(true);
      setStaring(false);
    }, STARE);
  };
  const lookAway = () => {
    clearTimeout(timer.current);
    timer.current = 0;
    setStaring(false);
  };
  useEffect(() => () => clearTimeout(timer.current), []);

  return (
    <div className="tryit">
      <div
        className={`daydream${staring ? " is-staring" : ""}`}
        onPointerEnter={(e) => e.pointerType !== "touch" && look()}
        onPointerLeave={(e) => e.pointerType !== "touch" && lookAway()}
        onClick={look}
      >
        <PixelTransition
          active={changed}
          firstContent={<img src={torch} alt="A burning torch on a brick wall." />}
          secondContent={<img src={potion} alt="The torch has become a green potion in a cloud of smoke." />}
          gridSize={22}
          pixelColor="#3ee24a"
          mosaic={0.5}
          pattern="ripple"
          pixelAnimation="grow"
          animationStepDuration={0.55}
          aspectRatio="1 / 1"
        />
      </div>
      <div className="tryit-text">
        <h3>Daydream</h3>
        <p role="status">{changed ? "It’s a potion now. In the boss fight, potions quiet the pull for a while." : "Keep looking at the torch."}</p>
        <button type="button" className="btn" onClick={changed ? () => setChanged(false) : look}>
          {changed ? "Snap out of it" : "Stare at it"}
        </button>
      </div>
    </div>
  );
}
