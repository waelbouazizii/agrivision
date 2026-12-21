import Ionicons from '@expo/vector-icons/Ionicons';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  AppState,
  type AppStateStatus,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import type { TensorflowModelDelegate } from 'react-native-fast-tflite';
import { useTensorflowModel } from 'react-native-fast-tflite';
import { NitroImage } from 'react-native-nitro-image';
import type { Image } from 'react-native-nitro-image';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  Camera,
  useCameraDevice,
  useCameraPermission,
  useFrameOutput,
  usePhotoOutput,
} from 'react-native-vision-camera';

import { CameraUnavailable } from '../components/CameraUnavailable';
import { GlassHeader } from '../components/GlassHeader';
import { LoadingOverlay } from '../components/LoadingOverlay';
import { ModelNotice } from '../components/ModelNotice';
import { PermissionScreen } from '../components/PermissionScreen';
import { ResultCard } from '../components/ResultCard';
import { ScanGuide } from '../components/ScanGuide';
import { ShutterButton } from '../components/ShutterButton';
import { usePlantClassifier } from '../hooks/usePlantClassifier';
import { MODEL_INPUT_SIZE } from '../lib/inference';
import { CLASS_COUNT } from '../lib/labels';
import { colors, fonts, radii, spacing } from '../theme';

// eslint-disable-next-line @typescript-eslint/no-require-imports
const MODEL_SOURCE = require('../../assets/models/plant_disease_mobilenetv2.tflite');
const TFLITE_DELEGATES: TensorflowModelDelegate[] = [];
const FRAME_RESOLUTION = {
  width: MODEL_INPUT_SIZE,
  height: MODEL_INPUT_SIZE,
};
const PHOTO_RESOLUTION = { width: 1280, height: 960 };

export function ScannerScreen() {
  const permission = useCameraPermission();

  if (!permission.hasPermission) {
    return (
      <PermissionScreen
        canRequestPermission={permission.canRequestPermission}
        requestPermission={permission.requestPermission}
      />
    );
  }

  return <ScannerContent />;
}

