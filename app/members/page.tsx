
"use client";

import { useEffect, useState } from "react";
import { getSupabase } from "../../lib/supabase";

type Member = {
  id: string;
  full_name: string | null;
  city: string | null;
  bio: string | null;
  avatar_url: string | null;
};

export default function MembersPage() {
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function loadMembers() {
      const supabase = getSupabase();

      const { data: userData, error: userError } =
        await supabase.auth.getUser();

      if (userError || !userData.user) {
        window.location.assign("/login");
        return;
      }

      const { data, error } = await supabase
        .from("profiles")
        .select("id, full_name, city, bio, avatar_url")
        .order("updated_at", { ascending: false });

      if (error) {
        setMessage("Impossible de charger les membres : " + error.message);
      } else {
        setMembers(data || []);
      }

      setLoading(false);
    }

    loadMembers();
  }, []);

  return (
    <main style={styles.page}>
      <header style={styles.header}>
        <a href="/dashboard" style={styles.logo}>MOSA.</a>
        <a href="/dashboard" style={styles.back}>← Tableau de bord</a>
      </header>

      <section style={styles.container}>
        <p style={styles.eyebrow}>LA COMMUNAUTÉ MOSA</p>
        <h1 style={styles.title}>Découvre les talents.</h1>
        <p style={styles.subtitle}>
          Découvre les personnes, leurs compétences et leurs parcours.
          Chaque profil raconte une histoire.
        </p>

        <div style={styles.count}>
          {members.length} membre{members.length > 1 ? "s" : ""} inscrit
          {members.length > 1 ? "s" : ""}
        </div>

        {loading ? (
          <p style={styles.info}>Chargement des membres...</p>
        ) : message ? (
          <p style={styles.error}>{message}</p>
        ) : members.length === 0 ? (
          <p style={styles.info}>Aucun membre pour le moment.</p>
        ) : (
          <div style={styles.grid}>
            {members.map((member) => (
              <article key={member.id} style={styles.card}>
                <div style={styles.avatar}>
                  {member.avatar_url ? (
                    <img
                      src={member.avatar_url}
                      alt={member.full_name || "Membre MOSA"}
                      style={styles.avatarImage}
                    />
                  ) : (
                    "👤"
                  )}
                </div>

                <h2 style={styles.name}>
                  {member.full_name || "Membre MOSA"}
                </h2>

                <p style={styles.city}>
                  📍 {member.city || "Ville non renseignée"}
                </p>

                <p style={styles.bio}>
                  {member.bio || "Ce membre n'a pas encore ajouté de présentation."}
                </p>

                <a
                  href={`/members/${member.id}`}
                  style={styles.link}
                >
                  Voir le profil →
                </a>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

const styles: { [key: string]: React.CSSProperties } = {
  page: {
    minHeight: "100vh",
    background: "#0b0b0b",
    color: "white",
    padding: "25px 7%",
    fontFamily: "Arial, sans-serif",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    borderBottom: "1px solid #493a20",
    paddingBottom: 20,
  },
  logo: {
    color: "#d5ad62",
    fontSize: 25,
    fontWeight: 800,
    letterSpacing: 5,
    textDecoration: "none",
  },
  back: {
    color: "#d5ad62",
    textDecoration: "none",
  },
  container: {
    maxWidth: 1100,
    margin: "55px auto",
  },
  eyebrow: {
    color: "#d5ad62",
    fontSize: 11,
    letterSpacing: 3,
  },
  title: {
    fontSize: "clamp(32px, 5vw, 48px)",
    marginBottom: 10,
  },
  subtitle: {
    color: "#999",
    lineHeight: 1.7,
    maxWidth: 600,
  },
  count: {
    color: "#d5ad62",
    marginTop: 30,
    marginBottom: 20,
    fontSize: 14,
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
    gap: 22,
  },
  card: {
    background: "#151515",
    border: "1px solid #493a20",
    borderRadius: 15,
    padding: 24,
  },
  avatar: {
    width: 85,
    height: 85,
    borderRadius: "50%",
    overflow: "hidden",
    background: "#292116",
    border: "2px solid #d5ad62",
    display: "grid",
    placeItems: "center",
    fontSize: 35,
  },
  avatarImage: {
    width: "100%",
    height: "100%",
    objectFit: "cover",
  },
  name: {
    fontSize: 19,
    marginTop: 20,
    marginBottom: 8,
  },
  city: {
    color: "#d5ad62",
    fontSize: 13,
  },
  bio: {
    color: "#999",
    lineHeight: 1.6,
    minHeight: 65,
    fontSize: 14,
  },
  link: {
    display: "inline-block",
    color: "#d5ad62",
    fontWeight: 700,
    textDecoration: "none",
    marginTop: 12,
  },
  info: {
    color: "#aaa",
    marginTop: 30,
  },
  error: {
    color: "#ff8888",
    marginTop: 30,
  },
};
