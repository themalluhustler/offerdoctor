import { z } from "zod";

export const diagnoseInputSchema = z.object({
  productName: z.string().min(1),
  sellingPrice: z.number().positive(),
  totalLandedCost: z.number().positive(),
  buyerType: z.string().min(1),
  canBuyMultipleUnits: z.boolean(),
  competitorPrice: z.number().positive().optional(),
  currentAov: z.number().positive().optional(),
  currentRto: z.number().min(0).max(100).optional(),
  currentPrepaid: z.number().min(0).max(100).optional(),
  currentCpp: z.number().positive().optional(),
  currentConversionRate: z.number().min(0).max(100).optional(),
});

export const diagnoseOutputSchema = z.object({
  diagnosis: z.object({
    productType: z.string(),
    bestOfferType: z.string(),
    supportOffer: z.string(),
    avoidOffer: z.string(),
    confidence: z.string(),
    why: z.string(),
  }),
  recommendedOfferStack: z.object({
    offerName: z.string(),
    includes: z.array(z.string()),
    mainOfferLine: z.string(),
  }),
  doNotUse: z.object({
    offer: z.string(),
    reason: z.string(),
  }),
  productPageFraming: z.object({
    headline: z.string(),
    offerBox: z.string(),
    ctaSupportLine: z.string(),
    guaranteeBadge: z.string(),
    bonusFraming: z.string(),
  }),
  adFraming: z.object({
    hook: z.string(),
    problemLine: z.string(),
    productLine: z.string(),
    offerLine: z.string(),
    cta: z.string(),
  }),
  valueEnhancers: z.array(
    z.object({
      enhancer: z.string(),
      why: z.string(),
    }),
  ),
  executionNotes: z.object({
    whatToDo: z.string(),
    whatToTrack: z.array(z.string()),
    decisionRule: z.string(),
  }),
});

export type DiagnoseInput = z.infer<typeof diagnoseInputSchema>;
export type DiagnoseOutput = z.infer<typeof diagnoseOutputSchema>;
