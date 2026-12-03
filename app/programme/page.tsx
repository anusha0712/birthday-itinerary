import Image from "next/image";
import { days, person } from "@/data/itinerary";
import { googleLink, mapsLink } from "@/components/geo";
import Nav from "./Nav";
import Crawl from "./Crawl";
import s from "./theme.module.css";

const ACTS = ["Act I", "Act II"];
const SCENE_TITLE: Record<string, string> = {
  "fri-dinner": "Dinner",
  "fri-crawl": "Neighborhood drinks",
  "sat-crawl": "The crawl",
};

const CAST: [string, string][] = [
  ["The Birthday Girl", person.name],
  ["Her Friends", "Themselves"],
  ["The Bartenders", "Various, uncredited"],
  ["A Piano Player on Grove St", "Possibly"],
  ["The Coat Check", "A chair"],
];

export default function Programme() {
  const dinner = days[0].events.find((e) => e.kind === "dinner");
  const satStart = days[1].events[0];

  return (
    <div className={s.root}>
      <header className={s.cover}>
        <div className={s.band}>
          <p className={s.bandWord}>Tonight</p>
          <p className={s.bandLine}>
            <span>The Programme</span>
            <span>Downtown, New York</span>
          </p>
        </div>

        <figure className={s.head}>
          <Image
            src="/hero/pinch.jpg"
            alt="Anusha on a couch in a GO BEERS t-shirt, pinching the bridge of her nose under her glasses"
            width={1155}
            height={1535}
            priority
            sizes="(max-width: 640px) 100vw, 560px"
            className={s.headImg}
          />
        </figure>

        <div className={s.title}>
          <p className={s.titleSmall}>The birthday weekend presents</p>
          <h1 className={s.titleMain}>
            A Birthday <em>in</em> Two Acts
          </h1>
          <p className={s.starring}>starring</p>
          <p className={s.star}>{person.name}</p>
          <p className={s.with}>with Her Friends, as themselves</p>
          <p className={s.run}>
            {days.map((d) => `${d.long} ${d.date}`).join(" & ")}. Running time: two nights, one intermission.
          </p>
        </div>
      </header>

      <Nav />

      <main className={s.main}>
        <section className={s.contents} aria-labelledby="contents-h">
          <h2 id="contents-h" className={s.smallHead}>
            In this programme
          </h2>
          <ul>
            <li>
              <a href="#whos-who">
                <span>Who&rsquo;s Who</span>
                <span className={s.dots} aria-hidden />
                <span>3</span>
              </a>
            </li>
            {days.map((d, i) => (
              <li key={d.id}>
                <a href={`#${d.id}`}>
                  <span>
                    {ACTS[i]}, {d.long}
                  </span>
                  <span className={s.dots} aria-hidden />
                  <span>{i === 0 ? 5 : 9}</span>
                </a>
              </li>
            ))}
          </ul>
        </section>

        <section id="whos-who" className={s.whos} aria-labelledby="whos-h">
          <h2 id="whos-h" className={s.secHead}>
            Who&rsquo;s Who
          </h2>
          <div className={s.bio}>
            <p>
              <span className={s.bioName}>{person.name}</span>{" "}
              <span className={s.bioRole}>(The Birthday Girl)</span> is delighted to return in the role of herself, now one year older. Previous credits include{" "}
              <i>Couch</i>, <i>Blanket</i>, and the critically divisive <i>Bubblegum</i>. She thanks the kitchen
              at {dinner?.venue?.name} in advance, her friends for showing up, and whoever invented fondue. She
              does not take requests at the piano bar. She will sing anyway.
            </p>
          </div>

          <h3 className={s.smallHead}>Cast</h3>
          <ul className={s.cast}>
            {CAST.map(([role, who]) => (
              <li key={role}>
                <span className={s.castRole}>{role}</span>
                <span className={s.dots} aria-hidden />
                <span className={s.castWho}>{who}</span>
              </li>
            ))}
          </ul>
        </section>

        {days.map((d, di) => (
          <div key={d.id}>
            {di === 1 && (
              <aside className={s.interval} aria-label="Intermission">
                <p className={s.intervalWord}>Intermission</p>
                <p className={s.intervalBody}>
                  Approximately eighteen hours. Sleep, eat something, drink a glass of water. Act II begins{" "}
                  {d.long} at {satStart.time}.
                </p>
              </aside>
            )}

            <section id={d.id} className={s.act} aria-labelledby={`${d.id}-h`}>
              <header className={s.actHead}>
                <p className={s.actKicker}>
                  <span>{d.long}</span>
                  <span>{d.date}</span>
                  <span>{d.hood}</span>
                </p>
                <h2 id={`${d.id}-h`} className={s.actTitle}>
                  {ACTS[di]}
                </h2>
                <p className={s.actSummary}>{d.summary}</p>
              </header>

              {d.events.map((ev, ei) => (
                <article key={ev.id} className={s.scene}>
                  <p className={s.sceneNo}>Scene {ei + 1}</p>
                  <h3 className={s.sceneTitle}>{SCENE_TITLE[ev.id] ?? ev.title}</h3>
                  <p className={s.curtain}>
                    <span>Curtain</span> {ev.time}
                  </p>

                  {ev.kind === "dinner" && ev.venue && (
                    <>
                      <p className={s.setting}>
                        <i>The scene:</i> {ev.venue.name}, {ev.venue.address}. {ev.venue.note}
                      </p>
                      <p className={s.body}>{ev.blurb}</p>
                      <dl className={s.notes}>
                        <div>
                          <dt>Curtain</dt>
                          <dd>{ev.time} sharp. The kitchen will not hold the fondue.</dd>
                        </div>
                        <div>
                          <dt>Venue</dt>
                          <dd>{ev.venue.name}</dd>
                        </div>
                        <div>
                          <dt>Address</dt>
                          <dd>
                            {ev.venue.address}, {ev.venue.cross}
                          </dd>
                        </div>
                        <div>
                          <dt>Directions</dt>
                          <dd className={s.links}>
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
                      <p className={s.setting}>
                        <i>The scene:</i> {d.hood}, late.
                      </p>
                      <p className={s.body}>{ev.blurb}</p>
                      <Crawl event={ev} />
                    </>
                  )}
                </article>
              ))}
            </section>
          </div>
        ))}

        <section className={s.curtainCall} aria-label="House notes">
          <p className={s.curtainWord}>Curtain</p>
          <ul className={s.house}>
            <li>Late seating is permitted. Latecomers buy the first round.</li>
            <li>Photography is encouraged. Flash is not.</li>
            <li>Understudy venues are marked and may be replaced before the performance.</li>
          </ul>
        </section>
      </main>

      <footer className={s.foot}>
        <p>Questions go to the group chat. Map data &copy; OpenStreetMap contributors.</p>
      </footer>
    </div>
  );
}
