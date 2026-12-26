import { useEffect, useState } from "react";
import {
  initializeDirectionsTracking, trackVisitDirections, trackWatchLive, trackLeadWellRegister,
  trackVisitForm, trackVolunteer, trackCall,
} from "./directionsTracking.mjs";

// Pages built from the Google Ad Grants audit (Dec 2026): one focused landing
// page per ad campaign, plus the ministry pages it recommended.
const BLUE = "#01A8D7";
const DARK = "#212120";
const MUTED = "#4a5563";
const FONT = "'Outfit', sans-serif";

export const LEAD_WELL_REGISTER_URL = "https://1ag.churchcenter.com/registrations/events/3901087/reservations/new";
// Church Center forms already wired into the church's follow-up automations.
const CONNECT_FORM_URL = "https://1ag.churchcenter.com/people/forms/291131";
const SIGN_UP_FORM_URL = "https://1ag.churchcenter.com/people/forms/321608";
// Church Center registration for Starting Point. Its dates are set in Planning Center.
export const STARTING_POINT_REGISTER_URL = "https://1ag.churchcenter.com/registrations/events/3163122/reservations/new";
const MISSION_JERSEYVILLE_URL = "https://1ag.churchcenter.com/people/forms/933511";
const JOCOTILLO_URL = "https://hopeforjocotillo.org";

const img = (name) => `/images/${name}.jpg`;
const telHref = (phone) => `tel:+1${String(phone).replace(/\D/g, "")}`;
const directionsHref = (address) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;

// The big events shown on the Events page. Each one disappears the day after it ends.
export const BIG_EVENTS = [
  {
    id: "christmas-eve-2026",
    page: "christmas-eve",
    title: "Christmas Eve Candlelight",
    when: "Thursday, December 24 · 5:30 PM",
    where: "In person in Jerseyville and live online",
    blurb: "Worship by candlelight and the good news of Jesus' birth. Bring the whole family. Everyone is welcome.",
    image: "xmas-candle-bokeh",
    ends: "2026-12-25T00:00:00-06:00",
    cta: "Christmas Eve details",
  },
  {
    id: "called-out-2027-01",
    page: "visit",
    title: "Called Out: a new sermon series",
    when: "Sunday, January 3 · 10:00 AM",
    where: "In person in Jerseyville and live online",
    blurb: "God didn’t just rescue His people. He carried them to Himself and gave them a purpose. Start the new year with Part 1, “Out of Egypt, Into a Purpose,” from Exodus 19:1–6.",
    image: "called-out",
    ends: "2027-01-04T00:00:00-06:00",
    cta: "Plan your visit",
  },
  {
    id: "lead-well-2027",
    page: "leadwell",
    title: "Lead Well: Men's Bible Fellowship",
    when: "Wednesdays, January 13 – February 17 · 6:30 PM",
    where: "In person in Jerseyville or online on Google Meet",
    blurb: "A free six-week Bible study for every man with influence: at home, at work, with friends. Food included. Coach Adam Hickson is our guest on January 13.",
    image: "leadwell-bible-mug",
    ends: "2027-02-18T00:00:00-06:00",
    cta: "Lead Well details",
  },
  {
    id: "starting-point-2027-01",
    page: "starting-point",
    title: "Starting Point: our membership class",
    when: "Sunday, January 31 · 11:30 AM – 1:00 PM",
    where: "Multi-Purpose Room at 1AG in Jerseyville",
    blurb: "Ready to make 1AG home? Start at Starting Point, our membership class.",
    image: "meal",
    ends: "2027-01-31T13:00:00-06:00",
    cta: "Starting Point details",
  },
];

// ─── shared building blocks ───────────────────────────────────────────────
const h2Style = { fontFamily: FONT, fontWeight: 900, fontSize: "clamp(30px, 4.5vw, 46px)", color: DARK, letterSpacing: "-1px", lineHeight: 1.1 };
const bodyStyle = { fontFamily: FONT, color: MUTED, fontSize: 17, lineHeight: 1.8 };

function usePageTracking() {
  useEffect(() => { initializeDirectionsTracking(); }, []);
}

function PhotoHero({ image, tag, title, sub, children, position = "center", tall = false }) {
  return (
    <header style={{
      position: "relative", overflow: "hidden",
      minHeight: tall ? 600 : 520,
      display: "flex", alignItems: "flex-end",
      background: DARK,
    }}>
      <img src={img(image)} alt="" aria-hidden="true" style={{
        position: "absolute", inset: 0, width: "100%", height: "100%",
        objectFit: "cover", objectPosition: position,
      }} />
      <div style={{
        position: "absolute", inset: 0,
        background: "linear-gradient(180deg, rgba(33,33,32,0.35) 0%, rgba(33,33,32,0.55) 45%, rgba(33,33,32,0.92) 100%)",
      }} />
      <div className="content-pad" style={{ position: "relative", width: "100%", maxWidth: 1200, margin: "0 auto", padding: "160px 40px 72px" }}>
        <p className="section-tag">{tag}</p>
        <h1 style={{
          fontFamily: FONT, fontWeight: 900, color: "white",
          fontSize: "clamp(44px, 7.5vw, 84px)", lineHeight: 1.0, letterSpacing: "-2px",
          maxWidth: 820, marginBottom: 20,
        }}>{title}</h1>
        {sub && <p style={{ fontFamily: FONT, color: "rgba(255,255,255,0.82)", fontSize: 19, lineHeight: 1.7, maxWidth: 620, fontWeight: 300 }}>{sub}</p>}
        {children && <div style={{ display: "flex", gap: 14, flexWrap: "wrap", marginTop: 32 }}>{children}</div>}
      </div>
    </header>
  );
}

