
const features = [
  {
    n: "01",
    t: "Build your profile",
    d: "Bring your skills, experience and professional story together in one shareable place.",
  },
  {
    n: "02",
    t: "Add real achievements",
    d: "Describe projects and work you have completed, and attach supporting evidence.",
  },
  {
    n: "03",
    t: "Request confirmation",
    d: "Invite a client, colleague or organization to confirm a specific achievement.",
  },
];

export default function Home() {
  return (
    <main>
      <nav className="nav">
        <a className="brand" href="/">
          <span className="brand-mark">M</span>MOSA
        </a>

        <span className="nav-note">
          A more human way to show what you can do.
        </span>

        <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
          <a className="nav-link" href="#how">
            How it works ↗
          </a>
          <a className="button ghost" href="/login">
            Log in
          </a>
          <a className="button primary" href="/signup">
            Create account ↗
          </a>
        </div>
      </nav>

      <section className="hero">
        <div className="eyebrow">
          ● YOUR SKILLS. YOUR PROOF. YOUR FUTURE.
        </div>

        <h1>
          Let your work
          <br />
          <span>speak for itself.</span>
        </h1>

        <p className="hero-copy">
          Build a professional profile around the skills you have and the work
          you have done. Share achievements with evidence people can check.
        </p>

        <div className="actions">
          <a className="button primary" href="/signup">
            Get started →
          </a>
          <a className="button ghost" href="/login">
            Log in
          </a>
          <a className="button ghost" href="#principles">
            Our principles
          </a>
        </div>

        <div className="hero-foot">
          <span>01 / A PORTABLE PROFESSIONAL STORY</span>
          <span>DESIGNED FOR A WORLD WITHOUT BORDERS</span>
        </div>

        <div className="orb orb-one" />
        <div className="orb orb-two" />
      </section>

      <section className="section" id="how">
        <div>
          <div className="eyebrow">HOW MOSA WORKS</div>
          <h2>
            More than a list
            <br />
            of skills.
          </h2>
          <p>
            A skill is a start. A real achievement, with clear evidence and
            transparent confirmation, tells a fuller story.
          </p>
        </div>

        <div>
          {features.map((f) => (
            <article className="feature" key={f.n}>
              <span className="feature-number">{f.n}</span>
              <div>
                <h3>{f.t}</h3>
                <p>{f.d}</p>
              </div>
              <span className="feature-arrow">↗</span>
            </article>
          ))}
        </div>
      </section>

      <section className="principles" id="principles">
        <div>
          <div className="eyebrow">TRUST, WITH TRANSPARENCY</div>
          <h2>
            Clear proof.
            <br />
            <span>Clear provenance.</span>
          </h2>
        </div>

        <p>
          MOSA distinguishes what a person declares, what another person
          confirms, and what an authorized organization verifies. These are
          different levels of evidence — never interchangeable badges.
        </p>
      </section>

      <footer className="footer">
        <a className="brand" href="/">
          <span className="brand-mark">M</span>MOSA
        </a>
        <span>Your Skills. Your Proof. Your Future.</span>
        <span>Concept preview · 2026</span>
      </footer>
    </main>
  );
}
