
"use client";

import { useEffect, useState } from "react";
import { getSupabase } from "../../lib/supabase";

type Achievement = {
  id: string;
  title: string;
  description: string | null;
  image_url: string | null;
  created_at: string;
};

export default function AchievementsPage() {
  const [userId, setUserId] = useState("");
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [image, setImage] = useState<File | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  const supabase = getSupabase();

  useEffect(() => {
    async function loadAchievements() {
      const { data, error } = await supabase.auth.getUser();

      if (error || !data.user) {
        window.location.assign("/login");
        return;
      }

      setUserId(data.user.id);

      const { data: rows, error: loadError } = await supabase
        .from("achievements")
        .select("*")
        .eq("user_id", data.user.id)
        .order("created_at", { ascending: false });

      if (loadError) {
        setMessage(loadError.message);
      } else {
        setAchievements(rows || []);
      }

      setLoading(false);
    }

    loadAchievements();
  }, []);

  async function addAchievement(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!userId || !title.trim()) return;

    setSaving(true);
    setMessage("");

    let imageUrl: string | null = null;

    if (image) {
      if (!image.type.startsWith("image/")) {
        setMessage("Choisis un fichier image valide.");
        setSaving(false);
        return;
      }

      if (image.size > 5 * 1024 * 1024) {
        setMessage("L'image ne doit pas dépasser 5 Mo.");
        setSaving(false);
        return;
      }

      const extension = image.name.split(".").pop()?.toLowerCase() || "jpg";
      const path = `${userId}/${crypto.randomUUID()}.${extension}`;

      const { error: uploadError } = await supabase.storage
        .from("achievements")
        .upload(path, image);

      if (uploadError) {
        setMessage(uploadError.message);
        setSaving(false);
        return;
      }

      const { data: publicData } = supabase.storage
        .from("achievements")
        .getPublicUrl(path);

      imageUrl = publicData.publicUrl;
    }

    const { data: newAchievement, error } = await supabase
      .from("achievements")
      .insert({
        user_id: userId,
        title: title.trim(),
        description: description.trim(),
        image_url: imageUrl,
      })
      .select()
      .single();

    if (error) {
      setMessage(error.message);
      setSaving(false);
      return;
    }

    setAchievements((previous) => [newAchievement, ...previous]);
    setTitle("");
    setDescription("");
    setImage(null);

    const fileInput = document.getElementById("achievement-image") as HTMLInputElement;
    if (fileInput) fileInput.value = "";

    setMessage("Réalisation ajoutée avec succès !");
    setSaving(false);
  }

  async function deleteAchievement(item: Achievement) {
    const confirmed = window.confirm("Supprimer cette réalisation ?");
    if (!confirmed) return;

    const { error } = await supabase
      .from("achievements")
      .delete()
      .eq("id", item.id)
      .eq("user_id", userId);

    if (error) {
      setMessage(error.message);
      return;
    }

    if (item.image_url) {
      const marker = "/storage/v1/object/public/achievements/";
      const position = item.image_url.indexOf(marker);

      if (position !== -1) {
        const imagePath = item.image_url.substring(position + marker.length);
        await supabase.storage.from("achievements").remove([imagePath]);
      }
    }

    setAchievements((previous) =>
      previous.filter((achievement) => achievement.id !== item.id)
    );

    setMessage("Réalisation supprimée.");
  }

  if (loading) {
    return <main style={styles.page}>Chargement...</main>;
  }

  return (
    <main style={styles.page}>
      <header style={styles.header}>
        <a href="/dashboard" style={styles.logo}>MOSA.</a>
        <a href="/dashboard" style={styles.back}>← Tableau de bord</a>
      </header>

      <section style={styles.container}>
        <h1 style={styles.heading}>Mes réalisations</h1>
        <p style={styles.subtitle}>
          Montre concrètement ce que tu sais faire.
        </p>

        <form onSubmit={addAchievement} style={styles.form}>
          <h2 style={styles.sectionTitle}>Ajouter un projet</h2>

          <label style={styles.label}>Nom du projet</label>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Ex : Création d'un site web"
            required
            style={styles.input}
          />

          <label style={styles.label}>Description</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Décris le travail que tu as réalisé..."
            rows={5}
            style={styles.input}
          />

          <label style={styles.label}>Photo du projet (facultatif)</label>
          <input
            id="achievement-image"
            type="file"
            accept="image/*"
            onChange={(e) => setImage(e.target.files?.[0] || null)}
            style={styles.file}
          />

          <button type="submit" disabled={saving} style={styles.button}>
            {saving ? "Enregistrement..." : "+ Ajouter ma réalisation"}
          </button>
        </form>

        {message && <p style={styles.message}>{message}</p>}

        <h2 style={styles.sectionTitle}>Mes projets enregistrés</h2>

        {achievements.length === 0 ? (
          <p style={styles.empty}>
            Tu n'as pas encore ajouté de réalisation.
          </p>
        ) : (
          <div style={styles.grid}>
            {achievements.map((item) => (
              <article key={item.id} style={styles.card}>
                {item.image_url && (
                  <img
                    src={item.image_url}
                    alt={item.title}
                    style={styles.projectImage}
                  />
                )}

                <div style={styles.cardContent}>
                  <h3 style={styles.projectTitle}>{item.title}</h3>
                  <p style={styles.description}>
                    {item.description || "Aucune description."}
                  </p>

                  <p style={styles.date}>
                    {new Date(item.created_at).toLocaleDateString("fr-FR")}
                  </p>

                  <button
                    type="button"
                    onClick={() => deleteAchievement(item)}
                    style={styles.deleteButton}
                  >
                    Supprimer ×
                  </button>
                </div>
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
    maxWidth: 900,
    margin: "50px auto",
  },
  heading: {
    color: "#d5ad62",
    fontSize: 32,
  },
  subtitle: {
    color: "#aaa",
    marginBottom: 30,
  },
  form: {
    background: "#151515",
    border: "1px solid #493a20",
    borderRadius: 14,
    padding: 25,
    marginBottom: 40,
  },
  sectionTitle: {
    color: "#d5ad62",
    fontSize: 21,
    marginBottom: 20,
  },
  label: {
    display: "block",
    marginBottom: 8,
    color: "#ddd",
  },
  input: {
    display: "block",
    width: "100%",
    padding: 14,
    marginBottom: 20,
    borderRadius: 8,
    border: "1px solid #493a20",
    background: "#171717",
    color: "white",
    boxSizing: "border-box",
    fontFamily: "Arial",
  },
  file: {
    display: "block",
    marginBottom: 20,
    color: "#aaa",
  },
  button: {
    padding: 14,
    background: "#d5ad62",
    color: "#111",
    border: 0,
    borderRadius: 8,
    fontWeight: 700,
    cursor: "pointer",
  },
  message: {
    color: "#d5ad62",
    marginBottom: 25,
  },
  empty: {
    color: "#888",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
    gap: 20,
  },
  card: {
    background: "#151515",
    border: "1px solid #493a20",
    borderRadius: 12,
    overflow: "hidden",
  },
  projectImage: {
    width: "100%",
    height: 190,
    objectFit: "cover",
  },
  cardContent: {
    padding: 18,
  },
  projectTitle: {
    color: "#d5ad62",
    fontSize: 19,
  },
  description: {
    color: "#bbb",
    lineHeight: 1.7,
    whiteSpace: "pre-wrap",
  },
  date: {
    color: "#777",
    fontSize: 12,
  },
  deleteButton: {
    color: "#d5ad62",
    background: "transparent",
    border: 0,
    cursor: "pointer",
    padding: 0,
  },
};
