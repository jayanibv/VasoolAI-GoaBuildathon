import { blank, type Case, valid } from "../lib/msmedEngine";
export async function request(action: string, payload: object, key: string) {
  const res = await fetch("/api/" + action, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(key ? { "x-session-key": key } : {}),
    },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) throw Error(data.error);
  return data;
}
export async function ingest(
  file: File,
  ai: boolean,
  key: string,
  language = "English",
): Promise<Partial<Case>> {
  if (file.size > 8 * 1024 * 1024) throw Error("8 MB maximum per file");
  const audio = file.type.startsWith("audio");
  let text = "";
  if (file.type === "application/pdf") {
    try {
      const pdf = await import("pdfjs-dist");
      pdf.GlobalWorkerOptions.workerSrc = new URL(
        "pdfjs-dist/build/pdf.worker.min.mjs",
        import.meta.url,
      ).toString();
      const task = pdf.getDocument({ data: await file.arrayBuffer() });
      const doc = await task.promise;
      for (let i = 1; i <= Math.min(40, doc.numPages); i++)
        text +=
          (await (await doc.getPage(i)).getTextContent()).items
            .map((t) => ("str" in t ? t.str : ""))
            .join(" ") + "\n";
      await task.destroy();
    } catch {
      if (!ai) throw Error("Cannot read PDF. Check encryption or use Gemini.");
    }
  }
  if (ai) {
    const data = await new Promise<string>((resolve, reject) => {
      const r = new FileReader();
      r.onload = () => resolve(String(r.result).split(",")[1]);
      r.onerror = reject;
      r.readAsDataURL(file);
    });
    const result = await request(
      audio ? "transcribe" : "extract",
      { data, language, mimeType: file.type.split(";")[0], text },
      key,
    );
    return Object.fromEntries(
      Object.entries(blank)
        .filter(
          ([k, v]) =>
            typeof result[k] === typeof v &&
            !["asOf", "rate"].includes(k) &&
            (!["delivery", "registration", "issued", "resolved"].includes(k) ||
              valid(result[k])),
        )
        .map(([k]) => [k, result[k]]),
    );
  }
  if (!text.trim())
    throw Error(
      "Scans, images and audio need Gemini. Enter details manually or connect a key.",
    );
  const amount = text
    .match(
      /(?:grand total|invoice total|total amount)\s*[:₹\s]*(?:INR|Rs\.?)?\s*₹?\s*([\d,]+(?:\.\d+)?)/i,
    )?.[1]
    ?.replaceAll(",", "");
  const invoice = text.match(
    /invoice\s*(?:no\.?|number|#)\s*:?\s*([\w/-]+)/i,
  )?.[1];
  const udyam = text.match(/UDYAM-[A-Z]{2}-\d{2}-\d{7}/i)?.[0];
  const nic = text.match(/NIC(?: code)?\s*:?\s*(\d{2,5})\b/i)?.[1];
  function date(re: RegExp) {
    const x = text.match(re)?.[1]?.split(/[./-]/);
    if (!x) return;
    const s = (x[0].length === 4 ? x : x.reverse())
      .map((n) => n.padStart(2, "0"))
      .join("-");
    return valid(s) ? s : undefined;
  }
  return Object.fromEntries(
    Object.entries({
      buyer: text
        .match(
          /(?:buyer|bill to)\s*:?\s*([^\n]{2,70}?)(?=\s+(?:invoice|gstin|address|date)|\n)/i,
        )?.[1]
        ?.trim(),
      amount,
      invoice,
      udyam,
      nic,
      issued: date(/invoice date\s*:?\s*([\d./-]+)/i),
      delivery: date(/delivery date\s*:?\s*([\d./-]+)/i),
      registration: date(
        /(?:registration date|date of registration)\s*:?\s*([\d./-]+)/i,
      ),
      notes: text.slice(0, 5000),
    }).filter(([, v]) => v),
  );
}
