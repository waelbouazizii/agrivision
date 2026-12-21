import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { Frame } from 'react-native-vision-camera';
import type { TfliteModel } from 'react-native-fast-tflite';
import { scheduleOnRN } from 'react-native-worklets';

import {
  frameToModelInput,
  MODEL_INPUT_LAYOUT,
  MODEL_INPUT_SIZE,
  predictionFromScores,
  type ModelInputLayout,
} from '../lib/inference';
import { CLASS_COUNT, CLASS_NAMES } from '../lib/labels';

const MIN_CONFIDENCE = 0.38;
const RESULT_TTL_MS = 3200;
const MIN_EMIT_INTERVAL_MS = 90;

export interface Detection {
  raw: string;
  index: number;
  confidence: number;
  detectedAt: number;
}

export interface ModelShapeIssue {
  outputs: number;
  expected: number;
}

interface StablePrediction {
  raw: string;
  streak: number;
  confidence: number;
}

export function usePlantClassifier(model: TfliteModel | undefined) {
  const [result, setResult] = useState<Detection | null>(null);
  const [shapeIssue, setShapeIssue] = useState<ModelShapeIssue | null>(null);
  const [runtimeError, setRuntimeError] = useState(false);

  const stableRef = useRef<StablePrediction | null>(null);
  const lastEmittedRef = useRef(0);
  const expiryRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearExpiry = useCallback(() => {
    if (expiryRef.current != null) {
      clearTimeout(expiryRef.current);
      expiryRef.current = null;
    }
  }, []);

  const reset = useCallback(() => {
    clearExpiry();
    stableRef.current = null;
    lastEmittedRef.current = 0;
    setResult(null);
  }, [clearExpiry]);

  const handlePrediction = useCallback(
    (index: number, confidence: number) => {
      const raw = CLASS_NAMES[index];
      if (raw == null || confidence < MIN_CONFIDENCE) return;

      const now = Date.now();
      const previous = stableRef.current;
      const sameClass = previous?.raw === raw;
      const streak = sameClass ? previous.streak + 1 : 1;
      const smoothed = sameClass
        ? previous.confidence * 0.55 + confidence * 0.45
        : confidence;

      stableRef.current = { raw, streak, confidence: smoothed };

      if (streak < 2) return;
      if (now - lastEmittedRef.current < MIN_EMIT_INTERVAL_MS) return;

      lastEmittedRef.current = now;
      setResult({
        raw,
        index,
        confidence: Math.max(0, Math.min(1, smoothed)),
        detectedAt: now,
      });

      clearExpiry();
      expiryRef.current = setTimeout(() => {
        stableRef.current = null;
        setResult(null);
      }, RESULT_TTL_MS);
    },
    [clearExpiry],
  );

  const handleShapeIssue = useCallback((outputs: number) => {
    setShapeIssue((current) =>
      current?.outputs === outputs
        ? current
        : { outputs, expected: CLASS_COUNT },
    );
  }, []);

  const handleRuntimeError = useCallback(() => {
    setRuntimeError(true);
  }, []);

  const modelInput = useMemo<{
    size: number;
    layout: ModelInputLayout;
  }>(() => {
    const shape = model?.inputs[0]?.shape;
    if (shape != null && shape.length === 4) {
      const [, second, third, fourth] = shape;
      if (second === 3 && third != null && third === fourth) {
        return { size: third, layout: 'nchw' };
      }
      if (fourth === 3 && second != null && second === third) {
        return { size: second, layout: 'nhwc' };
      }
    }
    return { size: MODEL_INPUT_SIZE, layout: MODEL_INPUT_LAYOUT };
  }, [model]);

  const onFrame = useCallback(
    (frame: Frame) => {
      'worklet';

      if (model == null) {
        frame.dispose();
        return;
      }

      try {
        const input = frameToModelInput(
          frame,
          modelInput.size,
          modelInput.layout,
        );
        if (input == null) return;

        const outputs = model.runSync([input.buffer as ArrayBuffer]);
        const scores = new Float32Array(outputs[0]);
        const prediction = predictionFromScores(scores, CLASS_COUNT);

        if (prediction == null) {
          scheduleOnRN(handleShapeIssue, scores.length);
          return;
        }

        if (prediction.confidence >= MIN_CONFIDENCE) {
          scheduleOnRN(
            handlePrediction,
            prediction.index,
            prediction.confidence,
          );
        }
      } catch {
        scheduleOnRN(handleRuntimeError);
      } finally {
        frame.dispose();
      }
    },
    [
      handlePrediction,
      handleRuntimeError,
      handleShapeIssue,
      model,
      modelInput.layout,
      modelInput.size,
    ],
  );

  useEffect(() => () => clearExpiry(), [clearExpiry]);

  return {
    onFrame,
    result,
    shapeIssue,
    runtimeError,
    modelInputSize: modelInput.size,
    reset,
  };
}
