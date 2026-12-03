import { days, person } from "@/data/itinerary";
import { googleLink, mapsLink } from "@/components/geo";
import HalftoneImage from "@/components/HalftoneImage";
import Nav from "./Nav";
import Crawl from "./Crawl";
import s from "./theme.module.css";

// Theme-specific headlines, keyed by event id. Facts still come from data.
const HEADS: Record<string, { kicker: string; head: (venue?: string) => string }> = {
  "fri-dinner": { kicker: "Dinner", head: (v) => `Whole group booked at ${v}, sources say` },
  "fri-crawl": { kicker: "Neighborhood drinks", head: () => "Party to walk west, stop wherever has room" },
  "sat-crawl": { kicker: "Bar crawl", head: () => "Four bars, ten minutes apart, one birthday" },
};

const PAGES = ["2", "3"];

export default function Tabloid() {
  return (
    <div className={s.root}>
      <header className={s.mast}>
        <div className={s.mastStrip}>
          <span>Late City Final</span>
          <span>Free, take one</span>
        </div>
        <h1 className={s.mastTitle}>The Daily {person.name}</h1>
        <div className={s.mastDate}>
          <span>New York, Fri. Dec. 4, 2026</span>
          <span>Weather: cold. Bring a coat you can leave on a chair.</span>
        </div>
      </header>

      <Nav />

      <main>
        <section className={s.front} aria-labelledby="splash">
          <p className={s.exclusive}>Exclusive</p>
          <h2 id="splash" className={s.splash}>
            Birthday girl blows bubble, declines to comment
          </h2>

          <figure className={s.photo}>
            <HalftoneImage
              src="/hero/bubble.jpg"
              alt="Anusha on a couch in a GO BEERS t-shirt, blowing a bubblegum bubble and rolling her eyes"
              ink="#151311"
              paper="#EDE6D3"
              cell={3}
              angle={45}
              focus={[0.5, 0.42]}
              gamma={0.85}
              className={s.photoCanvas}
            />
            <figcaption className={s.photoCap}>
              The subject, photographed at home this week, was asked about her weekend plans. She did not stop
              chewing. <i>Staff photo</i>
            </figcaption>
          </figure>

          <p className={s.deck}>
            Sources close to the birthday girl confirm two nights downtown: pasta on MacDougal on Friday, a
            crawl after, and another crawl on Saturday. Full schedule inside.
          </p>

          <div className={s.index}>
            <p className={s.indexHead}>Inside</p>
            <ul>
              {days.map((d, i) => (
                <li key={d.id}>
                  <a href={`#${d.id}`}>
                    <span>{d.long}</span>
                    <span className={s.indexDots} aria-hidden />
                    <span>P. {PAGES[i]}</span>
                  </a>
                </li>
              ))}
              <li>
                <a href="#classifieds">
                  <span>Classifieds</span>
                  <span className={s.indexDots} aria-hidden />
                  <span>P. 4</span>
                </a>
              </li>
            </ul>
          </div>
        </section>

        {days.map((d, di) => (
          <section key={d.id} id={d.id} className={s.day} aria-labelledby={`${d.id}-h`}>
            <div className={s.folio}>
              <span>P. {PAGES[di]}</span>
              <span>
                {d.long}, {d.date}
              </span>
              <span>{d.hood}</span>
            </div>
            <p className={s.dayFlag}>{d.long}</p>
            <h2 id={`${d.id}-h`} className={s.dayHead}>
              {d.summary}
            </h2>

            {d.events.map((ev) => {
              const h = HEADS[ev.id];
              return (
                <article key={ev.id} className={s.story}>
                  <p className={s.kicker}>
                    <span className={s.kickerTime}>{ev.time}</span>
                    {h?.kicker ?? ev.title}
                  </p>
                  <h3 className={s.storyHead}>{h ? h.head(ev.venue?.name) : ev.title}</h3>

                  {ev.kind === "dinner" && ev.venue && (
                    <>
                      <p className={s.body}>
                        <span className={s.dateline}>MacDougal St.</span> {ev.venue.note} {ev.blurb}
                      </p>
                      <dl className={s.facts}>
                        <div className={s.factsHead}>The facts</div>
                        <div>
                          <dt>When</dt>
                          <dd>{ev.time}, sharp</dd>
                        </div>
                        <div>
                          <dt>Where</dt>
                          <dd>{ev.venue.name}</dd>
                        </div>
                        <div>
                          <dt>Address</dt>
                          <dd>
                            {ev.venue.address}
                            <br />
                            {ev.venue.cross}
                          </dd>
                        </div>
                        <div>
                          <dt>Directions</dt>
                          <dd className={s.factsLinks}>
                            <a href={mapsLink(ev.venue.name, ev.venue.address)} target="_blank" rel="noreferrer">
                              Apple Maps
                            </a>
                            <a href={googleLink(ev.venue.name, ev.venue.address)} target="_blank" rel="noreferrer">
                              Google Maps
                            </a>
                          </dd>
                        </div>
                      </dl>
                    </>
                  )}

                  {ev.kind === "crawl" && (
                    <>
                      <p className={s.body}>
                        <span className={s.dateline}>{d.hood}.</span> {ev.blurb}
                      </p>
                      <Crawl event={ev} fig={String(di + 1)} />
                    </>
                  )}
                </article>
              );
            })}
          </section>
        ))}

        <section id="classifieds" className={s.classified} aria-labelledby="cl-h">
          <div className={s.folio}>
            <span>P. 4</span>
            <span>Classifieds</span>
            <span>Rates: one drink</span>
          </div>
          <h2 id="cl-h" className={s.clHead}>
            Classifieds
          </h2>
          <div className={s.clGrid}>
            <p>
              <b>Lost.</b> One voice, last seen at a piano bar on Grove St. If found, do not return until Monday.
            </p>
            <p>
              <b>Wanted.</b> Responsible adult to hold the birthday girl&rsquo;s bag. Pays in drinks.
            </p>
            <p className={s.clBig}>
              <b>Notice.</b> Eat before Saturday.
            </p>
            <p>
              <b>For sale.</b> Comfortable shoes. You will want them by stop three. Will not take offers.
            </p>
            <p>
              <b>Personals.</b> Birthday girl, glasses, bubblegum, seeks group to walk the Village. Must be on time
              for 8:30.
            </p>
          </div>
        </section>
      </main>

      <footer className={s.foot}>
        <p>Printed with love and zero fact-checking. Questions go to the group chat.</p>
        <p>Map data &copy; OpenStreetMap contributors</p>
      </footer>
    </div>
  );
}