const btnBase = {
  display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 8,
  borderRadius: 5, padding: "15px 28px",
  fontFamily: FONT, fontWeight: 700, fontSize: 14, letterSpacing: "1px", textTransform: "uppercase",
  textDecoration: "none", cursor: "pointer", border: "2px solid transparent",
};
const btnStyles = {
  primary: { ...btnBase, background: BLUE, color: "white" },
  ghost: { ...btnBase, background: "rgba(255,255,255,0.08)", color: "white", borderColor: "rgba(255,255,255,0.45)" },
  dark: { ...btnBase, background: DARK, color: "white" },
  outline: { ...btnBase, background: "white", color: DARK, borderColor: "#d6d9de" },
};

// An outbound link (new tab) or tel: link, with an optional conversion handler.
function LinkButton({ href, kind = "primary", onClick, children, newTab = true }) {
  return (
    <a href={href} onClick={onClick} style={btnStyles[kind]}
      {...(newTab ? { target: "_blank", rel: "noreferrer" } : {})}>
      {children}
    </a>
  );
}

function NavButton({ to, navigate, kind = "primary", children }) {
  return (
    <button type="button" onClick={() => navigate(to)} style={btnStyles[kind]}>{children}</button>
  );
}

function CallButton({ settings, kind = "ghost" }) {
  return <LinkButton href={telHref(settings.phone)} kind={kind} newTab={false} onClick={trackCall}>Call {settings.phone}</LinkButton>;
}

function DirectionsButton({ settings, kind = "primary", label = "Get directions" }) {
  return <LinkButton href={directionsHref(settings.address)} kind={kind} onClick={trackVisitDirections}>{label}</LinkButton>;
}

function FactStrip({ facts }) {
  return (
    <div style={{ background: "white", borderBottom: "1px solid #eef0f3" }}>
      <div className="grid-2 content-pad" style={{
        maxWidth: 1200, margin: "0 auto", padding: "28px 40px",
        display: "grid", gridTemplateColumns: `repeat(${facts.length}, 1fr)`, gap: 24,
      }}>
        {facts.map(f => (
          <div key={f.label}>
            <p style={{ fontFamily: FONT, color: BLUE, fontSize: 11, fontWeight: 700, letterSpacing: "2px", textTransform: "uppercase", marginBottom: 6 }}>{f.label}</p>
            <p style={{ fontFamily: FONT, color: DARK, fontSize: 17, fontWeight: 700, lineHeight: 1.4 }}>{f.value}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function Section({ tag, title, intro, children, background = "white", narrow = false }) {
  return (
    <section className="content-pad" style={{ padding: "88px 40px", background }}>
      <div style={{ maxWidth: narrow ? 820 : 1100, margin: "0 auto" }}>
        {(tag || title) && (
          <div style={{ marginBottom: 44, maxWidth: 720 }}>
            {tag && <p className="section-tag">{tag}</p>}
            {title && <h2 style={h2Style}>{title}</h2>}
            {intro && <p style={{ ...bodyStyle, marginTop: 16 }}>{intro}</p>}
          </div>
        )}
        {children}
      </div>
    </section>
  );
}

function CardGrid({ items, columns = 2 }) {
  return (
    <div className={columns === 3 ? "grid-3" : "grid-2"} style={{ display: "grid", gridTemplateColumns: `repeat(${columns}, 1fr)`, gap: 24 }}>
      {items.map(item => (
        <div key={item.title} style={{
          background: "white", borderRadius: 12, padding: "32px 30px",
          border: "1px solid #eef0f3", boxShadow: "0 2px 16px rgba(0,0,0,0.05)",
          position: "relative", overflow: "hidden",
        }}>
          <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 5, background: BLUE }} />
          {item.kicker && <p style={{ fontFamily: FONT, color: BLUE, fontSize: 11, fontWeight: 700, letterSpacing: "2px", textTransform: "uppercase", marginBottom: 8 }}>{item.kicker}</p>}
          <h3 style={{ fontFamily: FONT, fontWeight: 800, fontSize: 21, color: DARK, marginBottom: 10 }}>{item.title}</h3>
          <p style={{ ...bodyStyle, fontSize: 15.5, lineHeight: 1.75 }}>{item.body}</p>
        </div>
      ))}
    </div>
  );
}

function PhotoSplit({ image, alt, children, reverse = false, background = "white", position = "center" }) {
  return (
    <section className="content-pad" style={{ padding: "88px 40px", background }}>
      <div className="grid-2" style={{ maxWidth: 1100, margin: "0 auto", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 56, alignItems: "center" }}>
        <div style={{ order: reverse ? 2 : 0, borderRadius: 14, overflow: "hidden", boxShadow: "0 12px 40px rgba(0,0,0,0.14)", aspectRatio: "4 / 3" }}>
          <img src={img(image)} alt={alt} loading="lazy" style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: position, display: "block" }} />
        </div>
        <div>{children}</div>
      </div>
    </section>
  );
}

function FaqList({ faqs }) {
  const [open, setOpen] = useState(null);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      {faqs.map((faq, i) => (
        <div key={faq.q} style={{ background: "white", borderRadius: 10, border: `2px solid ${open === i ? BLUE : "#eef0f3"}`, overflow: "hidden" }}>
          <button type="button" onClick={() => setOpen(open === i ? null : i)} aria-expanded={open === i} style={{
            width: "100%", padding: "20px 26px", background: "none", border: "none", cursor: "pointer",
            display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16,
          }}>
            <span style={{ fontFamily: FONT, fontWeight: 700, fontSize: 16, color: DARK, textAlign: "left" }}>{faq.q}</span>
            <span style={{ fontFamily: FONT, fontWeight: 700, fontSize: 18, color: open === i ? BLUE : "#888", transform: open === i ? "rotate(45deg)" : "none", transition: "transform 0.2s" }}>+</span>
          </button>
          {open === i && <p style={{ ...bodyStyle, fontSize: 15.5, padding: "0 26px 22px" }}>{faq.a}</p>}
        </div>
      ))}
    </div>
  );
}

