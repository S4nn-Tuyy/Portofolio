import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { COLORS, HYDROPONIC_GUIDES, HYDROPONIC_METHODS } from '../../constants/hydroponics';

export default function GuideScreen() {
  const [expandedGuide, setExpandedGuide] = useState<string | null>(null);
  const [expandedMethod, setExpandedMethod] = useState<string | null>(null);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <Text style={styles.pageTitle}>📚 Panduan Hidroponik</Text>
      <Text style={styles.pageSubtitle}>Pelajari dasar-dasar hidroponik untuk pemula</Text>

      {/* Guides Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>🌱 Panduan Dasar</Text>
        {HYDROPONIC_GUIDES.map(guide => (
          <TouchableOpacity
            key={guide.id}
            style={[styles.guideCard, expandedGuide === guide.id && styles.guideCardExpanded]}
            onPress={() => setExpandedGuide(expandedGuide === guide.id ? null : guide.id)}
            activeOpacity={0.7}
          >
            <View style={styles.guideHeader}>
              <Text style={styles.guideIcon}>{guide.icon}</Text>
              <Text style={styles.guideTitle}>{guide.title}</Text>
              <Text style={styles.expandIcon}>{expandedGuide === guide.id ? '▲' : '▼'}</Text>
            </View>
            {expandedGuide === guide.id && (
              <View style={styles.guideContent}>
                <Text style={styles.guideText}>{guide.content}</Text>
                <View style={styles.tipsList}>
                  <Text style={styles.tipsTitle}>💡 Tips:</Text>
                  {guide.tips.map((tip, i) => (
                    <View key={i} style={styles.tipRow}>
                      <Text style={styles.tipBullet}>•</Text>
                      <Text style={styles.tipText}>{tip}</Text>
                    </View>
                  ))}
                </View>
              </View>
            )}
          </TouchableOpacity>
        ))}
      </View>

      {/* Methods Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>🔧 Metode Hidroponik</Text>
        {HYDROPONIC_METHODS.map(method => (
          <TouchableOpacity
            key={method.id}
            style={[styles.methodCard, expandedMethod === method.id && styles.methodCardExpanded]}
            onPress={() => setExpandedMethod(expandedMethod === method.id ? null : method.id)}
            activeOpacity={0.7}
          >
            <View style={styles.methodHeader}>
              <Text style={styles.methodIcon}>{method.icon}</Text>
              <Text style={styles.methodName}>{method.name}</Text>
            </View>
            {expandedMethod === method.id && (
              <Text style={styles.methodDesc}>{(method as any).detailedDescription || method.description}</Text>
            )}
          </TouchableOpacity>
        ))}
      </View>
      <View style={{ height: 20 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: 16 },
  pageTitle: { fontSize: 24, fontWeight: '800', color: COLORS.text, marginBottom: 4 },
  pageSubtitle: { fontSize: 14, color: COLORS.textMuted, marginBottom: 24 },
  section: { marginBottom: 28 },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: COLORS.text, marginBottom: 12 },
  guideCard: { backgroundColor: COLORS.card, borderRadius: 14, padding: 16, marginBottom: 10, borderWidth: 1, borderColor: COLORS.border },
  guideCardExpanded: { borderColor: COLORS.primaryLight },
  guideHeader: { flexDirection: 'row', alignItems: 'center' },
  guideIcon: { fontSize: 24, marginRight: 12 },
  guideTitle: { flex: 1, fontSize: 15, fontWeight: '600', color: COLORS.text },
  expandIcon: { fontSize: 12, color: COLORS.textMuted },
  guideContent: { marginTop: 14, paddingTop: 14, borderTopWidth: 1, borderTopColor: COLORS.border },
  guideText: { fontSize: 13, color: COLORS.textSecondary, lineHeight: 20, marginBottom: 12 },
  tipsList: { backgroundColor: COLORS.surface, borderRadius: 10, padding: 12 },
  tipsTitle: { fontSize: 13, fontWeight: '700', color: COLORS.primaryLight, marginBottom: 8 },
  tipRow: { flexDirection: 'row', marginBottom: 6 },
  tipBullet: { color: COLORS.primaryLight, marginRight: 8, fontSize: 13 },
  tipText: { flex: 1, fontSize: 12, color: COLORS.textSecondary, lineHeight: 18 },
  methodCard: { backgroundColor: COLORS.card, borderRadius: 12, padding: 14, marginBottom: 8, borderWidth: 1, borderColor: COLORS.border },
  methodCardExpanded: { borderColor: COLORS.secondary },
  methodHeader: { flexDirection: 'row', alignItems: 'center' },
  methodIcon: { fontSize: 22, marginRight: 12 },
  methodName: { flex: 1, fontSize: 14, fontWeight: '600', color: COLORS.text },
  methodDesc: { marginTop: 10, fontSize: 13, color: COLORS.textSecondary, lineHeight: 20, paddingTop: 10, borderTopWidth: 1, borderTopColor: COLORS.border },
});
