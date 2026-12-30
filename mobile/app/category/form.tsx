import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Button, HelperText, Text, TextInput, useTheme } from 'react-native-paper';
import { apiClient, extractApiError } from '../../src/api/client';
import { FintechCard, ScreenHeader } from '../../src/components/AppUI';
import { useResponsiveLayout } from '../../src/hooks/useResponsiveLayout';
import { useAppStore } from '../../src/store/useAppStore';
import { useAppColors } from '../../src/theme';

const COLORS = ['#0F4C81', '#0D9488', '#059669', '#D97706', '#E11D48', '#7C3AED', '#2563EB', '#475569'];
const ICONS = [
  'tag-outline',
  'food-fork-drink',
  'coffee-outline',
  'shopping-outline',
  'car-outline',
  'home-outline',
  'medical-bag',
  'school-outline',
  'gamepad-variant-outline',
  'gift-outline',
  'cash-multiple',
  'briefcase-outline',
];

export default function CategoryFormScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const router = useRouter();
  const theme = useTheme();
  const colors = useAppColors(theme.dark);
  const { horizontalPadding } = useResponsiveLayout();
  const { categories, fetchCategories, t } = useAppStore();

  const [nameVi, setNameVi] = useState('');
  const [nameEn, setNameEn] = useState('');
  const [type, setType] = useState<'expense' | 'income'>('expense');
  const [color, setColor] = useState('#0F4C81');
  const [icon, setIcon] = useState('tag-outline');
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (id) {
      const found = categories.find((c) => c.id === Number(id));
      if (found) {
        setNameVi(found.name_vi || found.name);
        setNameEn(found.name_en || '');
        setType(found.type);
        setColor(found.color || '#0F4C81');
        setIcon(found.icon || 'tag-outline');
      }
    }
  }, [id, categories.length]);

  const handleSave = async () => {
    setErrorMsg('');
    if (!nameVi.trim()) {
      setErrorMsg('Vui lòng nhập tên danh mục.');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        name: nameVi.trim(),
        name_en: nameEn.trim() || nameVi.trim(),
        type,
        color,
        icon,
      };
      if (id) {
        await apiClient.put(`/categories/${id}`, payload);
      } else {
        await apiClient.post('/categories', payload);
      }
      await fetchCategories();
      router.back();
    } catch (err: any) {
      setErrorMsg(extractApiError(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={[styles.flex, { backgroundColor: colors.background }]}>
      <ScreenHeader
        title={id ? 'Chỉnh sửa danh mục' : t('addCategory')}
        subtitle="Lưu trực tiếp lên cơ sở dữ liệu MySQL"
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.content,
          { paddingHorizontal: horizontalPadding, maxWidth: 640 },
        ]}
      >
        <FintechCard style={{ gap: 14 }}>
          <Text style={[styles.label, { color: colors.subtext }]}>Loại danh mục:</Text>
          <View style={styles.row}>
            {(['expense', 'income'] as const).map((k) => {
              const active = type === k;
              const activeColor = k === 'expense' ? colors.expense : colors.income;
              const activeBg = k === 'expense' ? colors.expenseSurface : colors.incomeSurface;
              return (
                <TouchableOpacity
                  key={k}
                  onPress={() => setType(k)}
                  style={[
                    styles.typePill,
                    {
                      backgroundColor: active ? activeBg : colors.surfaceVariant,
                      borderColor: active ? activeColor : 'transparent',
                    },
                  ]}
                >
                  <Text style={{ color: active ? activeColor : colors.subtext, fontWeight: '700' }}>
                    {k === 'expense' ? 'Chi tiêu' : 'Thu nhập'}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <TextInput
            mode="outlined"
            label="Tên danh mục (Tiếng Việt) *"
            value={nameVi}
            onChangeText={setNameVi}
          />
          <TextInput
            mode="outlined"
            label="Tên danh mục (Tiếng Anh - tùy chọn)"
            value={nameEn}
            onChangeText={setNameEn}
          />

          <Text style={[styles.label, { color: colors.subtext }]}>Biểu tượng:</Text>
          <View style={styles.row}>
            {ICONS.map((ic) => {
              const active = icon === ic;
              return (
                <TouchableOpacity
                  key={ic}
                  onPress={() => setIcon(ic)}
                  style={[
                    styles.iconBox,
                    {
                      backgroundColor: active ? `${color}22` : colors.surfaceVariant,
                      borderColor: active ? color : 'transparent',
                    },
                  ]}
                >
                  <MaterialCommunityIcons
                    name={ic as any}
                    size={22}
                    color={active ? color : colors.subtext}
                  />
                </TouchableOpacity>
              );
            })}
          </View>

          <Text style={[styles.label, { color: colors.subtext }]}>Màu sắc đại diện:</Text>
          <View style={styles.row}>
            {COLORS.map((hex) => {
              const active = color === hex;
              return (
                <TouchableOpacity
                  key={hex}
                  onPress={() => setColor(hex)}
                  style={[
                    styles.colorDot,
                    {
                      backgroundColor: hex,
                      borderWidth: active ? 3 : 0,
                      borderColor: colors.text,
                    },
                  ]}
                >
                  {active ? <MaterialCommunityIcons name="check" size={16} color="#FFFFFF" /> : null}
                </TouchableOpacity>
              );
            })}
          </View>

          {errorMsg ? <HelperText type="error">{errorMsg}</HelperText> : null}

          <Button
            mode="contained"
            buttonColor={colors.primary}
            textColor="#FFFFFF"
            onPress={handleSave}
            loading={saving}
            style={{ borderRadius: 12, marginTop: 4 }}
          >
            {t('save')}
          </Button>
        </FintechCard>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { width: '100%', alignSelf: 'center', paddingTop: 14, paddingBottom: 40 },
  label: { fontSize: 12, fontWeight: '700' },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  typePill: { flex: 1, paddingVertical: 10, borderRadius: 10, borderWidth: 1.5, alignItems: 'center' },
  iconBox: { width: 44, height: 44, borderRadius: 12, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  colorDot: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
});
