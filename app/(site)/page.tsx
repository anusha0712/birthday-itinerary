import type { CSSProperties } from "react";
import type { Event } from "@/data/itinerary";
import Image from "next/image";
import { days } from "@/data/itinerary";
import copy from "@/data/copy.json";
import { googleLink } from "@/components/geo";
import Nav from "./Nav";
import HeroMedia from "./HeroMedia";
import Crawl from "./Crawl";
import { LINES, routeColor } from "./mta";
import s from "./theme.module.css";


/** a row of real route bullets, e.g. A C E */
function Routes({ lines, size = "xs" }: { lines: string[]; size?: "xs" | "sm" }) {
  return (
    <span className={s.routes} role="img" aria-label={`${lines.join(", ")} ${lines.length > 1 ? "trains" : "train"}`}>
      {lines.map((r) => {
        const c = routeColor(r);
        return (
          <span key={r} className={s.bullet} data-size={size} style={{ background: c.bg, color: c.fg }} aria-hidden>
            {r}
          </span>
        );
      })}
    </span>
  );
}

function Bullet({ id, size = "md" }: { id: string; size?: "xs" | "sm" | "md" | "lg" }) {
  const l = LINES[id];
  return (
    <span
      className={s.bullet}
      data-size={size}
      style={{ background: l.color, color: l.ink }}
      aria-hidden
    >
      {l.letter}
    </span>
  );
}

function Notes({ notes }: { notes: NonNullable<Event["notes"]> }) {
  return (
    <div className={s.advisory}>
      <p className={s.advisoryHead}>
        <span className={s.advisoryNum} aria-hidden>
          <span>!</span>
        </span>
        {copy.advisoryHead}
      </p>
      <ol>
      {notes.map((n, ni) => (
        <li key={ni} className={s.advisoryRow}>
          <span className={s.advisoryNum} aria-hidden>
            <span>{ni + 1}</span>
          </span>
          <p>
            <b>{n.lead}.</b>
            {n.body && ` ${n.body}`}
          </p>
        </li>
      ))}
      </ol>
    </div>
  );
}

function GetThere({ rows, plain }: { rows: NonNullable<Event["getThere"]>; plain?: boolean }) {
  return (
    <ul className={s.getThere} data-plain={plain || undefined} aria-label="Getting there">
      {rows.map((g) => (
        <li key={g.from} className={s.getThereRow}>
          <span className={s.getThereFrom}>From {g.from}</span>
          <span className={s.getThereRide}>
            {g.lines.length > 0 && <Routes lines={g.lines} />}
            <span>{g.alight ? `${g.board} to ${g.alight}` : g.board}</span>
          </span>
          {g.or && (
            <span className={s.getThereRide}>
              <Routes lines={g.or.lines} />
              <span>
                {g.or.board} to {g.or.alight}
              </span>
            </span>
          )}
        </li>
      ))}
    </ul>
  );
}

