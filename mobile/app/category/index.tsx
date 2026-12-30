import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
import { HelperText, IconButton, Text, useTheme } from 'react-native-paper';
import { apiClient, extractApiError } from '../../src/api/client';
import {
  ConfirmDeleteDialog,
  EmptyState,
  FintechCard,
  ScreenHeader,
} from '../../src/components/AppUI';
import { useResponsiveLayout } from '../../src/hooks/useResponsiveLayout';
import { useAppStore } from '../../src/store/useAppStore';
import { useAppColors } from '../../src/theme';

export default function CategoryListScreen() {
  const router = useRouter();
  const theme = useTheme();
  const colors = useAppColors(theme.dark);
  const { horizontalPadding, contentMaxWidth } = useResponsiveLayout();
  const { categories, fetchCategories, t } = useAppStore();

  const [tab, setTab] = useState<'expense' | 'income'>('expense');
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    fetchCategories();
  }, []);

  const list = categories.filter((c) => c.type === tab);

  const handleConfirmDelete = async () => {
    if (!deleteId) return;
    setErrorMsg('');
    try {
      await apiClient.delete(`/categories/${deleteId}`);
      setDeleteId(null);
      await fetchCategories();
    } catch (e: any) {
      setDeleteId(null);
      setErrorMsg(extractApiError(e));
    }
  };

  return (
    <View style={[styles.flex, { backgroundColor: colors.background }]}>
      <ScreenHeader
        title={t('categories')}
        subtitle="Đồng bộ danh mục hệ thống từ Admin & quản lý danh mục cá nhân"
        rightAction={
          <TouchableOpacity
            onPress={() => router.push('/category/form')}
            style={[styles.addBtn, { backgroundColor: colors.primary }]}
          >
            <MaterialCommunityIcons name="plus" size={17} color="#FFFFFF" />
            <Text style={styles.addBtnText}>Tạo mới</Text>
          </TouchableOpacity>
        }
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.content,
          { paddingHorizontal: horizontalPadding, maxWidth: contentMaxWidth + horizontalPadding * 2 },
        ]}
      >
        {/* Tab Switcher */}
        <View style={[styles.segmentWrap, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          {(['expense', 'income'] as const).map((k) => {
            const active = tab === k;
            const activeColor = k === 'expense' ? colors.expense : colors.income;
            return (
              <TouchableOpacity
                key={k}
                onPress={() => setTab(k)}
                style={[
                  styles.segmentBtn,
                  active && { backgroundColor: `${activeColor}1E` },
                ]}
              >
                <Text
                  style={[
                    styles.segmentText,
                    { color: active ? activeColor : colors.subtext },
                  ]}
                >
                  {k === 'expense'
                    ? `Chi tiêu (${categories.filter((c) => c.type === 'expense').length})`
                    : `Thu nhập (${categories.filter((c) => c.type === 'income').length})`}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {errorMsg ? <HelperText type="error">{errorMsg}</HelperText> : null}

        {list.length === 0 ? (
          <EmptyState
            icon="shape-outline"
            title="Chưa có danh mục nào"
            message="Nhấn Tạo mới để thêm danh mục thu chi cá nhân của riêng bạn."
            actionLabel={t('addCategory')}
            onAction={() => router.push('/category/form')}
          />
        ) : (
          <View style={{ gap: 10 }}>
            {list.map((c) => {
              const accent = c.color || colors.primary;
              return (
                <FintechCard key={c.uuid || c.id} style={styles.rowCard}>
                  <View style={styles.rowBetween}>
                    <View style={styles.rowLeft}>
                      <View style={[styles.dot, { backgroundColor: `${accent}20` }]}>
                        <MaterialCommunityIcons
                          name={(c.icon || 'tag-outline') as any}
                          size={22}
                          color={accent}
                        />
                      </View>
                      <View style={{ flex: 1 }}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                          <Text style={[styles.catTitle, { color: colors.text }]}>{c.name}</Text>
                          <View
                            style={[
                              styles.badge,
                              {
                                backgroundColor: c.is_system
                                  ? colors.primarySoft
                                  : colors.incomeSurface,
                              },
                            ]}
                          >
                            <Text
                              style={[
                                styles.badgeText,
                                { color: c.is_system ? colors.primary : colors.income },
                              ]}
                            >
                              {c.is_system ? 'Hệ thống' : 'Cá nhân'}
                            </Text>
                          </View>
                        </View>
                        <Text style={[styles.catSub, { color: colors.subtext }]}>
                          {c.name_en ? `${c.name_en} • ` : ''}
                          {c.is_system ? 'Đồng bộ từ Quản trị viên' : 'Tự tạo (có thể sửa / xóa)'}
                        </Text>
                      </View>
                    </View>

                    {!c.is_system ? (
                      <View style={{ flexDirection: 'row' }}>
                        <IconButton
                          icon="pencil-outline"
                          iconColor={colors.primary}
                          size={20}
                          onPress={() => router.push(`/category/form?id=${c.id}`)}
                        />
                        <IconButton
                          icon="delete-outline"
                          iconColor={colors.expense}
                          size={20}
                          onPress={() => setDeleteId(c.id)}
                        />
                      </View>
                    ) : null}
                  </View>
                </FintechCard>
              );
            })}
          </View>
        )}
      </ScrollView>

      <ConfirmDeleteDialog
        visible={deleteId !== null}
        title="Xóa danh mục cá nhân?"
        message="Danh mục sẽ bị xóa mềm khỏi danh sách chọn giao dịch mới."
        onDismiss={() => setDeleteId(null)}
        onConfirm={handleConfirmDelete}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { width: '100%', alignSelf: 'center', paddingTop: 14, paddingBottom: 40, gap: 12 },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 999,
  },
  addBtnText: { color: '#FFFFFF', fontSize: 13, fontWeight: '700' },
  segmentWrap: {
    flexDirection: 'row',
    borderRadius: 12,
    borderWidth: 1,
    padding: 4,
    gap: 4,
  },
  segmentBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 9,
    alignItems: 'center',
  },
  segmentText: { fontSize: 13, fontWeight: '700' },
  rowCard: { paddingVertical: 12 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10 },
  rowLeft: { flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 },
  dot: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  catTitle: { fontSize: 15, fontWeight: '700' },
  catSub: { fontSize: 12, marginTop: 2 },
  badge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 999 },
  badgeText: { fontSize: 11, fontWeight: '700' },
});
