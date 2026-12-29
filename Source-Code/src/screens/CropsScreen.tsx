import React, { useMemo, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { Chip, CropCard, EmptyState, PageHeading } from '../components/UI';
import { CROP_CATEGORIES, GROWTH_STAGES } from '../theme';
import type { CropCategory, GrowthStage } from '../types';

export function CropsScreen() {
  const { theme, t, crops, openModal } = useApp();
  const [query, setQuery] = useState('');
  const [stageFilter, setStageFilter] = useState<GrowthStage | 'All'>('All');
  const [categoryFilter, setCategoryFilter] = useState<CropCategory | 'All'>('All');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return crops.filter((crop) => {
      if (stageFilter !== 'All' && crop.stage !== stageFilter) return false;
      if (categoryFilter !== 'All' && crop.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        crop.name.toLowerCase().includes(q) ||
        crop.variety.toLowerCase().includes(q) ||
        crop.category.toLowerCase().includes(q) ||
        crop.location.toLowerCase().includes(q) ||
        crop.plantingDate.includes(q) ||
        crop.stage.toLowerCase().includes(q)
      );
    });
  }, [crops, query, stageFilter, categoryFilter]);

  const growingCount = crops.filter((c) => c.stage !== 'Harvested').length;

  return (
    <View style={styles.root}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <PageHeading
          eyebrow="CROP MANAGEMENT"
          title={t('myCrops')}
          subtitle={`${crops.length} crops tracked · ${growingCount} actively growing`}
          rightAction={
            <TouchableOpacity
              onPress={() => openModal({ type: 'cropForm' })}
              style={[styles.addBtn, { backgroundColor: theme.primary }]}
              accessibilityRole="button"
              accessibilityLabel="Add new crop"
            >
              <Feather name="plus" size={18} color="#FFFFFF" />
              <Text style={styles.addBtnText}>Add</Text>
            </TouchableOpacity>
          }
        />

        {/* Search bar */}
        <View
          style={[
            styles.searchBar,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          <Feather name="search" size={17} color={theme.muted} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder={t('searchPlaceholder')}
            placeholderTextColor={theme.muted}
            style={[styles.searchInput, { color: theme.text }]}
            autoCorrect={false}
          />
          {query.length > 0 && (
            <TouchableOpacity onPress={() => setQuery('')} accessibilityLabel="Clear search">
              <Feather name="x-circle" size={16} color={theme.muted} />
            </TouchableOpacity>
          )}
        </View>

        {/* Stage filters */}
        <Text style={[styles.filterLabel, { color: theme.muted }]}>GROWTH STAGE</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipScroll}>
          <Chip
            label={t('allStages')}
            selected={stageFilter === 'All'}
            onPress={() => setStageFilter('All')}
          />
          {GROWTH_STAGES.map((stage) => (
            <Chip
              key={stage}
              label={stage}
              selected={stageFilter === stage}
              onPress={() => setStageFilter(stage)}
            />
          ))}
        </ScrollView>

        {/* Category filters */}
        <Text style={[styles.filterLabel, { color: theme.muted }]}>CROP CATEGORY</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipScroll}>
          <Chip
            label={t('allCategories')}
            selected={categoryFilter === 'All'}
            onPress={() => setCategoryFilter('All')}
          />
          {CROP_CATEGORIES.map((cat) => (
            <Chip
              key={cat}
              label={cat}
              selected={categoryFilter === cat}
              onPress={() => setCategoryFilter(cat)}
            />
          ))}
        </ScrollView>

        <View style={styles.resultRow}>
          <Text style={[styles.resultText, { color: theme.muted }]}>
            Showing {filtered.length} of {crops.length} crops
          </Text>
          {(query || stageFilter !== 'All' || categoryFilter !== 'All') && (
            <TouchableOpacity
              onPress={() => {
                setQuery('');
                setStageFilter('All');
                setCategoryFilter('All');
              }}
            >
              <Text style={[styles.clearText, { color: theme.primary }]}>Reset filters</Text>
            </TouchableOpacity>
          )}
        </View>

        {filtered.length === 0 ? (
          <EmptyState
            icon="sprout-outline"
            title="No matching crops"
            description="Try clearing your search or filters, or add a new crop to your diary."
            actionLabel="Add new crop"
            onAction={() => openModal({ type: 'cropForm' })}
          />
        ) : (
          filtered.map((crop) => (
            <CropCard
              key={crop.id}
              crop={crop}
              onPress={() => openModal({ type: 'cropDetails', cropId: crop.id })}
            />
          ))
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { paddingHorizontal: 18, paddingTop: 14, paddingBottom: 28 },
  addBtn: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 14, paddingVertical: 10, borderRadius: 13, marginTop: 16 },
  addBtnText: { color: '#FFFFFF', fontSize: 13, fontWeight: '700' },
  searchBar: { flexDirection: 'row', alignItems: 'center', gap: 10, height: 48, borderRadius: 15, borderWidth: 1, paddingHorizontal: 14, marginBottom: 14 },
  searchInput: { flex: 1, fontSize: 13.5 },
  filterLabel: { fontSize: 9.5, fontWeight: '800', letterSpacing: 1.2, marginBottom: 6 },
  chipScroll: { marginBottom: 12 },
  resultRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10, marginTop: 2 },
  resultText: { fontSize: 12 },
  clearText: { fontSize: 12, fontWeight: '700' },
});
