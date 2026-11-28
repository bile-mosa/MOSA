
"use client";

import { useEffect, useState } from "react";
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

export default function PublicProfilePage() {
  const params = useParams();
  const id = params.id as string;

  const [member, setMember] = useState<Member | null>(null);
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [generatingPDF, setGeneratingPDF] = useState(false);

  useEffect(() => {
    async function loadMember() {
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

      if (error) {
        setErrorMessage("Impossible de charger ce profil.");
        setLoading(false);
        return;
      }

      if (!data) {
        setErrorMessage("Ce membre n'existe pas.");
        setLoading(false);
        return;
      }

      setMember(data as Member);

      const { data: projects, error: projectsError } = await supabase
        .from("achievements")
        .select("id, title, description, image_url, created_at")
        .eq("user_id", id)
        .order("created_at", { ascending: false });

      if (projectsError) {
        console.error(projectsError);
      } else {
        setAchievements(projects || []);
      }

      setLoading(false);
    }

    if (id) loadMember();
  }, [id]);

  function getWhatsAppLink(phone: string) {
    const cleanNumber = phone.replace(/\D/g, "");
    return `https://wa.me/${cleanNumber}`;
  }

  async function downloadCV() {
    if (!member) return;

    setGeneratingPDF(true);

    try {
      const doc = new jsPDF();
      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();
      const margin = 20;
      const contentWidth = pageWidth - margin * 2;
      let y = 68;

      const gold = [181, 139, 65] as [number, number, number];
      const black = [20, 20, 20] as [number, number, number];
      const grey = [95, 95, 95] as [number, number, number];

      // Préparer la photo du profil
      
async function getAvatarImage(): Promise<string | null> {
  if (!member.avatar_url) return null;

  try {
    const response = await fetch(member.avatar_url);
    if (!response.ok) return null;

    const blob = await response.blob();

    return await new Promise((resolve) => {
      const reader = new FileReader();

      reader.onloadend = () => {
        if (typeof reader.result === "string") {
          resolve(reader.result);
        } else {
          resolve(null);
        }
      };

      reader.onerror = () => resolve(null);
      reader.readAsDataURL(blob);
    });
  } catch (error) {
    console.error("Erreur de chargement de la photo :", error);
    return null;
  }
}


      function addPageIfNeeded(height: number) {
        if (y + height > pageHeight - 22) {
          doc.addPage();
          y = 22;
        }
      }

      function addSection(title: string) {
        addPageIfNeeded(18);
        y += 5;

        doc.setFont("helvetica", "bold");
        doc.setFontSize(13);
        doc.setTextColor(...gold);
        doc.text(title.toUpperCase(), margin, y);

        y += 3;
        doc.setDrawColor(...gold);
        doc.line(margin, y, pageWidth - margin, y);
        y += 8;
      }

      function addParagraph(value: string, fontSize = 10) {
        if (!value.trim()) return;

        doc.setFont("helvetica", "normal");
        doc.setFontSize(fontSize);
        doc.setTextColor(...grey);

        const lines = doc.splitTextToSize(value, contentWidth);

        for (const line of lines) {
          addPageIfNeeded(6);
          doc.text(line, margin, y);
          y += 6;
        }

        y += 3;
      }

      const avatar = await getAvatarImage();

      // En-tête noir et or
      doc.setFillColor(...black);
      doc.rect(0, 0, pageWidth, 55, "F");

      doc.setTextColor(...gold);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(23);
      doc.text("MOSA.", margin, 20);

      if (avatar) {
        doc.addImage(avatar, "JPEG", margin, 27, 23, 23);
      }

      const nameX = avatar ? 50 : margin;

      doc.setTextColor(255, 255, 255);
      doc.setFontSize(16);
      const nameLines = doc.splitTextToSize(
        member.full_name || "Membre MOSA",
        pageWidth - nameX - margin
      );
      doc.text(nameLines, nameX, 38);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(9);
      doc.setTextColor(220, 220, 220);
      doc.text("CURRICULUM VITAE", pageWidth - margin, 20, {
        align: "right",
      });

      // Identité
      addSection("Identité professionnelle");
      addParagraph(`Nom complet : ${member.full_name || "Non renseigné"}`);
      addParagraph(`Ville : ${member.city || "Non renseignée"}`);

      // Coordonnées
      addSection("Coordonnées professionnelles");

      if (member.public_email) {
        addParagraph(`E-mail : ${member.public_email}`);
      }

      if (member.whatsapp) {
        addParagraph(`WhatsApp : ${member.whatsapp}`);
      }

      if (!member.public_email && !member.whatsapp) {
        addParagraph("Aucune coordonnée professionnelle renseignée.");
      }

      // Présentation
      addSection("Présentation personnelle");
      addParagraph(
        member.bio || "Aucune présentation professionnelle renseignée."
      );

      // Compétences
      addSection("Compétences professionnelles");

      if (member.skills && member.skills.length > 0) {
        member.skills.forEach((skill) => {
          addParagraph(`${skill.name} — Niveau : ${skill.level}`);
        });
      } else {
        addParagraph("Aucune compétence renseignée.");
      }

      // Réalisations
      addSection("Réalisations professionnelles");

      if (achievements.length > 0) {
        achievements.forEach((project) => {
          addPageIfNeeded(15);

          doc.setFont("helvetica", "bold");
          doc.setFontSize(11);
          doc.setTextColor(...black);

          const titleLines = doc.splitTextToSize(
            project.title,
            contentWidth
          );

          titleLines.forEach((line: string) => {
            addPageIfNeeded(6);
            doc.text(line, margin, y);
            y += 6;
          });

          if (project.description) {
            addParagraph(project.description);
          }

          addPageIfNeeded(8);
          doc.setFont("helvetica", "italic");
          doc.setFontSize(9);
          doc.setTextColor(...grey);

          doc.text(
            `Date : ${new Date(project.created_at).toLocaleDateString("fr-FR")}`,
            margin,
            y
          );

          y += 9;
        });
      } else {
        addParagraph("Aucune réalisation renseignée.");
      }

      // Pied de page
      const totalPages = doc.getNumberOfPages();

      for (let page = 1; page <= totalPages; page++) {
        doc.setPage(page);
        doc.setDrawColor(...gold);
        doc.line(
          margin,
          pageHeight - 13,
          pageWidth - margin,
          pageHeight - 13
        );

        doc.setFont("helvetica", "normal");
        doc.setFontSize(8);
        doc.setTextColor(...grey);

        doc.text(
          "MOSA. - YOUR SKILLS. YOUR PROOF. YOUR FUTURE.",
          margin,
          pageHeight - 8
        );

        doc.text(
          `Page ${page}/${totalPages}`,
          pageWidth - margin,
          pageHeight - 8,
          { align: "right" }
        );
      }

      const fileName = (member.full_name || "Membre_MOSA")
        .trim()
        .replace(/[^a-zA-Z0-9_-]/g, "_");

      doc.save(`CV_${fileName}.pdf`);
    } catch (error) {
      console.error("Erreur de génération du CV :", error);
      alert("Impossible de générer le CV. Vérifie ta connexion et réessaie.");
    } finally {
      setGeneratingPDF(false);
    }
  }

  if (loading) {
    return <main style={styles.page}>Chargement du profil...</main>;
  }

  if (!member) {
    return (
      <main style={styles.page}>
        <header style={styles.header}>
          <a href="/dashboard" style={styles.logo}>MOSA.</a>
          <a href="/members" style={styles.back}>← Les membres</a>
        </header>
        <p style={styles.error}>{errorMessage}</p>
      </main>
    );
  }

  return (
    <main style={styles.page}>
      <header style={styles.header}>
        <a href="/dashboard" style={styles.logo}>MOSA.</a>
        <a href="/members" style={styles.back}>← Les membres</a>
      </header>

      <section style={styles.container}>
        <div style={styles.card}>
          <div style={styles.cover}>
            <span style={styles.coverText}>MOSA. PROFESSIONAL PROFILE</span>
          </div>

          <div style={styles.content}>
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

            <p style={styles.eyebrow}>PROFIL PROFESSIONNEL</p>

            <h1 style={styles.name}>
              {member.full_name || "Membre MOSA"}
            </h1>

            <p style={styles.city}>
              📍 {member.city || "Ville non renseignée"}
            </p>

            <div style={styles.divider} />

            <h2 style={styles.sectionTitle}>À propos de moi</h2>
            <p style={styles.bio}>
              {member.bio || "Ce membre n'a pas encore ajouté de présentation."}
            </p>

            <div style={styles.divider} />

            <h2 style={styles.sectionTitle}>Mes compétences</h2>

            {!member.skills || member.skills.length === 0 ? (
              <p style={styles.bio}>
                Aucune compétence ajoutée pour le moment.
              </p>
            ) : (
              <div style={styles.skillsContainer}>
                {member.skills.map((skill, index) => (
                  <div key={`${skill.name}-${index}`} style={styles.skillCard}>
                    <strong style={styles.skillName}>{skill.name}</strong>
                    <span style={styles.skillLevel}>
                      Niveau : {skill.level}
                    </span>
                  </div>
                ))}
              </div>
            )}

            <div style={styles.divider} />

            <h2 style={styles.sectionTitle}>Mes réalisations</h2>

            {achievements.length === 0 ? (
              <p style={styles.bio}>
                Aucune réalisation ajoutée pour le moment.
              </p>
            ) : (
              <div style={styles.projectsContainer}>
                {achievements.map((project) => (
                  <article key={project.id} style={styles.projectCard}>
                    {project.image_url && (
                      <img
                        src={project.image_url}
                        alt={project.title}
                        style={styles.projectImage}
                      />
                    )}

                    <div style={styles.projectContent}>
                      <h3 style={styles.projectTitle}>{project.title}</h3>
                      <p style={styles.projectDescription}>
                        {project.description || "Aucune description."}
                      </p>
                      <p style={styles.projectDate}>
                        Réalisé le{" "}
                        {new Date(project.created_at).toLocaleDateString("fr-FR")}
                      </p>
                    </div>
                  </article>
                ))}
              </div>
            )}

            <div style={styles.divider} />

            <h2 style={styles.sectionTitle}>Mon CV professionnel</h2>

            <p style={styles.bio}>
              Télécharge ton CV avec ta photo, tes coordonnées,
              ta présentation, tes compétences et tes réalisations.
            </p>

            <button
              type="button"
              onClick={downloadCV}
              disabled={generatingPDF}
              style={{
                ...styles.downloadButton,
                opacity: generatingPDF ? 0.6 : 1,
              }}
            >
              {generatingPDF
                ? "Préparation du CV..."
                : "📄 Télécharger mon CV en PDF"}
            </button>

            <div style={styles.divider} />

            <h2 style={styles.sectionTitle}>Me contacter</h2>

            <p style={styles.bio}>
              Tu souhaites collaborer avec ce professionnel ou lui proposer une opportunité ?
            </p>

            <div style={styles.contactContainer}>
              {member.whatsapp && (
                <a
                  href={getWhatsAppLink(member.whatsapp)}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={styles.whatsappButton}
                >
                  💬 Contacter sur WhatsApp
                </a>
              )}

              {member.public_email && (
                <a
                  href={`mailto:${member.public_email}`}
                  style={styles.emailButton}
                >
                  ✉️ Envoyer un e-mail
                </a>
              )}

              {!member.whatsapp && !member.public_email && (
                <p style={styles.bio}>
                  Ce membre n'a pas encore renseigné ses coordonnées publiques.
                </p>
              )}
            </div>

            <div style={styles.footer}>
              <p>YOUR SKILLS. YOUR PROOF. YOUR FUTURE.</p>
              <span>MEMBRE MOSA</span>
            </div>
          </div>
        </div>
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
    maxWidth: 850,
    margin: "55px auto",
  },
  card: {
    background: "#151515",
    border: "1px solid #493a20",
    borderRadius: 18,
    overflow: "hidden",
  },
  cover: {
    height: 170,
    background: "linear-gradient(120deg, #211a10, #594323, #17130d)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  coverText: {
    color: "#d5ad62",
    letterSpacing: 4,
    fontSize: 12,
  },
  content: {
    padding: "0 35px 35px",
  },
  avatar: {
    width: 125,
    height: 125,
    borderRadius: "50%",
    overflow: "hidden",
    background: "#292116",
    border: "4px solid #151515",
    marginTop: -65,
    display: "grid",
    placeItems: "center",
    fontSize: 45,
  },
  avatarImage: {
    width: "100%",
    height: "100%",
    objectFit: "cover",
  },
  eyebrow: {
    color: "#d5ad62",
    fontSize: 11,
    letterSpacing: 3,
    marginTop: 25,
  },
  name: {
    fontSize: "clamp(28px, 5vw, 42px)",
    marginBottom: 10,
  },
  city: {
    color: "#d5ad62",
  },
  divider: {
    height: 1,
    background: "#493a20",
    margin: "30px 0",
  },
  sectionTitle: {
    fontSize: 21,
    marginBottom: 15,
  },
  bio: {
    color: "#aaa",
    lineHeight: 1.9,
    fontSize: 16,
    whiteSpace: "pre-wrap",
  },
  skillsContainer: {
    display: "flex",
    flexWrap: "wrap",
    gap: 12,
  },
  skillCard: {
    display: "flex",
    flexDirection: "column",
    gap: 10,
    background: "#1b1b1b",
    border: "1px solid #493a20",
    borderRadius: 10,
    padding: 16,
    minWidth: 180,
  },
  skillName: {
    color: "white",
    fontSize: 15,
  },
  skillLevel: {
    color: "#d5ad62",
    fontSize: 13,
  },
  projectsContainer: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))",
    gap: 18,
  },
  projectCard: {
    background: "#1b1b1b",
    border: "1px solid #493a20",
    borderRadius: 10,
    overflow: "hidden",
  },
  projectImage: {
    width: "100%",
    height: 190,
    objectFit: "cover",
  },
  projectContent: {
    padding: 18,
  },
  projectTitle: {
    color: "#d5ad62",
    fontSize: 18,
    marginTop: 0,
  },
  projectDescription: {
    color: "#bbb",
    lineHeight: 1.7,
    whiteSpace: "pre-wrap",
  },
  projectDate: {
    color: "#777",
    fontSize: 12,
  },
  downloadButton: {
    display: "block",
    width: "100%",
    padding: 16,
    marginTop: 20,
    background: "#d5ad62",
    color: "#111",
    border: 0,
    borderRadius: 8,
    fontWeight: 800,
    fontSize: 15,
    cursor: "pointer",
  },
  contactContainer: {
    display: "flex",
    flexWrap: "wrap",
    gap: 15,
    marginTop: 20,
  },
  whatsappButton: {
    display: "inline-block",
    padding: "14px 20px",
    background: "#176b3a",
    color: "white",
    borderRadius: 8,
    textDecoration: "none",
    fontWeight: 700,
  },
  emailButton: {
    display: "inline-block",
    padding: "14px 20px",
    background: "#d5ad62",
    color: "#111",
    borderRadius: 8,
    textDecoration: "none",
    fontWeight: 700,
  },
  footer: {
    marginTop: 55,
    paddingTop: 20,
    borderTop: "1px solid #493a20",
    color: "#777",
    fontSize: 10,
    letterSpacing: 2,
    display: "flex",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: 10,
  },
  error: {
    color: "#ff8888",
    marginTop: 40,
  },
};
