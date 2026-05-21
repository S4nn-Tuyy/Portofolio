import React from 'react';
import { View, Text, StyleSheet, ScrollView, Image } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { usePlants } from '../../context/PlantContext';
import { COLORS, LEAF_CONDITIONS, GENERAL_CONDITIONS } from '../../constants/hydroponics';
import { formatDate } from '../../utils/plantHelpers';
import StatusBadge from '../../components/StatusBadge';

export default function HistoryScreen() {
  const { plantId } = useLocalSearchParams<{ plantId: string }>();
  const { getPlant } = usePlants();
  const plant = getPlant(plantId || '');

  if (!plant) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Tanaman tidak ditemukan</Text>
      </View>
    );
  }

  const sortedConditions = [...plant.conditions].reverse();

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <Text style={styles.title}>📈 Riwayat: {plant.name}</Text>
      <Text style={styles.subtitle}>{plant.conditions.length} data kondisi tercatat</Text>

      {sortedConditions.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyIcon}>📋</Text>
          <Text style={styles.emptyTitle}>Belum ada riwayat</Text>
          <Text style={styles.emptySubtitle}>Input kondisi tanaman untuk mulai merekam riwayat pertumbuhan</Text>
        </View>
      ) : (
        sortedConditions.map((cond, index) => {
          const leafInfo = LEAF_CONDITIONS.find(l => l.id === cond.leafColor);
          const generalInfo = GENERAL_CONDITIONS.find(g => g.id === cond.generalCondition);
          const status = leafInfo?.status || 'normal';

          return (
            <View key={cond.id} style={styles.historyCard}>
              {/* Timeline dot */}
              <View style={styles.timeline}>
                <View style={[styles.dot, { backgroundColor: leafInfo?.color || COLORS.primaryLight }]} />
                {index < sortedConditions.length - 1 && <View style={styles.line} />}
              </View>

              {/* Content */}
              <View style={styles.cardContent}>
                <View style={styles.cardHeader}>
                  <Text style={styles.cardDate}>{formatDate(cond.date)}</Text>
                  <StatusBadge status={status as any} size="small" />
                </View>

                <View style={styles.cardBody}>
                  {cond.photoUri && (
                    <Image source={{ uri: cond.photoUri }} style={styles.historyImage} />
                  )}
                  {cond.height && (
                    <View style={styles.infoRow}>
                      <Text style={styles.infoIcon}>📏</Text>
                      <Text style={styles.infoText}>Tinggi: {cond.height} cm</Text>
                    </View>
                  )}
                  <View style={styles.infoRow}>
                    <Text style={styles.infoIcon}>🍃</Text>
                    <Text style={styles.infoText}>Daun: {leafInfo?.label || cond.leafColor}</Text>
                    <View style={[styles.colorDot, { backgroundColor: leafInfo?.color || COLORS.textMuted }]} />
                  </View>
                  <View style={styles.infoRow}>
                    <Text style={styles.infoIcon}>{generalInfo?.icon || '📋'}</Text>
                    <Text style={styles.infoText}>{generalInfo?.label || cond.generalCondition}</Text>
                  </View>
                  {cond.notes ? (
                    <View style={styles.infoRow}>
                      <Text style={styles.infoIcon}>📝</Text>
                      <Text style={styles.infoText}>{cond.notes}</Text>
                    </View>
                  ) : null}
                </View>

                {/* AI Analysis */}
                {cond.aiAnalysis && (
                  <View style={styles.aiBox}>
                    <Text style={styles.aiTitle}>🤖 {cond.aiAnalysis.condition}</Text>
                    <Text style={styles.aiConfidence}>
                      Confidence: {Math.round(cond.aiAnalysis.confidence * 100)}%
                    </Text>
                    {cond.aiAnalysis.recommendations.length > 0 && (
                      <View style={styles.aiRecs}>
                        {cond.aiAnalysis.recommendations.slice(0, 2).map((r, i) => (
                          <Text key={i} style={styles.aiRecItem}>• {r}</Text>
                        ))}
                      </View>
                    )}
                  </View>
                )}
              </View>
            </View>
          );
        })
      )}
      <View style={{ height: 20 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: 16 },
  errorContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: COLORS.background },
  errorText: { fontSize: 16, color: COLORS.textMuted },
  title: { fontSize: 20, fontWeight: '800', color: COLORS.text, marginBottom: 4 },
  subtitle: { fontSize: 13, color: COLORS.textMuted, marginBottom: 20 },
  emptyState: { alignItems: 'center', paddingVertical: 60 },
  emptyIcon: { fontSize: 56, marginBottom: 12 },
  emptyTitle: { fontSize: 18, fontWeight: '700', color: COLORS.text, marginBottom: 8 },
  emptySubtitle: { fontSize: 13, color: COLORS.textMuted, textAlign: 'center' },
  historyCard: { flexDirection: 'row', marginBottom: 4 },
  timeline: { width: 30, alignItems: 'center' },
  dot: { width: 14, height: 14, borderRadius: 7, marginTop: 4 },
  line: { width: 2, flex: 1, backgroundColor: COLORS.border, marginVertical: 4 },
  cardContent: { flex: 1, backgroundColor: COLORS.card, borderRadius: 12, padding: 14, marginLeft: 8, marginBottom: 10, borderWidth: 1, borderColor: COLORS.border },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  cardDate: { fontSize: 13, fontWeight: '600', color: COLORS.textSecondary },
  cardBody: {},
  historyImage: { width: '100%', height: 150, borderRadius: 8, marginBottom: 10, backgroundColor: COLORS.surface },
  infoRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 6 },
  infoIcon: { fontSize: 14, marginRight: 8 },
  infoText: { fontSize: 13, color: COLORS.textSecondary, flex: 1 },
  colorDot: { width: 10, height: 10, borderRadius: 5 },
  aiBox: { backgroundColor: COLORS.surface, borderRadius: 8, padding: 10, marginTop: 10 },
  aiTitle: { fontSize: 12, fontWeight: '600', color: COLORS.text, marginBottom: 4 },
  aiConfidence: { fontSize: 10, color: COLORS.textMuted, marginBottom: 6 },
  aiRecs: {},
  aiRecItem: { fontSize: 11, color: COLORS.textSecondary, marginBottom: 2 },
});
