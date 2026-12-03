import type { CSSProperties } from "react";
import Image from "next/image";
import { days, person } from "@/data/itinerary";
import { googleLink, mapsLink } from "@/components/geo";
import Nav from "./Nav";
import Crawl from "./Crawl";
import { LINES } from "./lines";
import s from "./theme.module.css";

// Theme copy, keyed by event id. Venues, times and addresses still come from data.
const SERVICE: Record<string, string> = {
  "fri-dinner": "Express service to dinner. Doors close at 8:30.",
  "fri-crawl": "Local service, making all stops in the West Village.",
  "sat-crawl": "Local service, making all stops in the East Village.",
};

function Bullet({ id, size = "md" }: { id: string; size?: "sm" | "md" | "lg" }) {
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

export default function Subway() {
  return (
    <div className={s.root}>
      <header className={s.sign}>
        <div className={s.signInner}>
          <div>
            <h1 className={s.signTitle}>Birthday Line</h1>
            <p className={s.signSub}>Downtown and the Village</p>
          </div>
          <div className={s.signBullets}>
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
              <Image
                src="/hero/bubble.jpg"
                alt="Anusha on a couch in a GO BEERS t-shirt, blowing a bubblegum bubble and rolling her eyes"
                fill
                priority
                sizes="(max-width: 640px) 92vw, 560px"
                style={{ objectFit: "cover", objectPosition: "50% 42%" }}
              />
            </div>
            <figcaption className={s.posterBand}>
              <p className={s.posterKicker}>Now boarding</p>
              <h2 id="poster-h" className={s.posterHead}>
                {person.name}, one year older
              </h2>
              <p className={s.posterSub}>Two nights only. Leave the MetroCard at home, we are walking.</p>
            </figcaption>
          </figure>

          <div className={s.notice}>
            <p className={s.noticeHead}>Weekend service</p>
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
            <p className={s.announce}>
              This is a birthday-bound train. The next stops are Friday and Saturday. Please stand clear of the
              closing doors, the reservation is at 8:30.
            </p>
          </div>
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
                    {d.date}, {d.hood}
                  </p>
                </div>
              </div>
              <p className={s.daySummary}>{d.summary}.</p>

              <ol className={s.timeline}>
                {d.events.map((ev, ei) => (
                  <li key={ev.id} className={s.event} data-last={ei === d.events.length - 1 || undefined}>
                    <span className={s.eventDot} aria-hidden />
                    <p className={s.eventTime}>{ev.time}</p>
                    <h3 className={s.eventTitle}>{ev.title}</h3>
                    <p className={s.service}>{SERVICE[ev.id]}</p>

                    {ev.kind === "dinner" && ev.venue && (
                      <div className={s.platform}>
                        <p className={s.platformHead}>{ev.venue.name}</p>
                        <p className={s.platformAddr}>
                          {ev.venue.address}, {ev.venue.cross}
                        </p>
                        <p className={s.body}>{ev.venue.note}</p>
                        <p className={s.body}>{ev.blurb}</p>
                        <p className={s.exits}>
                          <a href={mapsLink(ev.venue.name, ev.venue.address)} target="_blank" rel="noreferrer">
                            Apple Maps
                          </a>
                          <a href={googleLink(ev.venue.name, ev.venue.address)} target="_blank" rel="noreferrer">
                            Google Maps
                          </a>
                        </p>
                      </div>
                    )}

                    {ev.kind === "crawl" && (
                      <>
                        <p className={s.body}>{ev.blurb}</p>
                        <Crawl event={ev} color={line.color} />
                      </>
                    )}
                  </li>
                ))}
              </ol>
            </section>
          );
        })}
      </main>

      <footer className={s.foot}>
        <div className={s.footSign}>
          <p className={s.footHead}>Last stop</p>
          <p>This train is going out of service. Everybody off. Happy birthday.</p>
        </div>
        <p className={s.credit}>Map data &copy; OpenStreetMap contributors. Not affiliated with any actual transit authority.</p>
      </footer>
    </div>
  );
}
