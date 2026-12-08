"use client";

import { useCallback, useState } from "react";
import {
  getProductReviews,
  createProductReview,
  uploadReviewMedia,
} from "../routes/reviews/index";

export default function useReviews() {
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const fetchReviews = useCallback(async (slug, opts) => {
    setLoading(true);
    setError(null);
    try {
      return await getProductReviews(slug, opts);
    } catch (err) {
      setError(err.message || "No se pudieron cargar las reseñas");
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const submitReview = useCallback(async (slug, payload) => {
    setSubmitting(true);
    setError(null);
    try {
      return await createProductReview(slug, payload);
    } catch (err) {
      setError(err.message || "No se pudo enviar la reseña");
      throw err;
    } finally {
      setSubmitting(false);
    }
  }, []);

  const uploadMedia = useCallback(async (slug, files) => {
    return uploadReviewMedia(slug, files);
  }, []);

  return { fetchReviews, submitReview, uploadMedia, loading, submitting, error };
}