function ScannerContent() {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const device = useCameraDevice('back');

  const tflite = useTensorflowModel(MODEL_SOURCE, TFLITE_DELEGATES);
  const model = tflite.state === 'loaded' ? tflite.model : undefined;
  const { onFrame, result, shapeIssue, runtimeError, reset } =
    usePlantClassifier(model);

  const photoOutput = usePhotoOutput({
    targetResolution: PHOTO_RESOLUTION,
    containerFormat: 'jpeg',
    quality: 0.92,
    qualityPrioritization: 'balanced',
  });

  const frameOutput = useFrameOutput({
    targetResolution: FRAME_RESOLUTION,
    pixelFormat: 'rgb',
    enablePhysicalBufferRotation: true,
    dropFramesWhileBusy: true,
    onFrame,
  });

  const cameraOutputs = useMemo(
    () => [frameOutput, photoOutput],
    [frameOutput, photoOutput],
  );

  const [appState, setAppState] = useState<AppStateStatus>(
    (AppState.currentState ?? 'active') as AppStateStatus,
  );
  const [isFrozen, setIsFrozen] = useState(false);
  const [capturedImage, setCapturedImage] = useState<Image | null>(null);
  const [torchEnabled, setTorchEnabled] = useState(false);

  const capturedImageRef = useRef<Image | null>(null);
  const capturingRef = useRef(false);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      setAppState(state);
      if (state !== 'active') setTorchEnabled(false);
    });
    return () => subscription.remove();
  }, []);

  useEffect(() => {
    return () => {
      capturedImageRef.current?.dispose();
      capturedImageRef.current = null;
    };
  }, []);

  const releaseCapturedImage = useCallback(() => {
    const image = capturedImageRef.current;
    capturedImageRef.current = null;
    setCapturedImage(null);
    if (image != null) {
      setTimeout(() => image.dispose(), 220);
    }
  }, []);

  const toggleFreeze = useCallback(async () => {
    if (capturingRef.current) return;

    if (isFrozen) {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      setIsFrozen(false);
      releaseCapturedImage();
      reset();
      return;
    }

    capturingRef.current = true;
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    try {
      const photo = await photoOutput.capturePhoto(
        { flashMode: 'off', enableShutterSound: false },
        {},
      );
      let image: Image;
      try {
        image = await photo.toImageAsync();
      } finally {
        photo.dispose();
      }

      const previous = capturedImageRef.current;
      capturedImageRef.current = image;
      setCapturedImage(image);
      if (previous != null) {
        setTimeout(() => previous.dispose(), 220);
      }

      setTorchEnabled(false);
      setIsFrozen(true);
    } catch {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      Alert.alert(t('freezeErrorTitle'), t('freezeErrorBody'));
    } finally {
      capturingRef.current = false;
    }
  }, [isFrozen, photoOutput, releaseCapturedImage, reset, t]);

  const toggleTorch = useCallback(() => {
    void Haptics.selectionAsync();
    setTorchEnabled((current) => !current);
  }, []);

  const guideSize = Math.min(width - 64, height * 0.36, 320);
  const isModelLoading = tflite.state === 'loading';
  const modelError =
    tflite.state === 'error' || runtimeError ? t('modelErrorBody') : null;

  const notice = modelError
    ? { title: t('modelErrorTitle'), message: modelError }
    : shapeIssue
      ? {
          title: t('modelMismatchTitle'),
          message: t('modelMismatchBody', {
            outputs: shapeIssue.outputs,
            classes: shapeIssue.expected,
          }),
        }
      : null;

  if (device == null) {
    return <CameraUnavailable />;
  }

  const isActive = appState === 'active' && !isFrozen;

  return (
    <View style={styles.root}>
      {!isFrozen && (
        <Camera
          style={StyleSheet.absoluteFill}
          device={device}
          outputs={cameraOutputs}
          isActive={isActive}
          resizeMode="cover"
          torchMode={torchEnabled ? 'on' : 'off'}
          enableNativeTapToFocusGesture
        />
      )}

      {isFrozen && capturedImage != null && (
        <NitroImage
          image={capturedImage}
          style={StyleSheet.absoluteFill}
          resizeMode="cover"
        />
      )}

      {isFrozen && capturedImage == null && (
        <View style={[StyleSheet.absoluteFill, styles.frozenFallback]} />
      )}

      <LinearGradient
        colors={['rgba(8, 15, 10, 0.82)', 'rgba(8, 15, 10, 0)']}
        style={styles.topGradient}
        pointerEvents="none"
      />
      <LinearGradient
        colors={['rgba(8, 15, 10, 0)', 'rgba(8, 15, 10, 0.58)', '#0A120D']}
        locations={[0, 0.52, 1]}
        style={styles.bottomGradient}
        pointerEvents="none"
      />

      <View
        style={[styles.ui, { paddingTop: insets.top + spacing.sm }]}
        pointerEvents="box-none"
      >
        <GlassHeader />

        {notice != null && (
          <ModelNotice
            title={notice.title}
            message={notice.message}
            onPress={() => Alert.alert(notice.title, notice.message)}
          />
        )}

        {!isFrozen ? (
          <View style={styles.guideArea} pointerEvents="none">
            <ScanGuide
              size={guideSize}
              hint={t('scanHint')}
              subhint={t('scanSubhint')}
            />
          </View>
        ) : (
          <View style={styles.frozenArea} pointerEvents="none">
            <View style={styles.frozenChip}>
              <Ionicons name="pause" size={12} color={colors.mint} />
              <Text style={styles.frozenChipText}>{t('frozen')}</Text>
            </View>
          </View>
        )}
      </View>

      <View
        style={[
          styles.controls,
          { paddingBottom: Math.max(insets.bottom, spacing.lg) },
        ]}
      >
        <View style={styles.controlSide}>
          {device.hasTorch && (
            <Pressable
              onPress={toggleTorch}
              accessibilityRole="button"
              accessibilityLabel={
                torchEnabled ? t('torchOff') : t('torchOn')
              }
              style={({ pressed }) => [
                styles.controlButton,
                torchEnabled && styles.controlButtonActive,
                pressed && styles.controlPressed,
              ]}
            >
              <Ionicons
                name={torchEnabled ? 'flash' : 'flash-off'}
                size={20}
                color={torchEnabled ? colors.canvas : colors.mint}
              />
            </Pressable>
          )}
        </View>

        <ShutterButton
          frozen={isFrozen}
          onPress={() => void toggleFreeze()}
          accessibilityLabel={
            isFrozen ? t('resumeScan') : t('freezeFrame')
          }
        />

        <View style={[styles.controlSide, styles.controlSideRight]}>
          <View
            style={styles.classChip}
            accessibilityLabel={t('classCount')}
          >
            <Ionicons
              name="leaf-outline"
              size={14}
              color={colors.textMuted}
            />
            <Text style={styles.classChipText}>{CLASS_COUNT}</Text>
          </View>
        </View>
      </View>

      {result != null && (
        <View
          style={[
            styles.resultLayer,
            { bottom: Math.max(insets.bottom, spacing.lg) + 118 },
          ]}
          pointerEvents="box-none"
        >
          <ResultCard detection={result} />
        </View>
      )}

      {isModelLoading && <LoadingOverlay />}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.canvas,
  },
  frozenFallback: {
    backgroundColor: colors.canvasSoft,
  },
  topGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 220,
  },
  bottomGradient: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 360,
  },
  ui: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    paddingHorizontal: spacing.lg,
  },
  guideArea: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: 220,
  },
  frozenArea: {
    alignItems: 'center',
    paddingTop: spacing.lg,
  },
  frozenChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: spacing.md,
    paddingVertical: 7,
    borderRadius: radii.pill,
    backgroundColor: 'rgba(232, 245, 233, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(232, 245, 233, 0.18)',
  },
  frozenChipText: {
    fontFamily: fonts.semibold,
    fontSize: 10,
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: colors.mint,
  },
  controls: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingTop: spacing.md,
    paddingHorizontal: spacing.xxl,
    flexDirection: 'row',
    alignItems: 'center',
  },
  controlSide: {
    flex: 1,
    alignItems: 'flex-start',
  },
  controlSideRight: {
    alignItems: 'flex-end',
  },
  controlButton: {
    width: 46,
    height: 46,
    borderRadius: 23,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(14, 23, 17, 0.58)',
    borderWidth: 1,
    borderColor: 'rgba(232, 245, 233, 0.18)',
  },
  controlButtonActive: {
    backgroundColor: colors.gold,
    borderColor: 'rgba(255, 255, 255, 0.35)',
  },
  controlPressed: {
    opacity: 0.72,
    transform: [{ scale: 0.94 }],
  },
  classChip: {
    height: 34,
    paddingHorizontal: spacing.md,
    borderRadius: radii.pill,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(14, 23, 17, 0.48)',
    borderWidth: 1,
    borderColor: 'rgba(232, 245, 233, 0.14)',
  },
  classChipText: {
    fontFamily: fonts.bold,
    fontSize: 11,
    letterSpacing: 0.4,
    color: colors.textMuted,
  },
  resultLayer: {
    position: 'absolute',
    left: 0,
    right: 0,
    zIndex: 12,
  },
});
