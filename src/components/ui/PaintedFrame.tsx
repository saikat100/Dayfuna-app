import React, { useState } from 'react';
import { Platform, View, useWindowDimensions, type LayoutChangeEvent, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Circle, Ellipse, G, Path } from 'react-native-svg';
import { palette, useTheme } from '../../theme';

type PlatePaint = 'marigold' | 'magenta' | 'parrot' | 'teal';

const { scales } = palette;
const PAINT: Record<PlatePaint, { paint: string; line: string }> = {
  marigold: { paint: scales.marigold[400], line: scales.magenta[500] },
  magenta: { paint: scales.magenta[500], line: scales.marigold[500] },
  parrot: { paint: scales.parrot[500], line: scales.magenta[500] },
  teal: { paint: scales.teal[500], line: scales.marigold[500] },
};

/** Eight-petal rosette, used only at the four plate corners. */
function Rosette({ size, paint, line }: { size: number; paint: string; line: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <G fill={line}>
        {Array.from({ length: 8 }).map((_, i) => (
          <Ellipse key={i} cx="12" cy="5.4" rx="3" ry="5" transform={`rotate(${i * 45} 12 12)`} />
        ))}
      </G>
      <Circle cx="12" cy="12" r="5" fill="#ffffff" />
      <Circle cx="12" cy="12" r="2.6" fill={paint} />
    </Svg>
  );
}

/** Rectangle whose four corners are bitten out by quarter circles (the painted plate). */
function notchedRect(w: number, h: number, r: number): string {
  return `M${r} 0H${w - r}A${r} ${r} 0 0 0 ${w} ${r}V${h - r}A${r} ${r} 0 0 0 ${w - r} ${h}H${r}A${r} ${r} 0 0 0 0 ${h - r}V${r}A${r} ${r} 0 0 0 ${r} 0Z`;
}

export interface PaintedFrameProps {
  children?: React.ReactNode;
  paint?: PlatePaint;
  /** No inner padding and no cut corners: for photo cards. */
  compact?: boolean;
  /** Rotation in degrees (the web hangs plates with a slight tilt). */
  tilt?: number;
  style?: StyleProp<ViewStyle>;
  bodyStyle?: StyleProp<ViewStyle>;
}

/**
 * The Dhaka rickshaw-art "painted plate": a painted band with notched corners
 * and rosettes around a clean plate. Decorative; use once or twice per screen
 * (welcome, empty states, a featured card), never on every row. Mirrors
 * DayfunaFrontend/src/components/frame/PaintedFrame.tsx.
 */
export function PaintedFrame({ children, paint = 'marigold', compact = false, tilt = 0, style, bodyStyle }: PaintedFrameProps) {
  const { colors, shadows } = useTheme();
  const [size, setSize] = useState({ w: 0, h: 0 });
  const band = compact ? 8 : 9;
  const colorsFor = PAINT[paint];
  const rosette = compact ? 14 : 15;
  const rosetteOffset = compact ? 1 : 6;

  const onLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    if (width !== size.w || height !== size.h) setSize({ w: width, h: height });
  };

  return (
    <View
      onLayout={onLayout}
      style={[
        { transform: [{ rotate: `${tilt}deg` }] },
        Platform.OS === 'ios' ? shadows.elevated : null,
        style,
      ]}>
      <View style={{ padding: band, borderRadius: 14, overflow: 'hidden' }}>
        {size.w > 0 ? (
          <Svg
            pointerEvents="none"
            width={size.w}
            height={size.h}
            style={{ position: 'absolute', top: 0, left: 0 }}
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants">
            <Path d={compact ? `M0 0H${size.w}V${size.h}H0Z` : notchedRect(size.w, size.h, band)} fill={colorsFor.paint} />
            <Path d={`M0 0H${size.w}V${size.h * 0.38}Z`} fill="#ffffff" opacity={0.18} />
          </Svg>
        ) : (
          <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: colorsFor.paint }} />
        )}
        <View
          style={[
            {
              backgroundColor: colors.surface,
              borderRadius: 6,
              padding: compact ? 0 : 20,
              overflow: 'hidden',
            },
            bodyStyle,
          ]}>
          {children}
          {compact ? null : (
            <View
              pointerEvents="none"
              style={{
                position: 'absolute',
                top: 5,
                left: 5,
                right: 5,
                bottom: 5,
                borderWidth: 1.5,
                borderColor: colorsFor.line,
                borderRadius: 4,
              }}
            />
          )}
        </View>
        {(['tl', 'tr', 'bl', 'br'] as const).map(pos => (
          <View
            key={pos}
            pointerEvents="none"
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
            style={{
              position: 'absolute',
              top: pos.startsWith('t') ? rosetteOffset : undefined,
              bottom: pos.startsWith('b') ? rosetteOffset : undefined,
              left: pos.endsWith('l') ? rosetteOffset : undefined,
              right: pos.endsWith('r') ? rosetteOffset : undefined,
            }}>
            <Rosette size={rosette} paint={colorsFor.paint} line={colorsFor.line} />
          </View>
        ))}
      </View>
    </View>
  );
}

const PENNANT_WIDTH = 32;

/**
 * Marigold / magenta / parrot pennant strip. Chrome only (welcome screen, splash, home hero).
 * Without `width` it spans the full window width, so it never stops short on wide phones or tablets.
 */
export function Bunting({ width, height = 20 }: { width?: number; height?: number }) {
  const { width: windowWidth } = useWindowDimensions();
  width = width ?? windowWidth;
  const count = Math.max(1, Math.ceil(width / PENNANT_WIDTH));
  const colorsList = [scales.marigold[400], scales.magenta[500], scales.parrot[500]];
  const pennantW = width / count;
  return (
    <Svg width={width} height={height} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {Array.from({ length: count }).map((_, i) => (
        <Path
          key={i}
          d={`M${i * pennantW} 0h${pennantW}L${i * pennantW + pennantW / 2} ${height}z`}
          fill={colorsList[i % colorsList.length]}
        />
      ))}
    </Svg>
  );
}
