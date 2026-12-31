import React from "react";
import { Trophy, ShieldOff, Scale, RotateCcw, ArrowRight } from "lucide-react";
export const clock = (s: number) =>
  String(Math.floor(s / 60)).padStart(2, "0") +
  ":" +
  String(s % 60).padStart(2, "0");
export function Result({
  status,
  seconds,
  log,
  retry,
  back,
  next = null,
  review = null,
}: any) {
  const won = status == "won",
    draw = status == "draw",
    Icon = won ? Trophy : draw ? Scale : ShieldOff;
  return (
    <div className={"veil result " + status}>
      <section role="dialog" aria-modal="true" aria-label="Round result">
        <div className="seal">
          <Icon />
        </div>
        <small>
          Final time · <time>{clock(seconds)}</time>
        </small>
        <h2>{won ? "Victory!" : draw ? "Draw" : "Game over"}</h2>
        <b>
          {won
            ? "Mission complete"
            : draw
              ? "Evenly matched"
              : "You lost this round"}
        </b>
        <p>{log}</p>
        <div className="tools">
          {won && next && (
            <button className="primary" onClick={next}>
              Next level <ArrowRight />
            </button>
          )}
          <button className={won && next ? "" : "primary"} onClick={retry}>
            <RotateCcw />
            {won ? "Play again" : "Try again"}
          </button>
          {review && <button onClick={review}>Review board</button>}
          <a href={back} className="btn">
            Game library
          </a>
        </div>
      </section>
    </div>
  );
}
