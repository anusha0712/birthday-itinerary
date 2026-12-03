import Image from "next/image";
import { days, person } from "@/data/itinerary";
import { googleLink, mapsLink } from "@/components/geo";
import Nav from "./Nav";
import Crawl from "./Crawl";
import s from "./theme.module.css";

const TAB: Record<string, string> = {
  "fri-dinner": "Fri dinner",
  "fri-crawl": "Fri drinks",
  "sat-crawl": "Sat crawl",
};

const MENU: Record<string, string> = {
  fri: "Dinner, then drinks",
  sat: "The crawl",
};

export default function Matchbook() {
  const allEvents = days.flatMap((d) => d.events.map((e) => ({ d, e })));

  return (
    <div className={s.root}>
      <header className={s.top}>
        <p className={s.topLine}>
          <span>A souvenir of</span>
          <span>Downtown NYC</span>
        </p>
        <h1 className={s.title}>
          <span className={s.titleName}>{person.name}&rsquo;s</span>
          <span className={s.titleWord}>Birthday</span>
        </h1>
        <p className={s.dates}>
          Fri Dec 4 <span aria-hidden>&amp;</span> Sat Dec 5
        </p>
      </header>

      <Nav />

      <main className={s.main}>
        <section className={s.hero} aria-label="Photo booth strip">
          <div className={s.strip}>
            <span className={s.tape} aria-hidden />
            <div className={s.frame}>
              <Image
                src="/hero/bubble.jpg"
                alt="Anusha blowing a bubblegum bubble and rolling her eyes"
                width={835}
                height={1117}
                sizes="220px"
                priority
              />
            </div>
            <div className={s.frame}>
              <Image
                src="/hero/pinch.jpg"
                alt="Anusha pinching the bridge of her nose, eyes closed"
                width={1155}
                height={1535}
                sizes="220px"
                priority
              />
            </div>
            <p className={s.stripStamp}>
              <span>Booth 4</span>
              <span>12.04.26</span>
            </p>
          </div>
          <p className={s.stripNote}>
            Top: told about the plan.
            <br />
            Bottom: told it starts at 8:30.
          </p>
        </section>

        <p className={s.intro}>
          Two nights, one dinner, eight bars if we are being optimistic. Keep this open on your phone and you will
          never have to ask the group chat where we are.
        </p>

        <div className={s.menu}>
          <p className={s.menuHead}>On the menu</p>
          <ul>
            {days.map((d) => (
              <li key={d.id}>
                <a href={`#${d.id}`}>
                  <span className={s.menuDay}>{d.long}</span>
                  <span className={s.menuWhat}>{MENU[d.id]}</span>
                  <span className={s.menuTime}>{d.events[0].time}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>

        {days.map((d) => (
          <section key={d.id} id={d.id} className={s.day} aria-labelledby={`${d.id}-h`}>
            <p className={s.dayMeta}>
              <span>{d.date}</span>
              <span>{d.hood}</span>
            </p>
            <h2 id={`${d.id}-h`} className={s.dayName}>
              {d.long}
            </h2>
            <p className={s.daySum}>{d.summary}.</p>

            {d.events.map((ev) => (
              <article key={ev.id} className={s.event}>
                {ev.kind === "dinner" && ev.venue && (
                  <>
                    <div className={s.book}>
                      <div className={s.bookCover}>
                        <p className={s.bookTop}>Dinner for the birthday party</p>
                        <h3 className={s.bookName}>{ev.venue.name}</h3>
                        <p className={s.bookAddr}>
                          {ev.venue.address}
                          <br />
                          {ev.venue.cross}
                        </p>
                        <p className={s.stamp}>
                          <span>{ev.time}</span>
                          <span>table booked</span>
                        </p>
                      </div>
                      <p className={s.bookWarn}>Close cover before striking</p>
                      <div className={s.striker} aria-hidden />
                    </div>
                    <p className={s.body}>
                      {ev.venue.note} {ev.blurb}
                    </p>
                    <p className={s.links}>
                      <a href={mapsLink(ev.venue.name, ev.venue.address)} target="_blank" rel="noreferrer">
                        Apple Maps
                      </a>
                      <a href={googleLink(ev.venue.name, ev.venue.address)} target="_blank" rel="noreferrer">
                        Google Maps
                      </a>
                    </p>
                  </>
                )}

                {ev.kind === "crawl" && (
                  <>
                    <header className={s.eventHead}>
                      <span className={s.eventTime}>{ev.time}</span>
                      <h3 className={s.eventTitle}>{ev.title}</h3>
                    </header>
                    <p className={s.body}>{ev.blurb}</p>
                    <Crawl event={ev} label={`${d.long} route`} />
                  </>
                )}
              </article>
            ))}
          </section>
        ))}

        <section id="tab" className={s.tabWrap} aria-labelledby="tab-h">
          <div className={s.receipt}>
            <h2 id="tab-h" className={s.receiptHead}>
              The tab
            </h2>
            <p className={s.receiptSub}>Table: everyone. Server: also everyone.</p>
            <ul className={s.receiptLines}>
              {allEvents.map(({ d, e }) => (
                <li key={e.id}>
                  <span>{TAB[e.id] ?? `${d.short} ${e.title.toLowerCase()}`}</span>
                  <span className={s.leader} aria-hidden />
                  <span>{e.time}</span>
                </li>
              ))}
            </ul>
            <p className={s.receiptTotal}>
              <span>Total</span>
              <span>2 nights</span>
            </p>
            <p className={s.receiptFoot}>
              Tip: eat before Saturday.
              <br />
              Questions go to the group chat.
            </p>
          </div>
        </section>
      </main>

      <footer className={s.foot}>Map data &copy; OpenStreetMap contributors</footer>
    </div>
  );
}
