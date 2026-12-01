import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const pdf = require("pdf-parse");

const extractPdfData = async (fileBuffer) => {
  // Read PDF
  const data = await pdf(fileBuffer);

  // Extract text
  const text = data.text || "";

  // Count words
  const words = text.trim().split(/\s+/).filter(Boolean);

  // Extract emails
  const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;

  const emails = [
    ...new Set(
      (text.match(emailRegex) || []).map((email) => email.toLowerCase())
    )
  ];

  // Extract dates
  const dateRegex = /\b\d{1,2}[/-]\d{1,2}[/-]\d{4}\b/g;

  const rawDates = [...new Set(text.match(dateRegex) || [])];

  const dates = rawDates.map((raw) => {
    const parts = raw.split(/[/-]/);
    const [day, month, year] = parts;

    const date = new Date(
      Date.UTC(Number(year), Number(month) - 1, Number(day))
    );

    const isValid =
      date.getUTCFullYear() === Number(year) &&
      date.getUTCMonth() === Number(month) - 1 &&
      date.getUTCDate() === Number(day);

    return {
      raw,
      iso: isValid ? date.toISOString().split("T")[0] : null
    };
  });

  return {
    pageCount: data.numpages,
    wordCount: words.length,
    text,
    emails,
    dates
  };
};

export default extractPdfData;