function CtaBand({ title, body, children, image }) {
  return (
    <section style={{ position: "relative", overflow: "hidden", background: `linear-gradient(135deg, ${BLUE} 0%, #0087ae 100%)` }}>
      {image && <img src={img(image)} alt="" aria-hidden="true" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", opacity: 0.18 }} />}
      <div className="content-pad" style={{ position: "relative", maxWidth: 820, margin: "0 auto", padding: "96px 40px", textAlign: "center" }}>
        <h2 style={{ fontFamily: FONT, fontWeight: 900, fontSize: "clamp(34px, 5.5vw, 58px)", color: "white", letterSpacing: "-1.5px", lineHeight: 1.05, marginBottom: 18 }}>{title}</h2>
        {body && <p style={{ fontFamily: FONT, color: "rgba(255,255,255,0.88)", fontSize: 18, lineHeight: 1.7, marginBottom: 36 }}>{body}</p>}
        <div style={{ display: "flex", gap: 14, justifyContent: "center", flexWrap: "wrap" }}>{children}</div>
      </div>
    </section>
  );
}

const whiteBtn = { ...btnBase, background: "white", color: "#0087ae" };
const whiteGhost = { ...btnBase, background: "transparent", color: "white", borderColor: "rgba(255,255,255,0.6)" };

// ─── EVENTS (big events only) ─────────────────────────────────────────────
export function EventsPage({ navigate, settings, Footer, now = new Date() }) {
  usePageTracking();
  const upcoming = BIG_EVENTS.filter(e => new Date(e.ends) > now);
  return (
    <div style={{ paddingTop: 72, minHeight: "100vh", background: "#F5F7FA" }}>
      <div className="page-header">
        <p className="section-tag">Coming up at 1AG</p>
        <h1 style={{ fontFamily: FONT, fontWeight: 900, fontSize: "clamp(42px, 7vw, 76px)", color: "white", lineHeight: 1.0, letterSpacing: "-2px" }}>Events</h1>
        <p style={{ fontFamily: FONT, color: "rgba(255,255,255,0.6)", fontSize: 18, marginTop: 20, fontWeight: 300 }}>
          The big moments you won't want to miss
        </p>
      </div>

      <div className="content-pad" style={{ maxWidth: 1100, margin: "0 auto", padding: "64px 40px" }}>
        {upcoming.length === 0 ? (
          <p style={{ ...bodyStyle, textAlign: "center" }}>New events are on the way. Check back soon.</p>
        ) : (
          <div className="grid-2" style={{ display: "grid", gridTemplateColumns: `repeat(${Math.min(upcoming.length, 2)}, 1fr)`, gap: 28 }}>
            {upcoming.map(e => (
              <article key={e.id} style={{ background: "white", borderRadius: 14, overflow: "hidden", boxShadow: "0 6px 30px rgba(0,0,0,0.08)", display: "flex", flexDirection: "column" }}>
                <button type="button" onClick={() => navigate(e.page)} aria-label={e.title} style={{ border: "none", padding: 0, cursor: "pointer", aspectRatio: "16 / 9", overflow: "hidden", display: "block" }}>
                  <img src={img(e.image)} alt="" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
                </button>
                <div style={{ padding: "30px 30px 34px", display: "flex", flexDirection: "column", flex: 1 }}>
                  <p style={{ fontFamily: FONT, color: BLUE, fontSize: 12, fontWeight: 700, letterSpacing: "2px", textTransform: "uppercase", marginBottom: 10 }}>{e.when}</p>
                  <h2 style={{ fontFamily: FONT, fontWeight: 900, fontSize: 28, color: DARK, letterSpacing: "-0.5px", marginBottom: 8 }}>{e.title}</h2>
                  <p style={{ fontFamily: FONT, color: "#6b7280", fontSize: 14, fontWeight: 600, marginBottom: 14 }}>{e.where}</p>
                  <p style={{ ...bodyStyle, fontSize: 16, marginBottom: 26, flex: 1 }}>{e.blurb}</p>
                  <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
                    <NavButton to={e.page} navigate={navigate}>{e.cta} →</NavButton>
                    {e.page === "leadwell" && (
                      <LinkButton href={LEAD_WELL_REGISTER_URL} kind="outline" onClick={trackLeadWellRegister}>Register free</LinkButton>
                    )}
                    {e.page === "starting-point" && (
                      <LinkButton href={STARTING_POINT_REGISTER_URL} kind="outline">Sign up</LinkButton>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        <div style={{
          marginTop: 40, background: DARK, borderRadius: 14, padding: "32px 36px",
          display: "flex", alignItems: "center", justifyContent: "space-between", gap: 20, flexWrap: "wrap",
        }}>
          <div>
            <p style={{ fontFamily: FONT, color: BLUE, fontSize: 11, fontWeight: 700, letterSpacing: "2px", textTransform: "uppercase", marginBottom: 6 }}>Looking for Sunday?</p>
            <p style={{ fontFamily: FONT, color: "white", fontSize: 20, fontWeight: 700 }}>We meet every week at {settings.sundayTime}. Youth meets Sundays at {settings.youthTime}.</p>
          </div>
          <NavButton to="visit" navigate={navigate}>Plan your visit</NavButton>
        </div>
      </div>
      <Footer navigate={navigate} settings={settings} />
    </div>
  );
}

// ─── CHRISTMAS EVE ────────────────────────────────────────────────────────
export function ChristmasEvePage({ navigate, settings, Footer }) {
  usePageTracking();
  return (
    <div style={{ paddingTop: 72, background: "white" }}>
      <PhotoHero image="xmas-candle-hands" tag="Christmas Eve at 1AG Church" title="Christmas Eve Candlelight"
        sub="Thursday, December 24 at 5:30 PM. Worship by candlelight and the good news of Jesus' birth. Everyone is welcome, and there's a seat saved for you." tall>
        <DirectionsButton settings={settings} />
        <LinkButton href={settings.watchLiveUrl} kind="ghost" onClick={trackWatchLive}>Watch online instead</LinkButton>
      </PhotoHero>
      <FactStrip facts={[
        { label: "When", value: "Thu, Dec 24 at 5:30 PM" },
        { label: "Where", value: settings.address },
        { label: "Online", value: "Live at 5:30 PM Central" },
        { label: "Cost", value: "Free. No sign-up needed." },
      ]} />

      <Section tag="What to expect" title="A night to celebrate the reason for Christmas">
        <CardGrid columns={2} items={[
          { title: "Candlelight", body: "Worship by candlelight as we celebrate the birth of Jesus together." },
          { title: "Christmas worship", body: "Spirit-led worship with the songs of the season." },
          { title: "A message of hope", body: "The story of Jesus' birth, and why it still changes everything." },
          { title: "Bring the whole family", body: `Kids of every age are welcome. Questions about kids that night? Call ${settings.phone}.` },
        ]} />
      </Section>

      <PhotoSplit image="greeter" alt="A greeter welcoming people at 1AG Church" background="#F5F7FA">
        <p className="section-tag">First time at 1AG?</p>
        <h2 style={{ ...h2Style, marginBottom: 22 }}>Come as you are. We'll take it from there.</h2>
        {[
          "Head to the Main Church Entry. Greeters will meet you at the door.",
          "Stop by the Welcome Center for a first-time guest gift.",
          "Grab a seat and enjoy. No dress code, no pressure.",
        ].map((t, i) => (
          <div key={t} style={{ display: "flex", gap: 16, alignItems: "flex-start", marginBottom: 16 }}>
            <span style={{ flexShrink: 0, width: 34, height: 34, borderRadius: "50%", background: BLUE, color: "white", fontFamily: FONT, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center" }}>{i + 1}</span>
            <p style={{ ...bodyStyle, marginTop: 3 }}>{t}</p>
          </div>
        ))}
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginTop: 18 }}>
          <DirectionsButton settings={settings} />
          <CallButton settings={settings} kind="outline" />
        </div>
      </PhotoSplit>

      <CtaBand image="xmas-tealights" title="Celebrating from home?"
        body="Watch Christmas Eve live at 5:30 PM Central, from anywhere in the St. Louis area and beyond. It's free, and there's nothing to sign up for.">
        <a href={settings.watchLiveUrl} target="_blank" rel="noreferrer" onClick={trackWatchLive} style={whiteBtn}>Go to the livestream</a>
      </CtaBand>

      <Section tag="Good to know" title="Questions people ask" background="#F5F7FA" narrow>
        <FaqList faqs={[
          { q: "What should I wear?", a: "Whatever you're comfortable in. Come as you are; we mean that literally." },
          { q: "Do I need to register?", a: `No. Just come. If you have questions, call ${settings.phone} or email ${settings.email}.` },
          { q: "Can I bring my kids?", a: `Absolutely. Kids of every age are welcome. If you'd like to know what's planned for kids that night, call ${settings.phone}.` },
          { q: "Where do I park?", a: "Free parking is on-site. Head to the Main Church Entry; it's clearly marked." },
          { q: "Can I watch online?", a: "Yes. The service streams live at 5:30 PM Central at our livestream page." },
        ]} />
      </Section>
      <Footer navigate={navigate} settings={settings} />
    </div>
  );
}

// ─── LEAD WELL ────────────────────────────────────────────────────────────
const LEAD_WELL_WEEKS = [
  { date: "Jan 13", topic: "Lead Yourself, with guest Coach Adam Hickson" },
  { date: "Jan 20", topic: "Lead by Serving" },
  { date: "Jan 27", topic: "Lead Your Home" },
  { date: "Feb 3", topic: "Lead with Courage" },
  { date: "Feb 10", topic: "Lead People Well" },
  { date: "Feb 17", topic: "Lead for Something Bigger" },
];

function RegisterButton({ kind = "primary", children = "Register free" }) {
  return <LinkButton href={LEAD_WELL_REGISTER_URL} kind={kind} onClick={trackLeadWellRegister}>{children}</LinkButton>;
}

export function LeadWellPage({ navigate, settings, Footer }) {
  usePageTracking();
  const ways = [
    {
      image: "leadwell-coffee", tag: "In person", title: "At 1AG in Jerseyville",
      points: ["Doors open at 6:00 PM for food and conversation", "Bible study 6:30–8:00 PM", "Pizza, wings and guest speaker Coach Adam Hickson on the first night, Jan 13", settings.address],
      cta: "Register to attend in person",
    },
    {
      image: "leadwell-online", tag: "Online", title: "On Google Meet, from anywhere",
      points: ["Join the same study live at 6:30 PM Central", "Hear Coach Adam Hickson on the first night, Jan 13", "The Google Meet link is on the sign-up page", "Works on a phone, tablet or computer", "Register so we know to expect you"],
      cta: "Register to join online",
    },
  ];
  return (
    <div style={{ paddingTop: 72, background: "white" }}>
      <PhotoHero image="leadwell-bible-dark" tag="Men's Bible Fellowship" title="Lead Well"
        sub={<>
          A free six-week Bible study for every man with influence: at home, at work, with friends. No leadership title needed.
          {/* First-night guest: take this out after January 13 */}
          <span style={{ display: "block", marginTop: 14 }}>Our first-night guest on January 13 is Adam Hickson, head football coach at Jersey Community High School, talking about leadership culture. In his first season, he led the team to its first playoff win since 2012.</span>
        </>} tall>
        <RegisterButton />
        <a href="#leadwell-ways" style={btnStyles.ghost}>In person or online?</a>
      </PhotoHero>
      <FactStrip facts={[
        { label: "Dates", value: "Wednesdays · Jan 13 – Feb 17" },
        { label: "Time", value: "6:30–8:00 PM Central" },
        { label: "Where", value: "In person or online" },
        { label: "Cost", value: "Free, food included" },
      ]} />

      <section id="leadwell-ways" className="content-pad" style={{ padding: "88px 40px", background: "#F5F7FA", scrollMarginTop: 80 }}>
        <div style={{ maxWidth: 1100, margin: "0 auto" }}>
          <p className="section-tag">Two ways to join</p>
          <h2 style={{ ...h2Style, marginBottom: 40 }}>Pick the room that works for you</h2>
          <div className="grid-2" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 28 }}>
            {ways.map(w => (
              <div key={w.tag} style={{ background: "white", borderRadius: 14, overflow: "hidden", boxShadow: "0 6px 30px rgba(0,0,0,0.07)", display: "flex", flexDirection: "column" }}>
                <div style={{ aspectRatio: "16 / 9", overflow: "hidden" }}>
                  <img src={img(w.image)} alt="" loading="lazy" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
                </div>
                <div style={{ padding: "30px 30px 34px", display: "flex", flexDirection: "column", flex: 1 }}>
                  <p className="section-tag" style={{ marginBottom: 8 }}>{w.tag}</p>
                  <h3 style={{ fontFamily: FONT, fontWeight: 900, fontSize: 26, color: DARK, marginBottom: 18 }}>{w.title}</h3>
                  <ul style={{ listStyle: "none", marginBottom: 26, flex: 1 }}>
                    {w.points.map(p => (
                      <li key={p} style={{ ...bodyStyle, fontSize: 16, display: "flex", gap: 10, marginBottom: 8 }}>
                        <span style={{ color: BLUE, fontWeight: 900 }}>✓</span>{p}
                      </li>
                    ))}
                  </ul>
                  <div><RegisterButton>{w.cta}</RegisterButton></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Section tag="Each Wednesday" title="What a night looks like">
        <CardGrid columns={2} items={[
          { title: "Time in the Bible", body: "Clear teaching that connects Scripture to everyday life." },
          { title: "Honest conversation", body: "Ask questions, share, or just listen until you're comfortable." },
          { title: "A practical next step", body: "One thing to put into practice during the week." },
          { title: "Time with other men", body: "Get to know each other and grow in faith together." },
        ]} />
      </Section>

      <PhotoSplit image="leadwell-bible-mug" alt="An open Bible beside a coffee mug" background="#F5F7FA" reverse>
        <p className="section-tag">The six weeks</p>
        <h2 style={{ ...h2Style, marginBottom: 24 }}>Where we're headed</h2>
        {LEAD_WELL_WEEKS.map((w, i) => (
          <div key={w.date} style={{ display: "flex", gap: 18, padding: "13px 0", borderTop: i ? "1px solid #e3e6ea" : "none" }}>
            <span style={{ fontFamily: FONT, fontWeight: 800, color: BLUE, minWidth: 64 }}>{w.date}</span>
            <span style={{ fontFamily: FONT, fontWeight: 700, color: DARK }}>{w.topic}</span>
          </div>
        ))}
      </PhotoSplit>

      <Section tag="Registering takes about a minute" title="How to sign up">
        <CardGrid columns={3} items={[
          { kicker: "Step 1", title: "Tap Register free", body: "It opens our Church Center sign-up. It takes about a minute." },
          { kicker: "Step 2", title: "In person or online", body: "Come to the church at 6:00 PM, or use the Google Meet link on the sign-up page at 6:30." },
          { kicker: "Step 3", title: "Show up Jan 13", body: "Bring a friend. You don't have to attend 1AG to join." },
        ]} />
      </Section>

      <CtaBand image="leadwell-lamp" title="Save your seat"
        body={`Registering helps us plan food and space. Questions? Call ${settings.phone} or email ${settings.email}.`}>
        <a href={LEAD_WELL_REGISTER_URL} target="_blank" rel="noreferrer" onClick={trackLeadWellRegister} style={whiteBtn}>Register free</a>
        <a href={directionsHref(settings.address)} target="_blank" rel="noreferrer" onClick={trackVisitDirections} style={whiteGhost}>Get directions</a>
      </CtaBand>
      <Footer navigate={navigate} settings={settings} />
    </div>
  );
}

// ─── STARTING POINT (membership class) ────────────────────────────────────
// Add each new class date here; the page always shows the next one.
const STARTING_POINT_TIME = "11:30 AM – 1:00 PM";
const STARTING_POINT_CLASSES = [
  { day: "January 31", ends: "2027-01-31T13:00:00-06:00" },
  { day: "February 21", ends: "2027-02-21T13:00:00-06:00" },
  { day: "April 18", ends: "2027-04-18T13:00:00-05:00" },
  { day: "May 30", ends: "2027-05-30T13:00:00-05:00" },
  { day: "June 27", ends: "2027-06-27T13:00:00-05:00" },
  { day: "July 25", ends: "2027-07-25T13:00:00-05:00" },
  { day: "August 29", ends: "2027-08-29T13:00:00-05:00" },
  { day: "September 26", ends: "2027-09-26T13:00:00-05:00" },
  { day: "October 31", ends: "2027-10-31T13:00:00-05:00" },
];

export function StartingPointPage({ navigate, settings, Footer, now = new Date() }) {
  usePageTracking();
  const [next, ...later] = STARTING_POINT_CLASSES.filter(c => new Date(c.ends) > now);
  return (
    <div style={{ paddingTop: 72, background: "white" }}>
      <PhotoHero image="meal" tag="Our membership class" title="Starting Point"
        sub="Ready to make 1AG home? Start at Starting Point, our membership class.">
        <LinkButton href={STARTING_POINT_REGISTER_URL}>Sign up</LinkButton>
        <CallButton settings={settings} />
      </PhotoHero>
      <FactStrip facts={[
        { label: "Next class", value: next ? `Sunday, ${next.day}` : "Date coming soon" },
        { label: "Time", value: next ? STARTING_POINT_TIME : `Call ${settings.phone}` },
        { label: "Where", value: "Multi-Purpose Room at 1AG" },
        { label: "Cost", value: "Free" },
      ]} />

      <Section tag="What we'll cover" title="Get to know 1AG, and find your place in it">
        <CardGrid columns={2} items={[
          { title: "What we believe", body: "What 1AG Church believes, and why it matters." },
          { title: "Baptism", body: "What it means, and how to take that step." },
          { title: "Your gifts", body: "How God has gifted you, and how to use those gifts." },
          { title: "Getting involved", body: "How to get plugged into the life of the church." },
        ]} />
      </Section>

      {later.length > 0 && (
        <Section tag="Can't make this one?" title="Later classes" background="#F5F7FA"
          intro={`All on Sundays, ${STARTING_POINT_TIME}, in the Multi-Purpose Room.`}>
          <ul style={{ listStyle: "none", display: "flex", flexWrap: "wrap", gap: 12 }}>
            {later.map(c => (
              <li key={c.day} style={{ fontFamily: FONT, fontWeight: 700, fontSize: 16, color: DARK, background: "white", border: "1px solid #e3e6ea", borderRadius: 8, padding: "12px 18px" }}>{c.day}</li>
            ))}
          </ul>
        </Section>
      )}

      <CtaBand image="greeter" title={next ? `See you Sunday, ${next.day}.` : "Save your seat"}
        body={`Tell us how many are coming so we can plan for you. Would you rather sign up on paper? Stop by the Welcome Center. Questions? Call ${settings.phone}.`}>
        <a href={STARTING_POINT_REGISTER_URL} target="_blank" rel="noreferrer" style={whiteBtn}>Sign up</a>
        <a href={directionsHref(settings.address)} target="_blank" rel="noreferrer" onClick={trackVisitDirections} style={whiteGhost}>Get directions</a>
      </CtaBand>
      <Footer navigate={navigate} settings={settings} />
    </div>
  );
}

// ─── WATCH LIVE ───────────────────────────────────────────────────────────
export function WatchLivePage({ navigate, settings, Footer }) {
  usePageTracking();
  const christmasAhead = new Date() < new Date(BIG_EVENTS[0].ends);
  return (
    <div style={{ paddingTop: 72, background: "white" }}>
      <PhotoHero image="preach-wide" position="center 75%" tag="Church online" title="Watch 1AG live"
        sub={`Worship with us every Sunday at ${settings.sundayTime} Central, from home or anywhere in the St. Louis area. It's free, and there's nothing to sign up for.`}>
        <LinkButton href={settings.watchLiveUrl} onClick={trackWatchLive}>Join the livestream</LinkButton>
        <NavButton to="sermons" navigate={navigate} kind="ghost">Past messages</NavButton>
      </PhotoHero>

      <Section tag="Viewing schedule" title="When we're live">
        <CardGrid columns={christmasAhead ? 3 : 2} items={[
          { kicker: "Every week", title: `Sundays, ${settings.sundayTime}`, body: "Central time. The full service: worship, prayer and a Bible-based message." },
          ...(christmasAhead ? [{ kicker: "Special · Thu, Dec 24", title: "Christmas Eve, 5:30 PM", body: "Our candlelight service, streamed live." }] : []),
          { kicker: "Anytime", title: "On demand", body: "Missed a Sunday? Past messages are on our Sermons page." },
        ]} />
      </Section>

      <PhotoSplit image="singers" alt="The 1AG worship team leading worship" background="#F5F7FA">
        <p className="section-tag">More than a video</p>
        <h2 style={{ ...h2Style, marginBottom: 18 }}>Be part of the service, not just a viewer</h2>
        <p style={{ ...bodyStyle, marginBottom: 14 }}><strong style={{ color: DARK }}>Worship live.</strong> Sing along with the same worship happening in the room in Jerseyville.</p>
        <p style={{ ...bodyStyle, marginBottom: 14 }}><strong style={{ color: DARK }}>Ask for prayer.</strong> Need prayer? Call {settings.phone} or email {settings.email}, and we'll pray with you.</p>
        <p style={{ ...bodyStyle, marginBottom: 26 }}><strong style={{ color: DARK }}>Take the next step.</strong> Fill out a Connect Card and we'll send you a free gift to say thanks for joining us.</p>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          <LinkButton href={settings.watchLiveUrl} onClick={trackWatchLive}>Join the livestream</LinkButton>
          <LinkButton href={CONNECT_FORM_URL} kind="outline">Connect Card</LinkButton>
        </div>
      </PhotoSplit>

      <CtaBand image="aerial" title="Ready to visit in person?"
        body={`We'd love to meet you. Sundays at ${settings.sundayTime}, ${settings.address}.`}>
        <button type="button" onClick={() => navigate("visit")} style={whiteBtn}>Plan your visit</button>
      </CtaBand>
      <Footer navigate={navigate} settings={settings} />
    </div>
  );
}

// ─── PLAN YOUR VISIT: action bar added under the existing header ──────────
export function VisitActionBar({ settings }) {
  return (
    <section className="content-pad" style={{ background: "white", padding: "48px 40px 0" }}>
      <div style={{
        maxWidth: 1100, margin: "0 auto", borderRadius: 14, padding: "34px 36px",
        background: "#F5F7FA", border: "1px solid #e6e9ee",
        display: "grid", gridTemplateColumns: "1.2fr 1fr", gap: 32, alignItems: "center",
      }} className="grid-2">
        <div>
          <p className="section-tag" style={{ marginBottom: 10 }}>Optional, but helpful</p>
          <h2 style={{ fontFamily: FONT, fontWeight: 900, fontSize: 28, color: DARK, letterSpacing: "-0.5px", marginBottom: 10 }}>Let us know you're coming</h2>
          <p style={{ ...bodyStyle, fontSize: 16 }}>
            You never have to sign up to visit. But if you tell us you're coming, we'll have a first-time guest gift
            ready and someone to show you around, including getting your kids checked in.
          </p>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <LinkButton href={CONNECT_FORM_URL} onClick={trackVisitForm}>I'm planning to visit</LinkButton>
          <DirectionsButton settings={settings} kind="dark" />
          <CallButton settings={settings} kind="outline" />
        </div>
      </div>
    </section>
  );
}

// ─── KIDS ─────────────────────────────────────────────────────────────────
export function KidsPage({ navigate, settings, Footer }) {
  usePageTracking();
  return (
    <div style={{ paddingTop: 72, background: "white" }}>
      <PhotoHero image="kids-worship" tag="Children's ministry · Newborn–5th grade" title="NEXT Kids"
        sub={`A safe, fun place where kids learn who God is and how much He loves them, every Sunday during the ${settings.sundayTime} service.`}>
        <NavButton to="visit" navigate={navigate}>Plan your family's visit</NavButton>
        <DirectionsButton settings={settings} kind="ghost" />
      </PhotoHero>

      <Section tag="Your kids are safe here" title="Peace of mind for parents, a great morning for kids">
        <CardGrid columns={3} items={[
          { title: "Background-checked volunteers", body: "Every NEXT Kids volunteer is background-checked and trained before serving." },
          { title: "Check-in before service", body: "Check-in opens 20 minutes before the service starts, so come a few minutes early on your first Sunday." },
          { title: "Bible lessons at their level", body: "Age-appropriate rooms from newborns through 5th grade, with a Bible story, worship and small-group time." },
        ]} />
      </Section>

      <PhotoSplit image="checkin" alt="Families checking in at NEXT Kids" background="#F5F7FA">
        <p className="section-tag">Your first Sunday</p>
        <h2 style={{ ...h2Style, marginBottom: 22 }}>Here's how the morning works</h2>
        {[
          "Arrive about 20 minutes early and head to the Main Church Entry.",
          "A greeter will walk you to NEXT Kids check-in.",
          "Drop your kids off, then join the service.",
          "Pick them up right after the service ends.",
        ].map((t, i) => (
          <div key={t} style={{ display: "flex", gap: 16, alignItems: "flex-start", marginBottom: 14 }}>
            <span style={{ flexShrink: 0, width: 32, height: 32, borderRadius: "50%", background: BLUE, color: "white", fontFamily: FONT, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center" }}>{i + 1}</span>
            <p style={{ ...bodyStyle, marginTop: 2 }}>{t}</p>
          </div>
        ))}
        <div style={{ marginTop: 18 }}>
          <LinkButton href={CONNECT_FORM_URL} onClick={trackVisitForm}>Let us know you're coming</LinkButton>
        </div>
      </PhotoSplit>

      <PhotoSplit image="kids-room" alt="The NEXT Kids room" reverse>
        <p className="section-tag">Meet our Family Life Pastor</p>
        <h2 style={{ ...h2Style, marginBottom: 18 }}>Pastor Zach Sage</h2>
        <p style={{ ...bodyStyle, marginBottom: 24 }}>
          Zach leads 1AG's family ministries and would love to meet your family. Questions before you visit?
          Reach the church office at {settings.phone} or {settings.email}.
        </p>
        <CallButton settings={settings} kind="outline" />
      </PhotoSplit>

      <CtaBand image="kids-worship" title="Love kids? Join the NEXT Kids team."
        body="Help the next generation meet Jesus on Sunday mornings. We'll train you and walk with you.">
        <a href={SIGN_UP_FORM_URL} target="_blank" rel="noreferrer" onClick={trackVolunteer} style={whiteBtn}>Volunteer with kids</a>
      </CtaBand>
      <Footer navigate={navigate} settings={settings} />
    </div>
  );
}

// ─── YOUTH ────────────────────────────────────────────────────────────────
export function YouthPage({ navigate, settings, Footer }) {
  usePageTracking();
  return (
    <div style={{ paddingTop: 72, background: "white" }}>
      <PhotoHero image="youth" tag="Students · Middle & high school" title="Sunday nights are for youth."
        sub={`Every Sunday at ${settings.youthTime}. Real friends, loud worship, and honest talk about following Jesus in the middle of real life.`}>
        <DirectionsButton settings={settings} />
        <a href="#youth-parents" style={btnStyles.ghost}>Info for parents</a>
      </PhotoHero>
      <FactStrip facts={[
        { label: "When", value: `Sundays, ${settings.youthTime}` },
        { label: "Who", value: "Middle & high school students" },
        { label: "Where", value: settings.address },
        { label: "Cost", value: "Free. Bring a friend." },
      ]} />

      <Section tag="A typical Sunday night" title="What happens at youth">
        <CardGrid columns={3} items={[
          { title: "Hang out", body: "Time to catch up with friends and meet new ones." },
          { title: "Worship", body: "Students worshiping together, loud and from the heart." },
          { title: "Real talk", body: "Teaching from the Bible about faith, friendships and the stuff students actually face." },
        ]} />
      </Section>

      <section id="youth-parents" className="content-pad" style={{ padding: "88px 40px", background: "#F5F7FA", scrollMarginTop: 80 }}>
        <div className="grid-2" style={{ maxWidth: 1100, margin: "0 auto", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 56, alignItems: "center" }}>
          <div>
            <p className="section-tag">For parents</p>
            <h2 style={{ ...h2Style, marginBottom: 18 }}>We're on your team</h2>
            <p style={{ ...bodyStyle, marginBottom: 24 }}>
              Youth is part of 1AG's family ministry, led by Pastor Zach Sage. We'd love to meet you when you drop off.
              Have a question? Call the church office at {settings.phone} or email {settings.email}.
            </p>
            <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
              <CallButton settings={settings} kind="dark" />
              <DirectionsButton settings={settings} kind="outline" />
            </div>
          </div>
          <div style={{ borderRadius: 14, overflow: "hidden", boxShadow: "0 12px 40px rgba(0,0,0,0.14)", aspectRatio: "4 / 3" }}>
            <img src={img("meal")} alt="Students and families sharing a meal at 1AG" loading="lazy" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
          </div>
        </div>
      </section>

      <CtaBand image="youth" title={`See you Sunday at ${settings.youthTime.replace(":00", "").replace(" PM", "")}.`}
        body={`No sign-up needed. Just show up, and bring a friend. ${settings.address}.`}>
        <a href={directionsHref(settings.address)} target="_blank" rel="noreferrer" onClick={trackVisitDirections} style={whiteBtn}>Get directions</a>
      </CtaBand>
      <Footer navigate={navigate} settings={settings} />
    </div>
  );
}

// ─── OUTREACH ─────────────────────────────────────────────────────────────
export function OutreachPage({ navigate, settings, Footer }) {
  usePageTracking();
  return (
    <div style={{ paddingTop: 72, background: "white" }}>
      <PhotoHero image="outreach" tag="Community outreach" title="Love your neighbor. Literally."
        sub="We go beyond our walls to serve Jersey County, and we partner with ministry around the world.">
        <LinkButton href={MISSION_JERSEYVILLE_URL} onClick={trackVolunteer}>Serve with us</LinkButton>
        <CallButton settings={settings} />
      </PhotoHero>

      <PhotoSplit image="meal" alt="Neighbors sharing a meal at 1AG">
        <p className="section-tag">Here at home</p>
        <h2 style={{ ...h2Style, marginBottom: 18 }}>Mission: Jerseyville</h2>
        <p style={{ ...bodyStyle, marginBottom: 24 }}>
          Our church family serves neighbors right here in Jerseyville with hands-on outreach. No experience needed.
          Sign up and we'll let you know when and where you can help.
        </p>
        <LinkButton href={MISSION_JERSEYVILLE_URL} onClick={trackVolunteer}>Sign up to serve</LinkButton>
      </PhotoSplit>

      <section className="content-pad" style={{ padding: "0 40px 88px", background: "white" }}>
        <div style={{ maxWidth: 1100, margin: "0 auto", background: DARK, borderRadius: 16, padding: "52px 48px", display: "grid", gridTemplateColumns: "1.4fr 1fr", gap: 40, alignItems: "center" }} className="grid-2">
          <div>
            <p className="section-tag">Around the world</p>
            <h2 style={{ ...h2Style, color: "white", marginBottom: 18 }}>Hope for Jocotillo</h2>
            <p style={{ ...bodyStyle, color: "rgba(255,255,255,0.75)" }}>
              One partnership is close to our hearts: Marlon and Ana Lu Salguero's ministry in Jocotillo, Guatemala,
              where we're helping build a school and care for families.
            </p>
          </div>
          <div><LinkButton href={JOCOTILLO_URL}>Visit Hope for Jocotillo</LinkButton></div>
        </div>
      </section>

      <Section tag="Three ways to be part of it" title="Serve, give, pray">
        <CardGrid columns={3} items={[
          { title: "Serve", body: "Lend a hand at the next outreach. Use the sign-up above and we'll be in touch." },
          { title: "Give", body: "Your gifts help families here at home and reach people around the world. Give online anytime." },
          { title: "Pray", body: `Pray for our neighbors in need. Have a prayer request? Call ${settings.phone}.` },
        ]} />
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginTop: 32 }}>
          <LinkButton href={settings.givingUrl} kind="outline">Give online</LinkButton>
        </div>
      </Section>

      <CtaBand image="seniors" title="Going through a hard season?"
        body="You don't have to go to church here to ask for help or prayer. Call the church office, weekdays 9 to 5, and we'll do what we can.">
        <a href={telHref(settings.phone)} onClick={trackCall} style={whiteBtn}>Call {settings.phone}</a>
        <a href={`mailto:${settings.email}`} style={whiteGhost}>Email us</a>
      </CtaBand>
      <Footer navigate={navigate} settings={settings} />
    </div>
  );
}

// ─── SERVE ────────────────────────────────────────────────────────────────
export function ServePage({ navigate, settings, Footer }) {
  usePageTracking();
  return (
    <div style={{ paddingTop: 72, background: "white" }}>
      <PhotoHero image="greeter" tag="Volunteer at 1AG" title="There's a place for you to serve."
        sub="Sundays happen because everyday people use their gifts. Pick a team, and we'll train you and help you get started.">
        <LinkButton href={SIGN_UP_FORM_URL} onClick={trackVolunteer}>Sign up to serve</LinkButton>
        <CallButton settings={settings} />
      </PhotoHero>

      <Section tag="Serving teams" title="Find your team" intro="Not sure where you fit? Sign up anyway, and we'll help you find a team that matches your gifts.">
        <CardGrid columns={3} items={[
          { kicker: "Sunday mornings", title: "Welcome team", body: "Greet people at the door, help at the Welcome Center and serve coffee and donuts." },
          { kicker: "Sunday mornings", title: "NEXT Kids", body: "Help kids from newborn through 5th grade learn about Jesus. Background check required." },
          { kicker: "Sunday evenings", title: "Youth", body: "Invest in middle and high school students. Background check required." },
          { kicker: "Sundays and rehearsals", title: "Worship", body: "Sing or play on the worship team that leads our Sunday services." },
          { kicker: "Sunday mornings", title: "Production", body: "Run slides, sound or the livestream that reaches people at home." },
          { kicker: "Throughout the year", title: "Outreach", body: "Serve our neighbors in Jerseyville through Mission: Jerseyville and community events." },
        ]} />
      </Section>

      <PhotoSplit image="checkin" alt="Volunteers serving at 1AG" background="#F5F7FA">
        <p className="section-tag">What happens next</p>
        <h2 style={{ ...h2Style, marginBottom: 22 }}>Getting started is simple</h2>
        {[
          "Fill out the sign-up. It takes a couple of minutes.",
          "Someone from the team reaches out to talk about where you'd fit.",
          "Kids and youth teams complete a background check first, to keep everyone safe.",
        ].map((t, i) => (
          <div key={t} style={{ display: "flex", gap: 16, alignItems: "flex-start", marginBottom: 14 }}>
            <span style={{ flexShrink: 0, width: 32, height: 32, borderRadius: "50%", background: BLUE, color: "white", fontFamily: FONT, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center" }}>{i + 1}</span>
            <p style={{ ...bodyStyle, marginTop: 2 }}>{t}</p>
          </div>
        ))}
        <div style={{ marginTop: 18 }}>
          <LinkButton href={SIGN_UP_FORM_URL} onClick={trackVolunteer}>Count me in</LinkButton>
        </div>
      </PhotoSplit>
      <Footer navigate={navigate} settings={settings} />
    </div>
  );
}
