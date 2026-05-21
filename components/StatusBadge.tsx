import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS } from '../constants/hydroponics';

interface StatusBadgeProps {
  status: 'normal' | 'warning' | 'critical';
  size?: 'small' | 'medium' | 'large';
}

const STATUS_CONFIG = {
  normal: { label: 'Normal', color: COLORS.success, bg: 'rgba(76, 175, 80, 0.15)', icon: '✅' },
  warning: { label: 'Warning', color: COLORS.warning, bg: 'rgba(255, 193, 7, 0.15)', icon: '⚠️' },
  critical: { label: 'Critical', color: COLORS.danger, bg: 'rgba(244, 67, 54, 0.15)', icon: '🚨' },
};

export default function StatusBadge({ status, size = 'medium' }: StatusBadgeProps) {
  const config = STATUS_CONFIG[status];
  const fontSize = size === 'small' ? 10 : size === 'medium' ? 12 : 14;
  const paddingH = size === 'small' ? 6 : size === 'medium' ? 10 : 14;
  const paddingV = size === 'small' ? 2 : size === 'medium' ? 4 : 6;

  return (
    <View style={[styles.badge, {
      backgroundColor: config.bg,
      borderColor: config.color,
      paddingHorizontal: paddingH,
      paddingVertical: paddingV,
    }]}>
      <Text style={[styles.text, { color: config.color, fontSize }]}>
        {config.icon} {config.label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    borderRadius: 20,
    borderWidth: 1,
    alignSelf: 'flex-start',
  },
  text: {
    fontWeight: '600',
  },
});
