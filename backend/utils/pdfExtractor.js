
import * as pdfjsLib from "pdfjs-dist/legacy/build/pdf.mjs";

// Convert PDF.js text items into readable lines
const extractTextFromPdf = async (fileBuffer) => {
  const loadingTask = pdfjsLib.getDocument({
    data: new Uint8Array(fileBuffer)
  });

  const pdfDocument = await loadingTask.promise;
  const allPages = [];

  for (let pageNumber = 1; pageNumber <= pdfDocument.numPages; pageNumber++) {
    const page = await pdfDocument.getPage(pageNumber);
    const content = await page.getTextContent();

    const items = content.items
      .filter(item => item.str && item.str.trim())
      .map(item => ({
        text: item.str,
        x: item.transform[4],
        y: item.transform[5],
        width: item.width || 0
      }))
      .sort((a, b) => {
        if (Math.abs(b.y - a.y) > 2) {
          return b.y - a.y;
        }
        return a.x - b.x;
      });

    const lines = [];

    for (const item of items) {
      let line = lines.find(
        current => Math.abs(current.y - item.y) <= 2
      );

      if (!line) {
        line = { y: item.y, items: [] };
        lines.push(line);
      }

      line.items.push(item);
    }

    const pageText = lines
      .sort((a, b) => b.y - a.y)
      .map(line => {
        const sortedItems = line.items.sort((a, b) => a.x - b.x);

        let result = "";
        let previousEnd = null;

        for (const item of sortedItems) {
          const gap = previousEnd === null
            ? 0
            : item.x - previousEnd;

          if (result && gap > 1) {
            result += " ";
          }

          result += item.text;
          previousEnd = item.x + item.width;
        }

        return result.trim();
      })
      .filter(Boolean)
      .join("\n");

    allPages.push(pageText);
  }

  return {
    pageCount: pdfDocument.numPages,
    text: allPages.join("\n\n")
  };
};

// Convert extracted date strings into ISO format
const convertDate = (raw) => {
  const cleaned = raw.replace(/\s+/g, " ").trim();

  const monthMap = {
    jan: 0, january: 0,
    feb: 1, february: 1,
    mar: 2, march: 2,
    apr: 3, april: 3,
    may: 4,
    jun: 5, june: 5,
    jul: 6, july: 6,
    aug: 7, august: 7,
    sep: 8, sept: 8, september: 8,
    oct: 9, october: 9,
    nov: 10, november: 10,
    dec: 11, december: 11
  };

  let day;
  let month;
  let year;

  if (/^\d{4}-/.test(cleaned)) {
    [year, month, day] = cleaned.split("-").map(Number);
    month -= 1;

  } else if (/^\d{1,2}[/-]/.test(cleaned)) {
    [day, month, year] = cleaned.split(/[/-]/).map(Number);

    // Handle MM/DD/YYYY when the second number is above 12.
    if (month > 12 && day <= 12) {
      [day, month] = [month, day];
    }

    month -= 1;

  } else {
    const parts = cleaned.replace(",", "").split(/\s+/);

    if (/^\d+$/.test(parts[0])) {
      day = Number(parts[0]);
      month = monthMap[parts[1].toLowerCase()];
      year = Number(parts[2]);
    } else {
      month = monthMap[parts[0].toLowerCase()];
      day = Number(parts[1]);
      year = Number(parts[2]);
    }
  }

  const date = new Date(Date.UTC(year, month, day));

  const isValid =
    Number.isInteger(year) &&
    Number.isInteger(month) &&
    Number.isInteger(day) &&
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month &&
    date.getUTCDate() === day;

  return {
    raw: cleaned,
    iso: isValid ? date.toISOString().split("T")[0] : null
  };
};

const extractPdfData = async (fileBuffer) => {
  if (!Buffer.isBuffer(fileBuffer) || fileBuffer.length === 0) {
    throw new Error("Invalid or empty PDF buffer");
  }

  try {
    console.log("PDF Buffer Size:", fileBuffer.length);

    // 1. Extract text using PDF.js
    const { pageCount, text } = await extractTextFromPdf(fileBuffer);

    // 2. Count words
    const words = text.trim().split(/\s+/).filter(Boolean);

    // 3. Extract emails
    const emailRegex =
      /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;

    const emails = [
      ...new Set(
        (text.match(emailRegex) || []).map(email =>
          email.toLowerCase()
        )
      )
    ];

    // 4. Extract dates
    const dateRegex =
      /\b(?:\d{4}-\d{1,2}-\d{1,2}|\d{1,2}[/-]\d{1,2}[/-]\d{4}|\d{1,2}\s+[A-Za-z]{3,9}\s+\d{4}|[A-Za-z]{3,9}\s+\d{1,2},?\s+\d{4})\b/g;

    const rawDates = [...new Set(text.match(dateRegex) || [])];

    const dates = rawDates.map(convertDate);

    // 5. Remove duplicate normalized dates
    const uniqueDates = [
      ...new Map(
        dates.map(date => [date.iso || date.raw, date])
      ).values()
    ];

    console.log("Extracted Emails:", emails);
    console.log("Extracted Dates:", uniqueDates);

    return {
      pageCount,
      wordCount: words.length,
      text,
      emails,
      dates: uniqueDates
    };

  } catch (error) {
    console.error("PDF.js Extraction Error:", error.message);
    throw error;
  }
};

export default extractPdfData;
