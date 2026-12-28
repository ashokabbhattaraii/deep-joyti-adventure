"use client";

import { useCallback, useRef, useState } from "react";

/**
 * Consolidates a form's fields into a single typed state object with stable
 * `updateField` and `resetForm` helpers.
 */
export function useFormState<T extends Record<string, unknown>>(initial: T) {
  const initialRef = useRef<T>(initial);
  const [form, setForm] = useState<T>(initial);

  const updateField = useCallback(
    <K extends keyof T>(field: K, value: T[K]) => {
      setForm((prev) => ({ ...prev, [field]: value }));
    },
    [],
  );

  const resetForm = useCallback((next?: T) => {
    setForm(next ?? initialRef.current);
  }, []);

  return { form, setForm, updateField, resetForm };
}
