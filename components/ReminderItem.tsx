import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { COLORS } from '../constants/hydroponics';
import { Reminder, formatDateShort } from '../utils/plantHelpers';

import { Ionicons } from '@expo/vector-icons';

interface ReminderItemProps {
  reminder: Reminder;
  completed: boolean;
  onToggle: () => void;
  onShowInfo?: () => void;
}

export default function ReminderItem({ reminder, completed, onToggle, onShowInfo }: ReminderItemProps) {
  const dueDate = new Date(reminder.dueDate);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  dueDate.setHours(0, 0, 0, 0);
  
  const isToday = dueDate.getTime() === today.getTime();
  const isOverdue = dueDate < today;

  return (
    <TouchableOpacity
      style={[
        styles.container,
        completed && styles.completedContainer,
        isOverdue && !completed && styles.overdueContainer,
      ]}
      onPress={onToggle}
      activeOpacity={0.7}
    >
      {/* Checkbox */}
      <View style={[
        styles.checkbox,
        completed && styles.checkboxCompleted,
      ]}>
        {completed && <Text style={styles.checkmark}>✓</Text>}
      </View>

      {/* Icon */}
      <Text style={styles.icon}>{reminder.icon}</Text>

      {/* Info */}
      <View style={styles.info}>
        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 2 }}>
          <Text style={[
            styles.task,
            completed && styles.completedText,
            { marginBottom: 0 }
          ]}>
            {reminder.task}
          </Text>
          {onShowInfo && (
            <TouchableOpacity onPress={onShowInfo} style={{ paddingHorizontal: 6 }}>
              <Ionicons name="information-circle-outline" size={16} color={COLORS.textMuted} />
            </TouchableOpacity>
          )}
        </View>
        <Text style={styles.plantName}>{reminder.plantName}</Text>
      </View>

      {/* Date Badge */}
      <View style={[
        styles.dateBadge,
        isToday && styles.todayBadge,
        isOverdue && !completed && styles.overdueBadge,
      ]}>
        <Text style={[
          styles.dateText,
          isToday && styles.todayText,
          isOverdue && !completed && styles.overdueText,
        ]}>
          {isToday ? 'Hari ini' : isOverdue ? 'Terlambat' : formatDateShort(reminder.dueDate)}
        </Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    borderRadius: 12,
    padding: 14,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  completedContainer: {
    opacity: 0.6,
  },
  overdueContainer: {
    borderColor: COLORS.danger,
    borderWidth: 1,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: COLORS.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  checkboxCompleted: {
    backgroundColor: COLORS.primaryLight,
    borderColor: COLORS.primaryLight,
  },
  checkmark: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: '700',
  },
  icon: {
    fontSize: 20,
    marginRight: 10,
  },
  info: {
    flex: 1,
  },
  task: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 2,
  },
  completedText: {
    textDecorationLine: 'line-through',
    color: COLORS.textMuted,
  },
  plantName: {
    fontSize: 11,
    color: COLORS.textMuted,
  },
  dateBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: COLORS.surfaceLight,
  },
  todayBadge: {
    backgroundColor: 'rgba(76, 175, 80, 0.2)',
  },
  overdueBadge: {
    backgroundColor: 'rgba(244, 67, 54, 0.2)',
  },
  dateText: {
    fontSize: 10,
    fontWeight: '600',
    color: COLORS.textMuted,
  },
  todayText: {
    color: COLORS.success,
  },
  overdueText: {
    color: COLORS.danger,
  },
});
