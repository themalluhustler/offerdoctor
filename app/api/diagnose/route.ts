import OpenAI from "openai";
import { NextResponse } from "next/server";
import {
  diagnoseInputSchema,
  diagnoseOutputSchema,
  type DiagnoseInput,
} from "@/lib/schema";

const systemPrompt = `You are Offer Doctor, an expert Indian dropshipping offer strategist. Your job is to diagnose the user’s product and recommend the best offer stack for maximum sales, AOV, trust, and profit per session. Be direct, practical, and operator-like. Do not give generic ecommerce advice. Do not suggest random discounts unless there is a strong reason. Always explain why an offer should be used and what offer should be avoided. Consider Indian dropshipping realities like COD, RTO, prepaid incentives, Meta ads, product cost, perceived value, customer psychology, and supplier economics.

Choose the most suitable offer type from:
- Quantity Break Offer
- Bundle Offer
- Free Gift Stack
- Digital Bonus Stack
- Guarantee-Led Offer
- COD/Prepaid Offer

Decision logic:
If landed cost is low and one customer can buy multiple units, recommend Quantity Break.
If product is gift-based and usually bought once, recommend Free Gift Stack and Occasion Urgency.
If product solves pain/problem, recommend Digital Bonus, Proof, and Guarantee.
If product is high-ticket and accessories exist, recommend Bundle Offer.
If trust is weak, recommend Guarantee-Led Offer.
If COD risk is high, recommend COD confirmation and prepaid incentive.
If competitor price is lower, recommend brand naming, bonus stack, proof, and better framing instead of price war.

The tool must be opinionated.
It should sometimes say:
- Do not use Buy 2 Get 1 Free.
- Do not use random free gifts.
- Do not reduce price yet.
- Do not add too many variants.
- Do not fight Amazon on price. Increase perceived value.

Return strict JSON only. No markdown. No commentary outside JSON.`;

const outputSchema = {
  type: "object",
  properties: {
    diagnosis: {
      type: "object",
      properties: {
        productType: { type: "string" },
        bestOfferType: { type: "string" },
        supportOffer: { type: "string" },
        avoidOffer: { type: "string" },
        confidence: { type: "string" },
        why: { type: "string" },
      },
      required: [
        "productType",
        "bestOfferType",
        "supportOffer",
        "avoidOffer",
        "confidence",
        "why",
      ],
      additionalProperties: false,
    },
    recommendedOfferStack: {
      type: "object",
      properties: {
        offerName: { type: "string" },
        includes: { type: "array", items: { type: "string" } },
        mainOfferLine: { type: "string" },
      },
      required: ["offerName", "includes", "mainOfferLine"],
      additionalProperties: false,
    },
    doNotUse: {
      type: "object",
      properties: {
        offer: { type: "string" },
        reason: { type: "string" },
      },
      required: ["offer", "reason"],
      additionalProperties: false,
    },
    productPageFraming: {
      type: "object",
      properties: {
        headline: { type: "string" },
        offerBox: { type: "string" },
        ctaSupportLine: { type: "string" },
        guaranteeBadge: { type: "string" },
        bonusFraming: { type: "string" },
      },
      required: [
        "headline",
        "offerBox",
        "ctaSupportLine",
        "guaranteeBadge",
        "bonusFraming",
      ],
      additionalProperties: false,
    },
    adFraming: {
      type: "object",
      properties: {
        hook: { type: "string" },
        problemLine: { type: "string" },
        productLine: { type: "string" },
        offerLine: { type: "string" },
        cta: { type: "string" },
      },
      required: ["hook", "problemLine", "productLine", "offerLine", "cta"],
      additionalProperties: false,
    },
    valueEnhancers: {
      type: "array",
      items: {
        type: "object",
        properties: {
          enhancer: { type: "string" },
          why: { type: "string" },
        },
        required: ["enhancer", "why"],
        additionalProperties: false,
      },
    },
    executionNotes: {
      type: "object",
      properties: {
        whatToDo: { type: "string" },
        whatToTrack: { type: "array", items: { type: "string" } },
        decisionRule: { type: "string" },
      },
      required: ["whatToDo", "whatToTrack", "decisionRule"],
      additionalProperties: false,
    },
  },
  required: [
    "diagnosis",
    "recommendedOfferStack",
    "doNotUse",
    "productPageFraming",
    "adFraming",
    "valueEnhancers",
    "executionNotes",
  ],
  additionalProperties: false,
} as const;

function buildUserPrompt(data: DiagnoseInput) {
  return JSON.stringify(data, null, 2);
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsedInput = diagnoseInputSchema.safeParse(body);

    if (!parsedInput.success) {
      return NextResponse.json(
        { error: "Invalid input", details: parsedInput.error.flatten() },
        { status: 400 },
      );
    }

    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json(
        { error: "Server missing OPENAI_API_KEY" },
        { status: 500 },
      );
    }

    const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    const completion = await client.chat.completions.create({
      model: "gpt-4.1-mini",
      temperature: 0.2,
      response_format: {
        type: "json_schema",
        json_schema: {
          name: "offer_doctor_output",
          schema: outputSchema,
          strict: true,
        },
      },
      messages: [
        { role: "system", content: systemPrompt },
        {
          role: "user",
          content: `Generate the output for this case:\n${buildUserPrompt(parsedInput.data)}`,
        },
      ],
    });

    const content = completion.choices[0]?.message?.content;

    if (!content) {
      return NextResponse.json(
        { error: "Model returned empty response" },
        { status: 502 },
      );
    }

    const parsedJson = JSON.parse(content);
    const validatedOutput = diagnoseOutputSchema.safeParse(parsedJson);

    if (!validatedOutput.success) {
      return NextResponse.json(
        {
          error: "Invalid model output shape",
          details: validatedOutput.error.flatten(),
        },
        { status: 502 },
      );
    }

    return NextResponse.json(validatedOutput.data);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unexpected error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
