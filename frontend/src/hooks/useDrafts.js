import { useState, useEffect } from "react";
import { saveDraft, getAllDrafts, deleteDraft } from "../firebase/config";
import { v4 as uuid } from "crypto";

const genId = () => Math.random().toString(36).slice(2, 10);

export const useDrafts = (userId) => {
  const [drafts, setDrafts] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchDrafts = async () => {
    if (!userId) return;
    setLoading(true);
    try {
      const data = await getAllDrafts(userId);
      setDrafts(data);
    } catch (e) {
      console.error("Fetch drafts error:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDrafts();
  }, [userId]);

  const save = async (draftId, title, content, theme) => {
    if (!userId) return null;
    const id = draftId || genId();
    await saveDraft(userId, id, { title, content, theme });
    await fetchDrafts();
    return id;
  };

  const remove = async (draftId) => {
    if (!userId) return;
    await deleteDraft(userId, draftId);
    setDrafts(prev => prev.filter(d => d.id !== draftId));
  };

  return { drafts, loading, save, remove, refetch: fetchDrafts };
};
