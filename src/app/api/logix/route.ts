import { NextRequest, NextResponse } from "next/server";

const LOGIX_URL =
  process.env.LOGIX_API_URL || "http://93.88.88.62:3456/LogiXPOSAPI/post/request";
const LOGIX_KEY = process.env.LOGIX_API_KEY || "";

const ALLOWED_METHODS = new Set([
  "GET_PRODUCTS",
  "GET_PRODUCT_BALANCE",
  "GET_PRODUCT_COMPONENT",
  "GET_CONTRA",
  "GET_SALE_REPORT",
]);

export async function POST(req: NextRequest) {
  try {
    if (!LOGIX_KEY) {
      return NextResponse.json(
        { error: "LOGIX_API_KEY server mühitində təyin edilməyib." },
        { status: 500 }
      );
    }

    const body = await req.json();
    const method = String(body?.Method || body?.method || "").toUpperCase();
    if (!ALLOWED_METHODS.has(method)) {
      return NextResponse.json(
        { error: `Dəstəklənməyən LogiX metodu: ${method}` },
        { status: 400 }
      );
    }

    const payload: Record<string, unknown> = { Method: method };
    if (method === "GET_PRODUCTS") {
      payload.Date = body.Date ?? "";
      payload.Page = Math.max(1, Number(body.Page ?? 1));
      payload.Limit = Math.min(500, Math.max(1, Number(body.Limit ?? 50)));
    } else if (method === "GET_PRODUCT_BALANCE") {
      const products = String(body.Products || "").trim();
      if (!products) {
        return NextResponse.json(
          { error: "Products parametri boş ola bilməz (məs: 1,4)" },
          { status: 400 }
        );
      }
      payload.Products = products;
    } else if (method === "GET_PRODUCT_COMPONENT") {
      payload.SubMethod = String(body.SubMethod || "CLASS").toUpperCase();
      payload.Date = body.Date ?? "";
    } else if (method === "GET_CONTRA") {
      payload.Date = body.Date ?? "";
    } else if (method === "GET_SALE_REPORT") {
      payload.Date1 = String(body.Date1 || "2026-11-01");
      payload.Date2 = String(body.Date2 || new Date().toISOString().slice(0, 10));
      payload.Page = Math.max(1, Number(body.Page ?? 1));
      payload.Limit = Math.min(500, Math.max(1, Number(body.Limit ?? 50)));
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 25000);

    const res = await fetch(LOGIX_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: LOGIX_KEY,
      },
      body: JSON.stringify(payload),
      cache: "no-store",
      signal: controller.signal,
    }).finally(() => clearTimeout(timer));

    const text = await res.text();
    let parsed: unknown;
    try {
      parsed = JSON.parse(text);
    } catch {
      parsed = { raw: text };
    }

    if (!res.ok) {
      return NextResponse.json(
        { error: `LogiX API xətası (${res.status})`, details: parsed },
        { status: res.status }
      );
    }

    // Check LogiX application-level Failure array/object
    if (
      Array.isArray(parsed) &&
      parsed[0] &&
      typeof parsed[0] === "object" &&
      (parsed[0] as Record<string, unknown>).status === "Failure"
    ) {
      const msg = String((parsed[0] as Record<string, unknown>).response || "LogiX API xətası");
      return NextResponse.json({ error: msg, details: parsed }, { status: 400 });
    }

    return NextResponse.json(parsed);
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? `LogiX bağlantısı alınmadı: ${err.message}`
            : "LogiX bağlantısı alınmadı",
      },
      { status: 502 }
    );
  }
}
