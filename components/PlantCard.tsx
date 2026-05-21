import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { COLORS, PLANT_TYPES, HYDROPONIC_METHODS } from '../constants/hydroponics';
import { Plant, getPlantAge, getCurrentPhase, getGrowthProgress } from '../utils/plantHelpers';
import StatusBadge from './StatusBadge';
import ProgressBar from './ProgressBar';

interface PlantCardProps {
  plant: Plant;
  onPress: () => void;
}

export default function PlantCard({ plant, onPress }: PlantCardProps) {
  const plantType = PLANT_TYPES.find(p => p.id === plant.typeId);
  const method = HYDROPONIC_METHODS.find(m => m.id === plant.methodId);
  const age = getPlantAge(plant.plantedDate);
  const phase = getCurrentPhase(plant.typeId, plant.plantedDate);
  const progress = getGrowthProgress(plant.typeId, plant.plantedDate);

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.7}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.iconContainer}>
          <Text style={styles.icon}>{plantType?.icon || '🌱'}</Text>
        </View>
        <View style={styles.headerInfo}>
          <Text style={styles.name}>{plant.name}</Text>
          <Text style={styles.type}>{plantType?.name || 'Unknown'} • {method?.name?.split(' ')[0] || ''}</Text>
        </View>
        <StatusBadge status={plant.status} size="small" />
      </View>

      {/* Stats Row */}
      <View style={styles.statsRow}>
        <View style={styles.stat}>
          <Text style={styles.statValue}>Hari {age}</Text>
          <Text style={styles.statLabel}>Umur</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.stat}>
          <Text style={[styles.statValue, { color: phase?.color || COLORS.primaryLight }]}>
            {phase?.name || '-'}
          </Text>
          <Text style={styles.statLabel}>Fase</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.stat}>
          <Text style={styles.statValue}>{progress}%</Text>
          <Text style={styles.statLabel}>Progress</Text>
        </View>
      </View>

      {/* Progress Bar */}
      <ProgressBar 
        progress={progress} 
        height={6} 
        phaseColor={phase?.color}
      />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: COLORS.surfaceLight,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  icon: {
    fontSize: 24,
  },
  headerInfo: {
    flex: 1,
  },
  name: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 2,
  },
  type: {
    fontSize: 12,
    color: COLORS.textMuted,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
    backgroundColor: COLORS.surface,
    borderRadius: 10,
    padding: 10,
  },
  stat: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.primaryLight,
    marginBottom: 2,
  },
  statLabel: {
    fontSize: 10,
    color: COLORS.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  statDivider: {
    width: 1,
    height: 24,
    backgroundColor: COLORS.border,
  },
});
