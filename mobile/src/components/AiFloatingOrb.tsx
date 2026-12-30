import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useState } from 'react';
import {
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  TextInput as RNTextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { ActivityIndicator, Text, useTheme } from 'react-native-paper';
import { apiClient, extractApiError } from '../api/client';
import { useResponsiveLayout } from '../hooks/useResponsiveLayout';
import { useAppColors } from '../theme';

interface ChatMsg {
  role: 'user' | 'ai';
  text: string;
}

const PROMPTS = [
  'Đánh giá sức khỏe tài chính của tôi',
  'Tháng này tôi chi nhiều nhất vào gì?',
  'Phân tích số dư các ví của tôi',
  'Dự báo chi tiêu cuối tháng',
  'Dòng tiền nào nên chuyển và không nên chuyển?',
];

export function AiFloatingOrb() {
  const theme = useTheme();
  const colors = useAppColors(theme.dark);
  const { isDesktop } = useResponsiveLayout();

  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      role: 'ai',
      text: 'Xin chào! Mình là SmartExpense AI Copilot — kết nối trực tiếp cơ sở dữ liệu MySQL của bạn. Bạn muốn mình phân tích chi tiêu, số dư ví hay dự báo tháng này?',
    },
  ]);

  const sendQuestion = async (text?: string) => {
    const q = (text ?? input).trim();
    if (!q || loading) return;
    setInput('');
    setMessages((prev) => [...prev, { role: 'user', text: q }]);
    setLoading(true);
    try {
      const res = await apiClient.post('/ai/ask', { question: q });
      const ans = (res.data?.data?.answer || 'Không có phản hồi.').replace(/\*\*/g, '');
      setMessages((prev) => [...prev, { role: 'ai', text: ans }]);
    } catch (e: any) {
      setMessages((prev) => [...prev, { role: 'ai', text: extractApiError(e) }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <TouchableOpacity
        activeOpacity={0.86}
        onPress={() => setOpen(true)}
        style={[
          styles.orbBtn,
          { bottom: isDesktop ? 28 : 84, right: isDesktop ? 28 : 18 },
        ]}
        {...(Platform.OS === 'web' ? ({ dataSet: { 'se-orb': 'true' } } as any) : {})}
      >
        <LinearGradient
          colors={['#0EA5E9', '#6366F1', '#14B8A6']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.orbGrad}
        >
          <MaterialCommunityIcons name="star-four-points" size={22} color="#FFFFFF" />
          {isDesktop ? <Text style={styles.orbLabel}>AI Copilot</Text> : null}
        </LinearGradient>
      </TouchableOpacity>

      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <View style={styles.backdrop}>
          <View
            style={[
              styles.drawer,
              {
                backgroundColor: theme.dark ? 'rgba(11, 19, 37, 0.96)' : 'rgba(255, 255, 255, 0.98)',
                borderColor: theme.dark ? 'rgba(99, 102, 241, 0.42)' : colors.border,
              },
            ]}
            {...(Platform.OS === 'web' ? ({ dataSet: { 'se-glass': 'true' } } as any) : {})}
          >
            <LinearGradient
              colors={['#0F4C81', '#4F46E5', '#0D9488']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.drawerHeader}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <View style={styles.headerBadge}>
                  <MaterialCommunityIcons name="star-four-points" size={18} color="#FFFFFF" />
                </View>
                <View>
                  <Text style={styles.headerTitle}>SmartExpense AI Copilot</Text>
                  <Text style={styles.headerSub}>Trợ lý tài chính thời gian thực • MySQL Live</Text>
                </View>
              </View>
              <TouchableOpacity onPress={() => setOpen(false)} style={styles.closeBtn}>
                <MaterialCommunityIcons name="close" size={20} color="#FFFFFF" />
              </TouchableOpacity>
            </LinearGradient>

            <ScrollView
              style={styles.chatBody}
              contentContainerStyle={{ gap: 10, padding: 14 }}
              showsVerticalScrollIndicator={false}
            >
              {messages.map((m, i) => (
                <View
                  key={i}
                  style={[
                    styles.bubble,
                    m.role === 'user'
                      ? {
                          alignSelf: 'flex-end',
                          backgroundColor: colors.primary,
                        }
                      : {
                          alignSelf: 'flex-start',
                          backgroundColor: theme.dark ? 'rgba(30, 41, 59, 0.85)' : '#F1F5F9',
                          borderWidth: 1,
                          borderColor: colors.border,
                        },
                  ]}
                >
                  <Text
                    style={{
                      fontSize: 13.5,
                      lineHeight: 20,
                      color: m.role === 'user' ? '#FFFFFF' : colors.text,
                    }}
                  >
                    {m.text}
                  </Text>
                </View>
              ))}
              {loading ? (
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, padding: 6 }}>
                  <ActivityIndicator size={14} color={colors.primary} />
                  <Text style={{ fontSize: 12, color: colors.subtext }}>AI đang truy vấn MySQL...</Text>
                </View>
              ) : null}
            </ScrollView>

            <View style={[styles.footer, { borderTopColor: colors.border }]}>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ gap: 6, paddingBottom: 10 }}
              >
                {PROMPTS.map((p) => (
                  <TouchableOpacity
                    key={p}
                    onPress={() => sendQuestion(p)}
                    style={[
                      styles.chip,
                      {
                        backgroundColor: theme.dark ? 'rgba(99, 102, 241, 0.16)' : '#EEF2FF',
                        borderColor: theme.dark ? 'rgba(99, 102, 241, 0.35)' : '#C7D2FE',
                      },
                    ]}
                  >
                    <Text
                      style={{
                        fontSize: 11.5,
                        fontWeight: '600',
                        color: theme.dark ? '#A5B4FC' : '#4338CA',
                      }}
                    >
                      {p}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>

              <View style={[styles.inputBar, { backgroundColor: colors.surfaceVariant, borderColor: colors.border }]}>
                <RNTextInput
                  placeholder="Nhập câu hỏi tài chính cho AI..."
                  placeholderTextColor={colors.muted}
                  value={input}
                  onChangeText={setInput}
                  onSubmitEditing={() => sendQuestion()}
                  style={[styles.input, { color: colors.text }]}
                />
                <TouchableOpacity
                  onPress={() => sendQuestion()}
                  disabled={loading}
                  style={[styles.sendBtn, { backgroundColor: colors.primary }]}
                >
                  <MaterialCommunityIcons name="send" size={16} color="#FFFFFF" />
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  orbBtn: {
    position: 'absolute',
    zIndex: 90,
    borderRadius: 999,
  },
  orbGrad: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 13,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.35)',
  },
  orbLabel: { color: '#FFFFFF', fontWeight: '800', fontSize: 13, letterSpacing: 0.2 },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(2, 6, 23, 0.65)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  drawer: {
    width: '100%',
    maxWidth: 480,
    maxHeight: '82%',
    borderRadius: 22,
    borderWidth: 1,
    overflow: 'hidden',
  },
  drawerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  headerBadge: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { color: '#FFFFFF', fontSize: 15, fontWeight: '800' },
  headerSub: { color: 'rgba(226,232,240,0.85)', fontSize: 11.5, marginTop: 1 },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  chatBody: { maxHeight: 360 },
  bubble: {
    maxWidth: '86%',
    borderRadius: 15,
    paddingHorizontal: 13,
    paddingVertical: 10,
  },
  footer: {
    borderTopWidth: 1,
    padding: 12,
  },
  chip: {
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    borderWidth: 1,
    paddingLeft: 12,
    paddingRight: 6,
    height: 44,
    gap: 8,
  },
  input: { flex: 1, fontSize: 13.5, paddingVertical: 0 },
  sendBtn: {
    width: 32,
    height: 32,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
