
"use client";

import { useEffect, useState, type CSSProperties } from "react";
import { useParams } from "next/navigation";
import { jsPDF } from "jspdf";
import { getSupabase } from "../../../lib/supabase";

type Skill = {
  name: string;
  level: "Débutant" | "Intermédiaire" | "Avancé";
};

type Achievement = {
  id: string;
  title: string;
  description: string | null;
  image_url: string | null;
  created_at: string;
};

type Member = {
  id: string;
  full_name: string | null;
  city: string | null;
  bio: string | null;
  avatar_url: string | null;
  skills: Skill[] | null;
  whatsapp: string | null;
  public_email: string | null;
};

const styles: Record<string, CSSProperties> = {
  page: {
    minHeight: "100vh",
    background: "#f5f6fa",
    color: "#172033",
    padding: "40px 20px",
    fontFamily: "Arial, sans-serif",
  },
  container: {
    maxWidth: "900px",
    margin: "0 auto",
  },
  card: {
    background: "#ffffff",
    borderRadius: "18px",
    padding: "28px",
    marginBottom: "22px",
    boxShadow: "0 4px 20px rgba(0,0,0,0.05)",
  },
  button: {
    display: "inline-block",
    padding: "12px 18px",
    borderRadius: "10px",
    border: "none",
    background: "#172033",
    color: "#ffffff",
    textDecoration: "none",
    cursor: "pointer",
    fontWeight: 600,
    margin: "5px",
  },
};

function getWhatsAppLink(phone: string) {
  const cleanNumber = phone.replace(/\D/g, "");
  return `https://wa.me/${cleanNumber}`;
}

