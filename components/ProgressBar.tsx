import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS } from '../constants/hydroponics';

interface ProgressBarProps {
  progress: number; // 0-100
  height?: number;
  showLabel?: boolean;
  phaseColor?: string;
  phaseName?: string;
}

export default function ProgressBar({ 
  progress, 
  height = 8, 
  showLabel = false, 
  phaseColor,
  phaseName 
}: ProgressBarProps) {
  const clampedProgress = Math.min(100, Math.max(0, progress));
  const barColor = phaseColor || (
    clampedProgress >= 80 ? COLORS.accent :
    clampedProgress >= 50 ? COLORS.primaryLight :
    COLORS.secondary
  );

  return (
    <View style={styles.container}>
      {showLabel && (
        <View style={styles.labelRow}>
          <Text style={styles.phaseText}>{phaseName || 'Progress'}</Text>
          <Text style={styles.percentText}>{clampedProgress}%</Text>
        </View>
      )}
      <View style={[styles.track, { height }]}>
        <View
          style={[
            styles.fill,
            {
              width: `${clampedProgress}%`,
              backgroundColor: barColor,
              height,
            },
          ]}
        />
        {/* Glow effect */}
        <View
          style={[
            styles.glow,
            {
              width: `${clampedProgress}%`,
              backgroundColor: barColor,
              height,
            },
          ]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  phaseText: {
    color: COLORS.textSecondary,
    fontSize: 12,
    fontWeight: '500',
  },
  percentText: {
    color: COLORS.primaryLight,
    fontSize: 12,
    fontWeight: '700',
  },
  track: {
    backgroundColor: COLORS.border,
    borderRadius: 10,
    overflow: 'hidden',
    position: 'relative',
  },
  fill: {
    borderRadius: 10,
    position: 'absolute',
    left: 0,
    top: 0,
  },
  glow: {
    borderRadius: 10,
    position: 'absolute',
    left: 0,
    top: 0,
    opacity: 0.3,
  },
});
