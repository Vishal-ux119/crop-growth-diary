import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '../context/AppContext';
import type { AppTab } from '../types';

const TAB_ITEMS: {
  key: AppTab;
  icon: React.ComponentProps<typeof Feather>['name'];
  labelKey: 'tabHome' | 'tabCrops' | 'tabDiary' | 'tabCalendar' | 'tabProfile';
}[] = [
  { key: 'Home', icon: 'home', labelKey: 'tabHome' },
  { key: 'Crops', icon: 'grid', labelKey: 'tabCrops' },
  { key: 'Diary', icon: 'book-open', labelKey: 'tabDiary' },
  { key: 'Calendar', icon: 'calendar', labelKey: 'tabCalendar' },
  { key: 'Profile', icon: 'user', labelKey: 'tabProfile' },
];

export function TabBar() {
  const insets = useSafeAreaInsets();
  const { tab, setTab, theme, t } = useApp();

  return (
    <View
      style={[
        styles.bar,
        {
          backgroundColor: theme.tabBarBg,
          borderTopColor: theme.border,
          paddingBottom: Math.max(insets.bottom, 10),
        },
      ]}
    >
      {TAB_ITEMS.map((item) => {
        const selected = tab === item.key;
        return (
          <TouchableOpacity
            key={item.key}
            accessibilityLabel={t(item.labelKey)}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            onPress={() => setTab(item.key)}
            style={styles.button}
          >
            <View
              style={[
                styles.iconWrap,
                selected && { backgroundColor: theme.primarySoft },
              ]}
            >
              <Feather
                name={item.icon}
                size={19}
                color={selected ? theme.primary : theme.muted}
              />
            </View>
            <Text
              style={[
                styles.label,
                { color: selected ? theme.primary : theme.muted },
                selected && styles.labelSelected,
              ]}
              numberOfLines={1}
            >
              {t(item.labelKey)}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    borderTopWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingTop: 8,
    paddingHorizontal: 6,
  },
  button: {
    flex: 1,
    alignItems: 'center',
    gap: 3,
  },
  iconWrap: {
    paddingHorizontal: 14,
    paddingVertical: 4,
    borderRadius: 14,
  },
  label: {
    fontSize: 10,
    fontWeight: '600',
  },
  labelSelected: {
    fontWeight: '700',
  },
});
