import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  StyleSheet,
  TextInput as RNTextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { ActivityIndicator, Text, useTheme } from 'react-native-paper';
import Svg, { Circle, Defs, LinearGradient as SvgGradient, Stop } from 'react-native-svg';
import { apiClient, extractApiError } from '../api/client';
import { useAppStore } from '../store/useAppStore';
import { useAppColors } from '../theme';

interface AiInsightItem {
  type: 'positive' | 'warning' | 'info';
  icon: string;
  title: string;
  detail: string;
}

interface AiInsightsPayload {
  health_score: number;
  health_grade: string;
  period_label: string;
  savings_rate: number;
  total_net_worth: number;
  total_income: number;
  total_expense: number;
  projected_month_expense: number;
  primary_currency_symbol: string;
  insights: AiInsightItem[];
}

const QUICK_PROMPTS = [
  'Tháng này tôi chi nhiều nhất vào gì?',
  'Phân tích số dư các ví của tôi',
  'Dự báo chi tiêu cuối tháng',
  'Tôi cần tiết kiệm bao nhiêu cho mục tiêu?',
  'Dòng tiền nào nên chuyển và không nên chuyển?',
];

export function AiPremiumCard() {
  const theme = useTheme();
  const colors = useAppColors(theme.dark);
  const { lastSyncAt, transactions, wallets } = useAppStore();

  const [data, setData] = useState<AiInsightsPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [chatOpen, setChatOpen] = useState(false);
  const [question, setQuestion] = useState('');
  const [asking, setAsking] = useState(false);
  const [answer, setAnswer] = useState<string | null>(null);

  // Smooth 2026 AI breathing pulse animation
  const pulseAnim = useRef(new Animated.Value(0.4)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1400,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 0.4,
          duration: 1400,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();

    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 450,
      useNativeDriver: true,
    }).start();

    return () => loop.stop();
  }, []);

  const loadInsights = async () => {
    try {
      const res = await apiClient.get('/ai/insights');
      setData(res.data?.data || null);
    } catch {
      // Giữ trạng thái cũ nếu ngoại tuyến
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadInsights();
  }, [lastSyncAt, transactions.length, wallets.length]);

  const handleAsk = async (promptText?: string) => {
    const q = (promptText ?? question).trim();
    if (!q) return;
    setChatOpen(true);
    setQuestion(q);
    setAsking(true);
    setAnswer(null);
    try {
      const res = await apiClient.post('/ai/ask', { question: q });
      setAnswer(res.data?.data?.answer || 'Không có phản hồi.');
    } catch (e: any) {
      setAnswer(extractApiError(e));
    } finally {
      setAsking(false);
    }
  };

  const score = data?.health_score ?? 0;
  const size = 76;
  const strokeWidth = 7;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (Math.min(score, 100) / 100) * circumference;

  const sym = data?.primary_currency_symbol || '₫';

  return (
    <Animated.View style={{ opacity: fadeAnim }}>
      {/* 2026 Aurora Gradient Border Shell */}
      <LinearGradient
        colors={
          theme.dark
            ? ['#0EA5E9', '#6366F1', '#14B8A6']
            : ['#0F4C81', '#4F46E5', '#0D9488']
        }
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.auroraBorder}
      >
        <View
          style={[
            styles.innerCard,
            { backgroundColor: theme.dark ? '#0B1325' : '#FFFFFF' },
          ]}
        >
          {/* Header Row */}
          <View style={styles.headerRow}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 }}>
              <LinearGradient
                colors={['#0EA5E9', '#6366F1']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.aiIconBadge}
              >
                <MaterialCommunityIcons name="star-four-points" size={18} color="#FFFFFF" />
              </LinearGradient>
              <View style={{ flex: 1 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <Text style={[styles.title, { color: colors.text }]}>SmartExpense AI Copilot</Text>
                  <View
                    style={[
                      styles.livePill,
                      { backgroundColor: theme.dark ? 'rgba(20,184,166,0.18)' : '#ECFDF5' },
                    ]}
                  >
                    <Animated.View
                      style={[
                        styles.liveDot,
                        { opacity: pulseAnim, backgroundColor: '#14B8A6' },
                      ]}
                    />
                    <Text style={styles.liveText}>AI LIVE</Text>
                  </View>
                </View>
                <Text style={[styles.subtitle, { color: colors.subtext }]}>
                  {data ? `Phân tích MySQL thật • ${data.period_label}` : 'Đang phân tích dữ liệu tài chính...'}
                </Text>
              </View>
            </View>

            <TouchableOpacity
              onPress={() => setChatOpen((prev) => !prev)}
              style={[
                styles.askToggleBtn,
                {
                  backgroundColor: chatOpen
                    ? colors.primary
                    : theme.dark
                    ? 'rgba(99,102,241,0.18)'
                    : '#EEF2FF',
                },
              ]}
            >
              <MaterialCommunityIcons
                name={chatOpen ? 'chevron-up' : 'chat-processing-outline'}
                size={16}
                color={chatOpen ? '#FFFFFF' : '#6366F1'}
              />
              <Text
                style={{
                  fontSize: 12,
                  fontWeight: '700',
                  color: chatOpen ? '#FFFFFF' : '#6366F1',
                }}
              >
                {chatOpen ? 'Thu gọn' : 'Hỏi AI'}
              </Text>
            </TouchableOpacity>
          </View>

          {loading ? (
            <View style={{ paddingVertical: 18, alignItems: 'center' }}>
              <ActivityIndicator size="small" color={colors.primary} />
            </View>
          ) : data ? (
            <>
              {/* Score Gauge + Key AI Metrics */}
              <View style={styles.scoreRow}>
                <View style={styles.gaugeWrap}>
                  <Svg width={size} height={size}>
                    <Defs>
                      <SvgGradient id="aiGaugeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                        <Stop offset="0%" stopColor="#0EA5E9" />
                        <Stop offset="50%" stopColor="#6366F1" />
                        <Stop offset="100%" stopColor="#14B8A6" />
                      </SvgGradient>
                    </Defs>
                    <Circle
                      cx={size / 2}
                      cy={size / 2}
                      r={radius}
                      stroke={colors.surfaceVariant}
                      strokeWidth={strokeWidth}
                      fill="none"
                    />
                    <Circle
                      cx={size / 2}
                      cy={size / 2}
                      r={radius}
                      stroke="url(#aiGaugeGrad)"
                      strokeWidth={strokeWidth}
                      strokeDasharray={`${circumference} ${circumference}`}
                      strokeDashoffset={strokeDashoffset}
                      strokeLinecap="round"
                      fill="none"
                      transform={`rotate(-90 ${size / 2} ${size / 2})`}
                    />
                  </Svg>
                  <View style={styles.gaugeCenter}>
                    <Text style={[styles.gaugeScore, { color: colors.text }]}>{score}</Text>
                    <Text style={[styles.gaugeUnit, { color: colors.muted }]}>/100</Text>
                  </View>
                </View>

                <View style={{ flex: 1, gap: 6 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                    <Text style={{ fontSize: 13, fontWeight: '700', color: colors.text }}>
                      Sức khỏe tài chính:
                    </Text>
                    <View style={[styles.gradePill, { backgroundColor: colors.incomeSurface }]}>
                      <Text style={{ fontSize: 12, fontWeight: '800', color: colors.income }}>
                        {data.health_grade}
                      </Text>
                    </View>
                  </View>
                  <Text style={{ fontSize: 12.5, color: colors.subtext, lineHeight: 18 }}>
                    Tỷ lệ tiết kiệm:{' '}
                    <Text style={{ fontWeight: '700', color: colors.income }}>
                      {data.savings_rate}%
                    </Text>{' '}
                    • Dự báo chi cả tháng:{' '}
                    <Text style={{ fontWeight: '700', color: colors.text }}>
                      {Number(data.projected_month_expense || 0).toLocaleString('vi-VN')} {sym}
                    </Text>
                  </Text>
                </View>
              </View>

              {/* Real AI Insights List */}
              {data.insights.length > 0 ? (
                <View style={{ gap: 8 }}>
                  {data.insights.map((ins, idx) => {
                    const accent =
                      ins.type === 'positive'
                        ? colors.income
                        : ins.type === 'warning'
                        ? colors.warning
                        : colors.primary;
                    const bg =
                      ins.type === 'positive'
                        ? colors.incomeSurface
                        : ins.type === 'warning'
                        ? colors.warningSurface
                        : colors.primarySoft;
                    return (
                      <View
                        key={idx}
                        style={[
                          styles.insightBox,
                          { backgroundColor: theme.dark ? 'rgba(255,255,255,0.03)' : colors.surfaceVariant, borderColor: colors.border },
                        ]}
                      >
                        <View style={[styles.insightIcon, { backgroundColor: bg }]}>
                          <MaterialCommunityIcons name={ins.icon as any} size={17} color={accent} />
                        </View>
                        <View style={{ flex: 1 }}>
                          <Text style={{ fontSize: 13, fontWeight: '700', color: colors.text }}>
                            {ins.title}
                          </Text>
                          <Text style={{ fontSize: 12, color: colors.subtext, marginTop: 2, lineHeight: 17 }}>
                            {ins.detail}
                          </Text>
                        </View>
                      </View>
                    );
                  })}
                </View>
              ) : null}

              {/* Interactive AI Copilot Q&A Drawer */}
              {chatOpen ? (
                <View
                  style={[
                    styles.chatBox,
                    {
                      backgroundColor: theme.dark ? 'rgba(15,23,42,0.7)' : '#F8FAFC',
                      borderColor: colors.border,
                    },
                  ]}
                >
                  <View style={styles.quickRow}>
                    {QUICK_PROMPTS.map((qp) => (
                      <TouchableOpacity
                        key={qp}
                        onPress={() => handleAsk(qp)}
                        style={[
                          styles.quickChip,
                          {
                            backgroundColor: theme.dark ? 'rgba(99,102,241,0.16)' : '#EEF2FF',
                            borderColor: theme.dark ? 'rgba(99,102,241,0.35)' : '#C7D2FE',
                          },
                        ]}
                      >
                        <Text style={{ fontSize: 11.5, fontWeight: '600', color: theme.dark ? '#A5B4FC' : '#4338CA' }}>
                          {qp}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>

                  <View style={[styles.inputRow, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                    <RNTextInput
                      placeholder="Hỏi AI về chi tiêu, ví tiền, mục tiêu của bạn..."
                      placeholderTextColor={colors.muted}
                      value={question}
                      onChangeText={setQuestion}
                      onSubmitEditing={() => handleAsk()}
                      style={[styles.chatInput, { color: colors.text }]}
                    />
                    <TouchableOpacity
                      onPress={() => handleAsk()}
                      disabled={asking}
                      style={[styles.sendBtn, { backgroundColor: colors.primary }]}
                    >
                      {asking ? (
                        <ActivityIndicator size={14} color="#FFFFFF" />
                      ) : (
                        <MaterialCommunityIcons name="send" size={16} color="#FFFFFF" />
                      )}
                    </TouchableOpacity>
                  </View>

                  {answer ? (
                    <View
                      style={[
                        styles.answerBubble,
                        {
                          backgroundColor: theme.dark ? 'rgba(14,165,233,0.12)' : '#EFF6FF',
                          borderColor: theme.dark ? 'rgba(14,165,233,0.3)' : '#BFDBFE',
                        },
                      ]}
                    >
                      <Text style={{ fontSize: 13, color: colors.text, lineHeight: 20 }}>
                        {answer.replace(/\*\*/g, '')}
                      </Text>
                    </View>
                  ) : null}
                </View>
              ) : null}
            </>
          ) : null}
        </View>
      </LinearGradient>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  auroraBorder: {
    borderRadius: 20,
    padding: 1.5,
    marginBottom: 16,
  },
  innerCard: {
    borderRadius: 18.5,
    padding: 16,
    gap: 14,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  aiIconBadge: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { fontSize: 15.5, fontWeight: '800', letterSpacing: -0.2 },
  subtitle: { fontSize: 12, marginTop: 2 },
  livePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 2.5,
    borderRadius: 999,
  },
  liveDot: { width: 6, height: 6, borderRadius: 3 },
  liveText: { fontSize: 10, fontWeight: '800', color: '#14B8A6', letterSpacing: 0.5 },
  askToggleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
  },
  scoreRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  gaugeWrap: {
    width: 76,
    height: 76,
    alignItems: 'center',
    justifyContent: 'center',
  },
  gaugeCenter: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  gaugeScore: { fontSize: 20, fontWeight: '900', lineHeight: 22 },
  gaugeUnit: { fontSize: 10, fontWeight: '700' },
  gradePill: {
    paddingHorizontal: 9,
    paddingVertical: 2.5,
    borderRadius: 999,
  },
  insightBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    padding: 11,
    borderRadius: 12,
    borderWidth: 1,
  },
  insightIcon: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chatBox: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 12,
    gap: 10,
  },
  quickRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  quickChip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    borderWidth: 1,
    paddingLeft: 12,
    paddingRight: 6,
    height: 44,
    gap: 8,
  },
  chatInput: { flex: 1, fontSize: 13, paddingVertical: 0 },
  sendBtn: {
    width: 32,
    height: 32,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  answerBubble: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
  },
});
