/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import {GoogleGenAI, GeneratedImage, PersonGeneration} from '@google/genai';

const ai = new GoogleGenAI({apiKey: process.env.GEMINI_API_KEY});

// -------------------- CHOOSE AN IMAGEN MODEL -------------------------------------------------
const selectedModel = 'imagen-4.0-generate-001';
// const selectedModel = 'imagen-4.0-ultra-generate-001';
// const selectedModel = 'imagen-4.0-fast-generate-001';
// const selectedModel = 'imagen-3.0-generate-002';

// -------------------- SEND AN IMAGEN REQUEST -------------------------------------------------
const imagenPrompt = 'Editorial wildlife photograph: a sleek black panther standing regally on a reflective salt flat at dusk, wearing a dramatic, sculptural couture gown inspired by organic forms. The landscape is vast and otherworldly but grounded in reality, with subtle shimmering textures and a warm, golden-hour glow. Captured with a cinematic 35mm lens, shallow depth of field, natural shadows, and authentic fur and fabric textures—evoking a high-fashion magazine cover with a surreal, yet believable, atmosphere.';

async function main() {
  try {
      const response = await ai.models.generateImages({
      model: selectedModel,
      prompt: imagenPrompt,
      config: {
          numberOfImages: 3,
          aspectRatio: '1:1',
          personGeneration: PersonGeneration.ALLOW_ADULT,
          outputMimeType: 'image/jpeg',
          includeRaiReason: true,
      },
      });
      // ===========================================================================================
      // numberOfImages - Valid values are 1-4, except for Imagen 4 Ultra, only 1 is valid.
      // aspectRatio - Default is 1:1, supported values are '1:1', '3:4', '4:3', '16:9', '9:16'
      // personGeneration - Allows more control over the generation of people, faces, and children.
      // outputMimeType -  API default is 'image/png', but 'image/jpeg' is often smaller (as strings)
      // includeRaiReason - Provides information on filtered output. The default is False
      // ===========================================================================================

      // -------------------- PREVIEW THE GENERATED IMAGES -----------------------------------------
      const imageGallery = document.getElementById('image-gallery');

      if (imageGallery && response?.generatedImages) {
          // Clear previous images if any
          imageGallery.textContent = '';
          response.generatedImages.forEach((generatedImage: GeneratedImage, index: number) => {
              if (generatedImage.image?.imageBytes) {
                  const src = `data:image/jpeg;base64,${generatedImage.image.imageBytes}`;
                  const img = new Image();
                  img.src = src;
                  img.alt = `${imagenPrompt} - Image ${Number(index) + 1}`;
                  // Styles applied via CSS (index.css #image-gallery img)
                  imageGallery.appendChild(img);
              }
          });
      }

      // -------------------- EXAMINE THE METADATA IN THE RESPONSE LOGS -----------------------------
      console.log('Full response:', response);

      if (response?.generatedImages) {
      console.log(`Number of generated images: ${response.generatedImages.length}`);
      response.generatedImages.forEach((generatedImage: GeneratedImage, index: number) => {
          console.log(`--- Image ${Number(index) + 1} ---`);
          if (generatedImage.image?.mimeType) {
          console.log(`MIME Type: ${generatedImage.image.mimeType}`);
          }
          if (generatedImage.raiFilteredReason) {
          console.log(`RAI Filtered Reason: ${generatedImage.raiFilteredReason}`);
          }
          if (generatedImage.safetyAttributes) {
          console.log('Safety Attributes:', generatedImage.safetyAttributes);
          }
      });
      }
  } catch (error) {
      console.error("Error generating images or processing response:", error);
      const imageGallery = document.getElementById('image-gallery');
      if (imageGallery) {
          // Clear previous content
          imageGallery.textContent = '';
          // Create a paragraph element for the error message
          const errorParagraph = document.createElement('p');
          errorParagraph.textContent = 'Error: Could not load images. Check the console for details.';
          errorParagraph.style.color = 'red';
          imageGallery.appendChild(errorParagraph);
      }
  }
}

main();
