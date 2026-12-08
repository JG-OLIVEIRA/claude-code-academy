import { z } from "zod";

// Basic pt-BR/en blocklist (prd.md §4.6). Matched against a normalized
// nickname (lowercase, no accents, no separators, common leetspeak undone).
const BLOCKED = [
  "porra",
  "caralho",
  "merda",
  "buceta",
  "puta",
  "puto",
  "viado",
  "cuzao",
  "foder",
  "fodase",
  "arrombado",
  "piroca",
  "bosta",
  "otario",
  "vagabund",
  "desgraca",
  "corno",
  "babaca",
  "fuck",
  "shit",
  "bitch",
  "cunt",
  "nigger",
  "nazi",
  "hitler",
];

export function normalizeForFilter(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/0/g, "o")
    .replace(/1/g, "i")
    .replace(/3/g, "e")
    .replace(/4/g, "a")
    .replace(/5/g, "s")
    .replace(/[^a-z]/g, "");
}

export function containsBlockedWord(value: string): boolean {
  const normalized = normalizeForFilter(value);
  return BLOCKED.some((w) => normalized.includes(w));
}

export const NicknameSchema = z
  .string()
  .trim()
  .min(3, "Use pelo menos 3 caracteres.")
  .max(20, "Use no máximo 20 caracteres.")
  .regex(
    /^[\p{L}\p{N}_.-]+$/u,
    "Use apenas letras, números, ponto, hífen ou sublinhado.",
  )
  .refine((v) => !containsBlockedWord(v), "Escolha outro apelido.");
