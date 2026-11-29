import type { ImageModel } from "@infinidream/shared/types/studio.types";

interface BuildImageAlgoParamsInput {
  model: ImageModel;
  prompt: string;
  size: string;
  seed: number;
  negativePrompt?: string;
  sourceDreamUuid?: string;
  promptExpansion?: boolean;
  styleScale?: number;
  creativity?: string;
}

export const isKreaTurboModel = (model: ImageModel) =>
  model === "krea-2-turbo" || model === "krea-2-turbo-style";

/**
 * Build the `algoParams` payload for a still-image generation dream. Shared by
 * the batch Images tab and the flow "Generate Reference Frames" modal so both send an
 * identical shape. Krea Style requires a reference; text-only models never send it.
 * Krea Turbo models take prompt expansion (sent only when on) and, for Style, a style
 * scale. Creativity is sent when given; Krea models never take a negative prompt.
 */
export const buildImageAlgoParams = ({
  model,
  prompt,
  size,
  seed,
  negativePrompt,
  sourceDreamUuid,
  promptExpansion,
  styleScale,
  creativity,
}: BuildImageAlgoParamsInput): Record<string, unknown> => {
  const params: Record<string, unknown> = {
    infinidream_algorithm: model,
    prompt,
    size,
    seed,
  };
  if (creativity) params.creativity = creativity;
  if (model === "krea-2-turbo-style") {
    const reference = sourceDreamUuid?.trim();
    if (!reference)
      throw new Error("Choose a style reference image before generating.");
    params.source_dream_uuid = reference;
    if (styleScale !== undefined) params.style_scale = styleScale;
  }
  if (isKreaTurboModel(model)) {
    if (promptExpansion) params.enable_prompt_expansion = true;
    return params;
  }
  if (model === "krea-2-large") return params;
  const trimmedNegative = negativePrompt?.trim();
  if (trimmedNegative) {
    params.negative_prompt = trimmedNegative;
  }
  return params;
};
