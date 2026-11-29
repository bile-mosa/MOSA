"use client";

import { useEffect, useState, type ChangeEvent, type FormEvent, type CSSProperties } from "react";
import { getSupabase } from "../../lib/supabase";

type Proof = {
  id: string;
  title: string;
  description: string | null;
  file_url: string;
  file_name: string | null;
  created_at: string;
  signedUrl?: string;
};

export default function ProofsPage() {
  const [proofs, setProofs] = useState<Proof[]>([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  async function loadProofs() {
    const supabase = getSupabase();
    const { data: userData, error: userError } = await supabase.auth.getUser();

    if (userError || !userData.user) {
      window.location.assign("/login");
      return;
    }

    const { data, error } = await supabase
      .from("proofs")
      .select("id, title, description, file_url, file_name, created_at")
      .eq("user_id", userData.user.id)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Erreur de chargement des preuves :", error);
      setErrorMessage("Impossible de charger tes preuves. Réessaie dans un instant.");
      setLoading(false);
      return;
    }

    const rows = (data || []) as Proof[];
    const proofsWithLinks = await Promise.all(
      rows.map(async (proof) => {
        const { data: signedData, error: signedError } = await supabase.storage
          .from("proofs")
          .createSignedUrl(proof.file_url, 3600);

        return {
          ...proof,
          signedUrl: signedError ? undefined : signedData.signedUrl,
        };
      })
    );

    setProofs(proofsWithLinks);
    setLoading(false);
  }

  useEffect(() => {
    void loadProofs();
  }, []);

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const selectedFile = event.target.files?.[0] || null;
    setFile(selectedFile);
    setMessage("");
    setErrorMessage("");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setErrorMessage("");

    if (!title.trim() || !file) {
      setErrorMessage("Ajoute un titre et sélectionne un fichier.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setErrorMessage("Le fichier ne doit pas dépasser 5 Mo.");
      return;
    }

    setUploading(true);
    const supabase = getSupabase();
    const { data: userData, error: userError } = await supabase.auth.getUser();

    if (userError || !userData.user) {
      window.location.assign("/login");
      setUploading(false);
      return;
    }

    const userId = userData.user.id;
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
    const filePath = `${userId}/${Date.now()}-${safeName}`;

    try {
      const { error: uploadError } = await supabase.storage
        .from("proofs")
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { error: insertError } = await supabase.from("proofs").insert({
        user_id: userId,
        title: title.trim(),
        description: description.trim() || null,
        file_url: filePath,
        file_name: file.name,
      });

      if (insertError) {
        await supabase.storage.from("proofs").remove([filePath]);
        throw insertError;
      }

      setTitle("");
      setDescription("");
      setFile(null);
      const input = document.getElementById("proof-file") as HTMLInputElement | null;
      if (input) input.value = "";

      setMessage("Preuve ajoutée avec succès !");
      await loadProofs();
    } catch (error) {
      console.error("Erreur lors de l'ajout :", error);
      setErrorMessage(
        error instanceof Error ? error.message : "Impossible d'ajouter cette preuve."
      );
    } finally {
      setUploading(false);
    }
  }

  async function deleteProof(proof: Proof) {
    const confirmed = window.confirm("Veux-tu vraiment supprimer cette preuve ?");
    if (!confirmed) return;

    setDeletingId(proof.id);
    setMessage("");
    setErrorMessage("");
    const supabase = getSupabase();

    const { error: fileError } = await supabase.storage
      .from("proofs")
      .remove([proof.file_url]);

    if (fileError) {
      console.error("Erreur de suppression du fichier :", fileError);
      setErrorMessage("Impossible de supprimer le fichier.");
      setDeletingId(null);
      return;
    }

    const { error } = await supabase.from("proofs").delete().eq("id", proof.id);

    if (error) {
      console.error("Erreur de suppression de la preuve :", error);
      setErrorMessage("Impossible de supprimer cette preuve.");
      setDeletingId(null);
      return;
    }

    setProofs((current) => current.filter((item) => item.id !== proof.id));
    setMessage("Preuve supprimée avec succès.");
    setDeletingId(null);
  }

  return (
    <main style={styles.page}>
      <div style={styles.container}>
        <a href="/dashboard" style={styles.backLink}>
          ← Tableau de bord
        </a>

        <header style={styles.header}>
          <span style={styles.eyebrow}>TON PARCOURS MOSA</span>
          <h1 style={styles.title}>Mes preuves</h1>
          <p style={styles.subtitle}>
            Rassemble les preuves concrètes de ton travail et montre ce que tu sais faire.
          </p>
        </header>

        {message && <div role="status" style={styles.success}>{message}</div>}
        {errorMessage && <div role="alert" style={styles.error}>{errorMessage}</div>}

        <section style={styles.panel}>
          <div style={styles.sectionHeading}>
            <div>
              <span style={styles.sectionEyebrow}>NOUVEL ÉLÉMENT</span>
              <h2 style={styles.sectionTitle}>Ajouter une preuve</h2>
            </div>
            <span style={styles.plusIcon}>+</span>
          </div>

          <form onSubmit={handleSubmit}>
            <label htmlFor="proof-title" style={styles.label}>Titre de la preuve</label>
            <input
              id="proof-title"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Exemple : Certificat de formation informatique"
              required
              style={styles.input}
            />

            <label htmlFor="proof-description" style={styles.label}>Description</label>
            <textarea
              id="proof-description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Explique ce que ce document prouve..."
              rows={4}
              style={{ ...styles.input, resize: "vertical", minHeight: "110px" }}
            />

            <label htmlFor="proof-file" style={styles.label}>Document ou image</label>
            <label htmlFor="proof-file" style={styles.fileBox}>
              <span style={styles.fileIcon}>↑</span>
              <span style={styles.fileText}>
                <strong>{file ? file.name : "Choisir un fichier"}</strong>
                <small>PDF, PNG, JPG ou WEBP · 5 Mo maximum</small>
              </span>
              <span style={styles.fileAction}>Parcourir</span>
            </label>
            <input
              id="proof-file"
              type="file"
              accept=".pdf,.png,.jpg,.jpeg,.webp"
              onChange={handleFileChange}
              required
              style={styles.hiddenFileInput}
            />

            <button type="submit" disabled={uploading} style={uploading ? styles.buttonDisabled : styles.button}>
              {uploading ? "Envoi en cours..." : "+ Ajouter ma preuve"}
            </button>
          </form>
        </section>

        <section style={styles.listSection}>
          <div style={styles.listHeading}>
            <div>
              <span style={styles.sectionEyebrow}>TON PORTFOLIO</span>
              <h2 style={styles.sectionTitle}>Mes preuves enregistrées</h2>
            </div>
            <span style={styles.count}>{proofs.length}</span>
          </div>

          {loading ? (
            <p style={styles.emptyText}>Chargement de tes preuves...</p>
          ) : proofs.length === 0 ? (
            <div style={styles.emptyState}>
              <div style={styles.emptyIcon}>▤</div>
              <h3 style={styles.emptyTitle}>Aucune preuve pour le moment</h3>
              <p style={styles.emptyText}>Ajoute un certificat, une photo ou un document qui montre ton savoir-faire.</p>
            </div>
          ) : (
            <div style={styles.proofGrid}>
              {proofs.map((proof) => (
                <article key={proof.id} style={styles.proofCard}>
                  <div style={styles.proofTop}>
                    <span style={styles.documentIcon}>▤</span>
                    <span style={styles.dateText}>
                      {new Date(proof.created_at).toLocaleDateString("fr-FR")}
                    </span>
                  </div>
                  <h3 style={styles.proofTitle}>{proof.title}</h3>
                  <p style={styles.proofDescription}>{proof.description || "Aucune description."}</p>
                  <p style={styles.fileName}>{proof.file_name || "Document joint"}</p>
                  <div style={styles.cardActions}>
                    {proof.signedUrl ? (
                      <a href={proof.signedUrl} target="_blank" rel="noopener noreferrer" style={styles.viewLink}>
                        Consulter le document ↗
                      </a>
                    ) : (
                      <span style={styles.unavailable}>Document temporairement indisponible.</span>
                    )}
                    <button
                      type="button"
                      onClick={() => void deleteProof(proof)}
                      disabled={deletingId === proof.id}
                      style={styles.deleteButton}
                    >
                      {deletingId === proof.id ? "Suppression..." : "Supprimer"}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

const styles: Record<string, CSSProperties> = {
  page: {
    minHeight: "100vh",
    background: "linear-gradient(145deg, #07152f 0%, #0b2450 52%, #102f68 100%)",
    padding: "36px 20px 64px",
    color: "#f8fbff",
    fontFamily: "Arial, sans-serif",
  },
  container: { maxWidth: "850px", margin: "0 auto" },
  backLink: { color: "#a9c8ff", textDecoration: "none", fontSize: "14px", fontWeight: 600 },
  header: { margin: "34px 0 28px" },
  eyebrow: { color: "#71a9ff", fontSize: "11px", fontWeight: 800, letterSpacing: "2px" },
  title: { fontSize: "clamp(30px, 5vw, 42px)", margin: "9px 0", letterSpacing: "-1px" },
  subtitle: { color: "#b6c8e5", lineHeight: 1.7, margin: 0, maxWidth: "600px" },
  panel: {
    background: "rgba(13, 34, 70, 0.92)",
    border: "1px solid rgba(132, 177, 255, 0.2)",
    borderRadius: "18px",
    padding: "clamp(20px, 4vw, 30px)",
    marginBottom: "28px",
    boxShadow: "0 18px 50px rgba(0,0,0,0.18)",
  },
  sectionHeading: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "25px" },
  sectionEyebrow: { color: "#79adff", fontSize: "10px", fontWeight: 800, letterSpacing: "1.7px" },
  sectionTitle: { fontSize: "21px", margin: "6px 0 0", color: "#f5f8ff" },
  plusIcon: { display: "grid", placeItems: "center", width: "38px", height: "38px", borderRadius: "12px", background: "#173f7d", color: "#9fc5ff", fontSize: "24px" },
  label: { display: "block", color: "#d9e6fb", fontSize: "13px", fontWeight: 700, margin: "17px 0 8px" },
  input: {
    display: "block", width: "100%", boxSizing: "border-box", padding: "14px",
    border: "1px solid #31517f", borderRadius: "10px", background: "#091a36",
    color: "#f8fbff", fontSize: "14px", outline: "none",
  },
  fileBox: {
    display: "flex", alignItems: "center", gap: "13px", padding: "14px",
    border: "1px dashed #527bb4", borderRadius: "11px", background: "#0a1d3c", cursor: "pointer",
  },
  fileIcon: { display: "grid", placeItems: "center", width: "38px", height: "38px", borderRadius: "10px", background: "#173f7d", color: "#a9ccff", fontSize: "22px" },
  fileText: { display: "flex", flexDirection: "column", gap: "4px", color: "#e8f1ff", fontSize: "13px", minWidth: 0, flex: 1, overflowWrap: "anywhere" },
  fileAction: { color: "#8bbaff", fontSize: "12px", fontWeight: 700 },
  hiddenFileInput: { position: "absolute", width: "1px", height: "1px", opacity: 0, overflow: "hidden" },
  button: { width: "100%", marginTop: "22px", padding: "14px 18px", border: 0, borderRadius: "10px", background: "linear-gradient(90deg, #2878ed, #459bff)", color: "white", fontSize: "14px", fontWeight: 800, cursor: "pointer", boxShadow: "0 8px 22px rgba(37, 117, 235, 0.25)" },
  buttonDisabled: { width: "100%", marginTop: "22px", padding: "14px 18px", border: 0, borderRadius: "10px", background: "#47658e", color: "#d4e1f3", fontSize: "14px", fontWeight: 800, cursor: "not-allowed" },
  success: { background: "rgba(22, 163, 74, 0.15)", border: "1px solid rgba(74, 222, 128, 0.35)", color: "#a7f3c0", borderRadius: "10px", padding: "13px 15px", marginBottom: "18px" },
  error: { background: "rgba(220, 38, 38, 0.14)", border: "1px solid rgba(248, 113, 113, 0.35)", color: "#fecaca", borderRadius: "10px", padding: "13px 15px", marginBottom: "18px" },
  listSection: { padding: "8px 0" },
  listHeading: { display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "18px" },
  count: { display: "grid", placeItems: "center", minWidth: "32px", height: "32px", padding: "0 8px", borderRadius: "20px", background: "#173f7d", color: "#b9d5ff", fontWeight: 800, fontSize: "13px" },
  emptyState: { textAlign: "center", padding: "38px 20px", border: "1px dashed #42618e", borderRadius: "16px", background: "rgba(10, 29, 60, 0.55)" },
  emptyIcon: { color: "#82b5ff", fontSize: "30px", marginBottom: "10px" },
  emptyTitle: { color: "#edf4ff", fontSize: "16px", margin: "0 0 8px" },
  emptyText: { color: "#a9bddb", fontSize: "13px", lineHeight: 1.6, margin: 0 },
  proofGrid: { display: "grid", gap: "14px" },
  proofCard: { background: "rgba(13, 34, 70, 0.9)", border: "1px solid rgba(132, 177, 255, 0.2)", borderRadius: "15px", padding: "20px" },
  proofTop: { display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "13px" },
  documentIcon: { display: "grid", placeItems: "center", width: "35px", height: "35px", borderRadius: "10px", background: "#173f7d", color: "#a9ccff", fontSize: "18px" },
  dateText: { color: "#91a9ca", fontSize: "12px" },
  proofTitle: { color: "#f3f7ff", fontSize: "17px", margin: "0 0 8px" },
  proofDescription: { color: "#b5c7e2", fontSize: "13px", lineHeight: 1.65, margin: "0 0 12px" },
  fileName: { color: "#8fbaff", fontSize: "12px", overflowWrap: "anywhere" },
  cardActions: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: "12px", flexWrap: "wrap", marginTop: "15px" },
  viewLink: { color: "#8dbbff", textDecoration: "none", fontSize: "13px", fontWeight: 700 },
  unavailable: { color: "#fca5a5", fontSize: "12px" },
  deleteButton: { border: "1px solid rgba(248, 113, 113, 0.35)", background: "rgba(185, 28, 28, 0.16)", color: "#fca5a5", borderRadius: "8px", padding: "8px 12px", cursor: "pointer", fontSize: "12px", fontWeight: 700 },
};
