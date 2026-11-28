
"use client";

import { useEffect, useState } from "react";
import { getSupabase } from "../../lib/supabase";

const supabase = getSupabase();

type Skill = {
  name: string;
  level: "Débutant" | "Intermédiaire" | "Avancé";
};

export default function SkillsPage() {
  const [skill, setSkill] = useState("");
  const [level, setLevel] = useState<Skill["level"]>("Débutant");
  const [skills, setSkills] = useState<Skill[]>([]);
  const [userId, setUserId] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function loadSkills() {
      const { data } = await supabase.auth.getUser();
      const user = data.user;

      if (!user) return;

      setUserId(user.id);

      const { data: profile } = await supabase
        .from("profiles")
        .select("skills")
        .eq("id", user.id)
        .maybeSingle();

      const savedSkills =
        profile?.skills ?? user.user_metadata?.skills ?? [];

      setSkills(Array.isArray(savedSkills) ? savedSkills : []);
    }

    loadSkills();
  }, []);

  async function saveSkills(updatedSkills: Skill[]) {
    const { error: authError } = await supabase.auth.updateUser({
      data: { skills: updatedSkills },
    });

    if (authError) {
      setMessage(authError.message);
      return false;
    }

    const { error } = await supabase
      .from("profiles")
      .update({
        skills: updatedSkills,
        updated_at: new Date().toISOString(),
      })
      .eq("id", userId);

    if (error) {
      setMessage(error.message);
      return false;
    }

    setSkills(updatedSkills);
    return true;
  }

  async function addSkill(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const newSkill = skill.trim();

    if (!newSkill || !userId) return;

    if (skills.some((item) => item.name.toLowerCase() === newSkill.toLowerCase())) {
      setMessage("Cette compétence existe déjà.");
      return;
    }

    const updatedSkills = [...skills, { name: newSkill, level }];

    if (await saveSkills(updatedSkills)) {
      setSkill("");
      setLevel("Débutant");
      setMessage("Compétence ajoutée avec succès !");
    }
  }

  async function removeSkill(name: string) {
    const updatedSkills = skills.filter((item) => item.name !== name);

    if (await saveSkills(updatedSkills)) {
      setMessage("Compétence supprimée.");
    }
  }

  return (
    <main style={{
      minHeight: "100vh",
      background: "#0b0b0b",
      color: "white",
      padding: 30,
      fontFamily: "Arial"
    }}>
      <h1 style={{ color: "#d5ad62" }}>MOSA.</h1>
      <h2>Mes compétences</h2>
      <p style={{ color: "#aaa" }}>
        Montre au monde ce que tu sais faire.
      </p>

      <form onSubmit={addSkill} style={{ maxWidth: 500, marginTop: 30 }}>
        <input
          value={skill}
          onChange={(e) => setSkill(e.target.value)}
          placeholder="Ex : Maintenance informatique"
          required
          style={inputStyle}
        />

        <select
          value={level}
          onChange={(e) => setLevel(e.target.value as Skill["level"])}
          style={inputStyle}
        >
          <option value="Débutant">Débutant</option>
          <option value="Intermédiaire">Intermédiaire</option>
          <option value="Avancé">Avancé</option>
        </select>

        <button type="submit" style={buttonStyle}>
          + Ajouter une compétence
        </button>
      </form>

      <h3 style={{ marginTop: 35 }}>Mes compétences enregistrées</h3>

      {skills.length === 0 ? (
        <p style={{ color: "#888" }}>
          Tu n'as pas encore ajouté de compétence.
        </p>
      ) : (
        <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
          {skills.map((item) => (
            <div key={item.name} style={{
              background: "#1b1b1b",
              border: "1px solid #493a20",
              borderRadius: 8,
              padding: 12
            }}>
              <strong>{item.name}</strong>
              <p style={{ color: "#d5ad62", margin: "8px 0" }}>
                Niveau : {item.level}
              </p>
              <button
                type="button"
                onClick={() => removeSkill(item.name)}
                style={{
                  color: "#d5ad62",
                  background: "transparent",
                  border: 0,
                  cursor: "pointer"
                }}
              >
                Supprimer ×
              </button>
            </div>
          ))}
        </div>
      )}

      {message && <p style={{ color: "#d5ad62" }}>{message}</p>}
    </main>
  );
}

const inputStyle: React.CSSProperties = {
  display: "block",
  width: "100%",
  padding: 14,
  marginBottom: 15,
  borderRadius: 8,
  border: "1px solid #493a20",
  background: "#171717",
  color: "white",
  boxSizing: "border-box"
};

const buttonStyle: React.CSSProperties = {
  padding: 14,
  background: "#d5ad62",
  color: "#111",
  border: 0,
  borderRadius: 8,
  fontWeight: 700,
  cursor: "pointer"
};