export default function PublicProfilePage() {
  const params = useParams();
  const rawId = params?.id;
  const id = Array.isArray(rawId) ? rawId[0] : rawId;

  const [member, setMember] = useState<Member | null>(null);
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [generatingPDF, setGeneratingPDF] = useState(false);
  const [copyMessage, setCopyMessage] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadMember() {
      if (!id) {
        setErrorMessage("Profil introuvable : identifiant manquant.");
        setLoading(false);
        return;
      }

      try {
        const supabase = getSupabase();
        const { data: userData, error: userError } =
          await supabase.auth.getUser();

        if (userError || !userData.user) {
          window.location.assign("/login");
          return;
        }

        const { data, error } = await supabase
          .from("profiles")
          .select(
            "id, full_name, city, bio, avatar_url, skills, whatsapp, public_email"
          )
          .eq("id", id)
          .maybeSingle();

        if (cancelled) return;

        if (error) {
          console.error("Erreur de chargement du profil :", error);
          setErrorMessage("Impossible de charger ce profil.");
          return;
        }

        if (!data) {
          setErrorMessage("Ce membre n'existe pas.");
          return;
        }

        setMember(data as unknown as Member);

        const { data: projects, error: projectsError } = await supabase
          .from("achievements")
          .select("id, title, description, image_url, created_at")
          .eq("user_id", id)
          .order("created_at", { ascending: false });

        if (cancelled) return;

        if (projectsError) {
          console.error(
            "Erreur de chargement des réalisations :",
            projectsError
          );
        } else {
          setAchievements((projects || []) as Achievement[]);
        }
      } catch (error) {
        console.error("Erreur inattendue :", error);
        if (!cancelled) {
          setErrorMessage("Une erreur est survenue pendant le chargement.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadMember();

    return () => {
      cancelled = true;
    };
  }, [id]);

  async function copyProfileLink() {
    const profileUrl = window.location.href;

    try {
      await navigator.clipboard.writeText(profileUrl);
      setCopyMessage("Lien copié avec succès !");
    } catch {
      const textArea = document.createElement("textarea");
      textArea.value = profileUrl;
      textArea.style.position = "fixed";
      textArea.style.opacity = "0";
      document.body.appendChild(textArea);
      textArea.select();

      const copied = document.execCommand("copy");
      document.body.removeChild(textArea);

      setCopyMessage(
        copied
          ? "Lien copié avec succès !"
          : "Impossible de copier le lien. Copie l'adresse du navigateur."
      );
    }

    window.setTimeout(() => setCopyMessage(""), 3000);
  }

  async function shareProfile() {
    const profileUrl = window.location.href;
    const shareData = {
      title: `${member?.full_name || "Profil MOSA"} - MOSA`,
      text: `Découvre mon profil professionnel sur MOSA.`,
      url: profileUrl,
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
        return;
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") {
          return;
        }
      }
    }

    window.open(
      `https://wa.me/?text=${encodeURIComponent(
        `${shareData.text} ${profileUrl}`
      )}`,
      "_blank",
      "noopener,noreferrer"
    );
  }

  function downloadCV() {
    if (!member) return;

    setGeneratingPDF(true);

    try {
      const pdf = new jsPDF();
      let y = 25;

      pdf.setFontSize(22);
      pdf.text(member.full_name || "Profil MOSA", 20, y);
      y += 12;

      pdf.setFontSize(11);
      pdf.text(`Ville : ${member.city || "Non renseignée"}`, 20, y);
      y += 15;

      pdf.setFontSize(15);
      pdf.text("À propos", 20, y);
      y += 8;

      pdf.setFontSize(11);
      const bio = pdf.splitTextToSize(
        member.bio || "Aucune biographie renseignée.",
        170
      );
      pdf.text(bio, 20, y);
      y += bio.length * 6 + 10;

      pdf.setFontSize(15);
      pdf.text("Compétences", 20, y);
      y += 9;

      pdf.setFontSize(11);
      if (member.skills?.length) {
        member.skills.forEach((skill) => {
          if (y > 270) {
            pdf.addPage();
            y = 20;
          }
          pdf.text(`- ${skill.name} : ${skill.level}`, 20, y);
          y += 8;
        });
      } else {
        pdf.text("Aucune compétence renseignée.", 20, y);
        y += 8;
      }

      y += 8;
      if (y > 260) {
        pdf.addPage();
        y = 20;
      }

      pdf.setFontSize(15);
      pdf.text("Réalisations", 20, y);
      y += 9;

      pdf.setFontSize(11);
      if (achievements.length) {
        achievements.forEach((achievement) => {
          const lines = pdf.splitTextToSize(
            `${achievement.title} - ${achievement.description || ""}`,
            170
          );

          if (y + lines.length * 6 > 280) {
            pdf.addPage();
            y = 20;
          }

          pdf.text(lines, 20, y);
          y += lines.length * 6 + 5;
        });
      } else {
        pdf.text("Aucune réalisation renseignée.", 20, y);
      }

      pdf.save("CV-MOSA.pdf");
    } catch (error) {
      console.error("Erreur lors de la création du PDF :", error);
      alert("Impossible de générer le CV.");
    } finally {
      setGeneratingPDF(false);
    }
  }

  if (loading) {
    return (
      <main style={styles.page}>
        <div style={styles.container}>
          <p>Chargement du profil...</p>
        </div>
      </main>
    );
  }

  if (errorMessage || member === null) {
    return (
      <main style={styles.page}>
        <div style={styles.container}>
          <div style={styles.card}>
            <h2>Profil indisponible</h2>
            <p>{errorMessage || "Ce profil est introuvable."}</p>
            <a href="/members" style={styles.button}>
              Retour aux membres
            </a>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main style={styles.page}>
      <div style={styles.container}>
        <div style={styles.card}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "22px",
              flexWrap: "wrap",
            }}
          >
            {member.avatar_url ? (
              <img
                src={member.avatar_url}
                alt={member.full_name || "Photo du membre"}
                style={{
                  width: "115px",
                  height: "115px",
                  borderRadius: "50%",
                  objectFit: "cover",
                }}
              />
            ) : (
              <div
                style={{
                  width: "115px",
                  height: "115px",
                  borderRadius: "50%",
                  background: "#e5e7eb",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "40px",
                }}
              >
                👤
              </div>
            )}

            <div>
              <h1 style={{ margin: "0 0 8px", fontSize: "28px" }}>
                {member.full_name || "Membre MOSA"}
              </h1>
              <p style={{ color: "#64748b", margin: 0 }}>
                📍 {member.city || "Ville non renseignée"}
              </p>
              <p style={{ color: "#64748b" }}>Profil professionnel MOSA</p>
            </div>
          </div>

          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: "8px",
              marginTop: "18px",
            }}
          >
            <button
              onClick={copyProfileLink}
              style={{ ...styles.button, background: "#2563eb" }}
            >
              Copier mon lien
            </button>

            <button
              onClick={shareProfile}
              style={{ ...styles.button, background: "#16a34a" }}
            >
              Partager mon profil
            </button>

            <button
              onClick={downloadCV}
              disabled={generatingPDF}
              style={{
                ...styles.button,
                opacity: generatingPDF ? 0.6 : 1,
              }}
            >
              {generatingPDF ? "Préparation..." : "Télécharger mon CV PDF"}
            </button>
          </div>

          {copyMessage && (
            <p
              role="status"
              style={{
                color: "#15803d",
                fontWeight: 600,
                marginTop: "10px",
              }}
            >
              {copyMessage}
            </p>
          )}
        </div>

        <section style={styles.card}>
          <h2>À propos</h2>
          <p style={{ lineHeight: 1.8, color: "#475569" }}>
            {member.bio || "Ce membre n'a pas encore ajouté de biographie."}
          </p>
        </section>

        <section style={styles.card}>
          <h2>Compétences</h2>

          {member.skills && member.skills.length > 0 ? (
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: "10px",
              }}
            >
              {member.skills.map((skill, index) => (
                <div
                  key={`${skill.name}-${index}`}
                  style={{
                    background: "#eef2ff",
                    padding: "12px 15px",
                    borderRadius: "10px",
                  }}
                >
                  <strong>{skill.name}</strong>
                  <div
                    style={{
                      fontSize: "12px",
                      color: "#64748b",
                      marginTop: "4px",
                    }}
                  >
                    {skill.level}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p>Aucune compétence renseignée pour le moment.</p>
          )}
        </section>

        <section style={styles.card}>
          <h2>Réalisations et projets</h2>

          {achievements.length > 0 ? (
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                gap: "18px",
              }}
            >
              {achievements.map((achievement) => (
                <article
                  key={achievement.id}
                  style={{
                    border: "1px solid #e5e7eb",
                    borderRadius: "12px",
                    overflow: "hidden",
                  }}
                >
                  {achievement.image_url && (
                    <img
                      src={achievement.image_url}
                      alt={achievement.title}
                      style={{
                        width: "100%",
                        height: "170px",
                        objectFit: "cover",
                      }}
                    />
                  )}

                  <div style={{ padding: "15px" }}>
                    <h3 style={{ marginTop: 0 }}>{achievement.title}</h3>
                    <p style={{ color: "#64748b", lineHeight: 1.6 }}>
                      {achievement.description || "Aucune description."}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <p>Ce membre n'a pas encore publié de réalisation.</p>
          )}
        </section>

        <section style={styles.card}>
          <h2>Contacter ce membre</h2>

          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: "10px",
            }}
          >
            {member.whatsapp && (
              <a
                href={getWhatsAppLink(member.whatsapp)}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  ...styles.button,
                  background: "#16a34a",
                }}
              >
                Contacter sur WhatsApp
              </a>
            )}

            {member.public_email && (
              <a
                href={`mailto:${member.public_email}`}
                style={{
                  ...styles.button,
                  background: "#2563eb",
                }}
              >
                Envoyer un e-mail
              </a>
            )}

            {!member.whatsapp && !member.public_email && (
              <p>Ce membre n'a pas encore renseigné ses contacts.</p>
            )}
          </div>
        </section>

        <div style={{ textAlign: "center", padding: "15px" }}>
          <a href="/members" style={{ color: "#475569" }}>
            ← Retour à la liste des membres
          </a>
          <p style={{ color: "#94a3b8", fontSize: "13px" }}>
            Présenté avec MOSA
          </p>
        </div>
      </div>
    </main>
  );
}
