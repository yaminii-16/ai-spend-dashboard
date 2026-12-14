/**
 * Models listed on each tool's "Models" page, copied from the checked doc "Models per Tool".
 * Names only. Keys must match the tool names in the sheet exactly.
 * Tools with no entry here (or an empty list) get no Models button.
 */
export interface ModelGroup {
  type: string;
  names: string[];
}

const list = (s: string) => s.split(',').map(n => n.trim()).filter(Boolean);

export const MODELS: Record<string, ModelGroup[]> = {
  'Lumina Bytedance': [
    { type: 'Video', names: list('Seedance 2.5 flash, Seedance 2.5, Wan 3.0, MiniMax H3, MiniMax H3 Max, Seedance 2.0 Mini, Seedance 2.0, Seedance 2.0 Fast, Seedance 1.0 Pro, Seedance 1.0 Fast, Seedance 1.0, DreamActor 2.0') },
    { type: 'Image', names: list('Seedream 5.5, GPT Image 2.5 Sunburst, GPT Image 2.5 Flare, Seedream 5.0 Pro, GPT Image 2 (Beta), Seedream 5.0 Lite, Nano Banana 2.1, Nano Banana 2 (Beta), Nano Banana Pro (Beta), Seedream 4.5, Seedream 4.0, Seedream 3.0L (Art Edition), Seedream 3.0L') },
    { type: 'Voice', names: list('Seed Speech 2.0, Seed Audio 1.0 (Beta), Seed Audio 1.5') }
  ],

  Higgsfield: [
    { type: 'Video', names: list('Seedance 2.5, Seedance 2.5 Draft, Higgsfield Genjutsu, HappyWan, Higgsfield Isekai, Seedance 2.5 Flash, MAGI-2, Wan 3.0, Kling 4.0, Kling 4.0 Flash, Gemini Omni Flash 1.2, Grok Imagine 1.5 Lite, Grok Imagine 1.5, HappyHorse, FLUX 3.1 Video, FLUX.3 Video, FLUX.3 Upscale, MiniMax H3, Minimax Hailuo 2.3, Higgsfield DOP') },
    { type: 'Image', names: list('Higgsfield Soul 2.0, Higgsfield Soul Cinema, Nano Banana 3, Nano Banana 2.1, GPT Image 2.6 Sunburst, Seedream 5.5, Kling Image 4.0, Nano Banana Pro, FLUX 3.1 Image, FLUX 3 Image, Recraft V4.1, Grok Imagine 2.0, FLUX.2, Z-Image, MiniMax H3 Image, Topaz') },
    { type: 'Voice', names: list('Seed Audio 1.5, Seed Audio 1.0, Eleven v4, Eleven v4 Turbo, Qwen Audio 3.0, MiniMax Speech 2.8 HD, Seed Speech') }
  ],

  OpenArt: [
    {
      type: 'Video',
      names: list(
        'Seedance 2.5, HappyWan, Wan 3.0, Kling 4.0, MAGI-2, Seedance 2.5 Flash, MiniMax H3 Swift, Vivix W1, Kling 4.0 Flash, Seedance 2.5 Draft, Seedance 2.0, MiniMax H3 Max, MiniMax H3 Max Turbo, Gemini Omni 1.2 Flash, Gemini Omni 1.1 Flash, MiniMax H3, Gemini Omni Flash, FLUX 3 Video, LTX 2.5, LTX 2.5 Audio-to-Video, Seedance 2.0 Mini, Kling 3.0 Omni, PixVerse C1, PixVerse V6, HappyHorse 1.1, HappyHorse, Wan 2.7, Veo 3.1, Kling 3.0, Grok Imagine 1.5 Lite, Grok Imagine 1.5, Grok Imagine, Kling 2.6, Wan 2.6, Kling 2.5, Kling O1, Wan 2.5, Hailuo 02, Hailuo 2.3, Seedance 1, PixVerse 5'
      )
    },
    {
      type: 'Image',
      names: list(
        'GPT Image 2.6, Seedream 5.5, Nano Banana 3, Nano Banana 2.1, GPT Image 2.5, MiniMax H3 Image, GPT Image 2, Nano Banana 2 Lite, Nano Banana 2, Seedream 5.0 Pro, Seedream 5.0 Flash, Nano Banana Pro, Kling Image 4.0, Kling Image 4.0 Long Image, Recraft V4.1, Recraft V4.1 Flash, Recraft V4, Flux 3.1 Image, Flux 3 Image, Ideogram 4.6, Ideogram 4.5, Wan 2.7, Grok Imagine Image 2.0, Grok Imagine, Seedream 5.0 Lite, Seedream 4.5, Kling 3.0 Omni, Nano Banana, Seedream 4.0, Qwen Image 3.0, Qwen Image 2, Kling O1, Flux Kontext Pro, Flux 2 Pro, OpenArt Photorealistic, Z-Image, Flux 2 Klein 9B, Flux 2 Max, Flux 2 Flex, Flux 1 Dev, Flux 1.1 Pro, Flux Kontext Max, Juggernaut Flux Pro, Juggernaut XL, DynaVision XL, Flux 2 LoRA Gallery Realism'
      )
    },
    { type: 'Voice', names: list('Fish Audio Drama 3, Eleven v4, Eleven v4 Turbo, Eleven v3, Eleven Multilingual v2, MiniMax Speech 2.8 HD, MiniMax Speech 2.8 Turbo') }
  ],

  'Magnific Premium': [
    { type: 'Video', names: list('Cinematic Video, HappyWan, MiniMax H3 Max, Seedance 2.5, Illusion') },
    { type: 'Image', names: list('Cinematic, Magnific One, Google Nano Banana 3, GPT 2.6, Seedream 5.5, Seedream 5 Pro, Qwen Image 3.0 Pro') },
    { type: 'Voice', names: list('ElevenLabs v4, ElevenLabs v3, ElevenLabs v2, Gemini 2.5 Pro, Gemini 3.1 Flash TTS, Seed Audio 1.0, Google Gemini 3.8 TTS, Google Gemini 3.8 Lite TTS') }
  ],

  Flow: [
    { type: 'Video', names: list('Omni Flash 1.2, Veo 3.1 Lite') },
    { type: 'Image', names: list('Nano Banana 3, Nano Banana 2.1, Nano Banana 2 Lite, Nano Banana Pro') }
  ],

  'Eleven Labs': [
    { type: 'Voice', names: list('Eleven v4, Eleven v4 Turbo, Eleven v3, Eleven v3 Conversational, Eleven Multilingual v2, Eleven Flash v2.5, Eleven Flash v2') },
    { type: 'Voice design', names: list('Eleven TTV v3, Eleven Multilingual TTV v2') },
    { type: 'Transcription', names: list('Scribe v3, Scribe v3 Live, Scribe v2, Scribe v2 Realtime, Scribe v2 Medical') },
    { type: 'Music', names: list('Eleven Music v2.5, Eleven Music v2') },
    { type: 'Sound effects', names: list('SFX v3') },
    { type: 'Voice changer', names: list('Voice Changer v2') },
    { type: 'Voice agents', names: list('Eleven Realtime v1 Mini, Eleven Realtime v1 Max') },
    { type: 'Video', names: list('Seedance 2.5, Seedance 2.0, Kling 4.0, Kling 3.0, Kling O3, Kling O1, Kling 2.6, Veo 3.1, Veo 3.1 Fast, Veo 3.1 Lite, Gemini Omni 1.2 Flash, MiniMax H3, Runway Gen-4.5, Wan 2.6, LTX 2 Pro, FLUX 3') },
    { type: 'Image', names: list('GPT Image 2.6, GPT Image 2.5, GPT Image 2, Nano Banana 3, Nano Banana 2.1, Nano Banana 2, Nano Banana Pro, Seedream 5 Pro, Seedream 5 Lite, Krea 3, Recraft V4.1, Creatify Aurora 2.0') }
  ],

  Heygen: [
    { type: 'Avatar video', names: ['HeyGen Avatar 6'] },
    { type: 'Video', names: ['HeyGen Video 1'] },
    { type: 'Voice', names: ['HeyGen Voice 1'] },
    { type: 'Image', names: ['HeyGen Image 1'] }
  ],

  Atria: [
    { type: 'Features', names: list('Raya, Radar, Inspo, Ad Maker, Launch, Automated reports, Atria MCP') },
    { type: 'Video', names: list('Seedance 2.5, MiniMax H3-Max, Gemini Omni Flash, Kling 4.0, WAN 3.0') }
  ],

  Kalakar: [
    { type: 'Captions', names: ['Auto captions in 21 desi languages', 'Translation into English and 70+ languages'] },
    { type: 'Audio', names: ['Audio Enhancement'] }
  ],

  OrionEdits: [{ type: 'Editing styles', names: list('Layercut, Spiral, Eclipse, Aurora, Explainer, Retro, Billboard, Wine, Vox Collage') }],

  Envato: [{ type: 'Used for', names: ['Stock images'] }],

  VidIq: [{ type: 'Used for', names: ['Scraping top performing YouTube, Instagram and Facebook videos'] }]
};

export const modelsFor = (tool: string): ModelGroup[] => MODELS[tool]?.filter(g => g.names.length > 0) ?? [];
