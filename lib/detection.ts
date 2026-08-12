import Anthropic from "@anthropic-ai/sdk";

export const DOMAINS = [
  { code: 1, label: "أصول الطريق والرصف" },
  { code: 2, label: "المشاة وإمكانية الوصول" },
  { code: 3, label: "النظافة وإدارة المخلفات" },
  { code: 4, label: "التشوه البصري والمشهد الحضري" },
  { code: 5, label: "الإنارة والسلامة الليلية" },
  { code: 6, label: "البيئة والتشجير والمياه" },
  { code: 7, label: "التنظيم والإشغال والتعديات" },
] as const;

export type Severity = "عالية" | "متوسطة" | "منخفضة";

export type DetectionResult =
  | { violationFound: false }
  | {
      violationFound: true;
      domainCode: number;
      domainLabel: string;
      issueLabel: string;
      severity: Severity;
      confidence: number;
      notes: string;
    };

const RESPONSE_SCHEMA = {
  type: "object",
  properties: {
    violation_found: { type: "boolean" },
    domain_code: { type: "integer" },
    domain_label: { type: "string" },
    issue_label: { type: "string" },
    severity: { type: "string", enum: ["عالية", "متوسطة", "منخفضة"] },
    confidence: { type: "integer" },
    notes: { type: "string" },
  },
  required: [
    "violation_found",
    "domain_code",
    "domain_label",
    "issue_label",
    "severity",
    "confidence",
    "notes",
  ],
  additionalProperties: false,
} as const;

const SYSTEM_PROMPT = `أنت وحدة رؤية حاسوبية بلدية تعمل داخل مركبة رصد ميداني. تحلل إطاراً واحداً ملتقطاً من الشارع وتحدد هل يوجد فيه إخلال بلدي واحد واضح ضمن سبعة نطاقات رصد فقط:

${DOMAINS.map((d) => `${d.code}. ${d.label}`).join("\n")}

أمثلة على كل نطاق: حفر وتشققات بالطريق (١) · أرصفة مكسورة أو معابر مشاة غير آمنة (٢) · مخلفات مكدسة أو حاويات فائضة (٣) · أسوار متهالكة أو لوحات مائلة أو مباني مهجورة (٤) · أعمدة إنارة مطفأة أو مكسورة (٥) · أشجار يابسة أو شبكات ري مكسورة أو تجمع مياه (٦) · إشغال غير مرخص للطريق العام أو تعديات (٧).

إن لم تجد أي إخلال واضح، أعد violation_found=false. لا تفترض وجود مخالفة إن لم يكن الدليل البصري واضحاً. أعد نسبة ثقة واقعية بين ٠ و١٠٠. اكتب issue_label بعبارة عربية قصيرة ودقيقة تصف العنصر تحديداً (مثال: "حفرة في سطح الطريق"، "إنارة معطلة"، "مخلفات مكدسة").`;

function getClient(): Anthropic | null {
  if (!process.env.ANTHROPIC_API_KEY) return null;
  return new Anthropic();
}

const MODEL = process.env.NABD_VISION_MODEL || "claude-opus-5";

export async function detectViolation(
  imageBase64: string,
  mediaType: "image/jpeg" | "image/png" = "image/jpeg"
): Promise<DetectionResult> {
  const client = getClient();
  if (!client) {
    return demoDetect();
  }

  const response = await client.messages.create({
    model: MODEL,
    max_tokens: 1024,
    system: SYSTEM_PROMPT,
    output_config: {
      format: { type: "json_schema", schema: RESPONSE_SCHEMA },
    },
    messages: [
      {
        role: "user",
        content: [
          {
            type: "image",
            source: { type: "base64", media_type: mediaType, data: imageBase64 },
          },
          { type: "text", text: "حلل هذا الإطار وفق التعليمات." },
        ],
      },
    ],
  });

  const textBlock = response.content.find((b) => b.type === "text");
  if (!textBlock || textBlock.type !== "text") return { violationFound: false };

  const parsed = JSON.parse(textBlock.text) as {
    violation_found: boolean;
    domain_code: number;
    domain_label: string;
    issue_label: string;
    severity: Severity;
    confidence: number;
    notes: string;
  };

  if (!parsed.violation_found) return { violationFound: false };

  return {
    violationFound: true,
    domainCode: parsed.domain_code,
    domainLabel: parsed.domain_label,
    issueLabel: parsed.issue_label,
    severity: parsed.severity,
    confidence: parsed.confidence,
    notes: parsed.notes,
  };
}

// Fallback so the capture → alert → supervisor pipeline is testable end-to-end
// without an API key configured (e.g. local demo, CI).
function demoDetect(): DetectionResult {
  const hit = Math.random() < 0.35;
  if (!hit) return { violationFound: false };
  const domain = DOMAINS[Math.floor(Math.random() * DOMAINS.length)];
  const severities: Severity[] = ["عالية", "متوسطة", "منخفضة"];
  const issueByDomain: Record<number, string> = {
    1: "حفرة في سطح الطريق",
    2: "رصيف متضرر — خطر على المشاة",
    3: "مخلفات مكدسة",
    4: "سور متهالك — تشوه بصري",
    5: "إنارة معطلة",
    6: "شجرة يابسة",
    7: "إشغال غير مرخص للطريق العام",
  };
  return {
    violationFound: true,
    domainCode: domain.code,
    domainLabel: domain.label,
    issueLabel: issueByDomain[domain.code],
    severity: severities[Math.floor(Math.random() * severities.length)],
    confidence: 75 + Math.floor(Math.random() * 20),
    notes: "وضع تجريبي — لا يوجد مفتاح ANTHROPIC_API_KEY مُهيّأ.",
  };
}

export const isDemoMode = () => !process.env.ANTHROPIC_API_KEY;
