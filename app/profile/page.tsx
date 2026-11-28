
"use client";

import { useEffect, useState } from "react";
import { getSupabase } from "../../lib/supabase";

export default function ProfilePage() {
  const [name, setName] = useState("");
  const [city, setCity] = useState("");
  const [bio, setBio] = useState("");
  const [email, setEmail] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [publicEmail, setPublicEmail] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [userId, setUserId] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function loadProfile() {
      const supabase = getSupabase();
      const { data, error } = await supabase.auth.getUser();

      if (error || !data.user) {
        window.location.assign("/login");
        return;
      }

      const user = data.user;

      setUserId(user.id);
      setEmail(user.email || "");

      const { data: profile } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .maybeSingle();

      const metadata = user.user_metadata || {};

      setName(profile?.full_name || metadata.full_name || "");
      setCity(profile?.city || metadata.city || "");
      setBio(profile?.bio || metadata.bio || "");
      setAvatarUrl(profile?.avatar_url || metadata.avatar_url || "");
      setWhatsapp(profile?.whatsapp || "");
      setPublicEmail(profile?.public_email || "");

      setLoading(false);
    }

    loadProfile();
  }, []);

  async function saveToDatabase(
    currentName: string,
    currentCity: string,
    currentBio: string,
    currentAvatar: string,
    currentWhatsapp: string,
    currentPublicEmail: string
  ) {
    const { error } = await getSupabase()
      .from("profiles")
      .upsert(
        {
          id: userId,
          full_name: currentName,
          city: currentCity,
          bio: currentBio,
          avatar_url: currentAvatar,
          whatsapp: currentWhatsapp,
          public_email: currentPublicEmail,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "id" }
      );

    return error;
  }

  async function uploadAvatar(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];

    if (!file) return;

    setMessage("");

    if (!file.type.startsWith("image/")) {
      setMessage("Choisis un fichier image.");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setMessage("La photo ne doit pas dépasser 5 Mo.");
      e.target.value = "";
      return;
    }

    setUploading(true);

    const supabase = getSupabase();
    const { data: userData, error: userError } =
      await supabase.auth.getUser();

    if (userError || !userData.user) {
      setMessage("Tu dois être connecté pour ajouter une photo.");
      setUploading(false);
      return;
    }

    const user = userData.user;
    const extension = file.name.split(".").pop()?.toLowerCase() || "jpg";
    const filePath = `${user.id}/${crypto.randomUUID()}.${extension}`;

    const { error: uploadError } = await supabase.storage
      .from("avatars")
      .upload(filePath, file, {
        contentType: file.type,
      });

    if (uploadError) {
      setMessage("Erreur lors de l'envoi : " + uploadError.message);
      setUploading(false);
      return;
    }

    const { data: publicData } = supabase.storage
      .from("avatars")
      .getPublicUrl(filePath);

    const newAvatarUrl = publicData.publicUrl;

    const { error: updateError } = await supabase.auth.updateUser({
      data: {
        full_name: name,
        city,
        bio,
        avatar_url: newAvatarUrl,
      },
    });

    if (updateError) {
      setMessage("Erreur : " + updateError.message);
      setUploading(false);
      return;
    }

    const dbError = await saveToDatabase(
      name,
      city,
      bio,
      newAvatarUrl,
      whatsapp,
      publicEmail
    );

    if (dbError) {
      setMessage("Photo envoyée, mais erreur de sauvegarde : " + dbError.message);
      setUploading(false);
      return;
    }

    setAvatarUrl(newAvatarUrl);
    setMessage("Ta photo et ton profil ont été enregistrés !");
    setUploading(false);
    e.target.value = "";
  }

  async function saveProfile(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setMessage("");

    const { error: authError } = await getSupabase().auth.updateUser({
      data: {
        full_name: name,
        city,
        bio,
        avatar_url: avatarUrl,
      },
    });

    if (authError) {
      setMessage("Erreur : " + authError.message);
      setSaving(false);
      return;
    }

    const dbError = await saveToDatabase(
      name,
      city,
      bio,
      avatarUrl,
      whatsapp,
      publicEmail
    );

    setSaving(false);

    if (dbError) {
      setMessage("Erreur de sauvegarde : " + dbError.message);
      return;
    }

    setMessage("Ton profil a été enregistré avec succès !");
  }

  if (loading) {
    return (
      <main style={styles.page}>
        Chargement de ton profil...
      </main>
    );
  }

  return (
    <main style={styles.page}>
      <header style={styles.header}>
        <a href="/dashboard" style={styles.logo}>MOSA.</a>
        <a href="/dashboard" style={styles.back}>← Tableau de bord</a>
      </header>

      <section style={styles.container}>
        <p style={styles.eyebrow}>TON IDENTITÉ PROFESSIONNELLE</p>
        <h1 style={styles.title}>Mon profil</h1>
        <p style={styles.subtitle}>
          Présente-toi et raconte ton histoire professionnelle.
        </p>

        <div style={styles.card}>
          <div style={styles.avatar}>
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt="Photo de profil"
                style={styles.avatarImage}
              />
            ) : (
              "👤"
            )}
          </div>

          <label style={styles.photoButton}>
            {uploading ? "Envoi de la photo..." : "📷 Changer ma photo"}
            <input
              type="file"
              accept="image/*"
              onChange={uploadAvatar}
              disabled={uploading}
              style={styles.fileInput}
            />
          </label>

          <p style={styles.photoInfo}>Image de 5 Mo maximum</p>

          <h2 style={styles.name}>{name || "Ton nom complet"}</h2>
          <p style={styles.email}>{email}</p>

          <form onSubmit={saveProfile}>
            <label style={styles.label}>Nom complet</label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ton nom complet"
              style={styles.input}
            />

            <label style={styles.label}>Ville</label>
            <input
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="Exemple : Abidjan"
              style={styles.input}
            />

            <label style={styles.label}>Présentation personnelle</label>
            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Parle de tes compétences, de ton expérience et de tes objectifs..."
              style={{ ...styles.input, minHeight: 140, resize: "vertical" }}
            />

            <div style={styles.contactSection}>
              <h3 style={styles.contactTitle}>Mes coordonnées professionnelles</h3>
              <p style={styles.contactInfo}>
                Ces coordonnées seront visibles sur ton profil public pour permettre aux recruteurs de te contacter.
              </p>

              <label style={styles.label}>Numéro WhatsApp</label>
              <input
                type="tel"
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                placeholder="Exemple : +225 07 00 00 00 00"
                style={styles.input}
              />

              <label style={styles.label}>Adresse e-mail publique</label>
              <input
                type="email"
                value={publicEmail}
                onChange={(e) => setPublicEmail(e.target.value)}
                placeholder="Exemple : contact@gmail.com"
                style={styles.input}
              />
            </div>

            <button
              type="submit"
              disabled={saving || uploading}
              style={styles.button}
            >
              {saving ? "Enregistrement..." : "Enregistrer mon profil"}
            </button>
          </form>

          {message && <p style={styles.message}>{message}</p>}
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
    maxWidth: 650,
    margin: "55px auto",
  },
  eyebrow: {
    color: "#d5ad62",
    fontSize: 11,
    letterSpacing: 3,
  },
  title: {
    fontSize: 38,
    marginBottom: 10,
  },
  subtitle: {
    color: "#999",
    lineHeight: 1.6,
  },
  card: {
    background: "#151515",
    border: "1px solid #493a20",
    borderRadius: 16,
    padding: 30,
    marginTop: 30,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: "50%",
    background: "#292116",
    display: "grid",
    placeItems: "center",
    fontSize: 40,
    overflow: "hidden",
    border: "2px solid #d5ad62",
  },
  avatarImage: {
    width: "100%",
    height: "100%",
    objectFit: "cover",
  },
  photoButton: {
    display: "inline-block",
    marginTop: 15,
    padding: "10px 15px",
    background: "#292116",
    color: "#d5ad62",
    borderRadius: 8,
    cursor: "pointer",
    fontSize: 13,
  },
  fileInput: {
    display: "none",
  },
  photoInfo: {
    color: "#777",
    fontSize: 11,
  },
  name: {
    marginBottom: 5,
  },
  email: {
    color: "#999",
    marginBottom: 30,
  },
  label: {
    display: "block",
    marginTop: 18,
    marginBottom: 8,
    color: "#d5ad62",
  },
  input: {
    display: "block",
    width: "100%",
    padding: 14,
    borderRadius: 8,
    border: "1px solid #493a20",
    background: "#101010",
    color: "white",
    boxSizing: "border-box",
    fontSize: 15,
  },
  contactSection: {
    marginTop: 30,
    padding: 20,
    border: "1px solid #493a20",
    borderRadius: 10,
    background: "#111",
  },
  contactTitle: {
    color: "#d5ad62",
    marginTop: 0,
  },
  contactInfo: {
    color: "#999",
    fontSize: 13,
    lineHeight: 1.6,
  },
  button: {
    width: "100%",
    padding: 15,
    marginTop: 25,
    background: "#d5ad62",
    color: "#111",
    border: 0,
    borderRadius: 8,
    fontWeight: 800,
    cursor: "pointer",
  },
  message: {
    color: "#d5ad62",
    marginTop: 20,
  },
};
