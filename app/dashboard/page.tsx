
"use client";

import { useEffect, useState } from "react";
import { getSupabase } from "../../lib/supabase";

export default function DashboardPage() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const supabase = getSupabase();

    async function loadUser() {
      const { data, error } = await supabase.auth.getUser();

      if (error || !data.user) {
        window.location.assign("/login");
        return;
      }

      setUser(data.user);
      setLoading(false);
    }

    loadUser();
  }, []);

  async function logout() {
    await getSupabase().auth.signOut();
    window.location.assign("/login");
  }

  const sections = [
    {
      icon: "👤",
      title: "Mon profil",
      description: "Présente-toi professionnellement.",
      url: "/profile",
    },
    {
      icon: "⚡",
      title: "Mes compétences",
      description: "Montre ce que tu sais faire.",
      url: "/skills",
    },
    {
      icon: "🏆",
      title: "Mes réalisations",
      description: "Présente tes projets et expériences.",
      url: "/achievements",
    },
    {
      icon: "📁",
      title: "Mes preuves",
      description: "Rassemble les preuves de ton travail.",
      url: "/proofs",
    },
  ];

  if (loading) {
    return (
      <main style={styles.page}>
        Chargement de ton espace MOSA...
      </main>
    );
  }

  return (
    <main style={styles.page}>
      <header style={styles.header}>
        <h1 style={styles.logo}>MOSA.</h1>
        <span style={styles.status}>● CONNECTÉ</span>
      </header>

      <section style={styles.hero}>
        <p style={styles.eyebrow}>MON ESPACE PERSONNEL</p>
        <h2 style={styles.heading}>Bienvenue sur MOSA.</h2>
        <p style={styles.subtitle}>
          Construis ton avenir. Montre tes compétences.
          Prouve ta valeur.
        </p>
        <p style={styles.email}>{user?.email}</p>
      </section>

      <section>
        <h2 style={styles.sectionTitle}>Mon espace de travail</h2>
        <div style={styles.grid}>
          {sections.map((item) => (
            <a key={item.title} href={item.url} style={styles.card}>
              <span style={styles.icon}>{item.icon}</span>
              <h3 style={styles.cardTitle}>{item.title}</h3>
              <p style={styles.description}>{item.description}</p>
              <span style={styles.link}>Ouvrir →</span>
            </a>
          ))}
        </div>
      </section>

      <footer style={styles.footer}>
        <p>YOUR SKILLS. YOUR PROOF. YOUR FUTURE.</p>
        <button onClick={logout} style={styles.logout}>
          Se déconnecter
        </button>
      </footer>
    </main>
  );
}

const styles: { [key: string]: React.CSSProperties } = {
  page: {
    minHeight: "100vh",
    background: "#0b0b0b",
    color: "white",
    padding: "30px 7%",
    fontFamily: "Arial, sans-serif",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    borderBottom: "1px solid #302719",
    paddingBottom: 20,
  },
  logo: {
    color: "#d5ad62",
    letterSpacing: 5,
    fontSize: 27,
  },
  status: {
    color: "#8fc99b",
    fontSize: 11,
    letterSpacing: 2,
  },
  hero: {
    padding: "55px 0 45px",
  },
  eyebrow: {
    color: "#d5ad62",
    fontSize: 12,
    letterSpacing: 3,
  },
  heading: {
    fontSize: "clamp(32px, 5vw, 52px)",
    margin: "15px 0",
  },
  subtitle: {
    color: "#aaa",
    lineHeight: 1.7,
    maxWidth: 550,
  },
  email: {
    color: "#d5ad62",
    marginTop: 22,
  },
  sectionTitle: {
    fontSize: 22,
    marginBottom: 25,
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: 20,
  },
  card: {
    display: "block",
    background: "#151515",
    border: "1px solid #493a20",
    borderRadius: 14,
    padding: 25,
    color: "white",
    textDecoration: "none",
    transition: "border-color 0.2s",
  },
  icon: {
    fontSize: 30,
  },
  cardTitle: {
    fontSize: 19,
    marginTop: 20,
  },
  description: {
    color: "#999",
    lineHeight: 1.6,
    minHeight: 45,
  },
  link: {
    color: "#d5ad62",
    fontWeight: 700,
  },
  footer: {
    marginTop: 65,
    paddingTop: 25,
    borderTop: "1px solid #302719",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 20,
    color: "#777",
    fontSize: 11,
    letterSpacing: 2,
  },
  logout: {
    background: "#d5ad62",
    color: "#111",
    border: 0,
    borderRadius: 8,
    padding: "12px 20px",
    cursor: "pointer",
    fontWeight: 700,
  },
};