export default function BirthdayLine() {
  const hero = copy.hero;
  return (
    <div className={s.root}>
      <header className={s.sign}>
        <div className={s.signInner}>
          <div>
            <h1 className={s.signTitle}>{copy.signTitle}</h1>
            <p className={s.signSub}>{copy.signSub}</p>
          </div>
          <div className={s.signBullets} role="img" aria-label={`Lines: ${days.map((d) => LINES[d.id]?.letter).join(", ")}`}>
            {days.map((d) => (
              <Bullet key={d.id} id={d.id} />
            ))}
          </div>
        </div>
      </header>

      <Nav />

      <main>
        <section className={s.wall} aria-labelledby="poster-h">
          <div className={s.mosaic} aria-hidden />
          <figure className={s.poster}>
            <div className={s.posterPhoto}>
              <HeroMedia photo={hero} priority sizes="(max-width: 640px) 92vw, 560px" />
            </div>
            <figcaption className={s.posterBand}>
              <p className={s.posterKicker}>{copy.posterKicker}</p>
              <h2 id="poster-h" className={s.posterHead}>
                {copy.posterHead}
              </h2>
            </figcaption>
          </figure>

          <div className={s.notice}>
            <p className={s.noticeHead}>{copy.noticeHead}</p>
            <ul>
              {days.map((d) => (
                <li key={d.id}>
                  <a href={`#${d.id}`} className={s.noticeRow}>
                    <Bullet id={d.id} size="sm" />
                    <span className={s.noticeText}>
                      <b>
                        {d.long}, {d.date}
                      </b>
                      <span>
                        From {d.events[0].time}. {d.hood}.
                      </span>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div className={s.mosaic} data-end aria-hidden />
        </section>

        {days.map((d) => {
          const line = LINES[d.id];
          return (
            <section
              key={d.id}
              id={d.id}
              className={s.day}
              style={{ "--line": line.color, "--line-ink": line.ink } as CSSProperties}
              aria-labelledby={`${d.id}-h`}
            >
              <div className={s.daySign}>
                <Bullet id={d.id} size="lg" />
                <div>
                  <h2 id={`${d.id}-h`} className={s.dayTitle}>
                    {d.long}
                  </h2>
                  <p className={s.daySub}>
                    {d.date} &middot; {d.hood}
                  </p>
                </div>
              </div>

              <ol className={s.timeline}>
                {d.events.map((ev, ei) => (
                  <li
                    key={ev.id}
                    className={s.event}
                    data-kind={ev.kind}
                    data-last={ei === d.events.length - 1 || undefined}
                  >
                    <span className={s.eventDot} aria-hidden />
                    <p className={s.eventTime}>{ev.time}</p>
                    <h3 className={s.eventTitle}>{ev.title}</h3>

                    {ev.photo && (
                      <figure className={s.snap}>
                        <div className={s.snapImg}>
                          {ev.photo.src ? (
                            <Image src={ev.photo.src} alt={ev.photo.alt} fill sizes="(max-width: 640px) 80vw, 560px" style={{ objectFit: "cover", objectPosition: "50% 20%" }} />
                          ) : (
                            <span className={s.snapEmpty}>Photo goes here</span>
                          )}
                        </div>
                        {ev.photo.caption && <figcaption className={s.snapCap}>{ev.photo.caption}</figcaption>}
                      </figure>
                    )}

                    {ev.kind === "dinner" && ev.venue && (
                      <div className={s.platform}>
                        <p className={s.platformHead}>{ev.venue.name}</p>
                        <p className={s.platformAddr}>{ev.venue.address}</p>
                        {ev.blurb && <p className={s.platformBody}>{ev.blurb}</p>}
                        <p className={s.exits}>
                          <a href={googleLink(ev.venue.name, ev.venue.address)} target="_blank" rel="noreferrer">
                            Maps
                          </a>
                          {ev.menu && (
                            <a href={ev.menu} target="_blank" rel="noreferrer">
                              Menu
                            </a>
                          )}
                        </p>
                        {ev.getThere && <GetThere rows={ev.getThere} />}
                      </div>
                    )}

                    {ev.kind === "crawl" && (
                      <>
                        {ev.blurb && <p className={s.body}>{ev.blurb}</p>}
                        {ev.cta && (
                          <p className={s.ctaRow}>
                            <a
                              className={s.cta}
                              href={ev.cta.href || undefined}
                              target={ev.cta.href ? "_blank" : undefined}
                              rel="noreferrer"
                              aria-disabled={!ev.cta.href || undefined}
                              aria-describedby={ev.cta.href ? undefined : `${ev.id}-cta-note`}
                            >
                              {ev.cta.label}
                            </a>
                            {!ev.cta.href && (
                              <span id={`${ev.id}-cta-note`} className={s.ctaNote}>
                                {copy.ctaPending}
                              </span>
                            )}
                          </p>
                        )}
                        {ev.getThere && <GetThere rows={ev.getThere} plain />}
                        {ev.notes && <Notes notes={ev.notes} />}
                        <Crawl event={ev} color={line.color} />
                      </>
                    )}

                    {ev.kind === "pause" && (
                      <>
                        {ev.notice && (
                          <div className={s.planned}>
                            <p className={s.plannedHead}>
                              <span className={s.plannedSign} aria-hidden />
                              {ev.notice.head}
                            </p>
                            <p className={s.plannedBody}>{ev.notice.body}</p>
                          </div>
                        )}
                      </>
                    )}

                    {ev.kind === "open" && ev.blurb && <p className={s.body}>{ev.blurb}</p>}

                    {ev.kind !== "crawl" && ev.notes && <Notes notes={ev.notes} />}
                  </li>
                ))}
              </ol>
            </section>
          );
        })}

        <section id="end" className={s.day} aria-labelledby="end-h">
          <div className={s.endSign}>
            <div className={s.endHead}>
              <span className={s.endBullets} role="img" aria-label={`Lines that ran this weekend: ${days.map((d) => LINES[d.id]?.letter).join(", ")}`}>
                {days.map((d) => (
                  <Bullet key={d.id} id={d.id} size="xs" />
                ))}
              </span>
              <div>
                <h2 id="end-h" className={s.footHead}>
                  {copy.footHead}
                </h2>
                <p className={s.daySub}>{copy.footThanks}</p>
              </div>
            </div>
            <p className={s.footBody}>{copy.footBody}</p>
          </div>
        </section>
      </main>

      <footer className={s.foot}>
        <p className={s.credit}>{copy.credit}</p>
      </footer>
    </div>
  );
}
