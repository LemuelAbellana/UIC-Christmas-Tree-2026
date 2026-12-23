"use client";

import { useId, useRef, useState, useTransition } from "react";
import { startJingle, stopJingle } from "@/components/shared/Jingle";
import { AUDIENCES, type Audience } from "@/lib/audience";
import { countChars, NAME_MAX } from "@/lib/submission";
import { hangOrnament } from "@/lib/tree/actions";
import { MESSAGE_LIMITS } from "@/lib/tree/limits";

const RULES = [
  "Be kind.",
  "No full names of others without permission.",
  "No bad words.",
];

export function HangForm({
  ornamentsLeft,
  onHung,
  onFailed,
}: {
  ornamentsLeft: number;
  onHung: (id: number, audience: Audience) => void;
  onFailed: () => void;
}) {
  const [audience, setAudience] = useState<Audience>("mentor");
  const [body, setBody] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [showRules, setShowRules] = useState(false);
  const [sending, startSending] = useTransition();
  const busy = useRef(false); // "sending" updates too late to stop a fast double tap
  const id = useId();

  const length = countChars(body.trim());
  const left = MESSAGE_LIMITS.max - length;
  const ready = length >= MESSAGE_LIMITS.min && left >= 0;

  function send(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy.current || !ready) return;
    busy.current = true;
    startJingle("hang");
    const form = new FormData(event.currentTarget);
    setError("");
    startSending(async () => {
      try {
        const result = await hangOrnament(form);
        if (!result.ok) {
          stopJingle();
          setError(result.error);
          return onFailed();
        }
        setBody("");
        onHung(result.id, audience);
      } catch {
        stopJingle();
        setError(
          "The connection dropped, so your message may or may not be up. Look in All Messages before you send it again.",
        );
        onFailed();
      } finally {
        busy.current = false;
      }
    });
  }

  return (
    <form onSubmit={send} className="space-y-4">
      <div className="px-10 text-center">
        <h2 className="text-crimson font-display text-[1.6rem] sm:text-3xl">
          Hang an ornament
        </h2>
        <p className="text-muted mt-1">
          {ornamentsLeft === 0
            ? "Both your ornaments are up"
            : ornamentsLeft === 1
              ? "1 ornament left"
              : `You can hang ${ornamentsLeft} ornaments`}
        </p>
      </div>

      <fieldset>
        <legend className="mb-2 font-semibold">Who is it for?</legend>
        <div className="grid grid-cols-4 gap-1.5 sm:gap-2">
          {AUDIENCES.map((a) => (
            <label
              key={a.id}
              className="border-line has-checked:border-crimson has-checked:bg-blush has-focus-visible:outline-crimson flex min-h-14 cursor-pointer flex-col items-center justify-center rounded-full border-2 text-sm font-semibold has-focus-visible:outline-3 has-focus-visible:outline-offset-2 sm:min-h-11 sm:flex-row sm:gap-1.5"
            >
              <input
                type="radio"
                name="audience"
                value={a.id}
                checked={audience === a.id}
                onChange={() => setAudience(a.id)}
                className="sr-only"
              />
              <span className="flex items-center gap-1.5">
                <span
                  aria-hidden
                  className="border-muted size-3 rounded-full border"
                  style={{ background: a.color }}
                />
                <span aria-hidden>{a.emoji}</span>
              </span>
              {a.label}
            </label>
          ))}
        </div>
      </fieldset>

      <div>
        <label htmlFor={`${id}-body`} className="mb-2 block font-semibold">
          Your message
        </label>
        <textarea
          id={`${id}-body`}
          name="body"
          rows={4}
          value={body}
          onChange={(event) => {
            setBody(event.target.value);
            setError("");
          }}
          aria-describedby={`${id}-left`}
          className="field block resize-none"
        />
      </div>

      <div>
        <label htmlFor={`${id}-name`} className="mb-2 block font-semibold">
          Your name (optional)
        </label>
        <input
          id={`${id}-name`}
          name="name"
          autoComplete="given-name"
          maxLength={NAME_MAX}
          value={name}
          onChange={(event) => {
            setName(event.target.value);
            setError("");
          }}
          className="field"
        />
      </div>

      <p role="alert" className="text-crimson font-medium empty:hidden">
        {error}
      </p>

      <div className="flex items-center gap-3">
        <button
          type="button"
          className="btn btn-outline mr-auto max-sm:px-4"
          aria-expanded={showRules}
          aria-controls={`${id}-rules`}
          onClick={() => setShowRules(!showRules)}
        >
          Rules
        </button>
        <span
          id={`${id}-left`}
          className={left < 0 ? "text-crimson font-semibold" : "text-muted"}
        >
          {left}
          <span className="sr-only">
            {" "}
            characters left, write at least {MESSAGE_LIMITS.min}
          </span>
        </span>
        <button className="btn btn-primary" disabled={!ready || sending}>
          {sending ? "Hanging…" : "Hang it"}
        </button>
      </div>

      <ul
        id={`${id}-rules`}
        hidden={!showRules}
        className="bg-blush rounded-field list-disc py-3 pr-4 pl-9"
      >
        {RULES.map((rule) => (
          <li key={rule}>{rule}</li>
        ))}
      </ul>
    </form>
  );
}
